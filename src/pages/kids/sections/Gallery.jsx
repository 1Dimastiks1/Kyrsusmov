import Highlight from "../../../components/kids/Highlight.jsx";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { fx } from "../../../components/Confetti.jsx";
import { rand, reduceMotion } from "../../../lib/env.js";
import { useMedia } from "../../../lib/useMedia.js";
import { reveal, revealTitle } from "../../../lib/motion.js";

let topZ = 10;

function Polaroid({ board, r, x, y, children }) {
  const desktop = useMedia("(min-width: 761px)");
  const [z, setZ] = useState(undefined);
  const [rot, setRot] = useState(r);
  const [dragging, setDragging] = useState(false);
  return (
    <motion.figure
      className={`polaroid${dragging ? " is-drag" : ""}`}
      style={{ "--x": x, "--y": y, zIndex: z }}
      drag={desktop}
      dragConstraints={board}
      dragElastic={0.12}
      dragMomentum={false}
      initial={reduceMotion ? { rotate: r } : { y: -200, opacity: 0, rotate: rand(-40, 40) }}
      whileInView={{ y: 0, opacity: 1, rotate: rot }}
      viewport={{ once: true, margin: "0px 0px -25% 0px" }}
      animate={{ rotate: rot }}
      transition={{ type: "spring", stiffness: 160, damping: 11 }}
      onPointerDown={() => setZ(++topZ)}
      onDragStart={() => {
        setDragging(true);
        setRot(0);
      }}
      onDragEnd={() => {
        setDragging(false);
        setRot(rand(-10, 10));
      }}
      onTap={(e) => fx.confetti(e.clientX, e.clientY, 18, 0.6)}
    >
      {children}
    </motion.figure>
  );
}

export default function Gallery() {
  const board = useRef(null);
  return (
    <section className="section lg deep gallery" id="gallery">
      <div className="container">
        <header className="head head--center">
          <motion.span {...reveal} className="chip">Моменти</motion.span>
          <motion.h2 {...revealTitle} className="title">
            Розклади наші{" "}
            <Highlight className="hl hl--coral">фото</Highlight>
          </motion.h2>
          <motion.p {...reveal} className="lead">Перетягуйте полароїди — як на справжньому столі.</motion.p>
        </header>
      </div>
      <div ref={board} className="board">
        <Polaroid board={board} r={-8} x="3%" y="13%">
          <img src="https://res2.weblium.site/res/65784c26a16541000fbe2749/658589c5515fdd000fabecf3_optimized_1248_c1248x832-0x0" alt="Музичне заняття" draggable="false" />
          <figcaption>Best friends ♥</figcaption>
        </Polaroid>
        <Polaroid board={board} r={6} x="21%" y="50%">
          <img src="https://res2.weblium.site/res/649aa7a300f285000ff48c3c/64d60442e75c9e00105b66fa_optimized_998_c998x666-0x0" alt="Гра англійською" draggable="false" />
          <figcaption>Let's play!</figcaption>
        </Polaroid>
        <Polaroid board={board} r={-4} x="63%" y="56%">
          <img src="https://res2.weblium.site/res/649aa7a300f285000ff48c3c/64d0bb7c0c3f1400101cbc49_optimized_1009_c752x752-110x33" alt="Творчість" draggable="false" />
          <figcaption>Little artists</figcaption>
        </Polaroid>
        <Polaroid board={board} r={9} x="81%" y="11%">
          <img src="https://res2.weblium.site/res/65784c26a16541000fbe2749/68ac4f3db22075f4b4346104_optimized_1280_c1280x851-0x0.webp" alt="Заняття дошкільнят" draggable="false" />
          <figcaption>ABC time</figcaption>
        </Polaroid>
        <Polaroid board={board} r={3} x="2%" y="58%">
          <img src="https://res2.weblium.site/res/649aa7a300f285000ff48c3c/64d605d854d231000f51dc60_optimized_930_c930x930-0x0" alt="Фітнес" draggable="false" />
          <figcaption>Move &amp; grow</figcaption>
        </Polaroid>
        <Polaroid board={board} r={-7} x="42%" y="62%">
          <img src="https://res2.weblium.site/res/65784c26a16541000fbe2749/68ac5356b22075f4b434731f_optimized_960_c960x1280-0x0.webp" alt="English Summer Camp" draggable="false" />
          <figcaption>Summer fun</figcaption>
        </Polaroid>
        <Polaroid board={board} r={5} x="82%" y="55%">
          <img src="https://res2.weblium.site/res/649aa7a300f285000ff48c3c/64d60477b3473a000ff919fd_optimized_998_c998x664-0x0" alt="Розвивальні ігри" draggable="false" />
          <figcaption>Discover</figcaption>
        </Polaroid>
      </div>
    </section>
  );
}
