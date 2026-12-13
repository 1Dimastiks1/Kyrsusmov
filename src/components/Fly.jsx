import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { isTouch, reduceMotion } from "../lib/env.js";
import { useMedia } from "../lib/useMedia.js";

const out = (t) => 1 - Math.pow(1 - t, 3);
const SIDES = { left: -1, right: 1, center: 0 };

export default function Fly({ from = "center", enter = true, exit = true, children }) {
  const ref = useRef(null);
  const small = useMedia("(max-width: 900px)");
  const [height, setHeight] = useState(0);
  const { scrollYProgress: e } = useScroll({ target: ref, offset: ["start end", "start 0.3"] });
  const { scrollYProgress: x } = useScroll({ target: ref, offset: ["end 0.62", "end 0.02"] });
  const side = SIDES[from];
  const k = small ? 0.45 : 1;

  useEffect(() => {
    const ro = new ResizeObserver(([entry]) => setHeight(entry.contentRect.height));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  const transform = useTransform([e, x], ([a, b]) => {
    if (enter && a < 1) {
      const q = 1 - out(a);
      return `translate3d(${side * q * 120 * k}px, ${q * 72}px, 0px) scale(${1 - q * 0.08 * k})`;
    }
    if (exit && b > 0) return `scale(${1 - b * 0.05 * k})`;
    return "none";
  });
  const transformOrigin = useTransform([e, x], ([a]) => (a < 1 ? "50% 0px" : `50% ${Math.max(0, height - window.innerHeight * 0.34)}px`));
  const opacity = useTransform([e, x], ([a, b]) => {
    if (enter && a < 1) return Math.min(1, a * 1.7);
    if (exit && b > 0.4) return Math.max(0, 1 - (b - 0.4) / 0.6);
    return 1;
  });

  return (
    <div ref={ref} className="fly">
      <motion.div className="fly__in" style={reduceMotion ? undefined : { transform, transformOrigin, opacity: isTouch ? 1 : opacity }}>
        {children}
      </motion.div>
    </div>
  );
}

export function SkyGap({ station }) {
  return <div className="skygap" data-station={station} aria-hidden="true" />;
}
