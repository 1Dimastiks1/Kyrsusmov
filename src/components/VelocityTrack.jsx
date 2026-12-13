import { useRef } from "react";
import { motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity, wrap } from "framer-motion";
import { reduceMotion } from "../lib/env.js";

export default function VelocityTrack({ className, children, duration = 38 }) {
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const smooth = useSpring(velocity, { damping: 50, stiffness: 400 });
  const factor = useTransform(smooth, [-3000, 0, 3000], [-7, 0, 7], { clamp: false });
  const skewX = useTransform(smooth, [-2200, 0, 2200], [10, 0, -10]);
  const dir = useRef(1);
  const x = useTransform(base, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduceMotion) return;
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    const speed = (50 / duration) * (delta / 1000);
    base.set(base.get() - dir.current * speed * (1 + Math.abs(f)));
  });

  return (
    <motion.div className={className} style={{ x, skewX, animation: "none" }}>
      {children}
    </motion.div>
  );
}
