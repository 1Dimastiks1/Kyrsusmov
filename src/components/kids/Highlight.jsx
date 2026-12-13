import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

export default function Highlight({ className, children }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!inView) return;
    const t = setTimeout(() => setOn(true), 400);
    return () => clearTimeout(t);
  }, [inView]);
  return (
    <span ref={ref} className={`${className}${on ? " is-on" : ""}`} data-hl="">
      {children}
    </span>
  );
}
