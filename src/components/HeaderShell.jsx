import { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ease } from "../lib/motion.js";
import { lockScroll } from "../lib/store.js";
import { useShow } from "../lib/intro.js";

export default function HeaderShell({ className = "hdr", children, panel }) {
  const show = useShow();
  const ref = useRef(null);
  const sheet = useRef(null);
  const links = useRef([]);
  const turn = useRef(0);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);
  const { scrollY } = useScroll();

  const update = (y) => {
    setScrolled(y > 40);
    if (y < 120 || y < turn.current - 12) {
      setHidden(false);
      turn.current = y;
    } else if (y > turn.current + 12) {
      setHidden(true);
      turn.current = y;
    }
    let current = null;
    links.current.forEach((l) => {
      if (y >= l.y - 2) current = l;
    });
    links.current.forEach((l) => l.el.classList.toggle("is-active", l === current));
  };

  useMotionValueEvent(scrollY, "change", update);

  useEffect(() => {
    const header = ref.current;
    const measure = () => {
      links.current = [...header.querySelectorAll("[data-nav] a")]
        .map((el) => {
          const target = document.querySelector(el.getAttribute("href"));
          if (!target) return null;
          const top = (target.closest(".fly") || target).getBoundingClientRect().top + window.scrollY;
          return { el, y: Math.max(1, top - window.innerHeight * 0.4) };
        })
        .filter(Boolean);
      update(window.scrollY);
    };
    let timer;
    const later = () => {
      clearTimeout(timer);
      timer = setTimeout(measure, 150);
    };
    measure();
    const ro = new ResizeObserver(later);
    ro.observe(document.body);
    return () => {
      clearTimeout(timer);
      ro.disconnect();
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("menu-open", menu);
    lockScroll(menu);
    if (!menu) return undefined;
    const onKey = (e) => e.key === "Escape" && setMenu(false);
    const onPick = (e) => e.target.closest("a, button") && setTimeout(() => setMenu(false), 10);
    const list = sheet.current;
    document.addEventListener("keydown", onKey);
    list.addEventListener("click", onPick);
    return () => {
      document.removeEventListener("keydown", onKey);
      list.removeEventListener("click", onPick);
    };
  }, [menu]);

  const state = `${scrolled ? " is-scrolled" : ""}${hidden && !menu ? " is-hidden" : ""}`;

  return (
    <motion.header
      ref={ref}
      className={`${className}${state}`}
      data-header=""
      onFocus={() => setHidden(false)}
      {...show({ opacity: 0 }, { opacity: 1 }, { duration: 1, ease, delay: 0.9 })}
    >
      <div className="hdr__bar">
        {children}
        <button className="hdr__menu" onClick={() => setMenu((m) => !m)} aria-label="Меню" aria-expanded={menu}>
          <span className="hdr__menu-txt">Меню</span>
          <i>
            <span />
            <span />
          </i>
        </button>
      </div>
      <div className="hdr__panel" inert={!menu}>
        <div ref={sheet} className="hdr__panel-in">
          {panel}
        </div>
      </div>
    </motion.header>
  );
}
