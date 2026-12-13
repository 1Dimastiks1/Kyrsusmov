import Highlight from "../../../components/kids/Highlight.jsx";
import { motion } from "framer-motion";
import { reveal, revealTitle } from "../../../lib/motion.js";

export default function Reviews() {
  return (
    <section className="section lg deep reviews" id="reviews">
      <div className="container">
        <header className="head head--center">
          <motion.span {...reveal} className="chip">Батьки про нас</motion.span>
          <motion.h2 {...revealTitle} className="title">
            Говорять{" "}
            <Highlight className="hl hl--grass">мами</Highlight>
          </motion.h2>
        </header>
        <div className="reviews__grid plate">
          <motion.figure {...reveal} className="bubble-review" style={{ "--c": "var(--coral)" }}>
            <blockquote>Безмежно вдячна за гарну англійську — дитині завжди було цікаво. Віолетта отримала багато знань! Щиро дякую!</blockquote>
            <figcaption>
              <b>Катерина Сергієнко</b>
              <span>мама студентки групи для дошкільнят</span>
            </figcaption>
          </motion.figure>
          <motion.figure {...reveal} className="bubble-review" style={{ "--c": "var(--berry)" }}>
            <blockquote>Дякуємо чудовій команді супер-вожатих! Вже вдруге з вами — і вдруге позитивні емоції переповнюють. Дякуємо за драйв, щирість і любов до наших дітей!</blockquote>
            <figcaption>
              <b>Діана Гнаб</b>
              <span>мама учасниці English Summer Camp</span>
            </figcaption>
          </motion.figure>
          <motion.figure {...reveal} className="bubble-review" style={{ "--c": "var(--grass)" }}>
            <blockquote>Перші Київські Курси з моєю родиною вже багато років. Я тут вчилася, а тепер з упевненістю довіряю Курсам своїх дітей.</blockquote>
            <figcaption>
              <b>Юлія Зозуляк</b>
              <span>відгук на Google · ★★★★★</span>
            </figcaption>
          </motion.figure>
        </div>
      </div>
    </section>
  );
}
