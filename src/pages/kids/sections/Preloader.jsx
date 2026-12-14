import { motion } from "framer-motion";
import Intro from "../../../components/Intro.jsx";
import bear from "../../../assets/scene/bear.webp";
import { ease } from "../../../lib/motion.js";

export default function Preloader() {
  return (
    <Intro kind="comb">
      <motion.div className="intro__bear" exit={{ opacity: 0 }} transition={{ duration: 0.1, delay: 0.46 }}>
        <motion.img src={bear} alt="" width="1110" height="840" fetchPriority="high" initial={{ y: "72%", rotate: -5 }} animate={{ y: "0%", rotate: [-5, 3, -2.5, 2, 0] }} exit={{ y: "124%", transition: { duration: 0.5, ease: [0.55, -0.25, 0.8, 0.5] } }} transition={{ y: { duration: 1.1, ease, delay: 0.3 }, rotate: { duration: 2.2, ease: "easeInOut", delay: 0.3 } }} />
      </motion.div>
      <motion.p className="intro__line" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 14 }} transition={{ duration: 0.6, ease }}>
        A little piece of London
      </motion.p>
    </Intro>
  );
}
