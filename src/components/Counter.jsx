import { useEffect, useRef } from "react";
import { animate, useInView } from "framer-motion";
import { reduceMotion } from "../lib/env.js";
import { useIntroOpen } from "../lib/intro.js";

const fmt = (v) => Math.round(v).toLocaleString("uk-UA").replace(/,/g, " ");

export default function Counter({ to, delay = 0, duration = 2.4 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const open = useIntroOpen();

  useEffect(() => {
    if (!inView || !open || !ref.current) return;
    if (reduceMotion) {
      ref.current.textContent = fmt(to);
      return;
    }
    const controls = animate(0, to, {
      duration,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => ref.current && (ref.current.textContent = fmt(v)),
    });
    return () => controls.stop();
  }, [inView, open, to, delay, duration]);

  return <span ref={ref}>0</span>;
}
