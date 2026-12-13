import { createContext, useContext, useEffect, useId, useState } from "react";
import { motion } from "framer-motion";
import { ease, reveal } from "../lib/motion.js";

const Ctx = createContext(null);

export function Accordion({ children }) {
  const [openId, setOpenId] = useState(null);
  return <Ctx.Provider value={{ openId, setOpenId }}>{children}</Ctx.Provider>;
}

export function FaqItem({ className, bodyClass, q, children }) {
  const id = useId();
  const { openId, setOpenId } = useContext(Ctx);
  const isOpen = openId === id;
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (isOpen) setShown(true);
  }, [isOpen]);

  return (
    <motion.details {...reveal} className={className} open={isOpen || shown}>
      <summary
        onClick={(e) => {
          e.preventDefault();
          setOpenId(isOpen ? null : id);
        }}
      >
        {q}
        <i />
      </summary>
      <motion.div
        className={bodyClass}
        style={{ overflow: "hidden" }}
        initial={false}
        animate={isOpen ? { height: "auto", opacity: 1 } : { height: 0, opacity: 0 }}
        transition={{ duration: isOpen ? 0.6 : 0.45, ease }}
        onAnimationComplete={() => !isOpen && setShown(false)}
      >
        {children}
      </motion.div>
    </motion.details>
  );
}
