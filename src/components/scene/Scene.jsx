import { useEffect, useRef, useState } from "react";
import { cancelFrame, frame } from "framer-motion";
import { isTouch, reduceMotion } from "../../lib/env.js";
import { useMedia } from "../../lib/useMedia.js";
import Engine from "./engine.js";

export default function Scene({ scene }) {
  const ref = useRef(null);
  const tall = useMedia("(max-aspect-ratio: 4/5)");
  const [ready, setReady] = useState(false);
  const cut = tall ? scene.tall : scene.wide;

  useEffect(() => {
    const host = ref.current;
    const canvas = document.createElement("canvas");
    host.append(canvas);
    let engine;
    try {
      engine = new Engine({ canvas, ...cut, stations: scene.stations, tint: scene.tint, cover: scene.cover, calmly: isTouch || reduceMotion, glass: isTouch ? ".lg-none" : ".lg, .plate, [data-mist], .section-lead, .lead, .eyebrow, .chip, .title, .section-title, .shifts, .contacts__info, .tongue__list, .tabs, .ask, .gift" });
    } catch {
      canvas.remove();
      return undefined;
    }
    if (!isTouch) document.documentElement.classList.add("has-lens");
    const loop = ({ delta }) => {
      if (document.visibilityState === "visible") engine.step(Math.min(0.1, delta / 1000));
    };
    let timer = 0;
    const later = () => {
      clearTimeout(timer);
      timer = setTimeout(() => engine.measure(), 120);
    };
    let width = window.innerWidth;
    let height = window.innerHeight;
    const onResize = () => {
      if (isTouch && window.innerWidth === width && Math.abs(window.innerHeight - height) < 140) return later();
      width = window.innerWidth;
      height = window.innerHeight;
      return engine.resize();
    };
    const onMove = (e) => {
      if (isTouch || reduceMotion) return;
      engine.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      engine.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const ro = new ResizeObserver(later);
    ro.observe(document.body);
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.classList.add("has-word");
    document.fonts.ready.then(later);
    engine.start(() => setReady(true));
    frame.postRender(loop, true);
    return () => {
      cancelFrame(loop);
      clearTimeout(timer);
      ro.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.classList.remove("has-lens", "has-word");
      engine.destroy();
      canvas.remove();
    };
  }, [cut, scene]);

  return (
    <div className={`scene${ready ? " is-ready" : ""}`} aria-hidden="true">
      <img className="scene__still" src={cut.poster} alt="" fetchPriority="high" />
      <div ref={ref} className="scene__view" />
    </div>
  );
}
