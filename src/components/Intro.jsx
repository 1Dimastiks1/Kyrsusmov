import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { introCell, intro, runIntro, useIntroPhase } from "../lib/intro.js";

export default function Intro({ kind, onFill, children }) {
  const phase = useIntroPhase();
  const box = useRef(null);
  const count = useRef(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    if (!intro.live) return undefined;
    const size = () => box.current?.style.setProperty("--cell", `${introCell(window.innerWidth, window.innerHeight, kind)}px`);
    const onScene = () => setDrawn(true);
    size();
    window.addEventListener("resize", size);
    window.addEventListener("scene-ready", onScene);
    const stop = runIntro({
      onFill: (v) => {
        if (count.current) count.current.textContent = Math.round(v * 100);
        onFill?.(v);
      },
    });
    return () => {
      window.removeEventListener("resize", size);
      window.removeEventListener("scene-ready", onScene);
      stop();
    };
  }, [kind, onFill]);

  return (
    <AnimatePresence>
      {phase === "hold" && (
        <motion.div ref={box} className={`intro intro--${kind}${drawn ? " is-drawn" : ""}`} aria-hidden="true" exit={{ opacity: [1, 1, 0] }} transition={{ duration: 0.9, times: [0, 0.6, 1] }}>
          {children}
          <div className="intro__count">
            <span ref={count}>0</span>
            %
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
