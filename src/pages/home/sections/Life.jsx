import ParallaxImg from "../../../components/ParallaxImg.jsx";
import { motion } from "framer-motion";
import { reveal, revealTitle } from "../../../lib/motion.js";

export default function Life() {
  return (
    <section className="section lg life" id="life">
      <div className="container">
        <header className="section-head section-head--center">
          <motion.span {...reveal} className="eyebrow">Атмосфера</motion.span>
          <motion.h2 {...revealTitle} className="section-title">
            Більше, ніж{" "}
            <em className="serif">уроки</em>
          </motion.h2>
          <motion.p {...reveal} className="section-lead">Проєкти, мовні клуби, свята й літні табори — мова оживає там, де цікаво.</motion.p>
        </header>
        <div className="mosaic">
          <motion.figure {...reveal} className="tile tile--a">
            <ParallaxImg src="https://res2.weblium.site/res/65784c26a16541000fbe2749/6579d736b374c4000e887493_optimized_1920_c1920x1281-0x0.webp" alt="Студенти працюють над проєктом" loading="lazy" from={-6} to={6} scale={1.12} />
            <figcaption>
              <b>Проєктна робота</b>
              <span>Говоримо, створюємо, презентуємо</span>
            </figcaption>
          </motion.figure>
          <motion.figure {...reveal} className="tile tile--b">
            <ParallaxImg src="https://res2.weblium.site/res/65784c26a16541000fbe2749/68ac5356b22075f4b434731f_optimized_960_c960x1280-0x0.webp" alt="Літній табір на екскурсії" loading="lazy" from={-6} to={6} scale={1.12} />
            <figcaption>
              <b>English Summer Camp</b>
              <span>Мова на канікулах</span>
            </figcaption>
          </motion.figure>
          <motion.div {...reveal} className="tile tile--quote" data-mist="">
            <span className="tile__mark" aria-hidden="true">♥</span>
            {" "}
            <span className="tile__kicker">Історія з команди</span>
            <p>Юлія колись була студенткою Курсів — тепер викладає тут і довіряє школі власних дітей.</p>
            <span className="tile__who">
              <img src="https://res2.weblium.site/res/65784c26a16541000fbe2749/65dded541d37b5000e5fdbea_optimized_1920_c1920x2560-0x0.webp" alt="" loading="lazy" />
              <b>Юлія Зозуляк</b>
              {" "}· викладачка
            </span>
          </motion.div>
          <motion.figure {...reveal} className="tile tile--c">
            <ParallaxImg src="https://res2.weblium.site/res/65784c26a16541000fbe2749/657f6a28286f8a000e39b70d_optimized" alt="Група студентів у класі" loading="lazy" from={-6} to={6} scale={1.12} />
            <figcaption>
              <b>Мовні клуби</b>
              <span>Розмовна практика без страху</span>
            </figcaption>
          </motion.figure>
          <motion.figure {...reveal} className="tile tile--d">
            <ParallaxImg src="https://res2.weblium.site/res/65784c26a16541000fbe2749/6641d8e3587eb5b25b877847_optimized_1000_c1000x667-0x0" alt="Ювілейне видання школи" loading="lazy" from={-6} to={6} scale={1.12} />
            <figcaption>
              <b>Свята й традиції</b>
              <span>25 років разом — і далі</span>
            </figcaption>
          </motion.figure>
          <motion.div {...reveal} className="tile tile--clubs">
            <span className="tile__kicker">Поза уроками</span>
            <ul>
              <li>
                <i>💬</i>
                Speaking club
              </li>
              <li>
                <i>☀️</i>
                Summer camp
              </li>
              <li>
                <i>🎉</i>
                Свята школи
              </li>
            </ul>
          </motion.div>
          <motion.figure {...reveal} className="tile tile--e">
            <ParallaxImg src="https://res2.weblium.site/res/65784c26a16541000fbe2749/68ac4f3db22075f4b4346104_optimized_1280_c1280x851-0x0.webp" alt="Заняття для дошкільнят" loading="lazy" from={-6} to={6} scale={1.12} />
            <figcaption>
              <b>Від 2 років</b>
              <span>Гра, рух і перші слова</span>
            </figcaption>
          </motion.figure>
        </div>
      </div>
    </section>
  );
}
