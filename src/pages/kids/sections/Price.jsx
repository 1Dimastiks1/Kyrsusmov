import { fx } from "../../../components/Confetti.jsx";
import Highlight from "../../../components/kids/Highlight.jsx";
import jarImg from "../../../assets/scene/jar.webp";
import { motion } from "framer-motion";
import { reveal, revealTitle } from "../../../lib/motion.js";
import { openModal } from "../../../lib/store.js";
import Counter from "../../../components/Counter.jsx";

export default function Price() {
  return (
    <section className="section lg deep price" id="price">
      <div className="container">
        <header className="head head--center">
          <motion.span {...reveal} className="chip">Вартість</motion.span>
          <motion.h2 {...revealTitle} className="title">
            Чесно і{" "}
            <Highlight className="hl hl--sun">просто</Highlight>
          </motion.h2>
          <motion.p {...reveal} className="lead">Міні-групи 5–10 діток · 4 години · перерва на ланч і чаювання</motion.p>
        </header>
        <motion.div {...reveal} className="shifts">
          <div className="shift">
            <span className="shift__icon shift__icon--sun" />
            <div>
              <b>Перша зміна</b>
              <span>09:00 – 13:00</span>
            </div>
          </div>
          <div className="shift">
            <span className="shift__icon shift__icon--moon" />
            <div>
              <b>Друга зміна</b>
              <span>14:00 – 18:00</span>
            </div>
          </div>
        </motion.div>
        <div className="jar jar--big" aria-hidden="true">
          <img src={jarImg} alt="" width="640" height="640" loading="lazy" />
          <span className="jar__label">
            <b>Marmalade</b>
            <small>est. Paddington</small>
          </span>
        </div>
        <div className="price__grid plate">
          <motion.article {...reveal} className="pcard">
            <span className="pcard__label">Разове відвідування</span>
            <div className="pcard__sum">
              <b><Counter to={680} /></b>
              <span>грн / день</span>
            </div>
            <ul>
              <li>4 години насиченого дня</li>
              <li>Англійська + розвиток за віком</li>
              <li>Ланч і чаювання</li>
            </ul>
            <button className="pill-btn pill-btn--navy pill-btn--block" onClick={openModal("Разове відвідування Paddington", "Разове відвідування")}>Записатися</button>
          </motion.article>
          <motion.article {...reveal} className="pcard pcard--hot">
            <span className="pcard__ribbon">Вигідніше на 400 грн</span>
            {" "}
            <span className="pcard__label">Абонемент на 10 днів</span>
            <div className="pcard__sum">
              <b><Counter to={6400} /></b>
              <span>грн / 10 днів</span>
            </div>
            <ul>
              <li>640 грн замість 680 за день</li>
              <li>Усі напрями та арт-класи</li>
              <li>Ланч і чаювання щодня</li>
            </ul>
            <button className="pill-btn pill-btn--red pill-btn--block" onClick={(e) => {
              fx.confetti(e.clientX, e.clientY, 70);
              openModal("Абонемент Paddington на 10 днів", "Абонемент")(e);
            }}>Обрати абонемент</button>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
