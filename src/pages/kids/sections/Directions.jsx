import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { StackCard, StackImg, useStack } from "../../../components/kids/Stack.jsx";
import Highlight from "../../../components/kids/Highlight.jsx";
import { ease, reveal, revealTitle } from "../../../lib/motion.js";
import { useMedia } from "../../../lib/useMedia.js";
import { reduceMotion } from "../../../lib/env.js";
import { getLenis } from "../../../lib/store.js";

const WORLDS = [
  { bg: "#ffe3e3", c: "var(--coral)", title: "Англійська зануренням", text: "Дошкільнята ще не читають, але розуміють викладача з першого заняття — завдяки мові жестів, яскравим матеріалам і наочним образам. Наші діти навіть думають англійською.", tags: ["Hello Song", "Flashcards", "Role play"], img: "https://res2.weblium.site/res/649aa7a300f285000ff48c3c/64d60442e75c9e00105b66fa_optimized_1248_c1248x832-0x0", alt: "Заняття англійською в Paddington" },
  { bg: "#e3f4ff", c: "var(--sky-d)", title: "Пізнавальне середовище", text: "Особливий формат творчої взаємодії дорослого з дітьми: насичений день, у якому малюки граються, досліджують, комунікують і вигадують.", tags: ["Сенсорика", "Експерименти", "Командні ігри"], img: "https://res2.weblium.site/res/649aa7a300f285000ff48c3c/64d60477b3473a000ff919fd_optimized_1248_c1248x831-0x0", alt: "Розвивальні ігри" },
  { bg: "#fff1c9", c: "var(--sun-d)", title: "Арт-студії та майстер-класи", text: "Творчість пробуджує фантазію, формує почуття прекрасного, піднімає самооцінку й розвиває дрібну моторику.", tags: ["Малювання", "Ліплення", "Аплікація"], img: "https://res2.weblium.site/res/649aa7a300f285000ff48c3c/64d0bb7c0c3f1400101cbc49_optimized_1009_c752x752-110x33", alt: "Арт-студія" },
  { bg: "#e2f8ea", c: "var(--grass)", title: "Підготовка до школи", text: "Через образне мислення вчимо висловлювати думку, запам'ятовувати, логічно й творчо розв'язувати задачі, читати, писати й рахувати.", tags: ["Читання", "Логіка", "Математика"], img: "https://res2.weblium.site/res/649aa7a300f285000ff48c3c/64d602c454d231000f51d7fa_optimized_930_c930x1395-0x0", alt: "Підготовка до школи" },
  { bg: "#efe9ff", c: "var(--berry)", title: "Дитячий фітнес", text: "Продумана дитяча фізкультура: зміцнює здоров'я, формує правильні рухи, поставу, ходу — і навіть рівний почерк та чітке мовлення.", tags: ["Постава", "Координація", "Естафети"], img: "https://res2.weblium.site/res/649aa7a300f285000ff48c3c/64d605d854d231000f51dc60_optimized_930_c930x930-0x0", alt: "Дитячий фітнес" },
  { bg: "#ffe6f3", c: "var(--pink)", title: "Логоритміка", text: "Ігри, вірші, музика й рух ставлять правильну, красиву та плавну вимову, тренують слух, пам'ять, увагу та творчі здібності.", tags: ["Музика", "Вимова", "Ритм"], img: "https://res2.weblium.site/res/65784c26a16541000fbe2749/658589c5515fdd000fabecf3_optimized_1248_c1248x832-0x0", alt: "Логоритміка" },
];

const two = (n) => String(n).padStart(2, "0");

function Tags({ tags }) {
  return (
    <ul className="tags">
      {tags.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

function Film({ progress, onPick }) {
  const [on, setOn] = useState(0);
  useMotionValueEvent(progress, "change", (p) => setOn(Math.min(WORLDS.length - 1, Math.max(0, Math.floor(p * WORLDS.length)))));
  const world = WORLDS[on];
  return (
    <div className="worlds" style={{ "--c": world.c }}>
      <figure className="worlds__photo">
        <AnimatePresence initial={false}>
          <motion.img key={on} src={world.img} alt={world.alt} initial={{ clipPath: "inset(100% 0% 0% 0%)", scale: 1.2 }} animate={{ clipPath: "inset(0% 0% 0% 0%)", scale: 1 }} exit={{ opacity: 0.99 }} transition={{ duration: 0.9, ease }} />
        </AnimatePresence>
      </figure>
      <div className="worlds__text" data-mist="" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={on} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.28, ease }}>
            <h3>{world.title}</h3>
            <p>{world.text}</p>
            <Tags tags={world.tags} />
          </motion.div>
        </AnimatePresence>
      </div>
      <ol className="worlds__list plate">
        {WORLDS.map((w, i) => (
          <li key={w.title}>
            <button aria-pressed={on === i} onClick={() => onPick(i)}>
              <i aria-hidden="true">{two(i + 1)}</i>
              {w.title}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Stack() {
  const stack = useStack();
  return (
    <div ref={stack.ref} className="stack">
      {WORLDS.map((w, i) => (
        <StackCard key={w.title} stack={stack} i={i} n={WORLDS.length} className="stack__card" style={{ "--bg": w.bg, "--c": w.c }}>
          <div className="stack__text">
            <span className="stack__num">{two(i + 1)}</span>
            <h3>{w.title}</h3>
            <p>{w.text}</p>
            <Tags tags={w.tags} />
          </div>
          <figure className="stack__img">
            <StackImg src={w.img} alt={w.alt} loading="lazy" />
          </figure>
        </StackCard>
      ))}
    </div>
  );
}

export default function Directions() {
  const section = useRef(null);
  const desktop = useMedia("(min-width: 1101px)");
  const film = desktop && !reduceMotion;
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const onPick = (i) => {
    const top = section.current.getBoundingClientRect().top + window.scrollY;
    const y = top + (section.current.offsetHeight - window.innerHeight) * ((i + 0.5) / WORLDS.length);
    if (getLenis()) getLenis().scrollTo(y, { duration: 1 });
    else window.scrollTo({ top: y });
  };
  return (
    <section ref={section} className={`section lg directions${film ? " is-film" : ""}`} id="directions">
      <div className="container">
        <header className="head">
          <motion.span {...reveal} className="chip">Що ми робимо</motion.span>
          <motion.h2 {...revealTitle} className="title">
            Шість світів{" "}
            <Highlight className="hl hl--sun">в одному дні</Highlight>
          </motion.h2>
          <motion.p {...reveal} className="lead">Сучасний розвивальний простір, де діти граються, досліджують, вигадують і пізнають нове — англійською.</motion.p>
        </header>
        {film ? <Film progress={scrollYProgress} onPick={onPick} /> : <Stack />}
      </div>
    </section>
  );
}
