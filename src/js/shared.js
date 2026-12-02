// =========================================================
// Спільні модулі: плавний скрол, курсор, модалка, форма, reveal
// =========================================================
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);
document.documentElement.classList.add("js");

export const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
export { gsap, ScrollTrigger };

// ---------- Lenis ----------
export let lenis = null;
export function initSmoothScroll() {
  if (reduceMotion) return null;
  lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export function scrollToTarget(target) {
  const el = typeof target === "string" ? document.querySelector(target) : target;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -70, duration: 1.4 });
  else el.scrollIntoView({ behavior: "smooth" });
}

function initAnchors() {
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href");
    if (id.length < 2) return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    document.body.classList.remove("menu-open");
    scrollToTarget(el);
  });
}

// ---------- Курсор ----------
function initCursor() {
  if (isTouch || reduceMotion) return;
  const ring = document.createElement("div");
  ring.className = "cursor";
  ring.innerHTML = '<span class="cursor__label"></span>';
  const dot = document.createElement("div");
  dot.className = "cursor-dot";
  document.body.append(ring, dot);
  const label = ring.querySelector(".cursor__label");

  const xR = gsap.quickTo(ring, "x", { duration: 0.5, ease: "power3" });
  const yR = gsap.quickTo(ring, "y", { duration: 0.5, ease: "power3" });
  const xD = gsap.quickTo(dot, "x", { duration: 0.08 });
  const yD = gsap.quickTo(dot, "y", { duration: 0.08 });

  window.addEventListener("pointermove", (e) => {
    xR(e.clientX); yR(e.clientY); xD(e.clientX); yD(e.clientY);
  });

  document.addEventListener("pointerover", (e) => {
    const t = e.target.closest("a, button, [data-cursor], summary, label, select");
    ring.classList.toggle("is-hover", !!t);
    const text = t?.dataset.cursor || "";
    label.textContent = text;
    ring.classList.toggle("has-label", !!text);
  });
}

// ---------- Магнітні кнопки ----------
function initMagnetic() {
  if (isTouch || reduceMotion) return;
  document.querySelectorAll("[data-magnetic]").forEach((el) => {
    const strength = parseFloat(el.dataset.magnetic) || 0.35;
    const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * strength);
      yTo((e.clientY - r.top - r.height / 2) * strength);
    });
    el.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
  });
}

// ---------- Split text ----------
export function splitText(el, { chars = false } = {}) {
  if (el.dataset.splitDone) return el;
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(document.createTextNode(" ")); return; }
          const w = document.createElement("span");
          w.className = "split-word";
          if (chars) {
            [...part].forEach((c) => {
              const s = document.createElement("span");
              s.className = "split-char";
              s.textContent = c;
              w.append(s);
            });
          } else {
            const inner = document.createElement("span");
            inner.className = "split-char";
            inner.textContent = part;
            w.append(inner);
          }
          frag.append(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && !child.matches("br")) {
        walk(child);
      }
    });
  };
  walk(el);
  el.dataset.splitDone = "1";
  return el;
}

// ---------- Reveal ----------
export function initReveals() {
  if (reduceMotion) return;
  ScrollTrigger.batch("[data-reveal]", {
    start: "top 88%",
    once: true,
    onEnter: (batch) =>
      gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.09, overwrite: true }),
  });

  document.querySelectorAll("[data-split]").forEach((el) => {
    splitText(el, { chars: el.dataset.split === "chars" });
    const parts = el.querySelectorAll(".split-char");
    gsap.set(el.querySelectorAll(".split-word"), { overflow: "hidden", verticalAlign: "top", paddingBottom: "0.06em" });
    gsap.from(parts, {
      yPercent: 110, rotate: 4, duration: 1.1, ease: "expo.out",
      stagger: el.dataset.split === "chars" ? 0.018 : 0.05,
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
  });
}

// ---------- Прогрес-бар ----------
function initProgress() {
  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  document.body.append(bar);
  gsap.to(bar, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.2 } });
}

// ---------- Хедер ----------
function initHeader() {
  const header = document.querySelector("[data-header]");
  if (!header) return;

  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 40);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const burger = document.querySelector("[data-burger]");
  burger?.addEventListener("click", () => {
    const open = document.body.classList.toggle("menu-open");
    burger.setAttribute("aria-expanded", String(open));
    if (lenis) open ? lenis.stop() : lenis.start();
  });
}

// ---------- Модалка + форма ----------
export function initModal({ onSuccess } = {}) {
  const modal = document.querySelector("[data-modal]");
  if (!modal) return;
  const title = modal.querySelector("[data-modal-title]");
  const interest = modal.querySelector("[name=interest]");
  let lastFocus = null;

  const open = (t, interestValue) => {
    lastFocus = document.activeElement;
    modal.classList.remove("is-done");
    if (title && t) title.textContent = t;
    if (interest && interestValue) interest.value = interestValue;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    lenis?.stop();
    setTimeout(() => modal.querySelector("input")?.focus(), 350);
  };
  const close = () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    lenis?.start();
    lastFocus?.focus?.();
  };

  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-open-modal]");
    if (t) { e.preventDefault(); open(t.dataset.openModal, t.dataset.interest); }
    if (e.target.closest("[data-close-modal]")) close();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal.classList.contains("is-open")) close(); });

  document.querySelectorAll("form[data-lead-form]").forEach((form) => bindForm(form, () => {
    if (form.closest("[data-modal]")) modal.classList.add("is-done");
    onSuccess?.(form);
  }));
}

export function bindForm(form, done) {
  const phone = form.querySelector('input[type="tel"]');
  phone?.addEventListener("input", () => {
    let d = phone.value.replace(/\D/g, "");
    if (d.startsWith("380")) d = d.slice(3);
    else if (d.startsWith("80")) d = d.slice(2);
    else if (d.startsWith("0")) d = d.slice(1);
    d = d.slice(0, 9);
    let out = "+380";
    if (d.length) out += " (" + d.slice(0, 2);
    if (d.length >= 2) out += ")";
    if (d.length > 2) out += " " + d.slice(2, 5);
    if (d.length > 5) out += "-" + d.slice(5, 7);
    if (d.length > 7) out += "-" + d.slice(7, 9);
    phone.value = out;
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll("[required]").forEach((input) => {
      const field = input.closest(".field");
      let valid = input.type === "checkbox" ? input.checked : input.value.trim().length > 1;
      if (input.type === "tel") valid = input.value.replace(/\D/g, "").length === 12;
      field?.classList.toggle("is-invalid", !valid);
      if (!valid) ok = false;
    });
    if (!ok) {
      gsap.fromTo(form, { x: -10 }, { x: 0, duration: 0.6, ease: "elastic.out(1, 0.3)" });
      return;
    }
    const data = Object.fromEntries(new FormData(form));
    // TODO: підключити відправку (Telegram-бот / CRM / Formspree)
    console.info("Нова заявка:", data);
    form.reset();
    done?.(data);
  });
}

// ---------- Ініціалізація ----------
export function initShared(opts = {}) {
  initSmoothScroll();
  initAnchors();
  initCursor();
  initMagnetic();
  initProgress();
  initHeader();
  initModal(opts);
  const y = document.querySelector("[data-year]");
  if (y) y.textContent = new Date().getFullYear();
}
