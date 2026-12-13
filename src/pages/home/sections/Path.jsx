import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ease, reveal, revealTitle } from "../../../lib/motion.js";
import { openModal } from "../../../lib/store.js";

const STAIRS = [
  ["A0", "Starter", "22%"],
  ["A1", "Elementary", "34%"],
  ["A2", "Pre-Inter", "47%"],
  ["B1", "Intermediate", "61%"],
  ["B2", "Upper-Inter", "77%"],
  ["C1", "Advanced", "94%"],
];

const LEVELS = [
  { t: "Перші слова", p: "Вітаєтеся, знайомитеся, називаєте кольори, числа й речі навколо. Ідеальний старт для малюків і тих, хто починає з нуля.", c: ["Привітатися й представитися", "Зрозуміти прості інструкції", "Прочитати й написати базові слова"] },
  { t: "Прості розмови", p: "Розповідаєте про себе, родину й день, розумієте повільне мовлення на знайомі теми.", c: ["Замовити каву чи купити квиток", "Заповнити просту анкету", "Поставити й відповісти на базові питання"] },
  { t: "Впевнено в побуті", p: "Пояснюєте маршрут, домовляєтеся про зустріч, переказуєте прочитане коротким текстом.", c: ["Спілкуватися в подорожі", "Писати короткі листи й повідомлення", "Розуміти головне в простих відео"] },
  { t: "Самостійний рівень", p: "Підтримуєте розмову на більшість тем, висловлюєте думку й пояснюєте свою позицію. Рівень для НМТ та B1 Preliminary.", c: ["Дивитися серіали із субтитрами", "Пройти співбесіду простою англійською", "Написати есе чи мотиваційний лист"] },
  { t: "Вільно й природно", p: "Говорите спонтанно, розумієте фільми й статті, аргументуєте. Рівень B2 First і вимога багатьох вишів.", c: ["Працювати в міжнародній команді", "Вступати до закордонних університетів", "Дивитися фільми в оригіналі"] },
  { t: "Майже як носій", p: "Гнучко користуєтеся мовою для навчання й роботи, розумієте підтекст. Рівень C1 Advanced та IELTS 7+.", c: ["Виступати й вести переговори", "Читати фахову літературу", "Навчатися за кордоном англійською"] },
];

export default function Path() {
  const [cur, setCur] = useState(0);
  const level = LEVELS[cur];
  return (
    <section className="section lg path" id="path">
      <div className="container">
        <header className="section-head section-head--row">
          <div>
            <motion.span {...reveal} className="eyebrow">Рівні CEFR</motion.span>
            <motion.h2 {...revealTitle} className="section-title">
              Ваш шлях від{" "}
              <em className="serif">«Hello»</em>
              {" "}до вільної мови
            </motion.h2>
          </div>
          <motion.p {...reveal} className="section-lead path__lead">Шкала Ради Європи — та сама, за якою оцінюють Cambridge-іспити. Наведіть на сходинку, щоб побачити, що ви вмітимете.</motion.p>
        </header>
        <div className="path__stage">
          <motion.div className="path__stairs" initial="down" whileInView="up" viewport={{ once: true, amount: 0.35 }}>
            {STAIRS.map(([code, name, h], i) => (
              <motion.button
                key={code}
                className="stair plate"
                style={{ "--h": h, "--i": i, originY: 1 }}
                aria-pressed={cur === i}
                onPointerEnter={() => setCur(i)}
                onFocus={() => setCur(i)}
                onClick={() => setCur(i)}
                variants={{ down: { scaleY: 0 }, up: { scaleY: 1, transition: { duration: 1.2, ease, delay: i * 0.08 } } }}
              >
                <span className="stair__code">{code}</span>
                <span className="stair__name">{name}</span>
              </motion.button>
            ))}
            <motion.svg
              className="path__flag"
              viewBox="0 0 40 52"
              aria-hidden="true"
              variants={{ down: { y: -60, opacity: 0 }, up: { y: 0, opacity: 1, transition: { type: "spring", stiffness: 260, damping: 12, delay: 0.6 } } }}
            >
              <path d="M6 50V4" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              <path d="M8 5h26l-7 9 7 9H8z" fill="#1f6bff" />
            </motion.svg>
          </motion.div>
          <div className="path__info" data-mist="" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={cur}
                initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -10, filter: "blur(6px)" }}
                transition={{ duration: 0.35, ease }}
              >
                <span className="path__badge">{STAIRS[cur][0]}</span>
                <h3>{level.t}</h3>
                <p>{level.p}</p>
                <ul className="path__can">
                  {level.c.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
            <button className="btn btn--accent" onClick={openModal("Визначити мій рівень", "Тестування")} data-magnetic="">Визначити мій рівень</button>
          </div>
        </div>
      </div>
    </section>
  );
}
