import Pal from "./pal.js";
import { above, BETWEEN, clamp } from "./kit.js";
import { Reel } from "./reel.js";
import { intro, introCell } from "../../lib/intro.js";
import { BLEND, BLUR, GATE, GLASS, VERT } from "./shaders.js";

const MAX = 16;
const PAD = 48;
const MASK_GOP = 8;

export default class Engine {
  constructor({ canvas, reel, video, poster, mask, veil, gop, cover = 1, aspect, stations, focus, glass, tint, gate, pal, calmly }) {
    Object.assign(this, { canvas, stations, focus, glass, aspect });
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("webgl");
    this.gl = gl;
    this.pointer = { x: 0, y: 0 };
    this.look = { x: 0, y: 0 };
    this.at = null;
    this.dir = 1;
    this.dirty = true;
    this.programs = { blend: this.program(BLEND), blur: this.program(BLUR), glass: this.program(GLASS) };
    this.tint = tint;
    this.gate = gate;
    if (gate && intro.live) this.programs.gate = this.program(GATE);
    gl.bindVertexArray(gl.createVertexArray());
    this.sources = { reel, video, poster, mask, veil, gop };
    this.cover = cover;
    this.shown = 0;
    this.calm = 0;
    this.blank = this.texture(new ImageData(1, 1));
    this.small = [this.target(), this.target()];
    this.full = this.target();
    this.pal = pal && new Pal({ ...pal, engine: this, calmly });
    this.resize();
  }

  program(frag) {
    const { gl } = this;
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]].forEach(([type, src]) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(p, s);
    });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "shader");
    const at = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(p, i);
      at[name.replace("[0]", "")] = gl.getUniformLocation(p, name);
    }
    return { p, at };
  }

  texture(source) {
    const { gl } = this;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    return t;
  }

  target() {
    const { gl } = this;
    return { tex: this.texture(), fbo: gl.createFramebuffer(), w: 0, h: 0 };
  }

  size(t, w, h) {
    const { gl } = this;
    t.w = w;
    t.h = h;
    gl.bindTexture(gl.TEXTURE_2D, t.tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
  }

  resize() {
    this.w = this.canvas.clientWidth || window.innerWidth;
    this.h = this.canvas.clientHeight || window.innerHeight;
    const k = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(3.2e6 / (this.w * this.h)));
    this.canvas.width = Math.round(this.w * k);
    this.canvas.height = Math.round(this.h * k);
    this.size(this.full, this.canvas.width, this.canvas.height);
    const s = 1 / Math.max(6, Math.max(this.w, this.h) / 240);
    this.small.forEach((t) => this.size(t, Math.max(8, Math.round(this.w * s)), Math.max(8, Math.round(this.h * s))));
    this.measure();
  }

  measure() {
    const y = window.scrollY;
    const keys = [[0, this.stations.hero[0]]];
    const hero = document.querySelector("[data-hero]");
    if (hero) keys.push([Math.max(window.innerHeight * 0.6, hero.offsetHeight - window.innerHeight), this.stations.hero[1]]);
    document.querySelectorAll("[data-station]").forEach((el) => {
      const s = this.stations[el.dataset.station];
      if (!s) return;
      const r = el.getBoundingClientRect();
      keys.push([r.top + y - window.innerHeight * 0.75, s[0]], [r.bottom + y - window.innerHeight * 0.25, s[1]]);
    });
    this.keys = keys.filter((k, i) => i === 0 || k[0] > keys[i - 1][0]);
    this.panels = [...document.querySelectorAll(this.glass)]
      .map((el) => {
        const css = getComputedStyle(el);
        const kind = parseFloat(css.getPropertyValue("--lens")) || 0;
        return { el, kind, hosts: above(el), r: parseFloat(css.borderTopLeftRadius) || 0, fog: parseFloat(css.getPropertyValue("--fog")) || 0.5 };
      })
      .filter((q) => q.kind);
    this.pins = [...document.querySelectorAll("[data-pin]")].map((el) => [el, ...el.dataset.pin.split(",").map(Number)]);
    this.letter();
    this.pal?.measure();
    this.dirty = true;
  }

  letter() {
    const el = document.querySelector("[data-word]");
    if (!el) return;
    const css = getComputedStyle(el);
    const w = el.offsetWidth;
    const h = el.offsetHeight;
    const key = [w, h, css.font, css.letterSpacing, document.fonts.status].join();
    if (!w || this.word?.key === key) return;
    const k = Math.min(window.devicePixelRatio || 1, 2, 4000 / (w + PAD * 2));
    const c = document.createElement("canvas");
    c.width = Math.ceil((w + PAD * 2) * k);
    c.height = Math.ceil((h + PAD * 2) * k);
    const x = c.getContext("2d");
    x.scale(k, k);
    x.font = `${css.fontStyle} ${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    x.textBaseline = "alphabetic";
    const m = x.measureText("П");
    const base = (h - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent;
    const box = el.getBoundingClientRect();
    const scale = box.width / w || 1;
    const node = el.firstChild;
    const range = document.createRange();
    x.fillStyle = css.getPropertyValue("--word") || "#fff";
    x.shadowColor = css.getPropertyValue("--word-shade") || "transparent";
    x.shadowBlur = 40 * k;
    x.shadowOffsetY = 12 * k;
    [...node.data].forEach((ch, i) => {
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      x.fillText(ch, PAD + (range.getBoundingClientRect().left - box.left) / scale, PAD + base);
    });
    const { gl } = this;
    if (this.word) gl.deleteTexture(this.word.tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    this.word = { el, key, w, h, hosts: above(el), tex: this.texture(c) };
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  }

  place() {
    const { word } = this;
    if (!word || this.at > 0.14) return null;
    const b = word.el.getBoundingClientRect();
    const alpha = word.hosts.reduce((v, h) => v * (h.style.opacity === "" ? 1 : +h.style.opacity), +getComputedStyle(word.el).opacity);
    if (alpha < 0.01 || b.bottom < 0 || b.top > this.h) return null;
    const sx = b.width / word.w;
    const sy = b.height / word.h;
    return [b.left - PAD * sx, b.top - PAD * sy, b.width + PAD * 2 * sx, b.height + PAD * 2 * sy, alpha * (intro.live ? clamp(intro.open * 4) : 1)];
  }

  front(i) {
    const { frames } = this.veils || {};
    if (frames?.has(i)) return frames.get(i);
    const n = frames?.size ? this.veils.nearest(i) : null;
    return n === null || n === undefined ? this.veil || this.blank : frames.get(n);
  }

  progress() {
    const y = window.scrollY;
    const { keys } = this;
    for (let i = 1; i < keys.length; i++) {
      if (y <= keys[i][0]) {
        const [ya, ua] = keys[i - 1];
        const [yb, ub] = keys[i];
        return ua + (ub - ua) * clamp((y - ya) / (yb - ya));
      }
    }
    return keys[keys.length - 1][1];
  }

  async start(onReady) {
    const img = new Image();
    img.src = this.sources.poster;
    await img.decode().catch(() => {});
    if (this.dead) return;
    if (img.naturalWidth) {
      this.poster = this.texture(img);
      this.a = this.b = this.poster;
      this.draw(0);
      onReady();
    }
    const cut = new Image();
    cut.src = this.sources.veil;
    cut.decode().then(() => {
      if (this.dead) return;
      this.veil = this.texture(cut);
      this.dirty = true;
    }).catch(() => {});
    if ("VideoDecoder" in window) {
      this.veils = this.film(this.sources.mask, MASK_GOP);
      this.veils.load().catch(() => {});
      this.reel = this.film(this.sources.reel, this.sources.gop);
      try {
        await this.reel.load();
        this.pal?.load();
        return;
      } catch {
        if (this.dead) return;
        this.reel.destroy();
        this.reel = null;
      }
    }
    this.fallback();
  }

  film(url, gop) {
    return new Reel({
      url,
      gop,
      upload: (frame) => this.texture(frame),
      release: (t) => this.gl.deleteTexture(t),
      onFrame: () => (this.dirty = true),
    });
  }

  fallback() {
    const v = document.createElement("video");
    Object.assign(v, { muted: true, playsInline: true, preload: "auto", src: this.sources.video });
    v.load();
    this.tape = { v, tex: this.texture(), live: false };
    const take = () => {
      if (this.dead) return;
      this.gl.bindTexture(this.gl.TEXTURE_2D, this.tape.tex);
      this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA, this.gl.RGBA, this.gl.UNSIGNED_BYTE, v);
      this.tape.live = true;
      this.dirty = true;
    };
    v.addEventListener("seeked", take);
    v.addEventListener("loadeddata", take);
  }

  step(dt) {
    if (intro.live) {
      intro.time += dt;
      this.dirty = true;
    }
    const raw = this.progress();
    const last = this.reel?.count ? this.reel.count - 1 : 0;
    this.calm = raw === this.raw ? this.calm + dt : 0;
    this.raw = raw;
    const goal = last && this.calm > 0.16 ? Math.min(last, Math.round((raw * last) / BETWEEN) * BETWEEN) / last : raw;
    if (this.at === null) this.at = goal;
    const before = this.at;
    this.at += (goal - this.at) * (1 - Math.exp(-dt * 7));
    if (Math.abs(goal - this.at) < 0.00002) this.at = goal;
    const moving = Math.abs(this.at - before);
    if (moving > 1e-6) {
      this.dir = this.at > before ? 1 : -1;
      this.dirty = true;
    }
    const lx = this.look.x;
    const ly = this.look.y;
    this.look.x += (this.pointer.x - lx) * (1 - Math.exp(-dt * 3));
    this.look.y += (this.pointer.y - ly) * (1 - Math.exp(-dt * 3));
    if (Math.abs(this.look.x - lx) + Math.abs(this.look.y - ly) > 0.0004) this.dirty = true;

    let mix = 0;
    if (this.reel?.data) {
      const f = this.at * (this.reel.count - 1);
      const i = Math.floor(f);
      const j = Math.min(this.reel.count - 1, i + 1);
      this.reel.want(i, this.dir);
      const { frames } = this.reel;
      if (frames.has(i) && frames.has(j)) {
        this.a = frames.get(i);
        this.b = frames.get(j);
        mix = f - i;
        this.shown = f / BETWEEN;
      } else {
        const n = this.reel.nearest(Math.round(f));
        if (n !== null) {
          this.a = this.b = frames.get(n);
          this.shown = n / BETWEEN;
        }
      }
      const cut = Math.floor(f / BETWEEN);
      if (this.veils.data && cut < this.veils.count + MASK_GOP) this.veils.want(Math.min(cut, this.veils.count - 1), this.dir);
    } else if (this.tape && this.tape.v.readyState >= 1) {
      const { v } = this.tape;
      const time = this.at * Math.max(0, v.duration - 0.05);
      if (!v.seeking && Math.abs(v.currentTime - time) > 0.02) v.currentTime = time;
      if (this.tape.live) this.a = this.b = this.tape.tex;
    }
    if (this.pal?.step(dt)) this.dirty = true;
    const boxes = this.boxes();
    const word = this.place();
    const key = [...boxes, word || []].map((b) => b.join()).join("|");
    if (key !== this.key) {
      this.key = key;
      this.dirty = true;
    }
    if (!this.dirty || !this.a) return;
    this.dirty = false;
    this.draw(mix, boxes, word);
  }

  boxes() {
    const out = [];
    for (const { el, kind, hosts, r, fog } of this.panels) {
      if (out.length === MAX) break;
      const b = el.getBoundingClientRect();
      if (b.bottom < -120 || b.top > this.h + 120 || b.width < 2) continue;
      const alpha = hosts.reduce((v, h) => v * (intro.live ? +getComputedStyle(h).opacity : h.style.opacity === "" ? 1 : +h.style.opacity), +getComputedStyle(el).opacity);
      if (alpha < 0.01) continue;
      out.push([b.left + b.width / 2, b.top + b.height / 2, b.width / 2, b.height / 2, r, alpha, kind === 4 ? -fog : fog, kind === 2 ? -1 : kind === 3 ? -2 : Math.min(38, b.height * 0.3)]);
    }
    return out;
  }

  pass(program, target, w, h) {
    const { gl } = this;
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.viewport(0, 0, w, h);
    gl.useProgram(program.p);
  }

  bind(slot, tex, at) {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0 + slot);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(at, slot);
  }

  draw(mix, boxes = [], word = null) {
    const { gl, programs, full, small } = this;
    const view = this.w / this.h;
    const gated = Boolean(programs.gate) && intro.live;
    const zoom = 0.97 * (intro.live ? 0.76 + 0.24 * intro.push : 1);
    const fit = (view > this.aspect ? [1, this.aspect / view] : [view / this.aspect, 1]).map((v) => v * zoom);
    const shift = [(1 - fit[0] / zoom) * (this.focus[0] - 0.5) + this.look.x * 0.012, (1 - fit[1] / zoom) * (this.focus[1] - 0.5) + this.look.y * 0.012];
    this.pins.forEach(([el, x, y]) => {
      el.style.transform = `translate3d(${((x - 0.5 - shift[0]) / fit[0] + 0.5) * this.w}px, ${((y - 0.5 - shift[1]) / fit[1] + 0.5) * this.h}px, 0px)`;
    });
    const { at } = programs.blend;
    const scene = (t) => {
      this.pass(programs.blend, t.fbo, t.w, t.h);
      this.bind(0, this.a, at.a);
      this.bind(1, this.b, at.b);
      gl.uniform1f(at.k, mix);
      gl.uniform2f(at.fit, ...fit);
      gl.uniform2f(at.shift, ...shift);
      gl.uniform1f(at.ink, word ? word[4] : 0);
      this.bind(2, word ? this.word.tex : this.blank, at.word);
      this.bind(3, word ? this.front(Math.floor(this.shown)) : this.blank, at.ma);
      this.bind(4, word ? this.front(Math.ceil(this.shown)) : this.blank, at.mb);
      const worn = this.pal?.seen;
      gl.uniform1f(at.worn, worn ? worn.alpha : 0);
      this.bind(5, worn ? worn.a : this.blank, at.ha);
      this.bind(6, worn ? worn.b : this.blank, at.hb);
      if (worn) {
        gl.uniform4f(at.pal, worn.x, worn.y, worn.w, worn.h);
        gl.uniform2f(at.view, this.w, this.h);
        gl.uniform1f(at.spin, worn.mix);
        gl.uniform1f(at.roll, worn.roll);
      }
      if (word) {
        gl.uniform4f(at.box, word[0] / this.w, word[1] / this.h, word[2] / this.w, word[3] / this.h);
        gl.uniform1f(at.cover, this.cover);
        gl.uniform1f(at.veil, this.shown % 1);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    scene(full);
    if (boxes.length || gated) {
      scene(small[0]);
      const b = programs.blur;
      for (let i = 0; i < 4; i++) {
        const from = small[i % 2];
        const to = small[(i + 1) % 2];
        this.pass(b, to.fbo, to.w, to.h);
        this.bind(0, from.tex, b.at.a);
        gl.uniform2f(b.at.dir, i % 2 ? 0 : 1 / from.w, i % 2 ? 1 / from.h : 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    }
    const g = programs.glass;
    this.pass(g, null, this.canvas.width, this.canvas.height);
    this.bind(0, full.tex, g.at.scene);
    this.bind(1, small[0].tex, g.at.soft);
    gl.uniform2f(g.at.size, this.w, this.h);
    gl.uniform1i(g.at.count, boxes.length);
    gl.uniform3fv(g.at.tint, this.tint);
    if (boxes.length) {
      const box = new Float32Array(MAX * 4);
      const look = new Float32Array(MAX * 4);
      boxes.forEach((b, i) => {
        box.set(b.slice(0, 4), i * 4);
        look.set(b.slice(4), i * 4);
      });
      gl.uniform4fv(g.at.box, box);
      gl.uniform4fv(g.at.look, look);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!gated || intro.open >= 1) return;
    const d = programs.gate;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(d.p);
    this.bind(0, full.tex, d.at.scene);
    this.bind(1, small[0].tex, d.at.soft);
    gl.uniform2f(d.at.size, this.w, this.h);
    gl.uniform3fv(d.at.tint, this.tint);
    gl.uniform1f(d.at.comb, this.gate === "comb" ? 1 : 0);
    gl.uniform1f(d.at.cell, introCell(this.w, window.innerHeight, this.gate));
    gl.uniform2f(d.at.mid, this.w / 2, window.innerHeight / 2);
    gl.uniform3f(d.at.gate, intro.fill, intro.open, intro.time);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.disable(gl.BLEND);
  }

  destroy() {
    this.dead = true;
    this.reel?.destroy();
    this.veils?.destroy();
    this.pal?.destroy();
    this.tape?.v.removeAttribute("src");
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
  }
}
