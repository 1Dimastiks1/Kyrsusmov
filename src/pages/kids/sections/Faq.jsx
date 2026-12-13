import Highlight from "../../../components/kids/Highlight.jsx";
import { Accordion, FaqItem } from "../../../components/Faq.jsx";
import { motion } from "framer-motion";
import { reveal, revealTitle } from "../../../lib/motion.js";
import bearImg from "../../../assets/scene/bear.webp";

export default function Faq() {
  return (
    <Accordion>
    <section className="section lg deep kfaq" id="faq">
      <div className="container">
        <header className="head head--center">
          <motion.span {...reveal} className="chip">Питання батьків</motion.span>
          <motion.h2 {...revealTitle} className="title">
            Коротко{" "}
            <Highlight className="hl hl--berry">про важливе</Highlight>
          </motion.h2>
        </header>
        <div className="kfaq__layout">
          <motion.aside {...reveal} className="bearnote">
            <img src={bearImg} alt="Ведмедик — талісман садочка" width="1110" height="840" loading="lazy" />
            <div className="bearnote__bubble" data-mist="">
              <b>Ще є питання?</b>
              <p>Зателефонуйте — розповімо все, як за чашкою чаю.</p>
              <div className="bearnote__links">
                <a href="tel:+380688829988">(068) 88 299 88</a>
                {" "}
                <a href="tel:+380673816438">(067) 38 164 38</a>
              </div>
            </div>
            <span className="bearnote__tag">Please look after this bear. Thank you.</span>
          </motion.aside>
          <div className="kfaq__inner plate">
            <FaqItem className="kfaq__item" bodyClass="kfaq__body" q={"З якого віку можна прийти?"}>
<p>Приймаємо малюків від 2 до 6 років. Групи формуються за віком: Early Birds (2–4), Smart (4–5) та Preschool (5–6).</p>
</FaqItem>
            <FaqItem className="kfaq__item" bodyClass="kfaq__body" q={"Дитина не знає англійської — це проблема?"}>
<p>Зовсім ні. Малюки розуміють викладача з першого дня завдяки жестам, наочним матеріалам та грі — це метод занурення.</p>
</FaqItem>
            <FaqItem className="kfaq__item" bodyClass="kfaq__body" q={"Скільки дітей у групі й хто з ними працює?"}>
<p>У міні-групі 5–10 діток. Одночасно працюють викладач англійської та вихователь-дошкільник.</p>
</FaqItem>
            <FaqItem className="kfaq__item" bodyClass="kfaq__body" q={"Що буде під час повітряної тривоги?"}>
<p>Укриття розташоване під першим поверхом: є питна вода, снеки та сидячі місця. Педагоги спокійно переводять дітей і продовжують ігри.</p>
</FaqItem>
            <FaqItem className="kfaq__item" bodyClass="kfaq__body" q={"Чи можна прийти на екскурсію?"}>
<p>Так! Залиште заявку — ми зателефонуємо, підкажемо локацію й узгодимо зручний час, щоб ви з малюком познайомилися з простором.</p>
</FaqItem>
          </div>
        </div>
      </div>
    </section>
    </Accordion>
  );
}
