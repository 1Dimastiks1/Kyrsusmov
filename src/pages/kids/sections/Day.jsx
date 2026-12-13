import Highlight from "../../../components/kids/Highlight.jsx";
import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { reduceMotion } from "../../../lib/env.js";
import { useMedia } from "../../../lib/useMedia.js";
import { reveal, revealTitle } from "../../../lib/motion.js";

const STOPS = [
  { at: 540, c: "var(--sun)", title: "Warm Welcome", text: "Зустріч, «Hello Song», настрій дня та легка розминка." },
  { at: 570, c: "var(--coral)", title: "English Immersion", text: "Ігри з картками, фігурками, пальчикові ігри та веселі діалоги." },
  { at: 615, c: "var(--grass)", title: "Snack & Tea-Time", text: "Ланч і чаювання, культура поведінки за столом, самообслуговування." },
  { at: 645, c: "var(--berry)", title: "Fitness & Rhythm", text: "Оздоровча гімнастика, естафети та логоритміка." },
  { at: 690, c: "var(--pink)", title: "Art / School Prep", text: "Творча майстерня або інтелектуальний блок за віком." },
  { at: 750, c: "var(--sky-d)", title: "Outdoor & Goodbye", text: "Прогулянка на закритому майданчику та зустріч із батьками." },
];
const END = 780;

const two = (n) => String(n).padStart(2, "0");

const clock = (m) => `${two(Math.floor(m / 60))}:${two(Math.floor(m % 60))}`;

export default function Day() {
  const section = useRef(null);
  const desktop = useMedia("(min-width: 1101px)");
  const film = desktop && !reduceMotion;
  const [time, setTime] = useState(STOPS[0].at);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const k = Math.min(0.9999, Math.max(0, p)) * STOPS.length;
    const i = Math.floor(k);
    const to = STOPS[i + 1]?.at || END;
    setTime(STOPS[i].at + (to - STOPS[i].at) * (k - i));
  });
  const left = useTransform(scrollYProgress, (p) => `${p * 100}%`);
  const now = STOPS.findLastIndex((s) => time >= s.at);

  return (
    <section ref={section} className={`section lg deep day${film ? " is-film" : ""}`} id="day">
      <div className="container">
        <header className="head">
          <motion.span {...reveal} className="chip">Один день у Paddington</motion.span>
          <motion.h2 {...revealTitle} className="title">
            Ранкова зміна{" "}
            <Highlight className="hl hl--coral">9:00 – 13:00</Highlight>
          </motion.h2>
          <motion.p {...reveal} className="lead">Друга зміна — з 14:00 до 18:00 за тим самим насиченим ритмом.</motion.p>
        </header>
        <div className="day__clock" aria-hidden="true">
          <svg viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="96" fill="#2b1d10" />
            <circle cx="100" cy="100" r="88" fill="#d9a441" />
            <circle cx="100" cy="100" r="80" fill="#fff4dc" />
            <g className="day__ticks" stroke="#3b2614" strokeLinecap="round">
              <path d="M100 26v12M100 162v12M26 100h12M162 100h12" strokeWidth="5" />
              <path d="M137 36l-5 9M164 63l-9 5M164 137l-9-5M137 164l-5-9M63 164l5-9M36 137l9-5M36 63l9 5M63 36l5 9" strokeWidth="3" />
            </g>
            <text x="100" y="72" textAnchor="middle" fontFamily="Playfair Display, Georgia, serif" fontStyle="italic" fontSize="13" fill="#7a5233">Paddington</text>
            <g style={{ transformOrigin: "100px 100px", transform: `rotate(${((time / 60) % 12) * 30}deg)` }}>
              <path d="M100 100V58" stroke="#1d130a" strokeWidth="7" strokeLinecap="round" />
            </g>
            <g style={{ transformOrigin: "100px 100px", transform: `rotate(${(time % 60) * 6}deg)` }}>
              <path d="M100 100V36" stroke="#1d130a" strokeWidth="4" strokeLinecap="round" />
            </g>
            <circle cx="100" cy="100" r="6" fill="#c8102e" />
          </svg>
          <span>{clock(Math.floor(time / 5) * 5)}</span>
        </div>
        <div className="road">
          <span className="road__line" aria-hidden="true">
            <motion.i style={film ? { scaleX: scrollYProgress, originX: 0 } : undefined} />
          </span>
          <motion.span className="road__ball" aria-hidden="true" style={film ? { left } : undefined}>
            <svg viewBox="0 0 120 70">
              <rect x="2" y="2" width="114" height="56" rx="8" fill="#c8102e" />
              <rect x="2" y="30" width="114" height="3" fill="#8e0b20" />
              <g fill="#ffe6b3">
                <rect x="28" y="8" width="18" height="16" rx="2" />
                <rect x="50" y="8" width="18" height="16" rx="2" />
                <rect x="72" y="8" width="18" height="16" rx="2" />
                <rect x="94" y="8" width="18" height="16" rx="2" />
                <rect x="36" y="37" width="18" height="14" rx="2" />
                <rect x="58" y="37" width="18" height="14" rx="2" />
                <rect x="80" y="37" width="18" height="14" rx="2" />
              </g>
              <rect x="6" y="8" width="18" height="8" rx="1" fill="#1a1a1a" />
              <rect x="6" y="20" width="18" height="16" rx="2" fill="#ffe6b3" />
              <circle cx="26" cy="60" r="9" fill="#1e1e1e" />
              <circle cx="92" cy="60" r="9" fill="#1e1e1e" />
              <circle cx="26" cy="60" r="3.5" fill="#999" />
              <circle cx="92" cy="60" r="3.5" fill="#999" />
            </svg>
          </motion.span>
          <ol className="road__stops plate">
            {STOPS.map((stop, i) => (
              <li key={stop.at} className={`stop${!film || i === now ? " is-on" : ""}`} style={{ "--c": stop.c }}>
                <span className="stop__time">{clock(stop.at)}</span>
                <h3>{stop.title}</h3>
                <p>{stop.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
