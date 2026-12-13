import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { ease, reveal, revealTitle } from "../../../lib/motion.js";
import { openModal } from "../../../lib/store.js";

const TABS = [
  ["kids", "Дошкільнята"],
  ["school", "Школярі"],
  ["adults", "Дорослі"],
  ["exams", "НМТ та іспити"],
  ["solo", "Індивідуальні"],
];

const panelV = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const itemV = { hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } } };

export default function Pricing() {
  const [tab, setTab] = useState("kids");
  const btns = useRef([]);
  const onKey = (e) => {
    const i = TABS.findIndex(([k]) => k === tab);
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    const n = (i + d + TABS.length) % TABS.length;
    setTab(TABS[n][0]);
    btns.current[n]?.focus();
  };
  return (
    <section className="section lg pricing" id="pricing">
      <div className="container">
        <header className="section-head section-head--center">
          <motion.span {...reveal} className="eyebrow">05 — Вартість</motion.span>
          <motion.h2 {...revealTitle} className="section-title">
            Прозорі ціни{" "}
            <em className="serif">без сюрпризів</em>
          </motion.h2>
          <motion.p {...reveal} className="section-lead">Оплата щомісяця за фактичною кількістю занять — 8 або 9 за календарем.</motion.p>
        </header>
        <motion.div {...reveal} className="tabs" role="tablist" onKeyDown={onKey}>
          {TABS.map(([key, label], i) => (
            <button key={key} ref={(el) => (btns.current[i] = el)} role="tab" aria-selected={tab === key} tabIndex={tab === key ? 0 : -1} onClick={() => setTab(key)}>
              {tab === key && <motion.span layoutId="tabs-pill" className="tabs__pill" transition={{ type: "spring", stiffness: 380, damping: 34 }} />}
              <span className="tabs__label">{label}</span>
            </button>
          ))}
        </motion.div>
        <motion.div {...reveal} className="price-panels plate">
          {tab === "kids" && (
          <motion.div key="kids" className="price-panel is-active" role="tabpanel" initial="hidden" animate="show" variants={panelV}>
            <motion.article variants={itemV} className="price" data-glare="">
              <span className="price__kind">Групові заняття дошкільнят</span>
              <div className="price__sum">
                <b>240</b>
                {" "}грн{" "}
                <small>/ 60 хв</small>
              </div>
              <p>Англійська, німецька, польська, італійська</p>
              <button className="btn btn--dark" onClick={openModal("Групові заняття дошкільнят", "Дошкільнята")}>Записатися</button>
              <i className="glare" aria-hidden="true" />
            </motion.article>
            <motion.article variants={itemV} className="price price--featured" data-glare="">
              <span className="price__badge">Paddington</span>
              {" "}
              <span className="price__kind">Група неповного дня 2–6 років</span>
              <div className="price__sum">
                <b>680</b>
                {" "}грн{" "}
                <small>/ день</small>
              </div>
              <p>Англійська, розвиток за віком, арт-класи, підготовка до школи, дитячий фітнес, логоритміка</p>
              <a className="btn btn--accent" href="./paddington.html">Детальніше про садочок</a>
              <i className="glare" aria-hidden="true" />
              <i className="beam" aria-hidden="true" />
            </motion.article>
          </motion.div>
          )}
          {tab === "school" && (
          <motion.div key="school" className="price-panel is-active" role="tabpanel" initial="hidden" animate="show" variants={panelV}>
            <motion.article variants={itemV} className="price" data-glare="">
              <span className="price__kind">Міні-групи · 2–3 студенти</span>
              <div className="price__sum">
                <b>400</b>
                {" "}грн{" "}
                <small>/ 60 хв</small>
              </div>
              <p>Англійська, німецька, польська, італійська</p>
              <button className="btn btn--dark" onClick={openModal("Міні-група для школярів", "Школярі")}>Записатися</button>
              <i className="glare" aria-hidden="true" />
            </motion.article>
            <motion.article variants={itemV} className="price price--featured" data-glare="">
              <span className="price__badge">Популярне</span>
              {" "}
              <span className="price__kind">Групові заняття · 5–8 студентів</span>
              <div className="price__sum">
                <b>330</b>
                {" "}грн{" "}
                <small>/ 90 хв</small>
              </div>
              <p>Англійська, німецька, польська, італійська</p>
              <button className="btn btn--accent" onClick={openModal("Група для школярів", "Школярі")}>Записатися</button>
              <i className="glare" aria-hidden="true" />
              <i className="beam" aria-hidden="true" />
            </motion.article>
          </motion.div>
          )}
          {tab === "adults" && (
          <motion.div key="adults" className="price-panel is-active" role="tabpanel" initial="hidden" animate="show" variants={panelV}>
            <motion.article variants={itemV} className="price" data-glare="">
              <span className="price__kind">Парні заняття · 2–3 студенти</span>
              <div className="price__sum">
                <b>400</b>
                {" "}грн{" "}
                <small>/ 60 хв</small>
              </div>
              <p>Англійська, німецька, польська, італійська</p>
              <button className="btn btn--dark" onClick={openModal("Парні заняття для дорослих", "Дорослі")}>Записатися</button>
              <i className="glare" aria-hidden="true" />
            </motion.article>
            <motion.article variants={itemV} className="price" data-glare="">
              <span className="price__kind">Міні-група · 4 студенти</span>
              <div className="price__sum">
                <b>330</b>
                {" "}грн{" "}
                <small>/ 60 хв</small>
              </div>
              <p>Англійська, німецька, польська, італійська</p>
              <button className="btn btn--dark" onClick={openModal("Міні-група для дорослих", "Дорослі")}>Записатися</button>
              <i className="glare" aria-hidden="true" />
            </motion.article>
            <motion.article variants={itemV} className="price price--featured" data-glare="">
              <span className="price__badge">Найвигідніше</span>
              {" "}
              <span className="price__kind">Групові заняття · 5–10 студентів</span>
              <div className="price__sum">
                <b>330</b>
                {" "}грн{" "}
                <small>/ 90 хв</small>
              </div>
              <p>Англійська, німецька, польська, італійська</p>
              <button className="btn btn--accent" onClick={openModal("Група для дорослих", "Дорослі")}>Записатися</button>
              <i className="glare" aria-hidden="true" />
              <i className="beam" aria-hidden="true" />
            </motion.article>
          </motion.div>
          )}
          {tab === "exams" && (
          <motion.div key="exams" className="price-panel is-active" role="tabpanel" initial="hidden" animate="show" variants={panelV}>
            <motion.article variants={itemV} className="price price--featured" data-glare="">
              <span className="price__badge">Вступ 2027</span>
              {" "}
              <span className="price__kind">Групова підготовка до НМТ</span>
              <div className="price__sum">
                <b>330</b>
                {" "}грн{" "}
                <small>/ 90 хв</small>
              </div>
              <p>Англійська мова: граматика, лексика, тренування тестових форматів</p>
              <button className="btn btn--accent" onClick={openModal("Підготовка до НМТ", "НМТ")}>Записатися</button>
              <i className="glare" aria-hidden="true" />
              <i className="beam" aria-hidden="true" />
            </motion.article>
            <motion.article variants={itemV} className="price" data-glare="">
              <span className="price__kind">Групова підготовка до міжнародних іспитів</span>
              <div className="price__sum">
                <b>330</b>
                {" "}грн{" "}
                <small>/ 60 хв</small>
              </div>
              <p>IELTS, TOEFL, FCE, TKT, PET, KEY, YLE та інші</p>
              <button className="btn btn--dark" onClick={openModal("Міжнародні іспити", "Іспити")}>Записатися</button>
              <i className="glare" aria-hidden="true" />
            </motion.article>
          </motion.div>
          )}
          {tab === "solo" && (
          <motion.div key="solo" className="price-panel is-active" role="tabpanel" initial="hidden" animate="show" variants={panelV}>
            <motion.article variants={itemV} className="price" data-glare="">
              <span className="price__kind">Індивідуально · іноземні мови 6+</span>
              <div className="price__sum">
                <b>700</b>
                {" "}грн{" "}
                <small>/ 60 хв</small>
              </div>
              <p>Англійська, німецька, польська, італійська</p>
              <button className="btn btn--dark" onClick={openModal("Індивідуальні заняття", "Індивідуально")}>Записатися</button>
              <i className="glare" aria-hidden="true" />
            </motion.article>
            <motion.article variants={itemV} className="price price--featured" data-glare="">
              <span className="price__badge">Максимум уваги</span>
              {" "}
              <span className="price__kind">Індивідуально · міжнародні іспити</span>
              <div className="price__sum">
                <b>800</b>
                {" "}грн{" "}
                <small>/ 60 хв</small>
              </div>
              <p>IELTS, TOEFL, FCE, TKT, PET, KEY, YLE та інші</p>
              <button className="btn btn--accent" onClick={openModal("Індивідуальна підготовка до іспиту", "Іспити")}>Записатися</button>
              <i className="glare" aria-hidden="true" />
              <i className="beam" aria-hidden="true" />
            </motion.article>
          </motion.div>
          )}
        </motion.div>
        <motion.div {...reveal} className="gift" data-tilt="">
          <figure className="gift__photo">
            <img src="https://res2.weblium.site/res/65784c26a16541000fbe2749/65c10ba2189701000f3b860a_optimized_1182_c1182x1098-0x0" alt="Подарунковий сертифікат Перших Київських Курсів" loading="lazy" />
          </figure>
          <div className="gift__text">
            <h3>Шукаєте ідеальний подарунок?</h3>
            <p>Подарунковий сертифікат діє на всі рівні та види навчання: англійська, німецька, польська, італійська. В електронному або друкованому вигляді, термін дії — 1 рік.</p>
            <button className="btn btn--accent" onClick={openModal("Замовити подарунковий сертифікат", "Сертифікат")} data-magnetic="">Замовити сертифікат</button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
