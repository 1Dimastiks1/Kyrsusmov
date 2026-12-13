import { useEffect } from "react";
import Lenis from "lenis";
import { cancelFrame, frame } from "framer-motion";
import { reduceMotion } from "../lib/env.js";
import { scrollToTarget, setLenis } from "../lib/store.js";

export default function SmoothScroll() {
  useEffect(() => {
    let lenis = null;
    const tick = ({ timestamp }) => lenis.raf(timestamp);
    if (!reduceMotion) {
      lenis = new Lenis({ autoRaf: false, duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
      setLenis(lenis);
      frame.read(tick, true);
      document.documentElement.classList.add("lenis");
    }
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented) return;
      const href = a.getAttribute("href");
      if (href === "#") return;
      const target = href === "#top" ? document.body : document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      scrollToTarget(target);
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      cancelFrame(tick);
      lenis?.destroy();
      setLenis(null);
    };
  }, []);
  return null;
}
