import LeadForm from "../../../components/LeadForm.jsx";
import { kyivNow } from "../../../lib/env.js";
import { motion } from "framer-motion";
import { reveal, revealTitle } from "../../../lib/motion.js";

const INTERESTS = ["Тестування", "Дошкільнята", "Школярі", "Дорослі", "НМТ", "Іспити", "Індивідуально", "Садочок Paddington"];

export default function Contacts() {
  const day = kyivNow().getDay();
  const today = day === 0 ? "0" : day === 6 ? "6" : "1";
  return (
    <section className="section lg contacts" id="contacts">
      <div className="container contacts__grid">
        <div className="contacts__info">
          <motion.span {...reveal} className="eyebrow">09 — Контакти</motion.span>
          <motion.h2 {...revealTitle} className="section-title">
            Приходьте{" "}
            <em className="serif">в гості</em>
          </motion.h2>
          <div className="contacts__blocks">
            <motion.div {...reveal} className="cblock" data-mist="">
              <span className="cblock__label">Телефони</span>
              {" "}
              <a href="tel:+380673816438" className="cblock__big">(067) 38 164 38</a>
              {" "}
              <a href="tel:+380688829988" className="cblock__big">(068) 88 299 88</a>
            </motion.div>
            <motion.div {...reveal} className="cblock" data-mist="">
              <span className="cblock__label">Email</span>
              {" "}
              <a href="mailto:kursymov.kp@gmail.com">kursymov.kp@gmail.com</a>
            </motion.div>
            <motion.div {...reveal} className="cblock" data-mist="">
              <span className="cblock__label">Адреси · Кам'янець-Подільський</span>
              {" "}
              <a href="https://maps.app.goo.gl/UQ68QSyd8jJ5AJp77" target="_blank" rel="noopener">
                вул. Симона Петлюри, 16{" "}
                <small>головний офіс ↗</small>
              </a>
              {" "}
              <span>вул. Героїв Маріуполя, 4-м</span>
              {" "}
              <span>вул. Данила Галицького, 3-А</span>
            </motion.div>
            <motion.div {...reveal} className="cblock" data-mist="">
              <span className="cblock__label">Графік роботи</span>
              <ul className="hours">
                <li className={today === "1" ? "is-today" : undefined}>
                  <span>Пн–Пт</span>
                  <span>10:00 – 20:00</span>
                </li>
                <li className={today === "6" ? "is-today" : undefined}>
                  <span>Субота</span>
                  <span>10:00 – 14:00</span>
                </li>
                <li className={today === "0" ? "is-today" : undefined}>
                  <span>Неділя</span>
                  <span>Зачинено</span>
                </li>
              </ul>
            </motion.div>
          </div>
          <motion.div {...reveal} className="socials">
            <a href="https://www.instagram.com/1kyivcourses" target="_blank" rel="noopener" aria-label="Instagram">Instagram</a>
            {" "}
            <a href="https://www.facebook.com/1kyivcourses" target="_blank" rel="noopener" aria-label="Facebook">Facebook</a>
            {" "}
            <a href="https://t.me/firstkyivcourses" target="_blank" rel="noopener" aria-label="Telegram">Telegram</a>
            {" "}
            <a href="https://www.tiktok.com/@1kyivcourses" target="_blank" rel="noopener" aria-label="TikTok">TikTok</a>
            {" "}
            <a href="https://www.youtube.com/channel/UCN10CmwrGdQaoWlQeruTt5w" target="_blank" rel="noopener" aria-label="YouTube">YouTube</a>
          </motion.div>
        </div>
        <div className="contacts__side">
          <LeadForm
            motionProps={reveal}
            className="lead-card plate"
            okClass="lead-card__ok"
            ok="✓ Дякуємо! Ми зателефонуємо найближчим часом."
            interest="Тестування"
            fields={{ interests: INTERESTS, submit: "Надіслати заявку" }}
          >
            <h3>Залиште заявку</h3>
            <p>Передзвонимо протягом 15 хвилин у робочий час.</p>
          </LeadForm>
          <motion.div {...reveal} className="map">
            <iframe title="Карта: вул. Симона Петлюри, 16, Кам'янець-Подільський" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=48.6760332,26.586097&z=17&output=embed" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
