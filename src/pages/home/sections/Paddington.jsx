import { motion } from "framer-motion";
import { reveal } from "../../../lib/motion.js";

export default function Paddington() {
  return (
    <section className="kids-promo" id="paddington">
      <div className="container">
        <motion.a {...reveal} href="./paddington.html" className="kids-promo__card">
          <div className="kids-promo__bubbles" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <i />
            <i />
          </div>
          <div className="kids-promo__text" data-mist="">
            <span className="kids-promo__eyebrow">Новий формат · 2–6 років</span>
            <h2>Paddington — перший англомовний садочок у Кам'янці</h2>
            <p>Двомовні малюки, які навіть думають англійською. Арт-студії, фітнес, логоритміка та підготовка до школи.</p>
            <span className="kids-promo__go">
              Відкрити сторінку садочка{" "}
              <b>↗</b>
            </span>
          </div>
          <div className="kids-promo__visual">
            <figure className="kids-promo__photo">
              <img src="https://res2.weblium.site/res/65784c26a16541000fbe2749/68ac4f3db22075f4b4346104_optimized_1280_c1280x851-0x0.webp" alt="Заняття для дошкільнят" loading="lazy" />
            </figure>
            <div className="kids-promo__letters" aria-hidden="true">
              <span>A</span>
              <span>B</span>
              <span>C</span>
            </div>
          </div>
        </motion.a>
      </div>
    </section>
  );
}
