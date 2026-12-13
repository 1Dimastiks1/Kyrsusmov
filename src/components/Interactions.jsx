import { useEffect } from "react";
import { isTouch, reduceMotion } from "../lib/env.js";

const RIPPLE = ".pill-btn, .btn, .course__link, .age__btn, .kids-promo__go, .tabs button";

function setTilt(el, px, py, amount) {
  el.style.transform = `perspective(1000px) rotateX(${-(py - 0.5) * amount}deg) rotateY(${(px - 0.5) * amount}deg)`;
}

export default function Interactions() {
  useEffect(() => {
    const cleanups = [];
    const on = (target, type, fn, opts) => {
      target.addEventListener(type, fn, opts);
      cleanups.push(() => target.removeEventListener(type, fn, opts));
    };

    on(document, "pointermove", (e) => {
      const glare = e.target.closest?.("[data-glare]");
      if (glare) {
        const r = glare.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        glare.style.setProperty("--gx", `${px * 100}%`);
        glare.style.setProperty("--gy", `${py * 100}%`);
        if (!isTouch && !reduceMotion && !glare.hasAttribute("data-tilt")) {
          glare.classList.add("is-tilting");
          setTilt(glare, px, py, 8);
        }
      }
      const spotlight = e.target.closest?.("[data-spotlight]");
      if (spotlight) {
        const r = spotlight.getBoundingClientRect();
        spotlight.style.setProperty("--sx", `${e.clientX - r.left}px`);
        spotlight.style.setProperty("--sy", `${e.clientY - r.top}px`);
      }
      if (isTouch) return;
      const spot = e.target.closest?.("[data-spot], .has-fx");
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty("--mx", `${e.clientX - r.left}px`);
        spot.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
      if (reduceMotion) return;
      const tilt = e.target.closest?.("[data-tilt]");
      if (tilt) {
        const r = tilt.getBoundingClientRect();
        tilt.classList.add("is-tilting");
        setTilt(tilt, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, tilt.dataset.tilt ? +tilt.dataset.tilt : 6);
      }
      const mag = e.target.closest?.("[data-magnetic]");
      if (mag) {
        const r = mag.getBoundingClientRect();
        const k = parseFloat(mag.dataset.magnetic) || 0.35;
        mag.classList.add("is-magnet");
        mag.style.translate = `${(e.clientX - r.left - r.width / 2) * k}px ${(e.clientY - r.top - r.height / 2) * k}px`;
      }
      const dock = e.target.closest?.("[data-dock]");
      if (dock) {
        [...dock.children].forEach((el) => {
          const r = el.getBoundingClientRect();
          const k = Math.max(0, 1 - Math.abs(e.clientX - (r.left + r.width / 2)) / 110);
          el.style.transform = `translateY(${-k * 10}px) scale(${1 + k * 0.55})`;
        });
      }
    }, { passive: true });

    on(document, "pointerout", (e) => {
      const leave = (sel, reset) => {
        const el = e.target.closest?.(sel);
        if (el && !el.contains(e.relatedTarget)) reset(el);
      };
      leave("[data-glare]:not([data-tilt]), [data-tilt]", (el) => {
        el.style.transform = "";
        el.classList.remove("is-tilting");
      });
      leave("[data-magnetic]", (el) => {
        el.style.translate = "";
        el.classList.remove("is-magnet");
      });
      leave("[data-dock]", (el) => [...el.children].forEach((c) => (c.style.transform = "")));
    });

    if (!reduceMotion) {
      on(document, "pointerdown", (e) => {
        const host = e.target.closest?.(RIPPLE);
        if (!host) return;
        const r = host.getBoundingClientRect();
        const size = Math.max(r.width, r.height) * 2.2;
        const dot = document.createElement("span");
        dot.className = "ripple";
        Object.assign(dot.style, { width: `${size}px`, height: `${size}px`, left: `${e.clientX - r.left - size / 2}px`, top: `${e.clientY - r.top - size / 2}px` });
        host.append(dot);
        setTimeout(() => dot.remove(), 750);
      });
    }

    return () => cleanups.forEach((fn) => fn());
  }, []);
  return null;
}
