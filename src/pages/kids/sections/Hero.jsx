import { motion, useScroll, useTransform } from "framer-motion";
import { ease } from "../../../lib/motion.js";
import { reduceMotion } from "../../../lib/env.js";
import { openModal } from "../../../lib/store.js";
import BubblesCanvas from "../../../components/kids/BubblesCanvas.jsx";
import jarImg from "../../../assets/scene/jar.webp";
import Sparkles from "../../../components/Sparkles.jsx";

const fadeIn = (i) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1, ease, delay: 0.9 + i * 0.08 },
});

const cardIn = (i) => ({
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1.2, ease, delay: 1 + i * 0.1 },
});

let charIndex = 0;
function Wavy({ text }) {
  return text.split(/(\s+)/).map((word, wi) => {
    if (!word) return null;
    if (/^\s+$/.test(word)) return " ";
    return (
      <span key={wi} style={{ whiteSpace: "nowrap", display: "inline-block" }}>
        {[...word].map((c, ci) => {
          const i = charIndex++;
          return (
            <motion.span
              key={ci}
              className="wl"
              style={{ "--i": i }}
              initial={{ y: "110%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.9, ease, delay: 0.7 + i * 0.02 }}
            >
              {c}
            </motion.span>
          );
        })}
      </span>
    );
  });
}

export default function Hero() {
  charIndex = 0;
  const { scrollYProgress } = useScroll({ offset: ["start start", "100vh start"] });
  const bannerY = useTransform(scrollYProgress, [0, 1], ["0%", "80%"]);
  const bannerOpacity = useTransform(scrollYProgress, [0, 1], [1, 0]);
  return (
    <section className="hero" data-hero="">
      <div className="hero__frame">
        <motion.div className="hero__banner" aria-hidden="true" style={reduceMotion ? undefined : { y: bannerY, opacity: bannerOpacity }}>
          <span className="hero__rule" />
          <span className="hero__banner-text">A little piece of London</span>
          <span className="hero__rule" />
        </motion.div>
        <motion.div className="hero__giant" data-word="" aria-hidden="true" initial={{ y: "78%" }} animate={{ y: "0%" }} transition={{ duration: 2.2, ease, delay: 0.5 }}>Paddington</motion.div>
        <div className="pin" data-pin="0.765,0.715">
          <motion.p {...fadeIn(3)} className="pin__in hero__pin">
            <span className="pin__dot" aria-hidden="true" />
            <span className="pin__line" aria-hidden="true" />
            <span className="pin__card hero__tag lg">
              <b>Please look after this bear.</b>
              {" "}Thank you.
            </span>
          </motion.p>
        </div>
        <BubblesCanvas className="bubbles" />
        <div className="hero__copy lg" data-mist="">
          <motion.p {...fadeIn(0)} className="hero__kicker">
            <span className="dot" />
            {" "}Англомовний садочок · Кам'янець-Подільський
          </motion.p>
          <h1 className="hero__title">
            <span className="hero__l1"><Wavy text="Тут малюки" /></span>{" "}
            <span className="hero__l2">
              <Wavy text="думають" />{" "}
              <Sparkles className="hl"><Wavy text="англійською" /></Sparkles>
            </span>
          </h1>
          <motion.p {...fadeIn(1)} className="hero__lead">
            Маленький шматочок Лондона для дітей{" "}
            <b>2–6 років</b>
            : англійська звучить увесь день — у грі, пісні, творчості та на прогулянці.
          </motion.p>
          <motion.div {...fadeIn(2)} className="hero__cta">
            <button className="pill-btn pill-btn--red" onClick={openModal("Записатися на безкоштовну екскурсію", "Екскурсія")} data-magnetic="">
              <span>Записатися на екскурсію</span>
              <i className="pill-btn__arrow">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </i>
            </button>
            <a href="#directions" className="pill-btn pill-btn--cream">Як проходить день</a>
          </motion.div>
        </div>
      </div>
      <div className="container hero__cards plate">
        <motion.div {...cardIn(0)} className="gcard lg" data-glare="">
          <span className="gcard__big">2–6</span>
          {" "}
          <small>років — три вікові групи: Early Birds, Smart, Preschool</small>
          <i className="glare" aria-hidden="true" />
        </motion.div>
        <motion.button {...cardIn(1)} className="gcard gcard--white lg" data-glare="" onClick={openModal("Записатися на безкоштовну екскурсію", "Екскурсія")}>
          <span className="gcard__go">↗</span>
          {" "}
          <img className="jar jar--mini" src={jarImg} alt="" width="640" height="640" />
          {" "}
          <b>Безкоштовна екскурсія</b>
          {" "}
          <small>Приходьте на чай — познайомимося з малюком</small>
          <i className="glare" aria-hidden="true" />
        </motion.button>
        <motion.div {...cardIn(2)} className="gcard lg" data-glare="">
          <span className="gcard__big">10</span>
          {" "}
          <small>діток максимум у групі · 2 педагоги поруч</small>
          <i className="glare" aria-hidden="true" />
        </motion.div>
      </div>
    </section>
  );
}
