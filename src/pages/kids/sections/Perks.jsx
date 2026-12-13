import { fx } from "../../../components/Confetti.jsx";
import Highlight from "../../../components/kids/Highlight.jsx";
import { motion } from "framer-motion";
import { reveal, revealTitle } from "../../../lib/motion.js";

const pop = (e) => {
  if (e.pointerType !== "mouse") return;
  const icon = e.currentTarget.querySelector(".perk__icon");
  if (!icon) return;
  const r = icon.getBoundingClientRect();
  fx.confetti(r.left + r.width / 2, r.top + r.height / 2, 10, 0.4);
};

export default function Perks() {
  return (
    <section className="section lg deep perks" id="perks">
      <div className="container">
        <header className="head head--center">
          <motion.span {...reveal} className="chip">Спокій для батьків</motion.span>
          <motion.h2 {...revealTitle} className="title">
            Безпечно, тепло{" "}
            <Highlight className="hl hl--berry">і цікаво</Highlight>
          </motion.h2>
        </header>
        <div className="perks__grid">
          <div className="perks__col plate">
          <motion.article {...reveal} onPointerEnter={pop} className="perk" style={{ "--c": "var(--coral)" }}>
            <span className="perk__icon">
              <svg viewBox="0 0 48 48">
                <circle cx="24" cy="24" r="20" fill="currentColor" opacity=".18" />
                <path d="M14 22h20M14 28h12" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M34 26l4 4-4 4" stroke="currentColor" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <h3>Англомовне середовище</h3>
            <p>Все пояснюємо та граємо англійською — малюки вчаться з цікавістю й швидко.</p>
          </motion.article>
          <motion.article {...reveal} onPointerEnter={pop} className="perk" style={{ "--c": "var(--berry)" }}>
            <span className="perk__icon">
              <svg viewBox="0 0 48 48">
                <circle cx="24" cy="24" r="20" fill="currentColor" opacity=".18" />
                <circle cx="18" cy="20" r="5" fill="currentColor" />
                <circle cx="31" cy="20" r="5" fill="currentColor" />
                <path d="M10 36c2-6 14-6 16 0M23 36c2-6 14-6 16 0" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
              </svg>
            </span>
            <h3>Два педагоги на групу</h3>
            <p>Викладач англійської та вихователь-дошкільник. До 10 діток — завжди під наглядом.</p>
          </motion.article>
          <motion.article {...reveal} onPointerEnter={pop} className="perk" style={{ "--c": "var(--grass)" }}>
            <span className="perk__icon">
              <svg viewBox="0 0 48 48">
                <circle cx="24" cy="24" r="20" fill="currentColor" opacity=".18" />
                <path d="M24 12v24M16 20l8-8 8 8M14 36h20" stroke="currentColor" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <h3>Закритий майданчик</h3>
            <p>Щоденна прогулянка на безпечному й цікавому майданчику без сторонніх.</p>
          </motion.article>
          </div>
          <div className="perks__col plate">
          <motion.article {...reveal} onPointerEnter={pop} className="perk" style={{ "--c": "var(--sun-d)" }}>
            <span className="perk__icon">
              <svg viewBox="0 0 48 48">
                <circle cx="24" cy="24" r="20" fill="currentColor" opacity=".18" />
                <path d="M15 25c3 5 15 5 18 0" stroke="currentColor" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                <circle cx="18" cy="19" r="2.5" fill="currentColor" />
                <circle cx="30" cy="19" r="2.5" fill="currentColor" />
              </svg>
            </span>
            <h3>Швидка адаптація</h3>
            <p>Знаходимо персональний підхід і м'яко знайомимо з простором та дітками.</p>
          </motion.article>
          <motion.article {...reveal} onPointerEnter={pop} className="perk" style={{ "--c": "var(--sky-d)" }}>
            <span className="perk__icon">
              <svg viewBox="0 0 48 48">
                <circle cx="24" cy="24" r="20" fill="currentColor" opacity=".18" />
                <path d="M24 11l11 4v9c0 7-5 11-11 13-6-2-11-6-11-13v-9z" stroke="currentColor" strokeWidth="3.5" fill="none" strokeLinejoin="round" />
                <path d="M19 24l4 4 7-8" stroke="currentColor" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <h3>Власне укриття</h3>
            <p>Під першим поверхом: питна вода, снеки, сидячі місця — заняття тривають спокійно.</p>
          </motion.article>
          <motion.article {...reveal} onPointerEnter={pop} className="perk" style={{ "--c": "var(--pink)" }}>
            <span className="perk__icon">
              <svg viewBox="0 0 48 48">
                <circle cx="24" cy="24" r="20" fill="currentColor" opacity=".18" />
                <path d="M24 35s-11-6.5-11-14a6 6 0 0 1 11-3.3A6 6 0 0 1 35 21c0 7.5-11 14-11 14z" fill="currentColor" />
              </svg>
            </span>
            <h3>Щасливе дитинство</h3>
            <p>Інтелектуальний, фізичний, соціальний і творчий розвиток в одному просторі.</p>
          </motion.article>
          </div>
        </div>
      </div>
    </section>
  );
}
