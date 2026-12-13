import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion } from "framer-motion";
import { reduceMotion } from "../../../lib/env.js";

const WORDS = ["Привіт", "Hello", "Hallo", "Cześć", "Ciao", "¡Hola!", "你好"];
const STEP = 0.2;
export const INTRO_DELAY = reduceMotion ? 0 : WORDS.length * STEP + 0.75;

export default function Preloader() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(!reduceMotion);
  const count = useRef(null);

  useEffect(() => {
    if (reduceMotion) return;
    const id = setInterval(() => setIndex((i) => Math.min(i + 1, WORDS.length - 1)), STEP * 1000);
    const c = animate(0, 100, {
      duration: WORDS.length * STEP,
      ease: "easeInOut",
      onUpdate: (v) => count.current && (count.current.textContent = Math.round(v)),
    });
    const t = setTimeout(() => setVisible(false), (WORDS.length * STEP + 0.15) * 1000);
    return () => {
      clearInterval(id);
      clearTimeout(t);
      c.stop();
    };
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="preloader"
          aria-hidden="true"
          initial={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 1, ease: [0.87, 0, 0.13, 1] }}
        >
          <div className="preloader__words">
            <AnimatePresence mode="popLayout">
              <motion.span
                key={index}
                initial={{ opacity: 0, y: "40%" }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: "-40%" }}
                transition={{ duration: STEP * 0.6 }}
              >
                {WORDS[index]}
              </motion.span>
            </AnimatePresence>
          </div>
          <div className="preloader__count">
            <span ref={count}>0</span>
            %
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
