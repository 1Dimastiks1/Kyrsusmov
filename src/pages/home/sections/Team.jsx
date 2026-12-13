import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ease, reveal, revealTitle } from "../../../lib/motion.js";
import { useMedia } from "../../../lib/useMedia.js";

const TEAM = [
  { initials: "ІЯ", photo: "https://res2.weblium.site/res/65784c26a16541000fbe2749/65ca20b304743a000f6678f0_optimized_1669_c1574x2357-71x54.webp", role: "Засновниця та керівниця", name: "Ірина Ярема", text: "Понад 25 років розвиває освіту міста. Створила школу з авторською програмою та садочок Paddington.", quote: "Успіх — у професіоналізмі та постійному розвитку." },
  { initials: "ОГ", photo: "https://res2.weblium.site/res/65784c26a16541000fbe2749/65ca213704743a000f667a5c_optimized_1669_c1476x2210-96x118.webp", role: "Англійська, італійська · заступниця з навчальної частини", name: "Ольга Груднєва", text: "16 років стажу. Магістр КПНУ ім. Огієнка, 3 рівні TKT ESOL Cambridge.", quote: "A teacher takes a hand, opens a mind, and touches a heart." },
  { initials: "ІД", photo: "https://res2.weblium.site/res/65784c26a16541000fbe2749/65ca21dbf033a7000f25c55f_optimized_1669_c1636x2450-19x29.webp", role: "Англійська · підлітки, дорослі, НМТ", name: "Ірина Дубілей", text: "23 роки стажу. Магістр, 3 рівні TKT ESOL Cambridge, підготовка до спеціспитів.", quote: "Your personality creates your reality." },
  { initials: "ЮЗ", photo: "https://res2.weblium.site/res/65784c26a16541000fbe2749/65dded541d37b5000e5fdbea_optimized_1920_c1920x2560-0x0.webp", role: "Англійська мова", name: "Юлія Зозуляк", text: "21 рік стажу. Колись студентка Курсів — тепер викладачка, яка довіряє школі власних дітей.", quote: "Роби те, у що закоханий, — тоді зможеш усе." },
  { initials: "ЮП", photo: "https://res2.weblium.site/res/65784c26a16541000fbe2749/65ca21c69d2c1b000ea141b2_optimized_1669_c1636x2450-17x13.webp", role: "Англійська та німецька", name: "Юлія Павлуцька", text: "13 років стажу. 3 рівні TKT ESOL Cambridge. Мотивація та орієнтація на результат.", quote: "There is always a chance to make things right." },
  { initials: "НС", photo: "https://res2.weblium.site/res/65784c26a16541000fbe2749/65ca20c331959f000fb3ad74_optimized_1669_c1669x2500-0x0.webp", role: "Англійська · діти та підлітки", name: "Наталія Сіра", text: "10 років стажу. Магістр філології, сертифікат TKT. Новітні технології на кожному уроці.", quote: "Найкращі результати відчутні саме з дітьми." },
  { initials: "ТК", photo: "https://res2.weblium.site/res/65784c26a16541000fbe2749/65cf5714ec461b000e77ce8f_optimized_854_c837x1254-8x8.webp", role: "Англійська мова", name: "Тетяна Качаєва", text: "10 років стажу. Викладачка англійської та німецької, TKT ESOL Cambridge.", quote: "You can!" },
  { initials: "АХ", photo: "https://res2.weblium.site/res/65784c26a16541000fbe2749/65cf54f1ec461b000e77c7d9_optimized_1920_c1761x2638-79x77.webp", role: "Англійська та китайська", name: "Анна Харовська", text: "8 років стажу. Магістр КНУ ім. Шевченка, 3 рівні TKT ESOL Cambridge.", quote: "I touch the future. I teach." },
  { initials: "ЛО", photo: "https://res2.weblium.site/res/65784c26a16541000fbe2749/65d4969ab726fc000effbe62_optimized_1202_c1036x1551-77x128.webp", role: "Англійська мова", name: "Лілія Олійник", text: "Філологиня, сертифікат CEFR B2 English & Culture Studies. Сучасний творчий підхід.", quote: "Love what you do and do what you love." },
];

function useDragScroll(on) {
  const ref = useRef(null);
  const step = () => (ref.current?.querySelector(".person")?.offsetWidth || 320) + 18;
  useEffect(() => {
    const track = ref.current;
    if (!track) return undefined;
    let down = false, startX = 0, startScroll = 0, moved = false;
    const onDown = (e) => {
      if (e.pointerType !== "mouse") return;
      down = true;
      moved = false;
      startX = e.clientX;
      startScroll = track.scrollLeft;
    };
    const onMove = (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) {
        moved = true;
        track.classList.add("is-dragging");
      }
      track.scrollLeft = startScroll - dx;
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      track.classList.remove("is-dragging");
      if (moved) track.scrollTo({ left: Math.round(track.scrollLeft / step()) * step(), behavior: "smooth" });
    };
    track.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      track.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [on]);
  const by = (d) => ref.current?.scrollBy({ left: d * step(), behavior: "smooth" });
  return { ref, prev: () => by(-1), next: () => by(1) };
}

function Spotlight() {
  const [on, setOn] = useState(0);
  const who = TEAM[on];
  return (
    <div className="spot-team">
      <motion.figure {...reveal} className="spot-team__photo">
        {TEAM.map((p, i) => (
          <motion.img key={p.name} src={p.photo} alt={p.name} loading="lazy" decoding="async" initial={false} animate={{ opacity: on === i ? 1 : 0, scale: on === i ? 1 : 1.08 }} transition={{ duration: 0.8, ease }} aria-hidden={on !== i} />
        ))}
      </motion.figure>
      <div className="spot-team__info" data-mist="" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={who.name} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3, ease }}>
            <blockquote>{who.quote}</blockquote>
            <span className="spot-team__role">{who.role}</span>
            <p>{who.text}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      <motion.ol {...reveal} className="spot-team__list plate">
        {TEAM.map((p, i) => (
          <li key={p.name}>
            <button aria-pressed={on === i} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)} onClick={() => setOn(i)}>
              <span>{p.name}</span>
              <i aria-hidden="true">↗</i>
            </button>
          </li>
        ))}
      </motion.ol>
    </div>
  );
}

export default function Team() {
  const wide = useMedia("(min-width: 1101px)");
  const slider = useDragScroll(!wide);
  return (
    <section className="section lg team" id="team">
      <div className="container">
        <header className="section-head section-head--row">
          <div>
            <motion.span {...reveal} className="eyebrow">04 — Команда</motion.span>
            <motion.h2 {...revealTitle} className="section-title">
              Люди, які{" "}
              <em className="serif">запалюють</em>
              {" "}мову
            </motion.h2>
          </div>
          {!wide && <motion.div {...reveal} className="slider-nav">
            <button className="slider-btn" onClick={slider.prev} aria-label="Попередній викладач">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <button className="slider-btn" onClick={slider.next} aria-label="Наступний викладач">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </motion.div>}
        </header>
        {wide && <Spotlight />}
      </div>
      {!wide && <div ref={slider.ref} className="team__track">
        {TEAM.map((p, i) => (
          <motion.article key={p.name} className={`person${i ? "" : " person--lead"}`} initial={{ x: 120, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1.2, ease, delay: i * 0.08 }}>
            <div className="person__photo" data-initials={p.initials}>
              <img src={p.photo} alt={p.name} loading="lazy" decoding="async" />
            </div>
            <span className="person__role">{p.role}</span>
            <h3>{p.name}</h3>
            <p>{p.text}</p>
            <blockquote>{p.quote}</blockquote>
          </motion.article>
        ))}
      </div>}
    </section>
  );
}
