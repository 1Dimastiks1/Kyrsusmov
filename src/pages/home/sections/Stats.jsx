import { motion } from "framer-motion";
import { reveal } from "../../../lib/motion.js";
import Counter from "../../../components/Counter.jsx";

export default function Stats() {
  return (
    <section className="stats lg" aria-label="Школа в цифрах">
      <div className="container">
        <div className="stats__grid">
          <motion.article {...reveal} className="stat stat--big" data-glare="">
            <span className="stat__kicker">since 1999</span>
            {" "}
            <b className="stat__num">
              <Counter to={27} />
              <sup>років</sup>
            </b>
            <p data-mist="">Перші, хто приніс у місто креативне вивчення мов. Тут вчилися батьки — тепер приводять дітей.</p>
            <svg className="stat__wave" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 90 C60 90 70 40 130 46 S220 100 270 70 S350 10 400 20 L400 120 L0 120Z" />
              <path className="stat__wave-line" d="M0 90 C60 90 70 40 130 46 S220 100 270 70 S350 10 400 20" />
            </svg>
            <i className="glare" aria-hidden="true" />
          </motion.article>
          <motion.div {...reveal} className="strip plate">
          <article className="stat" data-glare="">
            <span className="stat__kicker">мови</span>
            {" "}
            <b className="stat__num">
              <Counter to={5} />
            </b>
            <div className="stat__flags" aria-label="Англійська, німецька, польська, італійська, іспанська">
              <i style={{ "--a": "#1f3fff", "--b": "#e3242b" }}>EN</i>
              <i style={{ "--a": "#1b1b1b", "--b": "#ffce00" }}>DE</i>
              <i style={{ "--a": "#dc143c", "--b": "#f5f5f5" }}>PL</i>
              <i style={{ "--a": "#009246", "--b": "#ce2b37" }}>IT</i>
              <i style={{ "--a": "#c60b1e", "--b": "#ffc400" }}>ES</i>
            </div>
            <i className="glare" aria-hidden="true" />
          </article>
          <article className="stat" data-glare="">
            <span className="stat__kicker">викладачів у команді</span>
            {" "}
            <b className="stat__num">
              <Counter to={9} />
            </b>
            <div className="stat__faces">
              <img src="https://res2.weblium.site/res/65784c26a16541000fbe2749/65ca213704743a000f667a5c_optimized_1669_c1476x2210-96x118.webp" alt="" loading="lazy" />
              {" "}
              <img src="https://res2.weblium.site/res/65784c26a16541000fbe2749/65ca21dbf033a7000f25c55f_optimized_1669_c1636x2450-19x29.webp" alt="" loading="lazy" />
              {" "}
              <img src="https://res2.weblium.site/res/65784c26a16541000fbe2749/65dded541d37b5000e5fdbea_optimized_1920_c1920x2560-0x0.webp" alt="" loading="lazy" />
              {" "}
              <img src="https://res2.weblium.site/res/65784c26a16541000fbe2749/65cf54f1ec461b000e77c7d9_optimized_1920_c1761x2638-79x77.webp" alt="" loading="lazy" />
              {" "}
              <span>TKT</span>
            </div>
            <i className="glare" aria-hidden="true" />
          </article>
          <article className="stat stat--blue" data-glare="">
            <span className="stat__kicker">рейтинг Google</span>
            {" "}
            <b className="stat__num">4.8</b>
            {" "}
            <span className="stat__stars" aria-hidden="true">★★★★★</span>
            {" "}
            <small>за відгуками студентів і батьків</small>
            <i className="glare" aria-hidden="true" />
          </article>
          <article className="stat stat--wide" data-glare="">
            <span className="stat__kicker">формати</span>
            <ul className="stat__tags">
              <li>Групи 5–10</li>
              <li>Міні-групи 2–4</li>
              <li>1 на 1</li>
              <li>Онлайн</li>
              <li>Офлайн</li>
              <li>Мовні клуби</li>
              <li>Summer Camp</li>
              <li>НМТ</li>
              <li>Cambridge</li>
            </ul>
            <i className="glare" aria-hidden="true" />
          </article>
          </motion.div>
        </div>
        <motion.div {...reveal} className="books">
          <span className="books__label">Навчаємо за оригінальними підручниками</span>
          <div className="books__view">
            <div className="books__track">
              <div className="books__group">
                <b>Oxford</b>
                <i>✦</i>
                <b className="serif">Cambridge</b>
                <i>✦</i>
                <b>Pearson</b>
                <i>✦</i>
                <b className="serif">Macmillan</b>
                <i>✦</i>
                <b>Express Publishing</b>
                <i>✦</i>
                <b className="serif">Longman</b>
                <i>✦</i>
              </div>
              <div className="books__group" aria-hidden="true">
                <b>Oxford</b>
                <i>✦</i>
                <b className="serif">Cambridge</b>
                <i>✦</i>
                <b>Pearson</b>
                <i>✦</i>
                <b className="serif">Macmillan</b>
                <i>✦</i>
                <b>Express Publishing</b>
                <i>✦</i>
                <b className="serif">Longman</b>
                <i>✦</i>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
