import { useState } from "react";
import { fx } from "../../../components/Confetti.jsx";
import { speak } from "../../../components/kids/speak.js";
import Highlight from "../../../components/kids/Highlight.jsx";
import { motion } from "framer-motion";
import { reveal, revealTitle } from "../../../lib/motion.js";

function Word({ word, children, ...props }) {
  const [flipped, setFlipped] = useState(false);
  const onClick = (e) => {
    const say = e.target.closest("[data-say]");
    if (say) {
      speak(say.dataset.say);
      return;
    }
    const next = !flipped;
    setFlipped(next);
    if (next) speak(word);
    const r = e.currentTarget.getBoundingClientRect();
    fx.confetti(r.left + r.width / 2, r.top + r.height / 3, 14, 0.5);
  };
  return (
    <motion.button {...reveal} {...props} className={`word${flipped ? " is-flipped" : ""}`} onClick={onClick} whileTap={{ scale: 0.96 }}>
      {children}
    </motion.button>
  );
}

export default function Words() {
  return (
    <section className="section lg words" id="words">
      <div className="container">
        <header className="head head--center">
          <motion.span {...reveal} className="chip">Paddington's first words</motion.span>
          <motion.h2 {...revealTitle} className="title">
            Перші слова, які{" "}
            <Highlight className="hl hl--sun">скаже малюк</Highlight>
          </motion.h2>
          <motion.p {...reveal} className="lead">Натисніть на картку — переверніть і послухайте, як звучить слово.</motion.p>
        </header>
        <div className="words__grid plate">
          <Word word="Bear" style={{ "--i": "0" }} aria-label="Bear — Ведмедик">
            <span className="word__in">
              <span className="word__face word__face--front">
                <span className="word__emoji" aria-hidden="true">🐻</span>
                <b>Bear</b>
                <small>/beə/</small>
                <span className="word__flip" aria-hidden="true">↻</span>
              </span>
              {" "}
              <span className="word__face word__face--back">
                <b>Ведмедик</b>
                <i>“Paddington is a bear.”</i>
                <span className="word__say" data-say="Bear">▶ Послухати</span>
              </span>
            </span>
          </Word>
          <Word word="Umbrella" style={{ "--i": "1" }} aria-label="Umbrella — Парасолька">
            <span className="word__in">
              <span className="word__face word__face--front">
                <span className="word__emoji" aria-hidden="true">☂️</span>
                <b>Umbrella</b>
                <small>/ʌmˈbrelə/</small>
                <span className="word__flip" aria-hidden="true">↻</span>
              </span>
              {" "}
              <span className="word__face word__face--back">
                <b>Парасолька</b>
                <i>“It's raining — take an umbrella!”</i>
                <span className="word__say" data-say="Umbrella">▶ Послухати</span>
              </span>
            </span>
          </Word>
          <Word word="Bus" style={{ "--i": "2" }} aria-label="Bus — Автобус">
            <span className="word__in">
              <span className="word__face word__face--front">
                <span className="word__emoji" aria-hidden="true">🚌</span>
                <b>Bus</b>
                <small>/bʌs/</small>
                <span className="word__flip" aria-hidden="true">↻</span>
              </span>
              {" "}
              <span className="word__face word__face--back">
                <b>Автобус</b>
                <i>“The red bus goes to Paddington.”</i>
                <span className="word__say" data-say="Bus">▶ Послухати</span>
              </span>
            </span>
          </Word>
          <Word word="Tea" style={{ "--i": "3" }} aria-label="Tea — Чай">
            <span className="word__in">
              <span className="word__face word__face--front">
                <span className="word__emoji" aria-hidden="true">☕</span>
                <b>Tea</b>
                <small>/tiː/</small>
                <span className="word__flip" aria-hidden="true">↻</span>
              </span>
              {" "}
              <span className="word__face word__face--back">
                <b>Чай</b>
                <i>“Tea time! Milk, please.”</i>
                <span className="word__say" data-say="Tea">▶ Послухати</span>
              </span>
            </span>
          </Word>
          <Word word="Hat" style={{ "--i": "4" }} aria-label="Hat — Капелюх">
            <span className="word__in">
              <span className="word__face word__face--front">
                <span className="word__emoji" aria-hidden="true">🎩</span>
                <b>Hat</b>
                <small>/hæt/</small>
                <span className="word__flip" aria-hidden="true">↻</span>
              </span>
              {" "}
              <span className="word__face word__face--back">
                <b>Капелюх</b>
                <i>“Where is my red hat?”</i>
                <span className="word__say" data-say="Hat">▶ Послухати</span>
              </span>
            </span>
          </Word>
          <Word word="Orange" style={{ "--i": "5" }} aria-label="Orange — Апельсин">
            <span className="word__in">
              <span className="word__face word__face--front">
                <span className="word__emoji" aria-hidden="true">🍊</span>
                <b>Orange</b>
                <small>/ˈɒrɪndʒ/</small>
                <span className="word__flip" aria-hidden="true">↻</span>
              </span>
              {" "}
              <span className="word__face word__face--back">
                <b>Апельсин</b>
                <i>“Marmalade is made of oranges.”</i>
                <span className="word__say" data-say="Orange">▶ Послухати</span>
              </span>
            </span>
          </Word>
          <Word word="Rain" style={{ "--i": "6" }} aria-label="Rain — Дощ">
            <span className="word__in">
              <span className="word__face word__face--front">
                <span className="word__emoji" aria-hidden="true">🌧️</span>
                <b>Rain</b>
                <small>/reɪn/</small>
                <span className="word__flip" aria-hidden="true">↻</span>
              </span>
              {" "}
              <span className="word__face word__face--back">
                <b>Дощ</b>
                <i>“Rain, rain, go away!”</i>
                <span className="word__say" data-say="Rain">▶ Послухати</span>
              </span>
            </span>
          </Word>
          <Word word="Friend" style={{ "--i": "7" }} aria-label="Friend — Друг">
            <span className="word__in">
              <span className="word__face word__face--front">
                <span className="word__emoji" aria-hidden="true">🤝</span>
                <b>Friend</b>
                <small>/frend/</small>
                <span className="word__flip" aria-hidden="true">↻</span>
              </span>
              {" "}
              <span className="word__face word__face--back">
                <b>Друг</b>
                <i>“You are my friend!”</i>
                <span className="word__say" data-say="Friend">▶ Послухати</span>
              </span>
            </span>
          </Word>
        </div>
      </div>
    </section>
  );
}
