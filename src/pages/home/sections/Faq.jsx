import { Accordion, FaqItem } from "../../../components/Faq.jsx";
import { motion } from "framer-motion";
import { reveal, revealTitle } from "../../../lib/motion.js";

export default function Faq() {
  return (
    <Accordion>
    <section className="section lg faq" id="faq">
      <div className="container faq__grid">
        <header>
          <motion.span {...reveal} className="eyebrow">08 — FAQ</motion.span>
          <motion.h2 {...revealTitle} className="section-title">
            Часті{" "}
            <em className="serif">запитання</em>
          </motion.h2>
          <motion.p {...reveal} className="section-lead">Не знайшли відповідь? Напишіть нам у Telegram або зателефонуйте.</motion.p>
          <motion.a {...reveal} className="btn btn--dark" href="https://t.me/firstkyivcourses" target="_blank" rel="noopener">Написати в Telegram</motion.a>
          <motion.div {...reveal} className="ask glass">
            <div className="ask__faces">
              <img src="https://res2.weblium.site/res/65784c26a16541000fbe2749/65ca20b304743a000f6678f0_optimized_1669_c1574x2357-71x54.webp" alt="" loading="lazy" />
              {" "}
              <img src="https://res2.weblium.site/res/65784c26a16541000fbe2749/65ca213704743a000f667a5c_optimized_1669_c1476x2210-96x118.webp" alt="" loading="lazy" />
              {" "}
              <img src="https://res2.weblium.site/res/65784c26a16541000fbe2749/65ca21c69d2c1b000ea141b2_optimized_1669_c1636x2450-17x13.webp" alt="" loading="lazy" />
              {" "}
              <span className="ask__online" aria-hidden="true" />
            </div>
            <div className="ask__text">
              <b>Підкажемо з вибором курсу</b>
              {" "}
              <span>Пн–Пт 10:00–20:00 · Сб 10:00–14:00</span>
            </div>
            <div className="ask__links">
              <a href="tel:+380673816438" aria-label="Зателефонувати">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
                </svg>
              </a>
              {" "}
              <a href="https://www.instagram.com/1kyivcourses" target="_blank" rel="noopener" aria-label="Instagram">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                </svg>
              </a>
            </div>
          </motion.div>
        </header>
        <div className="faq__list plate">
          <FaqItem className="faq__item" bodyClass="faq__body" q={"Я не знаю свій рівень. Що робити?"}>
<p>Пройдіть тестування онлайн або запишіться на безкоштовну зустріч із методистом — офлайн-тест дає найточнішу оцінку. Далі підберемо групу за рівнем і віком та узгодимо час і місце занять.</p>
</FaqItem>
          <FaqItem className="faq__item" bodyClass="faq__body" q={"Я захворів або не в місті. Що робити?"}>
<p>Попередьте викладача й приєднуйтесь до своєї групи онлайн — ви отримаєте всі матеріали заняття. Якщо онлайн не вийде, заняття можна відпрацювати в суботу в одному з наших офісів.</p>
</FaqItem>
          <FaqItem className="faq__item" bodyClass="faq__body" q={"Як оплатити навчання?"}>
<p>Сума за місяць залежить від кількості занять — 8 або 9. Оплата на розрахунковий рахунок до першого заняття місяця: Приват24, карткою Visa / Mastercard будь-якого банку, через термінал чи касу банку.</p>
</FaqItem>
          <FaqItem className="faq__item" bodyClass="faq__body" q={"За якими підручниками ви працюєте?"}>
<p>Oxford, Cambridge, Express Publishing, Macmillan, Pearson Longman та інші. Плюс автентичні аудіо, відео й інтернет-ресурси з урахуванням ваших цілей та захоплень.</p>
</FaqItem>
          <FaqItem className="faq__item" bodyClass="faq__body" q={"Я викладач. Чи можна долучитися до команди?"}>
<p>
                Так! Ми завжди раді професійним і творчим викладачам. Зателефонуйте або надішліть резюме з фото на{" "}
                <a href="mailto:kursymov.kp@gmail.com">kursymov.kp@gmail.com</a>
                .
              </p>
</FaqItem>
        </div>
      </div>
    </section>
    </Accordion>
  );
}
