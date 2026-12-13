import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { reduceMotion } from "../lib/env.js";

export default function ParallaxImg({ from = -10, to = 10, scale = 1, ...props }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`${from}%`, `${to}%`]);
  return <motion.img ref={ref} {...props} style={reduceMotion ? undefined : { y, scale }} />;
}
