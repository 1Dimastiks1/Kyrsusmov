import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ease, reveal, revealTitle } from "../../../lib/motion.js";
import { useMedia } from "../../../lib/useMedia.js";
import { reduceMotion } from "../../../lib/env.js";
import { getLenis, openModal } from "../../../lib/store.js";

const LANGS = [
  { c1: "#1f3fff", hello: "Hello!", name: "Англійська", text: "Головний напрям школи: від Starter до C1, НМТ та Cambridge-іспити. Мовні клуби та розмовна практика.", meta: "Всі вікові групи · A0–C1", code: "EN" },
  { c1: "#e0a100", hello: "Hallo!", name: "Німецька", text: "Для навчання та роботи в Німеччині, Австрії, Швейцарії. Підготовка до Goethe-сертифікатів на запит.", meta: "Діти та дорослі · A1–B2", code: "DE" },
  { c1: "#dc143c", hello: "Cześć!", name: "Польська", text: "Найшвидший старт для вступу до польських університетів та впевненого життя в Польщі.", meta: "Діти та дорослі · A1–B2", code: "PL" },
  { c1: "#00884a", hello: "Ciao!", name: "Італійська", text: "Мова музики, мистецтва й кухні. Атмосферні заняття з викладачем, що живе цією мовою.", meta: "Діти та дорослі · A1–B2", code: "IT" },
  { c1: "#d8590b", hello: "¡Hola!", name: "Іспанська", text: "Акцент на розмовних темах з першого уроку. Офлайн і онлайн у невеликих групах.", meta: "Підлітки та дорослі · A1–B1", code: "ES" },
];

function Card({ lang }) {
  if (!lang) {
    return (
      <article className="lang lang--cta">
        <div className="lang__body">
          <h3>Не знаєте, з чого почати?</h3>
          <p>Пройдіть безкоштовне тестування — методист визначить рівень і підбере групу.</p>
          <button className="btn btn--accent btn--lg" onClick={openModal("Підібрати мову та групу", "Консультація")} data-magnetic="">Підібрати курс</button>
        </div>
      </article>
    );
  }
  return (
    <article className="lang" style={{ "--c1": lang.c1 }}>
      <span className="lang__hello">{lang.hello}</span>
      <div className="lang__body">
        <h3>{lang.name}</h3>
        <p>{lang.text}</p>
        <span className="lang__meta">{lang.meta}</span>
      </div>
      <span className="lang__code">{lang.code}</span>
    </article>
  );
}

function Stage({ progress, onPick }) {
  const [on, setOn] = useState(0);
  useMotionValueEvent(progress, "change", (p) => setOn(Math.min(LANGS.length, Math.max(0, Math.floor(p * (LANGS.length + 1) * 0.999)))));
  const lang = LANGS[on];
  return (
    <div className="tongue" style={{ "--c1": lang?.c1 || "#0f5cf0" }}>
      <div className="tongue__word" aria-hidden="true">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={lang?.code || "cta"} className="serif" initial={{ y: "70%", opacity: 0, rotate: 5 }} animate={{ y: "0%", opacity: 1, rotate: 0 }} exit={{ y: "-60%", opacity: 0, rotate: -4 }} transition={{ duration: 0.9, ease }}>
            {lang?.hello || "Hello!"}
          </motion.span>
        </AnimatePresence>
      </div>
      <div className="tongue__text" data-mist="" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={on} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.28, ease }}>
            {lang ? (
              <>
                <h3>{lang.name}</h3>
                <p>{lang.text}</p>
                <span className="tongue__meta">{lang.meta}</span>
              </>
            ) : (
              <>
                <h3>Не знаєте, з чого почати?</h3>
                <p>Пройдіть безкоштовне тестування — методист визначить рівень і підбере групу.</p>
                <button className="btn btn--accent btn--lg" onClick={openModal("Підібрати мову та групу", "Консультація")} data-magnetic="">Підібрати курс</button>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      <ol className="tongue__list">
        {LANGS.map((l, i) => (
          <li key={l.code}>
            <button aria-pressed={on === i} onClick={() => onPick(i)}>
              <i aria-hidden="true">{l.code}</i>
              {l.name}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function Languages() {
  const section = useRef(null);
  const desktop = useMedia("(min-width: 1101px)");
  const film = desktop && !reduceMotion;
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const onPick = (i) => {
    const top = section.current.getBoundingClientRect().top + window.scrollY;
    const y = top + (section.current.offsetHeight - window.innerHeight) * ((i + 0.5) / (LANGS.length + 1));
    if (getLenis()) getLenis().scrollTo(y, { duration: 1 });
    else window.scrollTo({ top: y });
  };
  return (
    <section ref={section} className={`languages${film ? " is-film" : ""}`} id="languages" data-no-burst="">
      <div className="languages__pin">
        <div className="container languages__head lg">
          <motion.span {...reveal} className="eyebrow">02 — Мови</motion.span>
          <motion.h2 {...revealTitle} className="section-title">
            П'ять мов.{" "}
            <em className="serif">Один дім.</em>
          </motion.h2>
        </div>
        {film ? (
          <Stage progress={scrollYProgress} onPick={onPick} />
        ) : (
          <div className="languages__track">
            {[...LANGS, null].map((lang) => (
              <Card key={lang?.code || "cta"} lang={lang} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
