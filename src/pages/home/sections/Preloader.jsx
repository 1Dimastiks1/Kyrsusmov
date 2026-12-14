import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Intro from "../../../components/Intro.jsx";
import { ease } from "../../../lib/motion.js";

const WORDS = ["Привіт", "Hello", "Hallo", "Cześć", "Ciao", "¡Hola!", "你好"];

export default function Preloader() {
  const [index, setIndex] = useState(0);
  const onFill = useCallback((v) => setIndex(Math.min(WORDS.length - 1, Math.floor(v * WORDS.length * 0.999))), []);
  return (
    <Intro kind="drop" onFill={onFill}>
      <motion.div className="intro__words" exit={{ scale: 1.5, opacity: 0, filter: "blur(14px)" }} transition={{ duration: 0.6, ease }}>
        <AnimatePresence>
          <motion.span
            key={index}
            initial={{ opacity: 0, y: "46%", filter: "blur(10px)" }}
            animate={{ opacity: 1, y: "0%", filter: "blur(0px)" }}
            exit={{ opacity: 0, y: "-46%", filter: "blur(10px)" }}
            transition={{ duration: 0.34, ease: "easeOut" }}
          >
            {WORDS[index]}
          </motion.span>
        </AnimatePresence>
      </motion.div>
    </Intro>
  );
}
