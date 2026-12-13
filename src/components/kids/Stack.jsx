import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { reduceMotion } from "../../lib/env.js";
import { useMedia } from "../../lib/useMedia.js";

export function useStack() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const desktop = useMedia("(min-width: 861px)");
  return { ref, progress: scrollYProgress, on: desktop && !reduceMotion };
}

export function StackCard({ stack, i, n, style, children, ...props }) {
  const start = i / n;
  const end = (i + 1) / n;
  const scale = useTransform(stack.progress, [start, end], [1, i === n - 1 ? 1 : 0.92]);
  const filter = useTransform(stack.progress, [start, end], ["brightness(1)", i === n - 1 ? "brightness(1)" : "brightness(0.8)"]);
  return (
    <motion.article {...props} style={{ ...style, "--i": i, ...(stack.on ? { scale, filter } : {}) }}>
      {children}
    </motion.article>
  );
}

export function StackImg(props) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 30%"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1.4, 1]);
  const desktop = useMedia("(min-width: 861px)");
  return <motion.img ref={ref} {...props} style={desktop && !reduceMotion ? { scale } : undefined} />;
}
