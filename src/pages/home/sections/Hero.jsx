import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { ease } from "../../../lib/motion.js";
import { kyivNow, reduceMotion } from "../../../lib/env.js";
import { openModal } from "../../../lib/store.js";
import Counter from "../../../components/Counter.jsx";
import Sparkles from "../../../components/Sparkles.jsx";
import { useMedia } from "../../../lib/useMedia.js";
import { INTRO_DELAY } from "./Preloader.jsx";

const D = INTRO_DELAY;
const ROTATE = ["англійську", "німецьку", "польську", "італійську", "іспанську"];

const fade = (i) => ({
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1, ease, delay: D + 0.55 + i * 0.07 },
});

const line = (i) => ({
  initial: { y: "115%" },
  animate: { y: 0 },
  transition: { duration: 1.3, ease, delay: D + 0.35 + i * 0.12 },
});

function Rotator() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % ROTATE.length), 2200);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="rotator" aria-live="polite">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={ROTATE[i]}
          className="rotator__word is-active"
          initial={{ y: "100%", opacity: 0, filter: "blur(6px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-100%", opacity: 0, filter: "blur(6px)" }}
          transition={{ duration: 0.7, ease }}
        >
          {ROTATE[i]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function useOpenStatus() {
  const now = kyivNow();
  const day = now.getDay();
  const mins = now.getHours() * 60 + now.getMinutes();
  const schedule = { 0: null, 6: [600, 840] };
  const today = day in schedule ? schedule[day] : [600, 1200];
  const open = !!today && mins >= today[0] && mins < today[1];
  const fmt = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  return { open, text: open ? `Відчинено зараз · до ${fmt(today[1])}` : "Зараз зачинено · залиште заявку онлайн" };
}

const span = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
const soft = (t) => 1 - Math.pow(1 - t, 3);

function useDepth(progress, from, to, { far = 1500, x = 0, spin = 0, rest = 0 } = {}) {
  const transform = useTransform(progress, (v) => {
    const q = 1 - soft(span(v, from, to));
    return `translate3d(${x * q}px, 0px, ${rest - far * q}px) rotateY(${spin * q}deg)`;
  });
  const opacity = useTransform(progress, (v) => span(v, from, from + (to - from) * 0.55));
  return { transform, opacity };
}

export default function Hero() {
  const ref = useRef(null);
  const status = useOpenStatus();
  const wide = useMedia("(min-width: 1101px) and (min-height: 620px)");
  const film = wide && !reduceMotion;
  const { scrollYProgress: v } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const { scrollYProgress: leave } = useScroll({ target: ref, offset: ["end end", "end start"] });

  const wordTransform = useTransform(v, (p) => {
    const q = span(p, 0.02, 0.4);
    return `translate3d(0px, ${q * q * 46}%, 0px) scale(${1 + q * 0.22})`;
  });
  const wordOpacity = useTransform(v, (p) => 1 - span(p, 0.2, 0.4));
  const copyTransform = useTransform(v, (p) => `translate3d(0px, ${-span(p, 0, 0.34) * 90}px, 0px)`);
  const copyOpacity = useTransform(v, (p) => 1 - span(p, 0.1, 0.3));
  const copyEvents = useTransform(v, (p) => (p < 0.22 ? "auto" : "none"));
  const figure = useDepth(v, 0.34, 0.74, { far: 1900 });
  const left = useDepth(v, 0.44, 0.8, { far: 900, x: -200 });
  const right = useDepth(v, 0.5, 0.86, { far: 900, x: 200 });
  const castEvents = useTransform(v, (p) => (p > 0.55 ? "auto" : "none"));
  const castTransform = useTransform(leave, (p) => (p === 0 ? "none" : `translate3d(0px, ${-p * 120}px, 0px)`));
  const castOpacity = useTransform(leave, (p) => 1 - span(p, 0.2, 0.75));

  return (
    <section ref={ref} className={`hero${film ? " is-film" : ""}`} data-hero="">
      <div className="hero__view">
        <motion.div className="hero__back" style={film ? { transform: wordTransform, opacity: wordOpacity } : undefined}>
          <motion.div className="hero__giant" data-word="" aria-hidden="true" initial={{ y: "78%" }} animate={{ y: "0%" }} transition={{ duration: 2.2, ease, delay: D + 0.1 }}>ПЕРШІ</motion.div>
        </motion.div>
        <motion.div className="hero__copy" style={film ? { transform: copyTransform, opacity: copyOpacity, pointerEvents: copyEvents } : undefined}>
          <div className="hero__top">
            <motion.a {...fade(0)} className="rating-chip" href="https://maps.app.goo.gl/UQ68QSyd8jJ5AJp77" target="_blank" rel="noopener">
              <span className="rating-chip__stars" aria-hidden="true">★★★★★</span> <b>4,8</b> Google · 24 відгуки
            </motion.a>
            <motion.span {...fade(1)} className={`status-chip${status.open ? " is-open" : ""}`}>
              <i />
              <span>{status.text}</span>
            </motion.span>
            <motion.ul {...fade(2)} className="hero__langs">
              {["Англійська", "Німецька", "Польська", "Італійська", "Іспанська"].map((name) => (
                <li key={name}>
                  <a href="#languages">{name}</a>
                </li>
              ))}
            </motion.ul>
          </div>
          <motion.span className="hero__script serif" aria-hidden="true" initial={{ opacity: 0, clipPath: "inset(-20% 100% -20% -10%)" }} animate={{ opacity: 1, clipPath: "inset(-20% -10% -20% -10%)" }} transition={{ duration: 1.8, ease, delay: D + 1.1 }}>
            Київські Курси
          </motion.span>
          <div className="hero__main lg" data-mist="">
            <h1 className="hero__title">
              <span className="split-line">
                <motion.span {...line(0)} className="hero__line">Іноземні мови</motion.span>
              </span>{" "}
              <span className="split-line">
                <motion.span {...line(1)} className="hero__line hero__line--indent">
                  <span className="amp">&amp;</span> <Sparkles>нові можливості</Sparkles>
                </motion.span>
              </span>
            </h1>
            <div className="hero__foot">
              <motion.p {...fade(2)} className="hero__lead">
                Вивчайте <Rotator /> з командою, що 27 років веде Кам'янець-Подільський до вільного мовлення, НМТ та сертифікатів Cambridge.
              </motion.p>
              <motion.div {...fade(3)} className="hero__cta">
                <button className="pill-btn pill-btn--blue" onClick={openModal("Запис на безкоштовне тестування", "Тестування")} data-magnetic="">
                  <span>Безкоштовний тест</span>
                  <i className="pill-btn__arrow">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                      <path d="M9 6l6 6-6 6" />
                    </svg>
                  </i>
                </button>
                <a href="#contacts" className="pill-btn pill-btn--white lg">Контакти</a>
              </motion.div>
            </div>
          </div>
          <div className="pin" data-pin="0.684,0.455">
            <motion.div className="pin__in" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: D + 1.6 }}>
              <i className="pin__dot" aria-hidden="true" />
              <motion.i className="pin__line" aria-hidden="true" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.9, ease, delay: D + 1.8 }} />
              <a href="#why" className="pin__card lg">
                <span className="avatars">
                  <img src="https://res2.weblium.site/res/65784c26a16541000fbe2749/65ca213704743a000f667a5c_optimized_1669_c1476x2210-96x118.webp" alt="" loading="lazy" />
                  <img src="https://res2.weblium.site/res/65784c26a16541000fbe2749/65ca21dbf033a7000f25c55f_optimized_1669_c1636x2450-19x29.webp" alt="" loading="lazy" />
                  <img src="https://res2.weblium.site/res/65784c26a16541000fbe2749/65dded541d37b5000e5fdbea_optimized_1920_c1920x2560-0x0.webp" alt="" loading="lazy" />
                  <img src="https://res2.weblium.site/res/65784c26a16541000fbe2749/65cf54f1ec461b000e77c7d9_optimized_1920_c1761x2638-79x77.webp" alt="" loading="lazy" />
                </span>
                <span>
                  Випускників{" "}
                  <b>
                    +<Counter to={5500} delay={0.2} />
                  </b>
                </span>
                <span>
                  TKT ESOL Cambridge{" "}
                  <b>Сертифіковані викладачі</b>
                </span>
              </a>
            </motion.div>
          </div>
        </motion.div>
        <motion.div className="hero__cast" style={film ? { transform: castTransform, opacity: castOpacity, pointerEvents: castEvents } : undefined}>
          <motion.a href="#pricing" className="hero__years" style={film ? left : undefined}>
            <span className="hero__count">
              <Counter to={27} delay={0.2} />
              <sup>р.</sup>
            </span>
            <small>досвіду викладання за міжнародними стандартами</small>
          </motion.a>
          <motion.figure className="hero__figure" style={film ? figure : undefined}>
            <div className="porthole" data-tilt="8">
              <img src="https://res2.weblium.site/res/65784c26a16541000fbe2749/65ca20b304743a000f6678f0_optimized_1669_c1574x2357-71x54.webp" alt="Ірина Ярема — засновниця Перших Київських Курсів" fetchPriority="high" />
            </div>
          </motion.figure>
          <motion.div className="hero__side" style={film ? right : undefined}>
            <a href="./paddington.html" className="gcard lg" data-glare="">
              <span className="gcard__go" aria-hidden="true">↗</span>
              <b>Садочок Paddington</b>
              <small>Англомовний простір для малечі 2–6 років</small>
              <i className="glare" aria-hidden="true" />
            </a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
