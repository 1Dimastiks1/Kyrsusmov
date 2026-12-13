import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { reveal, revealTitle } from "../../../lib/motion.js";
import { openModal } from "../../../lib/store.js";

export default function Steps() {
  const list = useRef(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 75%", "end 45%"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const [on, setOn] = useState(-1);
  useMotionValueEvent(scrollYProgress, "change", (p) => setOn(Math.floor(p * 3 + 0.08)));
  return (
    <section className="section lg steps" id="steps">
      <div className="container">
        <header className="section-head">
          <motion.span {...reveal} className="eyebrow">06 — Старт</motion.span>
          <motion.h2 {...revealTitle} className="section-title">
            Чотири кроки до{" "}
            <em className="serif">першого уроку</em>
          </motion.h2>
        </header>
        <ol ref={list} className="steps__list">
          <motion.span className="steps__line" aria-hidden="true" style={{ "--p": scale }}>
            <span className="steps__fill" />
            <svg className="steps__plane" viewBox="0 0 48 48">
              <path d="M44 24 4 6l10 18z" fill="#fff" />
              <path d="M44 24 4 42l10-18z" fill="#cfe4f8" />
              <path d="M44 24H14l-4 9z" fill="#8fbfec" />
            </svg>
          </motion.span>
          <li data-mist="" className={on >= 0 ? "is-on" : undefined}>
            <span className="steps__dot">1</span>
            <h3>Тестування</h3>
            <p>Безкоштовно визначаємо рівень онлайн або з методистом.</p>
          </li>
          <li data-mist="" className={on >= 1 ? "is-on" : undefined}>
            <span className="steps__dot">2</span>
            <h3>Перше заняття</h3>
            <p>Приходите до підібраної групи та знайомитеся з викладачем.</p>
          </li>
          <li data-mist="" className={on >= 2 ? "is-on" : undefined}>
            <span className="steps__dot">3</span>
            <h3>Комфорт</h3>
            <p>Переконуєтеся, що атмосфера й темп вам підходять.</p>
          </li>
          <li data-mist="" className={on >= 3 ? "is-on" : undefined}>
            <span className="steps__dot">4</span>
            <h3>Welcome!</h3>
            <p>Вітаємо в команді Перших Київських Курсів.</p>
          </li>
        </ol>
        <motion.div {...reveal} className="steps__cta">
          <button className="btn btn--accent btn--lg" onClick={openModal("Безкоштовне тестування рівня", "Тестування")} data-magnetic="">Пройти безкоштовне тестування</button>
        </motion.div>
      </div>
    </section>
  );
}
