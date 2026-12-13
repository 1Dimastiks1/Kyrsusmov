import { motion } from "framer-motion";
import { reveal, revealTitle } from "../../../lib/motion.js";

export default function Reviews() {
  return (
    <section className="section lg reviews" id="reviews">
      <div className="container">
        <header className="section-head section-head--row">
          <div>
            <motion.span {...reveal} className="eyebrow">07 — Відгуки</motion.span>
            <motion.h2 {...revealTitle} className="section-title">
              Говорять{" "}
              <em className="serif">наші студенти</em>
            </motion.h2>
          </div>
          <motion.a {...reveal} className="google-score" href="https://maps.app.goo.gl/UQ68QSyd8jJ5AJp77" target="_blank" rel="noopener">
            <b>4,8</b>
            {" "}
            <span>
              <i aria-hidden="true">★★★★★</i>
              24 відгуки на Google Maps
            </span>
          </motion.a>
        </header>
        <div className="reviews__grid plate" tabIndex={0} aria-label="Відгуки студентів">
          <motion.figure {...reveal} className="review">
            <blockquote>На Перших Київських Курсах я навчаюсь уже 4-й рік. Викладачі добре пояснюють, заняття цікаві та зрозумілі. Відчуваю, що мій рівень знань покращується.</blockquote>
            <figcaption>
              <span className="review__ava">PD</span>
              <b>Poly Drebet</b>
              <small>Google · ★★★★★</small>
            </figcaption>
          </motion.figure>
          <motion.figure {...reveal} className="review review--accent">
            <blockquote>Курси з моєю родиною вже багато років. Я тут вчилася, потім зрозуміла, що хочу бути вчителем англійської, і після університету прийшла сюди працювати. А зараз довіряю Курсам своїх дітей.</blockquote>
            <figcaption>
              <span className="review__ava">ЮЗ</span>
              <b>Юлія Зозуляк</b>
              <small>Google · ★★★★★</small>
            </figcaption>
          </motion.figure>
          <motion.figure {...reveal} className="review">
            <blockquote>Заняття проходять спокійно й без напруги, матеріал пояснюють доступно. Подобається, що багато уваги приділяють практиці.</blockquote>
            <figcaption>
              <span className="review__ava">SM</span>
              <b>Sofia Mosendz</b>
              <small>Google · ★★★★★</small>
            </figcaption>
          </motion.figure>
          <motion.figure {...reveal} className="review">
            <blockquote>Проходжу курс іспанської — одні з кращих курсів, на яких я була. Невеликі групи, можна займатися офлайн та онлайн, багато розмовних тем.</blockquote>
            <figcaption>
              <span className="review__ava">ЮХ</span>
              <b>Юлія Хабенюк</b>
              <small>група іспанської мови</small>
            </figcaption>
          </motion.figure>
          <motion.figure {...reveal} className="review review--dark">
            <blockquote>After just one month of study, I felt that my English grew up. I can totally recommend First Kyiv Courses to everyone who is still looking for English courses.</blockquote>
            <figcaption>
              <span className="review__ava">DV</span>
              <b>Denys Vovk</b>
              <small>доросла група</small>
            </figcaption>
          </motion.figure>
          <motion.figure {...reveal} className="review">
            <blockquote>За 3 роки отримала величезний багаж знань, без якого не уявляю свого життя. Друзі-одногрупники, прекрасні викладачі та адміністрація!</blockquote>
            <figcaption>
              <span className="review__ava">ОП</span>
              <b>Олександра Пасічко</b>
              <small>група підготовки до ЗНО</small>
            </figcaption>
          </motion.figure>
        </div>
      </div>
    </section>
  );
}
