const codecOf = (au) => {
  for (let i = 0; i + 7 < au.length; i++) {
    if (au[i] === 0 && au[i + 1] === 0 && au[i + 2] === 1 && (au[i + 3] & 31) === 7) {
      return `avc1.${[au[i + 4], au[i + 5], au[i + 6]].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
    }
  }
  return null;
};

export class Reel {
  constructor({ url, gop, upload, release, onFrame }) {
    Object.assign(this, { url, gop, upload, release, onFrame });
    this.keep = gop * 2 + 4;
    this.sizes = null;
    this.offsets = null;
    this.loaded = 0;
    this.frames = new Map();
    this.queue = [];
    this.busy = null;
    this.abort = new AbortController();
  }

  async load() {
    const res = await fetch(this.url, { signal: this.abort.signal });
    if (!res.ok || !res.body) throw new Error("reel");
    const reader = res.body.getReader();
    let head = new Uint8Array(0);
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!this.data) {
        const next = new Uint8Array(head.length + value.length);
        next.set(head);
        next.set(value, head.length);
        head = next;
        if (head.length < 4) continue;
        const count = new DataView(head.buffer).getUint32(0, true);
        const start = 4 + count * 4;
        if (head.length < start) continue;
        const view = new DataView(head.buffer);
        this.sizes = Array.from({ length: count }, (_, i) => view.getUint32(4 + i * 4, true));
        this.offsets = [];
        let at = 0;
        for (const s of this.sizes) {
          this.offsets.push(at);
          at += s;
        }
        this.data = new Uint8Array(at);
        this.data.set(head.subarray(start));
        this.loaded = head.length - start;
        this.count = count;
      } else {
        this.data.set(value, this.loaded);
        this.loaded += value.length;
      }
      this.pump();
    }
  }

  unit(i) {
    return this.data.subarray(this.offsets[i], this.offsets[i] + this.sizes[i]);
  }

  has(i) {
    return this.frames.has(i);
  }

  ready(group) {
    const last = Math.min(this.count, (group + 1) * this.gop) - 1;
    return this.loaded >= this.offsets[last] + this.sizes[last];
  }

  async want(at, dir) {
    if (!this.data) return;
    this.at = at;
    const g = Math.floor(at / this.gop);
    const top = Math.ceil(this.count / this.gop) - 1;
    const list = [g, Math.floor(Math.min(this.count - 1, at + 1) / this.gop), g + dir];
    this.queue = [...new Set(list)].filter((x) => x >= 0 && x <= top).slice(0, 2);
    this.pump();
  }

  complete(group) {
    for (let i = group * this.gop; i < Math.min(this.count, (group + 1) * this.gop); i++) if (!this.frames.has(i)) return false;
    return true;
  }

  pump() {
    if (this.busy !== null || this.dead) return;
    const group = this.queue.find((g) => this.ready(g) && !this.complete(g));
    if (group === undefined) return;
    this.busy = group;
    this.decode(group).catch(() => this.reset()).finally(() => {
      this.busy = null;
      this.pump();
    });
  }

  reset() {
    if (this.decoder && this.decoder.state !== "closed") this.decoder.close();
    this.decoder = null;
  }

  async open() {
    const config = { codec: codecOf(this.unit(0)), optimizeForLatency: true };
    const { supported } = await VideoDecoder.isConfigSupported(config);
    if (!supported) throw new Error("codec");
    this.decoder = new VideoDecoder({
      output: (frame) => {
        const i = Math.round(frame.timestamp / 1000);
        if (!this.dead && !this.frames.has(i)) {
          this.frames.set(i, this.upload(frame));
          this.trim();
          this.onFrame(i);
        }
        frame.close();
      },
      error: () => this.reset(),
    });
    this.decoder.configure(config);
  }

  async decode(group) {
    if (!this.decoder) await this.open();
    for (let i = group * this.gop; i < Math.min(this.count, (group + 1) * this.gop); i++) {
      this.decoder.decode(new EncodedVideoChunk({ type: i % this.gop ? "delta" : "key", timestamp: i * 1000, data: this.unit(i) }));
    }
    await this.decoder.flush();
  }

  trim() {
    const cost = (i) => Math.abs(i - this.at) + (this.queue.includes(Math.floor(i / this.gop)) ? 0 : this.count);
    while (this.frames.size > this.keep) {
      let far = null;
      for (const i of this.frames.keys()) if (far === null || cost(i) > cost(far)) far = i;
      this.release(this.frames.get(far));
      this.frames.delete(far);
    }
  }

  nearest(i) {
    let best = null;
    for (const k of this.frames.keys()) if (best === null || Math.abs(k - i) < Math.abs(best - i)) best = k;
    return best;
  }

  drop() {
    this.queue = [];
    this.frames.forEach((t) => this.release(t));
    this.frames.clear();
  }

  destroy() {
    this.dead = true;
    this.abort.abort();
    this.reset();
    this.drop();
  }
}
