import { useState } from "react";
import { motion } from "framer-motion";
import { reveal, revealTitle } from "../../../lib/motion.js";
import palImg from "../../../assets/scene/pal.webp";

const PHOTO = "https://res2.weblium.site/res/65784c26a16541000fbe2749/";

const COURSES = [
  {
    tag: "2–6 років",
    name: "Дошкільнята",
    text: "Гра, пісні, рух і занурення в мову. Групові заняття для малечі та англомовний садочок Paddington.",
    price: [["від", "240 грн", "/ 60 хв"]],
    extra: (
      <>
        <a href="./paddington.html" className="course__link">
          Садочок Paddington{" "}
          <span>↗</span>
        </a>
        <div className="course__big" aria-hidden="true">2–6</div>
      </>
    ),
    link: true,
  },
  {
    tag: "6–17 років",
    name: "Школярі",
    text: "Міні-групи 2–3 учні або групи 5–8 студентів. Граматика, говоріння, проєкти й мовні клуби.",
    price: [["від", "330 грн", "/ 90 хв"]],
    photo: `${PHOTO}68ac51b0b22075f4b4346b5f_optimized_1280_c1280x851-0x0.webp`,
  },
  {
    tag: "Дорослі",
    name: "Розмовна мова для життя й кар'єри",
    text: "Парні заняття, міні-групи до 4 осіб або групи 5–10 студентів. Онлайн чи офлайн — як зручно.",
    price: [["від", "330 грн", "/ 60 хв"]],
    photo: `${PHOTO}697b28eb9537f0b5abace35f_optimized_1280_c1280x960-0x0.webp`,
  },
  {
    tag: "Вступ",
    name: "НМТ / ЗНО",
    text: "Системна підготовка до тесту з англійської: алгоритми завдань, лексика, пробні тестування.",
    price: [["", "330 грн", "/ 90 хв"]],
    extra: <div className="course__big" aria-hidden="true">200</div>,
  },
  {
    tag: "Міжнародні іспити",
    name: "Cambridge, IELTS, TOEFL",
    price: [["група", "330 грн", ""], ["· індивідуально", "800 грн", "/ 60 хв"]],
    extra: (
      <ul className="course__exams">
        <li>IELTS</li>
        <li>TOEFL</li>
        <li>FCE</li>
        <li>TKT</li>
        <li>PET</li>
        <li>KEY</li>
        <li>YLE</li>
      </ul>
    ),
  },
  {
    tag: "1 на 1",
    name: "Індивідуально",
    text: "Персональна програма, ваш темп і графік. Для дітей від 6 років і дорослих.",
    price: [["", "700 грн", "/ 60 хв"]],
    photo: `${PHOTO}65799c36f4059a000fb19f89_optimized_1920_c1613x1076-151x70.webp`,
  },
];

export default function Programs() {
  const [on, setOn] = useState(0);
  return (
    <section className="section lg programs" id="programs">
      <div className="programs__pal" data-pal={on / (COURSES.length - 1)} aria-hidden="true">
        <img src={palImg} alt="" loading="lazy" />
      </div>
      <div className="container">
        <header className="section-head">
          <motion.span {...reveal} className="eyebrow">01 — Програми</motion.span>
          <motion.h2 {...revealTitle} className="section-title">
            Навчання для кожного{" "}
            <em className="serif">віку й мети</em>
          </motion.h2>
          <motion.p {...reveal} viewport={{ once: true }} className="section-lead">Від перших англійських слів у 2 роки до IELTS для вступу за кордон. Підбираємо групу за рівнем і віком після безкоштовного тестування.</motion.p>
        </header>
        <motion.div {...reveal} className="courses plate">
          {COURSES.map(({ tag, name, text, price, extra, photo, link }, i) => (
            <article key={name} className={`course${price.length > 1 ? " course--two" : ""}${on === i ? " is-on" : ""}`}>
              <div className="course__row">
                <h3>
                  <button type="button" aria-expanded={on === i} aria-controls={`course-${i}`} onClick={() => setOn(i)}>{name}</button>
                </h3>
                <span className="course__tag">{tag}</span>
                <p className="course__price">
                  {price.map(([from, sum, per]) => (
                    <span key={sum}>
                      {from && `${from} `}
                      <b>{sum}</b>
                      {per && ` ${per}`}{" "}
                    </span>
                  ))}
                </p>
                <i className="course__sign" aria-hidden="true" />
              </div>
              <div className="course__more" id={`course-${i}`} inert={on !== i}>
                <div className="course__clip">
                  <div className="course__body">
                    <div className={`course__text${link ? " course__text--link" : ""}`}>
                      {text && <p>{text}</p>}
                      {!photo && extra}
                    </div>
                    {photo && <img src={photo} alt="" loading="lazy" />}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
