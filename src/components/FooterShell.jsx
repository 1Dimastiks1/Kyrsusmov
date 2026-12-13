import { useEffect, useRef } from "react";
import { reduceMotion } from "../lib/env.js";

export default function FooterShell({ className, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const f = ref.current;
    const inner = f.querySelector(".ftr__inner");
    let t;
    const fit = () => {
      f.classList.remove("is-static");
      const h = inner.offsetHeight;
      const tooTall = h + 28 > window.innerHeight || window.innerWidth < 760 || reduceMotion;
      f.classList.toggle("is-static", tooTall);
      f.style.setProperty("--fh", tooTall ? "auto" : `${h + 14}px`);
    };
    const onResize = () => {
      clearTimeout(t);
      t = setTimeout(fit, 150);
    };
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return (
    <footer ref={ref} className={className} data-footer="">
      {children}
    </footer>
  );
}
