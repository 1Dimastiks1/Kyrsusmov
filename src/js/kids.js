// =========================================================
// Paddington: бульбашки-літери, конфеті, зоряний слід, паралакс,
// стек карток, «дорога дня», полароїди, що перетягуються
// =========================================================
import { gsap, ScrollTrigger, initShared, initReveals, reduceMotion, isTouch } from "./shared.js";
import { initFx } from "./fx.js";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

gsap.registerPlugin(MotionPathPlugin);

const PALETTE = ["#d7263d", "#f39c27", "#2a5db0", "#ffc56b", "#5d8bd6", "#e2667e", "#1b2f5e"];
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[(Math.random() * arr.length) | 0];

// =========================================================
// FX-шар: конфеті та зірочки на весь екран
// =========================================================
const fx = (() => {
  const canvas = document.querySelector("[data-fx]");
  const ctx = canvas.getContext("2d");
  let parts = [];
  let running = false;
  let w, h, dpr;

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize);

  const star = (r) => {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const rr = i % 2 ? r * 0.45 : r;
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
  };

  const loop = () => {
    ctx.clearRect(0, 0, w, h);
    parts = parts.filter((p) => p.life > 0);
    for (const p of parts) {
      p.vy += p.g; p.vx *= p.drag; p.vy *= p.drag;
      p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= p.decay;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === "rect") {
        ctx.scale(1, Math.cos(p.rot * 3));
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      } else if (p.shape === "circle") {
        ctx.beginPath(); ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2); ctx.fill();
      } else star(p.size / 2);
      ctx.restore();
    }
    if (!parts.length) { gsap.ticker.remove(loop); running = false; ctx.clearRect(0, 0, w, h); }
  };
  const start = () => { if (!running) { running = true; gsap.ticker.add(loop); } };

  return {
    confetti(x, y, n = 60, power = 1) {
      if (reduceMotion) return;
      for (let i = 0; i < n; i++) {
        const a = rand(0, Math.PI * 2), s = rand(3, 10) * power;
        parts.push({
          x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - rand(2, 6) * power,
          g: 0.22, drag: 0.985, rot: rand(0, 6), vr: rand(-0.3, 0.3),
          size: rand(7, 14), color: pick(PALETTE), shape: pick(["rect", "rect", "circle", "star"]),
          life: 1.4, decay: rand(0.008, 0.014),
        });
      }
      start();
    },
    rain(n = 160) {
      if (reduceMotion) return;
      for (let i = 0; i < n; i++) {
        parts.push({
          x: rand(0, w), y: rand(-h * 0.6, -10), vx: rand(-1.5, 1.5), vy: rand(2, 5),
          g: 0.05, drag: 0.995, rot: rand(0, 6), vr: rand(-0.2, 0.2),
          size: rand(8, 15), color: pick(PALETTE), shape: pick(["rect", "circle", "star"]),
          life: 2.2, decay: 0.006,
        });
      }
      start();
    },
    sparkle(x, y) {
      parts.push({
        x, y, vx: rand(-0.8, 0.8), vy: rand(-0.6, 0.8), g: 0.03, drag: 0.97,
        rot: rand(0, 6), vr: rand(-0.1, 0.1), size: rand(6, 12), color: pick(PALETTE), shape: "star",
        life: 1, decay: 0.03,
      });
      start();
    },
  };
})();

initShared({
  onSuccess: (form) => {
    const r = form.getBoundingClientRect();
    fx.confetti(r.left + r.width / 2, r.top + r.height / 2, 120, 1.3);
    fx.rain(120);
    const ok = form.querySelector("[data-form-ok]");
    if (ok) { ok.hidden = false; gsap.fromTo(ok, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.8, ease: "elastic.out(1, 0.5)" }); }
  },
});

// ---------- Зоряний слід за курсором ----------
if (!isTouch && !reduceMotion) {
  let last = 0;
  window.addEventListener("pointermove", (e) => {
    const now = performance.now();
    if (now - last < 45) return;
    last = now;
    fx.sparkle(e.clientX, e.clientY);
  });
}

document.querySelectorAll("[data-confetti]").forEach((b) =>
  b.addEventListener("click", (e) => fx.confetti(e.clientX, e.clientY, 70)),
);

// =========================================================
// HERO
// =========================================================
function wavyTitle() {
  const title = document.querySelector("[data-wavy]");
  if (!title) return [];
  let i = 0;
  const chars = [];
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((word) => {
          if (!word) return;
          if (/^\s+$/.test(word)) { frag.append(" "); return; }
          const wEl = document.createElement("span");
          wEl.style.whiteSpace = "nowrap";
          wEl.style.display = "inline-block";
          [...word].forEach((c) => {
            const s = document.createElement("span");
            s.className = "wl";
            s.style.setProperty("--i", i++);
            s.textContent = c;
            chars.push(s);
            wEl.append(s);
          });
          frag.append(wEl);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(title);
  // кольорові літери в слові «англійською»
  return chars;
}

function heroIntro(chars) {
  initReveals();
  if (reduceMotion) return;
  const tl = gsap.timeline();
  tl.from(".hero__frame", { scale: 0.97, duration: 1.4, ease: "expo.out" })
    .from(".london__skyline", { yPercent: 12, opacity: 0, duration: 1.8, ease: "expo.out" }, 0)
    .from(".hero__banner-text", { letterSpacing: "0.4em", opacity: 0, duration: 1.6, ease: "expo.out" }, 0.1)
    .from(".hero__rule", { scaleX: 0, duration: 1.2, ease: "expo.out" }, 0.4)
    .from(".phonebox", { xPercent: -60, opacity: 0, duration: 1.4, ease: "expo.out" }, 0.2)
    .from(".lamp", { yPercent: 40, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.1 }, 0.3)
    .from(".bear", { yPercent: 40, opacity: 0, duration: 1.6, ease: "back.out(1.4)" }, 0.45)
    .from(".suitcase__tag", { rotate: -60, scale: 0, duration: 1.4, ease: "elastic.out(1, 0.45)" }, 1.1)
    .from(".hero__copy", { y: 60, opacity: 0, duration: 1.2, ease: "expo.out" }, 0.5)
    .from(chars, { yPercent: 110, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.02 }, 0.7)
    .from("[data-hero-in]", { y: 24, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.08 }, 0.9)
    .from("[data-hero-card]", { y: 60, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.1 }, 1)
    .from(".hdr__island", { y: -30, opacity: 0, duration: 1, ease: "expo.out" }, 0.3);
}

function heroParallax() {
  if (reduceMotion) return;
  const layers = [...document.querySelectorAll(".hero [data-depth]")];
  const setters = layers.map((el) => ({
    d: parseFloat(el.dataset.depth),
    x: gsap.quickTo(el, "x", { duration: 1.2, ease: "power3" }),
    y: gsap.quickTo(el, "y", { duration: 1.2, ease: "power3" }),
  }));
  if (!isTouch) {
    document.querySelector("[data-hero]").addEventListener("pointermove", (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      setters.forEach((s) => { s.x(-nx * 120 * s.d); s.y(-ny * 80 * s.d); });
    });
  }
  const st = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
  gsap.to(".london__skyline", { yPercent: 10, ease: "none", scrollTrigger: st });
  gsap.to(".hero__banner", { yPercent: 80, opacity: 0, ease: "none", scrollTrigger: st });
}

// ---------- Бульбашки з літерами ----------
function bubbles() {
  const canvas = document.querySelector("[data-bubbles]");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let w, h, dpr, list = [];
  const mouse = { x: -999, y: -999 };

  const make = (fromBottom) => {
    const r = rand(24, w < 700 ? 34 : 46);
    return {
      x: rand(w > 1100 ? w * 0.42 : r, w - r), y: fromBottom ? h * 0.75 + rand(0, 120) : rand(r, h * 0.65),
      r, vy: -rand(0.25, 0.7), vx: 0, phase: rand(0, Math.PI * 2),
      letter: letters[(Math.random() * 26) | 0], color: pick(PALETTE), scale: fromBottom ? 1 : 0,
    };
  };
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = w < 700 ? 5 : 7;
    list = Array.from({ length: n }, () => make(false));
    list.forEach((b, i) => gsap.to(b, { scale: 1, duration: 1.2, delay: 0.6 + i * 0.06, ease: "elastic.out(1, 0.5)" }));
  };
  resize();
  window.addEventListener("resize", resize);

  const hit = (x, y) => list.find((b) => Math.hypot(b.x - x, b.y - y) < b.r * b.scale);
  const local = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

  canvas.addEventListener("pointermove", (e) => {
    [mouse.x, mouse.y] = local(e);
    canvas.style.cursor = hit(mouse.x, mouse.y) ? "pointer" : "default";
  });
  canvas.addEventListener("pointerleave", () => { mouse.x = mouse.y = -999; });
  canvas.addEventListener("pointerdown", (e) => {
    const [x, y] = local(e);
    const b = hit(x, y);
    if (!b) { fx.confetti(e.clientX, e.clientY, 14, 0.5); return; }
    fx.confetti(e.clientX, e.clientY, 50, 0.9);
    gsap.to(b, {
      scale: 1.5, duration: 0.12, ease: "power2.out",
      onComplete: () => { Object.assign(b, make(true)); },
    });
  });

  let visible = true;
  new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(canvas);

  const draw = (b, t) => {
    const s = b.scale;
    if (s <= 0.01) return;
    const r = b.r * s;
    const wob = Math.sin(t * 2 + b.phase) * 0.06;
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.scale(1 + wob, 1 - wob);
    // мильна бульбашка: прозора середина, райдужний обідок, відблиск
    const g = ctx.createRadialGradient(0, 0, r * 0.55, 0, 0, r);
    g.addColorStop(0, "rgba(255,255,255,0.06)");
    g.addColorStop(0.75, "rgba(255,255,255,0.18)");
    g.addColorStop(0.92, b.color + "66");
    g.addColorStop(1, "rgba(255,255,255,0.85)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    const rim = ctx.createLinearGradient(-r, -r, r, r);
    rim.addColorStop(0, "rgba(255,197,107,.9)"); rim.addColorStop(0.5, "rgba(93,139,214,.7)"); rim.addColorStop(1, "rgba(226,102,126,.8)");
    ctx.strokeStyle = rim; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, 0, r - 0.7, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.9)";
    ctx.beginPath(); ctx.ellipse(-r * 0.42, -r * 0.42, r * 0.2, r * 0.1, -0.75, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.42, r * 0.38, r * 0.05, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = b.color;
    ctx.font = `italic 600 ${r * 1.15}px "Playfair Display", Georgia, serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(b.letter, 0, r * 0.04);
    ctx.restore();
  };

  gsap.ticker.add((time) => {
    if (!visible) return;
    ctx.clearRect(0, 0, w, h);
    for (const b of list) {
      if (!reduceMotion) {
        const dx = b.x - mouse.x, dy = b.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 140 && d > 0) { b.vx += (dx / d) * 0.25; b.y += (dy / d) * 0.6; }
        b.vx *= 0.94;
        b.x += b.vx + Math.sin(time + b.phase) * 0.35;
        b.y += b.vy;
        if (b.y < -b.r * 2) Object.assign(b, make(true));
        b.x = Math.max(w > 1100 ? w * 0.4 : b.r, Math.min(w - b.r, b.x));
      }
      draw(b, time);
    }
  });
}


// =========================================================
// ЛОНДОН: дощ, годинник Біг-Бена, автобус на «дорозі дня»
// =========================================================
function rain() {
  const canvas = document.querySelector("[data-rain]");
  if (!canvas || reduceMotion) return;
  const ctx = canvas.getContext("2d");
  let w, h, dpr, drops = [], splashes = [];
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drops = Array.from({ length: Math.round(w / 9) }, () => ({ x: rand(0, w), y: rand(-h, h), l: rand(10, 22), v: rand(7, 12), a: rand(0.15, 0.4) }));
  };
  resize();
  window.addEventListener("resize", resize);
  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);
  const ground = () => h * 0.82;
  gsap.ticker.add(() => {
    if (!visible) return;
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round";
    for (const d of drops) {
      d.y += d.v; d.x -= d.v * 0.18;
      const limit = ground() + rand(0, h * 0.18);
      if (d.y > limit) {
        if (Math.random() < 0.35) splashes.push({ x: d.x, y: d.y, r: 1, a: 0.5 });
        d.y = rand(-60, -10); d.x = rand(0, w * 1.15);
      }
      ctx.strokeStyle = `rgba(255,250,240,${d.a})`;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.l * 0.18, d.y - d.l); ctx.stroke();
    }
    splashes = splashes.filter((s) => s.a > 0.02);
    for (const s of splashes) {
      s.r += 0.6; s.a *= 0.92;
      ctx.strokeStyle = `rgba(255,240,210,${s.a})`;
      ctx.beginPath(); ctx.ellipse(s.x, s.y, s.r * 2, s.r * 0.6, 0, 0, Math.PI * 2); ctx.stroke();
    }
  });
}

function bigBen() {
  const hEl = document.querySelector("[data-bb-h]");
  const mEl = document.querySelector("[data-bb-m]");
  if (!hEl || !mEl) return;
  const set = () => {
    const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/London" }));
    const m = now.getMinutes(), hr = now.getHours() % 12;
    mEl.style.transform = `rotate(${m * 6}deg)`;
    hEl.style.transform = `rotate(${hr * 30 + m * 0.5}deg)`;
  };
  set();
  setInterval(set, 30000);
}

function dayClock() {
  const wrap = document.querySelector("[data-road]");
  const hEl = document.querySelector("[data-clock-h]");
  const mEl = document.querySelector("[data-clock-m]");
  const label = document.querySelector("[data-clock-label]");
  if (!wrap || !hEl) return;
  const set = (p) => {
    const total = 9 * 60 + p * 4 * 60; // 9:00 → 13:00
    const hh = Math.floor(total / 60), mm = Math.floor(total % 60);
    mEl.style.transform = `rotate(${(total % 60) * 6}deg)`;
    hEl.style.transform = `rotate(${((total / 60) % 12) * 30}deg)`;
    label.textContent = `${String(hh).padStart(2, "0")}:${String(Math.floor(mm / 5) * 5).padStart(2, "0")}`;
  };
  set(0);
  ScrollTrigger.create({ trigger: wrap, start: "top 60%", end: "bottom 60%", onUpdate: (self) => set(self.progress) });
}

// =========================================================
// СЕКЦІЇ
// =========================================================
function highlights() {
  document.querySelectorAll(".title .hl").forEach((hl) => {
    hl.dataset.hl = "";
    ScrollTrigger.create({ trigger: hl, start: "top 85%", once: true, onEnter: () => setTimeout(() => hl.classList.add("is-on"), 400) });
  });
}

function stack() {
  const cards = [...document.querySelectorAll(".stack__card")];
  cards.forEach((c, i) => c.style.setProperty("--i", i));
  if (reduceMotion) return;
  const mm = gsap.matchMedia();
  mm.add("(min-width: 861px)", () => {
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      if (!next) return;
      gsap.to(card, {
        scale: 0.92, filter: "brightness(0.92)", ease: "none",
        scrollTrigger: { trigger: next, start: "top 90%", end: "top 20%", scrub: true },
      });
    });
    cards.forEach((card) => {
      gsap.from(card.querySelector(".stack__img img"), {
        scale: 1.4, ease: "none",
        scrollTrigger: { trigger: card, start: "top bottom", end: "top 30%", scrub: true },
      });
    });
  });
}

function tilt() {
  if (isTouch || reduceMotion) return;
  document.querySelectorAll("[data-tilt]").forEach((el) => {
    gsap.set(el, { transformPerspective: 900 });
    const rx = gsap.quickTo(el, "rotateX", { duration: 0.6, ease: "power3" });
    const ry = gsap.quickTo(el, "rotateY", { duration: 0.6, ease: "power3" });
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 14);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 14);
    });
    el.addEventListener("pointerleave", () => { rx(0); ry(0); });
  });
}

function road() {
  const wrap = document.querySelector("[data-road]");
  const path = document.querySelector("[data-road-path]");
  const ball = document.querySelector("[data-road-ball]");
  if (!wrap || !path) return;
  const stops = [...wrap.querySelectorAll(".stop")];

  if (reduceMotion) { stops.forEach((s) => s.classList.add("is-on")); return; }

  const mm = gsap.matchMedia();
  mm.add("(min-width: 761px)", () => {
    path.setAttribute("pathLength", "1");
    gsap.set(path, { strokeDasharray: 1, strokeDashoffset: 1 });
    const st = { trigger: wrap, start: "top 60%", end: "bottom 60%", scrub: 0.6 };
    gsap.to(path, { strokeDashoffset: 0, ease: "none", scrollTrigger: st });
    let lastX = 0;
    gsap.to(ball, {
      ease: "none",
      motionPath: { path, align: path, alignOrigin: [0.5, 0.5], autoRotate: false },
      scrollTrigger: { ...st, invalidateOnRefresh: true },
      onUpdate() {
        const x = gsap.getProperty(ball, "x");
        if (Math.abs(x - lastX) > 0.5) ball.classList.toggle("is-left", x < lastX);
        lastX = x;
      },
    });
  });

  stops.forEach((s) =>
    ScrollTrigger.create({
      trigger: s, start: "top 62%", end: "bottom 30%",
      onToggle: (self) => s.classList.toggle("is-on", self.isActive),
    }),
  );
}

function board() {
  const boardEl = document.querySelector("[data-board]");
  if (!boardEl) return;
  const items = [...boardEl.querySelectorAll(".polaroid")];
  let z = 10;
  if (!reduceMotion) {
    gsap.from(items, {
      y: -200, opacity: 0, rotate: () => rand(-40, 40), duration: 1.2, ease: "bounce.out", stagger: 0.08,
      scrollTrigger: { trigger: boardEl, start: "top 75%", once: true },
    });
  }
  const mq = window.matchMedia("(min-width: 761px)");
  items.forEach((el) => {
    let sx, sy, ox, oy, dragging = false;
    el.addEventListener("pointerdown", (e) => {
      if (!mq.matches) return;
      dragging = true;
      el.setPointerCapture(e.pointerId);
      el.classList.add("is-drag");
      el.style.zIndex = ++z;
      sx = e.clientX; sy = e.clientY;
      ox = el.offsetLeft; oy = el.offsetTop;
      gsap.to(el, { rotate: 0, duration: 0.3 });
    });
    el.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const maxX = boardEl.clientWidth - el.offsetWidth;
      const maxY = boardEl.clientHeight - el.offsetHeight;
      el.style.left = `${Math.max(-20, Math.min(maxX + 20, ox + e.clientX - sx))}px`;
      el.style.top = `${Math.max(-20, Math.min(maxY + 20, oy + e.clientY - sy))}px`;
    });
    const end = (e) => {
      if (!dragging) return;
      dragging = false;
      el.classList.remove("is-drag");
      gsap.to(el, { rotate: rand(-10, 10), duration: 0.9, ease: "elastic.out(1, 0.4)" });
      if (Math.hypot(e.clientX - sx, e.clientY - sy) < 4) fx.confetti(e.clientX, e.clientY, 18, 0.6);
    };
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
  });
}

function prices() {
  document.querySelectorAll("[data-price]").forEach((el) => {
    const end = +el.dataset.price;
    if (reduceMotion) return;
    const o = { v: 0 };
    ScrollTrigger.create({
      trigger: el, start: "top 85%", once: true,
      onEnter: () => gsap.to(o, {
        v: end, duration: 1.6, ease: "expo.out",
        onUpdate: () => (el.textContent = Math.round(o.v).toLocaleString("uk-UA").replace(/,/g, " ")),
      }),
    });
  });
}

function perksPop() {
  if (reduceMotion) return;
  document.querySelectorAll(".perk").forEach((p) =>
    p.addEventListener("pointerenter", () => {
      const r = p.querySelector(".perk__icon").getBoundingClientRect();
      fx.confetti(r.left + r.width / 2, r.top + r.height / 2, 10, 0.4);
    }),
  );
}

// ---------- Flip-картки зі словами + вимова (en-GB) ----------
function words() {
  const say = (text) => {
    if (!("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-GB"; u.rate = 0.85; u.pitch = 1.1;
    const v = speechSynthesis.getVoices().find((x) => x.lang === "en-GB");
    if (v) u.voice = v;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  };
  document.querySelectorAll(".word").forEach((w) => {
    w.addEventListener("click", (e) => {
      const s = e.target.closest("[data-say]");
      if (s) { say(s.dataset.say); return; }
      w.classList.toggle("is-flipped");
      if (w.classList.contains("is-flipped")) say(w.querySelector(".word__face--front b").textContent);
      const r = w.getBoundingClientRect();
      fx.confetti(r.left + r.width / 2, r.top + r.height / 3, 14, 0.5);
    });
  });
}

// ---------- Квитки: лінія маршруту ----------
function joinLine() {
  const fill = document.querySelector("[data-join-fill]");
  if (!fill || reduceMotion) { if (fill) fill.style.transform = "scaleX(1)"; return; }
  gsap.to(fill, { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".join__grid", start: "top 85%", end: "bottom 60%", scrub: 0.4 } });
  gsap.from(".ticket", { y: 60, rotate: (i) => (i % 2 ? 4 : -4), opacity: 0, duration: 1, ease: "expo.out", stagger: 0.12, clearProps: "transform,opacity", scrollTrigger: { trigger: ".join__grid", start: "top 85%", once: true } });
}

heroIntro(wavyTitle());
heroParallax();
bubbles();
rain();
bigBen();
dayClock();
highlights();
stack();
tilt();
road();
board();
prices();
perksPop();
words();
joinLine();
initFx();

window.addEventListener("load", () => ScrollTrigger.refresh());
