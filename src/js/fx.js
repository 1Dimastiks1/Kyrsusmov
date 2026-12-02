// =========================================================
// Візуальні ефекти в дусі 21st.dev / Magic UI, переписані на ванільний JS:
// анімована навігація, кільце прогресу, hyper-text, ripple, meteors,
// border beam, sparkles, velocity-marquee, tilt + glare, dock, spotlight,
// інтерактивний напис і футер-«завіса».
// =========================================================
import { gsap, ScrollTrigger, reduceMotion, isTouch, scrollToTarget } from "./shared.js";

const rand = (a, b) => a + Math.random() * (b - a);

// ---------- Навігація з «пігулкою», що їздить + scroll-spy ----------
function navPill() {
  const nav = document.querySelector("[data-nav]");
  const pill = nav?.querySelector("[data-nav-pill]");
  if (!nav || !pill) return;
  const links = [...nav.querySelectorAll("a")];
  let active = null;
  const moveTo = (a) => {
    if (!a) { pill.style.opacity = "0"; return; }
    pill.style.opacity = "1";
    pill.style.width = `${a.offsetWidth}px`;
    pill.style.transform = `translateX(${a.offsetLeft - 4}px)`;
  };
  links.forEach((a) => {
    a.addEventListener("pointerenter", () => moveTo(a));
    const target = document.querySelector(a.getAttribute("href"));
    if (!target) return;
    ScrollTrigger.create({
      trigger: target, start: "top 45%", end: "bottom 45%",
      onToggle: (self) => {
        if (self.isActive) { active = a; links.forEach((l) => l.classList.toggle("is-active", l === a)); moveTo(a); }
        else if (active === a) { active = null; a.classList.remove("is-active"); moveTo(null); }
      },
    });
  });
  nav.addEventListener("pointerleave", () => moveTo(active));
  window.addEventListener("resize", () => moveTo(active));
}

// ---------- Кільце прогресу навколо логотипа ----------
function progressRing() {
  const ring = document.querySelector("[data-progress-ring]");
  if (!ring) return;
  gsap.to(ring, { strokeDashoffset: 0, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });
}

// ---------- Меню: оверлей + Escape ----------
function menuExtras() {
  const overlay = document.createElement("div");
  overlay.className = "menu-overlay";
  document.body.append(overlay);
  const close = () => {
    if (!document.body.classList.contains("menu-open")) return;
    document.querySelector("[data-burger]")?.click();
  };
  overlay.addEventListener("click", close);
  document.addEventListener("keydown", (e) => e.key === "Escape" && close());
  document.querySelectorAll(".hdr__panel a, .hdr__panel button").forEach((el) => el.addEventListener("click", () => {
    if (document.body.classList.contains("menu-open")) setTimeout(close, 10);
  }));
}

// ---------- Hyper text: скремблінг літер при наведенні ----------
function scramble() {
  if (reduceMotion) return;
  const pool = "АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЮЯ";
  document.querySelectorAll("[data-scramble]").forEach((el) => {
    const original = el.textContent;
    let raf = 0;
    el.addEventListener("pointerenter", () => {
      cancelAnimationFrame(raf);
      const start = performance.now();
      const dur = 420;
      const step = (now) => {
        const p = Math.min(1, (now - start) / dur);
        const reveal = Math.floor(p * original.length);
        el.textContent = [...original].map((c, i) => (i < reveal || c === " " ? c : pool[(Math.random() * pool.length) | 0].toLowerCase())).join("");
        if (p < 1) raf = requestAnimationFrame(step);
        else el.textContent = original;
      };
      raf = requestAnimationFrame(step);
    });
  });
}

// ---------- Ripple на кнопках ----------
function ripple() {
  if (reduceMotion) return;
  document.addEventListener("pointerdown", (e) => {
    const host = e.target.closest(".pill-btn, .btn, .card__link, .age__btn, .kids-promo__go, .tabs button");
    if (!host) return;
    const r = host.getBoundingClientRect();
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    host.style.overflow = "hidden";
    const size = Math.max(r.width, r.height) * 2.2;
    const dot = document.createElement("span");
    dot.className = "ripple";
    Object.assign(dot.style, { width: `${size}px`, height: `${size}px`, left: `${e.clientX - r.left - size / 2}px`, top: `${e.clientY - r.top - size / 2}px` });
    host.append(dot);
    setTimeout(() => dot.remove(), 750);
  });
}

// Шар для фонових ефектів усередині секції: контент лишається поверх
function fxLayer(host) {
  let layer = host.querySelector(":scope > .fx-layer");
  if (layer) return layer;
  if (getComputedStyle(host).position === "static") host.style.position = "relative";
  host.style.isolation = "isolate";
  [...host.children].forEach((c) => {
    const cs = getComputedStyle(c);
    if (cs.position === "static") c.style.position = "relative";
    if (cs.zIndex === "auto") c.style.zIndex = "1";
  });
  layer = document.createElement("div");
  layer.className = "fx-layer";
  layer.setAttribute("aria-hidden", "true");
  host.prepend(layer);
  return layer;
}

// ---------- Meteors ----------
function meteors() {
  if (reduceMotion) return;
  document.querySelectorAll("[data-meteors]").forEach((host) => {
    const box = host.classList.contains("ftr__meteors") ? host : fxLayer(host);
    const n = +host.dataset.meteors || 12;
    for (let i = 0; i < n; i++) {
      const m = document.createElement("span");
      m.className = "meteor";
      m.style.left = `${rand(-10, 110)}%`;
      m.style.animationDelay = `${rand(0, 8).toFixed(2)}s`;
      m.style.animationDuration = `${rand(3, 9).toFixed(2)}s`;
      box.append(m);
    }
  });
}

// ---------- Border beam ----------
function beams() {
  document.querySelectorAll("[data-beam]").forEach((el) => {
    if (getComputedStyle(el).position === "static") el.style.position = "relative";
    const b = document.createElement("i");
    b.className = "beam";
    b.setAttribute("aria-hidden", "true");
    if (el.dataset.beam) {
      const [c1, c2] = el.dataset.beam.split(",");
      b.style.setProperty("--beam-1", c1);
      if (c2) b.style.setProperty("--beam-2", c2);
    }
    el.append(b);
  });
}

// ---------- Sparkles навколо акцентних слів ----------
function sparkles() {
  if (reduceMotion) return;
  const star = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0z"/></svg>';
  document.querySelectorAll("[data-sparkles]").forEach((el) => {
    if (getComputedStyle(el).position === "static") el.style.position = "relative";
    const n = +el.dataset.sparkles || 5;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.className = "sparkle";
      s.innerHTML = star;
      s.setAttribute("aria-hidden", "true");
      const place = () => {
        s.style.left = `${rand(-6, 100)}%`;
        s.style.top = `${rand(-30, 90)}%`;
        const sz = rand(8, 18);
        s.style.width = s.style.height = `${sz}px`;
      };
      place();
      s.style.animationDelay = `${rand(0, 1.8).toFixed(2)}s`;
      s.addEventListener("animationiteration", place);
      el.append(s);
    }
  });
}

// ---------- Velocity marquee: швидкість і нахил залежать від скролу ----------
function velocityMarquee() {
  if (reduceMotion) return;
  document.querySelectorAll(".marquee__track, .ticker__track").forEach((track) => {
    track.style.animation = "none";
    const tween = gsap.to(track, { xPercent: -50, ease: "none", duration: 38, repeat: -1 });
    tween.totalTime(tween.duration() * 200);
    const skew = gsap.quickTo(track, "skewX", { duration: 0.5, ease: "power3" });
    let dir = 1;
    ScrollTrigger.create({
      trigger: track, start: "top bottom", end: "bottom top",
      onUpdate(self) {
        const v = self.getVelocity();
        dir = self.direction;
        const boost = Math.min(Math.abs(v) / 260, 7);
        gsap.to(tween, { timeScale: dir * (1 + boost), duration: 0.25, overwrite: true });
        gsap.to(tween, { timeScale: dir, duration: 1.4, delay: 0.25, ease: "power2.out" });
        skew(gsap.utils.clamp(-10, 10, v / -220));
        clearTimeout(track._t);
        track._t = setTimeout(() => skew(0), 120);
      },
    });
  });
}

// ---------- 3D-нахил + відблиск ----------
function glare() {
  document.querySelectorAll("[data-glare]").forEach((el) => {
    if (getComputedStyle(el).position === "static") el.style.position = "relative";
    const g = document.createElement("i");
    g.className = "glare";
    g.setAttribute("aria-hidden", "true");
    el.append(g);
    if (isTouch || reduceMotion) return;
    const tilt = !el.hasAttribute("data-tilt");
    let rx, ry;
    if (tilt) {
      gsap.set(el, { transformPerspective: 1000 });
      rx = gsap.quickTo(el, "rotateX", { duration: 0.6, ease: "power3" });
      ry = gsap.quickTo(el, "rotateY", { duration: 0.6, ease: "power3" });
    }
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.style.setProperty("--gx", `${px * 100}%`);
      el.style.setProperty("--gy", `${py * 100}%`);
      if (tilt) { ry((px - 0.5) * 8); rx(-(py - 0.5) * 8); }
    });
    el.addEventListener("pointerleave", () => { if (tilt) { rx(0); ry(0); } });
  });
}

// ---------- Spotlight у темних секціях ----------
function spotlight() {
  if (isTouch) return;
  document.querySelectorAll("[data-spot]").forEach((sec) => {
    const s = document.createElement("i");
    s.className = "spot";
    fxLayer(sec).append(s);
    sec.addEventListener("pointermove", (e) => {
      const r = sec.getBoundingClientRect();
      sec.style.setProperty("--mx", `${e.clientX - r.left}px`);
      sec.style.setProperty("--my", `${e.clientY - r.top}px`);
    });
  });
}

// ---------- Dock: збільшення іконок як у macOS ----------
function dock() {
  if (isTouch || reduceMotion) return;
  document.querySelectorAll("[data-dock]").forEach((d) => {
    const items = [...d.children].map((el) => ({
      el, s: gsap.quickTo(el, "scale", { duration: 0.35, ease: "power3" }), y: gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" }),
    }));
    d.addEventListener("pointermove", (e) => {
      items.forEach(({ el, s, y }) => {
        const r = el.getBoundingClientRect();
        const dist = Math.abs(e.clientX - (r.left + r.width / 2));
        const k = Math.max(0, 1 - dist / 110);
        s(1 + k * 0.55); y(-k * 10);
      });
    });
    d.addEventListener("pointerleave", () => items.forEach(({ s, y }) => { s(1); y(0); }));
  });
}

// ---------- Великий напис: літери реагують на курсор ----------
function letters() {
  document.querySelectorAll("[data-letters]").forEach((word) => {
    const text = word.textContent;
    word.textContent = "";
    const spans = [...text].map((c) => {
      const s = document.createElement("span");
      s.className = "ltr";
      s.textContent = c === " " ? " " : c;
      word.append(s);
      return s;
    });
    if (reduceMotion) return;
    gsap.from(spans, {
      yPercent: 100, opacity: 0, rotate: 8, duration: 1.2, ease: "expo.out", stagger: 0.04,
      scrollTrigger: { trigger: word, start: "top 98%", once: true },
    });
    if (isTouch) return;
    const setters = spans.map((s) => gsap.quickTo(s, "y", { duration: 0.6, ease: "power3" }));
    const host = word.closest("[data-footer]") || word;
    host.addEventListener("pointermove", (e) => {
      spans.forEach((s, i) => {
        const r = s.getBoundingClientRect();
        const dx = Math.abs(e.clientX - (r.left + r.width / 2));
        const k = Math.max(0, 1 - dx / 220);
        setters[i](-k * k * 34);
      });
    });
    host.addEventListener("pointerleave", () => setters.forEach((f) => f(0)));
  });
}

// ---------- Футер-«завіса» ----------
function footerReveal() {
  const f = document.querySelector("[data-footer]");
  const inner = f?.querySelector(".ftr__inner");
  if (!f || !inner) return;
  const fit = () => {
    f.classList.remove("is-static");
    const h = inner.offsetHeight;
    const tooTall = h + 28 > window.innerHeight || window.innerWidth < 760 || reduceMotion;
    f.classList.toggle("is-static", tooTall);
    f.style.setProperty("--fh", tooTall ? "auto" : `${h + 14}px`);
    ScrollTrigger.refresh();
  };
  fit();
  window.addEventListener("resize", () => { clearTimeout(f._t); f._t = setTimeout(fit, 150); });
  document.fonts?.ready.then(fit);
  document.querySelectorAll("[data-to-top]").forEach((b) => b.addEventListener("click", () => scrollToTarget(document.body)));
}

// ---------- Живий годинник ----------
function clocks() {
  const fmt = (tz) => new Date().toLocaleTimeString("uk-UA", { timeZone: tz, hour: "2-digit", minute: "2-digit" });
  const tick = () => {
    document.querySelectorAll("[data-kyiv-clock]").forEach((el) => (el.textContent = fmt("Europe/Kyiv")));
    document.querySelectorAll("[data-london-clock]").forEach((el) => (el.textContent = fmt("Europe/London")));
  };
  tick();
  setInterval(tick, 20000);
}

export function initFx() {
  navPill();
  progressRing();
  menuExtras();
  scramble();
  ripple();
  meteors();
  beams();
  sparkles();
  velocityMarquee();
  glare();
  spotlight();
  dock();
  letters();
  footerReveal();
  clocks();
}
