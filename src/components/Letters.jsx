import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { isTouch, reduceMotion } from "../lib/env.js";
import { ease } from "../lib/motion.js";

export default function Letters({ text, className }) {
  const ref = useRef(null);

  useEffect(() => {
    if (isTouch || reduceMotion) return;
    const word = ref.current;
    const host = word.closest("[data-footer]") || word;
    const spans = [...word.querySelectorAll(".ltr")];
    const move = (e) =>
      spans.forEach((s) => {
        const r = s.getBoundingClientRect();
        const k = Math.max(0, 1 - Math.abs(e.clientX - (r.left + r.width / 2)) / 220);
        s.style.translate = `0 ${-k * k * 34}px`;
      });
    const leave = () => spans.forEach((s) => (s.style.translate = ""));
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    return () => {
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={ref} className={className} aria-hidden="true">
      {[...text].map((c, i) => (
        <motion.span
          key={i}
          className="ltr"
          initial={{ y: "100%", opacity: 0, rotate: 8 }}
          whileInView={{ y: 0, opacity: 1, rotate: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease, delay: i * 0.04 }}
        >
          {c === " " ? " " : c}
        </motion.span>
      ))}
    </div>
  );
}
