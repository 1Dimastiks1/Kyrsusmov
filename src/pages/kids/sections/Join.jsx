import Highlight from "../../../components/kids/Highlight.jsx";
import { useRef } from "react";
import { motion, useScroll } from "framer-motion";
import { ease } from "../../../lib/motion.js";
import { reveal, revealTitle } from "../../../lib/motion.js";

export default function Join() {
  const grid = useRef(null);
  const { scrollYProgress } = useScroll({ target: grid, offset: ["start 85%", "end 60%"] });
  return (
    <section className="section lg deep join" id="join">
      <div className="container">
        <header className="head head--center">
          <motion.span {...reveal} className="chip">Next stop — Paddington</motion.span>
          <motion.h2 {...revealTitle} className="title">
            Чотири зупинки{" "}
            <Highlight className="hl hl--coral">до першого дня</Highlight>
          </motion.h2>
        </header>
        <div className="join__line" aria-hidden="true">
          <motion.span style={{ scaleX: scrollYProgress, originX: 0 }} />
        </div>
        <div ref={grid} className="join__grid">
          <motion.article className="ticket" style={{ "--i": "0" }} initial={{ y: 60, rotate: -4, opacity: 0 }} whileInView={{ y: 0, rotate: 0, opacity: 1 }} viewport={{ once: true, margin: "0px 0px -15% 0px" }} transition={{ duration: 1, ease, delay: 0.0 }}>
            <div className="ticket__main">
              <span className="ticket__kicker">Platform 1</span>
              <h3>Заявка</h3>
              <p>Залиште заявку або зателефонуйте — розкажемо про групи й вільні місця.</p>
            </div>
            <div className="ticket__stub" aria-hidden="true">
              <span>1</span>
              <small>Hello!</small>
              <i className="ticket__code" />
            </div>
          </motion.article>
          <motion.article className="ticket" style={{ "--i": "1" }} initial={{ y: 60, rotate: 4, opacity: 0 }} whileInView={{ y: 0, rotate: 0, opacity: 1 }} viewport={{ once: true, margin: "0px 0px -15% 0px" }} transition={{ duration: 1, ease, delay: 0.12 }}>
            <div className="ticket__main">
              <span className="ticket__kicker">Platform 2</span>
              <h3>Екскурсія</h3>
              <p>Приходьте з малюком на чай: покажемо класи, майданчик і познайомимо з педагогами.</p>
            </div>
            <div className="ticket__stub" aria-hidden="true">
              <span>2</span>
              <small>Tea time</small>
              <i className="ticket__code" />
            </div>
          </motion.article>
          <motion.article className="ticket" style={{ "--i": "2" }} initial={{ y: 60, rotate: -4, opacity: 0 }} whileInView={{ y: 0, rotate: 0, opacity: 1 }} viewport={{ once: true, margin: "0px 0px -15% 0px" }} transition={{ duration: 1, ease, delay: 0.24 }}>
            <div className="ticket__main">
              <span className="ticket__kicker">Platform 3</span>
              <h3>Адаптація</h3>
              <p>М'яко знайомимо з групою — у своєму темпі, з персональним підходом.</p>
            </div>
            <div className="ticket__stub" aria-hidden="true">
              <span>3</span>
              <small>Step by step</small>
              <i className="ticket__code" />
            </div>
          </motion.article>
          <motion.article className="ticket" style={{ "--i": "3" }} initial={{ y: 60, rotate: 4, opacity: 0 }} whileInView={{ y: 0, rotate: 0, opacity: 1 }} viewport={{ once: true, margin: "0px 0px -15% 0px" }} transition={{ duration: 1, ease, delay: 0.36 }}>
            <div className="ticket__main">
              <span className="ticket__kicker">Platform 4</span>
              <h3>Welcome aboard!</h3>
              <p>Перший повноцінний день у Paddington. Далі — англійська щодня.</p>
            </div>
            <div className="ticket__stub" aria-hidden="true">
              <span>4</span>
              <small>Lovely!</small>
              <i className="ticket__code" />
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
