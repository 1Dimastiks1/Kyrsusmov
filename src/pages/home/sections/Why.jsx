import ParallaxImg from "../../../components/ParallaxImg.jsx";
import { motion } from "framer-motion";
import { Basket, Elevator, Hub, Laptop, Riffle } from "@lucasmarkes/hairline/react";
import { reveal, revealTitle } from "../../../lib/motion.js";

export default function Why() {
  return (
    <section className="section lg why" id="why">
      <div className="container why__grid">
        <div className="why__sticky">
          <motion.span {...reveal} className="eyebrow">03 — Чому ми</motion.span>
          <motion.h2 {...revealTitle} className="section-title">
            Школа з власними{" "}
            <em className="serif">традиціями</em>
          </motion.h2>
          <motion.p {...reveal} className="section-lead">Перші, хто відкрив у місті креативне вивчення мов. Авторська програма, сертифіковані викладачі та атмосфера, у яку хочеться повертатися.</motion.p>
          <motion.figure {...reveal} className="why__photo">
            <ParallaxImg src="https://res2.weblium.site/res/65784c26a16541000fbe2749/65c64afedc3ff6000fa26dfa_optimized_1395_c1395x931-0x0" alt="Заняття у Перших Київських Курсах" loading="lazy" from={-18} to={0} />
          </motion.figure>
          <motion.div {...reveal} className="why__badge">
            <svg viewBox="0 0 200 200" className="why__ring" aria-hidden="true">
              <defs>
                <path id="circlePath" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
              </defs>
              <text>
                <textPath href="#circlePath">since 1999 · since 1999 · since 1999 ·{" "}</textPath>
              </text>
            </svg>
            <b>27</b>
            <span>років</span>
          </motion.div>
        </div>
        <ol className="why__list plate">
          <motion.li {...reveal} className="why__item">
            <span className="why__num">01</span>
            <div>
              <h3>Викладачі з сертифікатами Cambridge</h3>
              <p>Більшість команди пройшли 3 рівні сертифікації TKT ESOL University of Cambridge та регулярно підвищують кваліфікацію.</p>
            </div>
            <Elevator className="why__fig" label="Ліфт, що піднімається на вищий рівень" intensity={0.7} play />
          </motion.li>
          <motion.li {...reveal} className="why__item">
            <span className="why__num">02</span>
            <div>
              <h3>Невеликі групи 5–10 студентів</h3>
              <p>Кожен говорить на уроці, а викладач чує кожного. Для швидшого результату — міні-групи 2–4 особи.</p>
            </div>
            <Hub className="why__fig" label="Невелика група навколо викладача" intensity={0.7} play />
          </motion.li>
          <motion.li {...reveal} className="why__item">
            <span className="why__num">03</span>
            <div>
              <h3>Онлайн або офлайн — без втрат</h3>
              <p>Захворіли чи поїхали? Підключайтеся до своєї групи онлайн або відпрацюйте заняття в суботу.</p>
            </div>
            <Laptop className="why__fig" label="Відкритий ноутбук для онлайн-заняття" intensity={0.7} play />
          </motion.li>
          <motion.li {...reveal} className="why__item">
            <span className="why__num">04</span>
            <div>
              <h3>Оригінальні підручники</h3>
              <p>Oxford, Cambridge, Express Publishing, Macmillan, Pearson Longman + автентичні аудіо та відео.</p>
            </div>
            <Riffle className="why__fig" label="Полиця з підручниками" intensity={0.7} play />
          </motion.li>
          <motion.li {...reveal} className="why__item">
            <span className="why__num">05</span>
            <div>
              <h3>Мовні клуби та літні табори</h3>
              <p>Розмовна практика, English Summer Camp та події, де мова оживає поза підручником.</p>
            </div>
            <Basket className="why__fig" label="Кошик для пікніка в літньому таборі" intensity={0.7} play />
          </motion.li>
        </ol>
      </div>
    </section>
  );
}
