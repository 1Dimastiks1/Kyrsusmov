// =========================================================
// Головна сторінка: прелоадер, hero-canvas, горизонтальний скрол…
// =========================================================
import { gsap, ScrollTrigger, initShared, initReveals, reduceMotion, isTouch } from "./shared.js";
import { initFx } from "./fx.js";

initShared();

// ---------- Прелоадер + інтро ----------
function intro() {
  const pre = document.querySelector("[data-preloader]");
  const lines = document.querySelectorAll(".hero__line");
  const fades = document.querySelectorAll("[data-hero-fade]");

  const heroIn = () => {
    const tl = gsap.timeline();
    tl.from(".hero__frame", { scale: 0.96, borderRadius: 60, duration: 1.4, ease: "expo.out" })
      .from("[data-hero-word]", { yPercent: 40, opacity: 0, letterSpacing: "0.2em", duration: 1.8, ease: "expo.out" }, 0)
      .from("[data-hero-figure]", { y: 80, opacity: 0, duration: 1.6, ease: "expo.out" }, 0.15)
      .from(lines, { yPercent: 115, duration: 1.3, ease: "expo.out", stagger: 0.12 }, 0.35)
      .from(fades, { y: 30, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.07 }, 0.55)
      .from("[data-hero-card]", { y: 60, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.1 }, 0.6)
      .from(".hdr__island", { y: -30, opacity: 0, duration: 1, ease: "expo.out" }, 0.4);
    return tl;
  };

  if (!pre || reduceMotion) { pre?.remove(); initReveals(); return; }

  const words = pre.querySelectorAll(".preloader__words span");
  const count = pre.querySelector("[data-count]");
  const tl = gsap.timeline({ onComplete: () => pre.remove() });
  const step = 0.2;
  words.forEach((w, i) => {
    if (i === 0) return;
    tl.to(words[i - 1], { opacity: 0, yPercent: -40, duration: step * 0.6, ease: "power2.in" }, i * step)
      .fromTo(w, { opacity: 0, yPercent: 40 }, { opacity: 1, yPercent: 0, duration: step * 0.6, ease: "power2.out" }, i * step + step * 0.35);
  });
  const counter = { v: 0 };
  tl.to(counter, { v: 100, duration: words.length * step, ease: "power1.inOut", onUpdate: () => (count.textContent = Math.round(counter.v)) }, 0);
  tl.to(pre, { clipPath: "inset(0 0 100% 0)", duration: 1, ease: "expo.inOut" }, "+=0.15");
  tl.add(() => initReveals(), "-=0.6");
  tl.add(heroIn(), "-=0.55");
}

// ---------- Hero canvas: «сузір'я мов» ----------
function heroCanvas() {
  const canvas = document.querySelector("[data-hero-canvas]");
  if (!canvas || reduceMotion) return;
  const ctx = canvas.getContext("2d");
  const words = ["Hello", "Hallo", "Cześć", "Ciao", "Hola", "你好", "Bonjour", "Привіт", "Danke", "Grazie", "Thanks", "Dziękuję"];
  let w, h, dpr, points = [];
  const mouse = { x: -9999, y: -9999 };

  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(90, (w * h) / 16000));
    points = Array.from({ length: n }, (_, i) => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() * 1.6 + 0.6,
      word: i < words.length ? words[i] : null,
    }));
  };
  resize();
  window.addEventListener("resize", resize);
  canvas.parentElement.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  canvas.parentElement.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });

  let visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);

  const LINK = 140;
  const tick = () => {
    if (!visible) return;
    ctx.clearRect(0, 0, w, h);
    for (const p of points) {
      const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy);
      if (d < 200) { p.vx += (dx / d) * 0.012; p.vy += (dy / d) * 0.012; }
      p.vx *= 0.985; p.vy *= 0.985;
      p.vx += (Math.random() - 0.5) * 0.01; p.vy += (Math.random() - 0.5) * 0.01;
      p.x += p.vx; p.y += p.vy;
      if (p.x < -40) p.x = w + 40; if (p.x > w + 40) p.x = -40;
      if (p.y < -40) p.y = h + 40; if (p.y > h + 40) p.y = -40;
    }
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        const a = points[i], b = points[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK) {
          ctx.strokeStyle = `rgba(255,255,255,${(1 - d / LINK) * 0.45})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    ctx.font = 'italic 500 18px "Cormorant Garamond", serif';
    for (const p of points) {
      const md = Math.hypot(mouse.x - p.x, mouse.y - p.y);
      const glow = md < 220 ? 1 - md / 220 : 0;
      if (p.word) {
        ctx.fillStyle = `rgba(255,255,255,${0.35 + glow * 0.65})`;
        ctx.fillText(p.word, p.x + 8, p.y + 5);
        ctx.fillStyle = `rgba(31,107,255,${0.45 + glow * 0.55})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = `rgba(255,255,255,${0.5 + glow * 0.5})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
    }
  };
  gsap.ticker.add(tick);

  // паралакс hero при скролі
  const st = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
  gsap.to("[data-hero-word]", { yPercent: 30, ease: "none", scrollTrigger: st });
  gsap.to("[data-hero-figure]", { yPercent: 8, scale: 1.04, ease: "none", scrollTrigger: st });
  gsap.to(".hero__copy", { y: -60, opacity: 0.3, ease: "none", scrollTrigger: st });
  if (!isTouch) {
    const fx = gsap.quickTo("[data-hero-figure]", "x", { duration: 1.2, ease: "power3" });
    const wx = gsap.quickTo("[data-hero-word]", "x", { duration: 1.6, ease: "power3" });
    document.querySelector(".hero__frame").addEventListener("pointermove", (e) => {
      const k = e.clientX / window.innerWidth - 0.5;
      fx(k * 24); wx(k * -40);
    });
  }
}

// ---------- Слово, що змінюється ----------
function rotator() {
  const words = [...document.querySelectorAll(".rotator__word")];
  if (words.length < 2) return;
  let i = 0;
  setInterval(() => {
    const cur = words[i];
    i = (i + 1) % words.length;
    cur.classList.remove("is-active");
    cur.classList.add("is-out");
    setTimeout(() => cur.classList.remove("is-out"), 700);
    words[i].classList.add("is-active");
  }, 2200);
}

// ---------- Лічильники ----------
function counters() {
  document.querySelectorAll("[data-counter]").forEach((el) => {
    const end = +el.dataset.counter;
    const fmt = (v) => Math.round(v).toLocaleString("uk-UA").replace(/,/g, " ");
    if (reduceMotion) { el.textContent = fmt(end); return; }
    const o = { v: 0 };
    const inHero = !!el.closest("[data-hero]");
    gsap.to(o, {
      v: end, duration: 2.4, ease: "expo.out", delay: inHero ? 1.8 : 0,
      onUpdate: () => (el.textContent = fmt(o.v)),
      scrollTrigger: inHero ? undefined : { trigger: el, start: "top 90%", once: true },
    });
  });
}

// ---------- Статус «відчинено зараз» за Google-графіком ----------
function openStatus() {
  const chip = document.querySelector("[data-open-status]");
  const now = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Kyiv" }));
  const day = now.getDay();
  const mins = now.getHours() * 60 + now.getMinutes();
  const schedule = { 0: null, 6: [600, 840] };
  const today = day in schedule ? schedule[day] : [600, 1200];
  const open = today && mins >= today[0] && mins < today[1];

  if (chip) {
    chip.classList.toggle("is-open", !!open);
    const fmt = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
    chip.querySelector("span").textContent = open
      ? `Відчинено зараз · до ${fmt(today[1])}`
      : "Зараз зачинено · залиште заявку онлайн";
  }
  const key = day === 0 ? "0" : day === 6 ? "6" : "1";
  document.querySelector(`[data-hours] [data-day="${key}"]`)?.classList.add("is-today");
}

// ---------- Spotlight-картки ----------
function spotlight() {
  document.querySelectorAll("[data-spotlight]").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--sx", `${e.clientX - r.left}px`);
      card.style.setProperty("--sy", `${e.clientY - r.top}px`);
    });
  });
  if (isTouch || reduceMotion) return;
  document.querySelectorAll("[data-tilt]").forEach((el) => {
    const rx = gsap.quickTo(el, "rotateX", { duration: 0.8, ease: "power3" });
    const ry = gsap.quickTo(el, "rotateY", { duration: 0.8, ease: "power3" });
    gsap.set(el, { transformPerspective: 1200 });
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 6);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 6);
    });
    el.addEventListener("pointerleave", () => { rx(0); ry(0); });
  });
}

// ---------- Горизонтальний скрол мов ----------
function horizontal() {
  const section = document.querySelector("[data-hscroll]");
  const track = document.querySelector("[data-hscroll-track]");
  if (!section || !track || reduceMotion) return;
  const mm = gsap.matchMedia();
  mm.add("(min-width: 901px)", () => {
    const dist = () => track.scrollWidth - window.innerWidth;
    const tween = gsap.to(track, {
      x: () => -dist(), ease: "none",
      scrollTrigger: {
        trigger: section, pin: ".languages__pin", start: "top top",
        end: () => "+=" + dist(), scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
      },
    });
    track.querySelectorAll(".lang__hello").forEach((h) => {
      gsap.from(h, {
        xPercent: 40, opacity: 0, ease: "none",
        scrollTrigger: { trigger: h.closest(".lang"), containerAnimation: tween, start: "left 95%", end: "left 55%", scrub: true },
      });
    });
  });
}

// ---------- Слайдер команди (drag + кнопки) ----------
function teamSlider() {
  const track = document.querySelector("[data-team-track]");
  if (!track) return;
  const step = () => (track.querySelector(".person")?.offsetWidth || 320) + 18;
  document.querySelector("[data-team-next]")?.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
  document.querySelector("[data-team-prev]")?.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));

  let down = false, startX = 0, startScroll = 0, moved = false;
  track.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    down = true; moved = false; startX = e.clientX; startScroll = track.scrollLeft;
  });
  window.addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 4) { moved = true; track.classList.add("is-dragging"); }
    track.scrollLeft = startScroll - dx;
  });
  window.addEventListener("pointerup", () => {
    if (!down) return;
    down = false;
    track.classList.remove("is-dragging");
    if (moved) {
      const i = Math.round(track.scrollLeft / step());
      track.scrollTo({ left: i * step(), behavior: "smooth" });
    }
  });
  track.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) e.stopPropagation();
  }, { passive: true });

  if (!reduceMotion) {
    gsap.from(track.querySelectorAll(".person"), {
      x: 120, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.08,
      scrollTrigger: { trigger: track, start: "top 85%", once: true },
    });
  }
}

// ---------- Таби цін ----------
function tabs() {
  const wrap = document.querySelector("[data-tabs]");
  if (!wrap) return;
  const pill = wrap.querySelector("[data-tabs-pill]");
  const btns = [...wrap.querySelectorAll("[data-tab]")];
  const movePill = (btn) => {
    pill.style.width = `${btn.offsetWidth}px`;
    pill.style.transform = `translateX(${btn.offsetLeft}px)`;
  };
  const select = (btn) => {
    btns.forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
    movePill(btn);
    document.querySelectorAll("[data-panel]").forEach((p) => {
      const on = p.dataset.panel === btn.dataset.tab;
      p.classList.toggle("is-active", on);
      if (on && !reduceMotion) gsap.fromTo(p.children, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "expo.out", stagger: 0.08 });
    });
  };
  btns.forEach((b) => b.addEventListener("click", () => select(b)));
  wrap.addEventListener("keydown", (e) => {
    const i = btns.findIndex((b) => b.getAttribute("aria-selected") === "true");
    if (e.key === "ArrowRight") { select(btns[(i + 1) % btns.length]); btns[(i + 1) % btns.length].focus(); }
    if (e.key === "ArrowLeft") { select(btns[(i - 1 + btns.length) % btns.length]); btns[(i - 1 + btns.length) % btns.length].focus(); }
  });
  const init = () => movePill(btns.find((b) => b.getAttribute("aria-selected") === "true"));
  document.fonts?.ready.then(init);
  window.addEventListener("resize", init);
  init();
}

// ---------- Кроки ----------
function steps() {
  const list = document.querySelector("[data-steps]");
  const fill = document.querySelector("[data-steps-fill]");
  if (!list || !fill) return;
  const items = [...list.querySelectorAll("li")];
  const vertical = () => window.matchMedia("(max-width: 900px)").matches;
  ScrollTrigger.create({
    trigger: list, start: "top 75%", end: "bottom 45%", scrub: 0.5,
    onUpdate: (self) => {
      const p = self.progress;
      fill.style.transform = vertical() ? `scaleY(${p})` : `scaleX(${p})`;
      items.forEach((li, i) => li.classList.toggle("is-on", p >= i / (items.length - 1) - 0.02));
    },
  });
}

// ---------- FAQ: плавне відкриття ----------
function faq() {
  document.querySelectorAll(".faq__item").forEach((d) => {
    const body = d.querySelector(".faq__body");
    d.querySelector("summary").addEventListener("click", (e) => {
      if (reduceMotion) return;
      e.preventDefault();
      if (d.open) {
        gsap.to(body, { height: 0, opacity: 0, duration: 0.45, ease: "power3.inOut", onComplete: () => { d.open = false; gsap.set(body, { clearProps: "all" }); } });
      } else {
        document.querySelectorAll(".faq__item[open]").forEach((o) => o !== d && o.querySelector("summary").click());
        d.open = true;
        gsap.from(body, { height: 0, opacity: 0, duration: 0.6, ease: "expo.out", clearProps: "all", onComplete: () => ScrollTrigger.refresh() });
      }
    });
  });
}

// ---------- Форма в контактах ----------
function contactForm() {
  const ok = document.querySelector("[data-form-ok]");
  document.querySelector(".contacts [data-lead-form]")?.addEventListener("submit", () => {
    setTimeout(() => {
      if (document.querySelector(".contacts .is-invalid")) return;
      ok.hidden = false;
      gsap.fromTo(ok, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 });
    });
  });
}

// ---------- Футер + паралакс фото ----------
function footer() {
  if (reduceMotion) return;
  document.querySelectorAll("[data-parallax-img]").forEach((img) => {
    gsap.fromTo(img, { yPercent: -18 }, {
      yPercent: 0, ease: "none",
      scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true },
    });
  });
}

// ---------- Сходинки CEFR ----------
const LEVELS = [
  { t: "Перші слова", p: "Вітаєтеся, знайомитеся, називаєте кольори, числа й речі навколо. Ідеальний старт для малюків і тих, хто починає з нуля.", c: ["Привітатися й представитися", "Зрозуміти прості інструкції", "Прочитати й написати базові слова"] },
  { t: "Прості розмови", p: "Розповідаєте про себе, родину й день, розумієте повільне мовлення на знайомі теми.", c: ["Замовити каву чи купити квиток", "Заповнити просту анкету", "Поставити й відповісти на базові питання"] },
  { t: "Впевнено в побуті", p: "Пояснюєте маршрут, домовляєтеся про зустріч, переказуєте прочитане коротким текстом.", c: ["Спілкуватися в подорожі", "Писати короткі листи й повідомлення", "Розуміти головне в простих відео"] },
  { t: "Самостійний рівень", p: "Підтримуєте розмову на більшість тем, висловлюєте думку й пояснюєте свою позицію. Рівень для НМТ та B1 Preliminary.", c: ["Дивитися серіали із субтитрами", "Пройти співбесіду простою англійською", "Написати есе чи мотиваційний лист"] },
  { t: "Вільно й природно", p: "Говорите спонтанно, розумієте фільми й статті, аргументуєте. Рівень B2 First і вимога багатьох вишів.", c: ["Працювати в міжнародній команді", "Вступати до закордонних університетів", "Дивитися фільми в оригіналі"] },
  { t: "Майже як носій", p: "Гнучко користуєтеся мовою для навчання й роботи, розумієте підтекст. Рівень C1 Advanced та IELTS 7+.", c: ["Виступати й вести переговори", "Читати фахову літературу", "Навчатися за кордоном англійською"] },
];
function path() {
  const root = document.querySelector("[data-path]");
  if (!root) return;
  const stairs = [...root.querySelectorAll(".stair")];
  const info = root.querySelector(".path__info");
  const code = root.querySelector("[data-path-code]");
  const title = root.querySelector("[data-path-title]");
  const text = root.querySelector("[data-path-text]");
  const list = root.querySelector("[data-path-list]");
  let cur = 0;
  const set = (i) => {
    if (i === cur) return;
    cur = i;
    stairs.forEach((s, k) => s.setAttribute("aria-pressed", String(k === i)));
    const L = LEVELS[i];
    code.textContent = stairs[i].querySelector(".stair__code").textContent;
    title.textContent = L.t;
    text.textContent = L.p;
    list.replaceChildren(...L.c.map((c) => Object.assign(document.createElement("li"), { textContent: c })));
    info.classList.remove("is-swap"); void info.offsetWidth; info.classList.add("is-swap");
  };
  stairs.forEach((s, i) => {
    s.addEventListener("pointerenter", () => set(i));
    s.addEventListener("focus", () => set(i));
    s.addEventListener("click", () => set(i));
  });
  if (reduceMotion) return;
  gsap.fromTo(stairs, { scaleY: 0 }, {
    scaleY: 1, duration: 1.2, clearProps: "transform,translate,rotate,scale", ease: "expo.out", stagger: 0.08,
    scrollTrigger: { trigger: root, start: "top 80%", once: true },
  });
  gsap.fromTo(root.querySelector(".path__flag"), { y: -60, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: "bounce.out", delay: 0.6, scrollTrigger: { trigger: root, start: "top 80%", once: true } });
}

// ---------- Мозаїка: паралакс фото ----------
function mosaic() {
  if (reduceMotion) return;
  document.querySelectorAll(".tile img").forEach((img, i) => {
    gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, {
      yPercent: 6, scale: 1.12, ease: "none",
      scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true },
    });
  });
}

intro();
heroCanvas();
rotator();
counters();
openStatus();
spotlight();
horizontal();
teamSlider();
tabs();
steps();
faq();
contactForm();
footer();
path();
mosaic();
initFx();

window.addEventListener("load", () => ScrollTrigger.refresh());
