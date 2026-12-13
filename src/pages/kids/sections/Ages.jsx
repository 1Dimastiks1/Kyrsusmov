import Highlight from "../../../components/kids/Highlight.jsx";
import { motion } from "framer-motion";
import { reveal, revealTitle } from "../../../lib/motion.js";
import { openModal } from "../../../lib/store.js";

export default function Ages() {
  return (
    <section className="section lg deep ages" id="ages">
      <div className="container">
        <header className="head head--center">
          <motion.span {...reveal} className="chip">Групи за віком</motion.span>
          <motion.h2 {...revealTitle} className="title">
            Програма, що{" "}
            <Highlight className="hl hl--grass">росте разом</Highlight>
            {" "}з дитиною
          </motion.h2>
        </header>
        <div className="ages__grid">
          <motion.article {...reveal} className="age age--1 plate">
            <div className="age__inner">
              <span className="age__years">2–4</span>
              <h3>Early Birds</h3>
              <p>Всебічний розвиток у грі та м'яка адаптація до простору й нових друзів.</p>
              <button className="age__btn" onClick={openModal("Група Early Birds (2–4 роки)", "Early Birds")}>Записатися</button>
            </div>
            <span className="age__bird" aria-hidden="true" />
          </motion.article>
          <motion.article {...reveal} className="age age--2 plate">
            <div className="age__inner">
              <span className="age__years">4–5</span>
              <h3>Smart</h3>
              <p>Навчання, логіка і цифри, творчість та ігри — англійською.</p>
              <button className="age__btn" onClick={openModal("Група Smart (4–5 років)", "Smart")}>Записатися</button>
            </div>
          </motion.article>
          <motion.article {...reveal} className="age age--3 plate">
            <div className="age__inner">
              <span className="age__years">5–6</span>
              <h3>Preschool</h3>
              <p>Підготовка до школи: математика, розвиток мовлення, читання та аналітичне мислення.</p>
              <button className="age__btn" onClick={openModal("Група Preschool (5–6 років)", "Preschool")}>Записатися</button>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
