import { above, BETWEEN, clamp } from "./kit.js";

const TURN = 0.92;
const NUDGE = 0.18;

export default class Pal {
  constructor({ reel, still, gop, engine, calmly }) {
    Object.assign(this, { still, engine, calmly });
    this.source = reel;
    this.gop = gop;
    this.seen = null;
    this.at = null;
    this.calm = 0;
    this.time = 0;
    this.dir = 1;
  }

  measure() {
    this.el = document.querySelector("[data-pal]");
    if (!this.el) return;
    this.hosts = above(this.el);
    this.home = this.el.parentElement;
  }

  load() {
    const img = new Image();
    img.src = this.still;
    img.decode().then(() => {
      if (!this.engine.dead) this.flat = this.engine.texture(img);
    }).catch(() => {});
    this.reel = this.engine.film(this.source, this.gop);
    this.reel.load().catch(() => {});
  }

  hide() {
    const was = this.seen !== null;
    this.seen = null;
    this.at = null;
    if (was) this.reel?.drop();
    return was;
  }

  step(dt) {
    const { el, engine, reel } = this;
    if (!el || !this.flat) return false;
    const b = el.getBoundingClientRect();
    const over = b.height * 0.2;
    const alpha = this.hosts.reduce((v, h) => v * (h.style.opacity === "" ? 1 : +h.style.opacity), 1);
    if (b.bottom < -over || b.top > engine.h + over || b.width < 2 || alpha < 0.01) return this.hide();

    const host = this.home.getBoundingClientRect();
    const raw = clamp((engine.h - host.top) / (engine.h + host.height));
    const goal = clamp(0.5 + (raw - 0.5) * TURN + (Number(el.dataset.pal) - 0.5) * NUDGE);
    this.calm = goal === this.goal ? this.calm + dt : 0;
    this.goal = goal;
    const last = reel.count ? reel.count - 1 : 0;
    const rest = last && this.calm > 0.16 ? (Math.round((goal * last) / BETWEEN) * BETWEEN) / last : goal;
    if (this.at === null) this.at = rest;
    const before = this.at;
    this.at += (rest - this.at) * (1 - Math.exp(-dt * 5));
    if (Math.abs(rest - this.at) < 0.0001) this.at = rest;
    if (this.at !== before) this.dir = this.at > before ? 1 : -1;

    let pair = [this.flat, this.flat, 0];
    if (reel.data) {
      const f = this.at * last;
      const i = Math.floor(f);
      const j = Math.min(last, i + 1);
      reel.want(i, this.dir);
      if (reel.has(i) && reel.has(j)) pair = [reel.frames.get(i), reel.frames.get(j), f - i];
      else {
        const n = reel.nearest(Math.round(f));
        if (n !== null) pair = [reel.frames.get(n), reel.frames.get(n), 0];
      }
    }

    if (!this.calmly) this.time += dt;
    const { look } = engine;
    const next = {
      a: pair[0],
      b: pair[1],
      mix: pair[2],
      alpha,
      x: b.left + b.width / 2 - look.x * 22 + Math.cos(this.time * 0.5) * b.width * 0.006,
      y: b.top + b.height / 2 - look.y * 14 + Math.sin(this.time * 0.8) * b.height * 0.016,
      w: b.width,
      h: b.height,
      roll: Math.sin(this.time * 0.6) * 0.022 + look.x * 0.03,
    };
    const was = this.seen;
    const moved = !was || Object.keys(next).some((k) => next[k] !== was[k]);
    this.seen = next;
    return moved;
  }

  destroy() {
    this.seen = null;
    this.reel?.destroy();
  }
}
