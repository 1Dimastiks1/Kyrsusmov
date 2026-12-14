import { useSyncExternalStore } from "react";
import { animate } from "framer-motion";
import { reduceMotion } from "./env.js";
import { lockScroll } from "./store.js";

const SEEN = "intro-seen";
const seen = (() => {
  try {
    const was = sessionStorage.getItem(SEEN);
    sessionStorage.setItem(SEEN, "1");
    return Boolean(was);
  } catch {
    return false;
  }
})();

export const intro = { live: !reduceMotion, brief: seen, fill: 0, open: 0, push: 0, time: 0 };

let phase = reduceMotion ? "done" : "hold";
let sceneReady = false;
let wake = null;
const subs = new Set();
const root = document.documentElement;

if (!reduceMotion) root.classList.add("is-intro");

const set = (next) => {
  phase = next;
  subs.forEach((fn) => fn());
};

const subscribe = (fn) => {
  subs.add(fn);
  return () => subs.delete(fn);
};

export const useIntroPhase = () => useSyncExternalStore(subscribe, () => phase);
export const useIntroOpen = () => useIntroPhase() !== "hold";

export function useShow() {
  const open = useIntroOpen();
  return (from, to, transition) => ({ initial: from, animate: open ? to : from, transition });
}

export const introCell = (w, h, kind) => (kind === "comb" ? Math.min(w * 0.42, h * 0.27) : Math.min(w * 0.4, h * 0.29));

export function markScene() {
  sceneReady = true;
  wake?.();
}

const pause = (ms) => new Promise((done) => setTimeout(done, ms));

export function runIntro({ onFill }) {
  if (!intro.live) return () => {};
  let dead = false;
  let hurry = false;
  let filling = null;
  const tell = (v) => {
    intro.fill = v;
    onFill(v);
  };
  const fill = (to, duration, ease) => {
    filling = animate(intro.fill, to, { duration, ease, onUpdate: tell });
    if (hurry) filling.speed = 4;
    return filling;
  };
  const skip = () => {
    hurry = true;
    if (filling) filling.speed = 4;
  };
  const signals = ["pointerdown", "keydown", "wheel"];
  signals.forEach((name) => window.addEventListener(name, skip, { passive: true }));
  const scene = new Promise((done) => {
    if (sceneReady) done();
    wake = done;
  });

  (async () => {
    if (!intro.brief) lockScroll(true);
    if (intro.brief) intro.fill = 0.62;
    tell(intro.fill);
    const ready = Promise.race([Promise.all([scene, document.fonts.ready]), pause(6000)]);
    await Promise.race([scene, pause(1500)]);
    if (dead) return;
    await fill(0.86, intro.brief ? 0.35 : 1.9, [0.45, 0.05, 0.4, 1]);
    await ready;
    if (dead) return;
    await fill(1, intro.brief ? 0.25 : 0.45, [0.3, 0, 0.2, 1]);
    if (dead) return;
    lockScroll(false);
    root.classList.add("is-arriving");
    root.classList.remove("is-intro");
    set("open");
    animate(0, 1, { duration: 2.8, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => (intro.push = v) });
    await animate(0, 1, { duration: 1.7, ease: [0.5, 0, 0.2, 1], onUpdate: (v) => (intro.open = v) });
    if (dead) return;
    set("shown");
    await pause(1300);
    if (dead) return;
    intro.live = false;
    root.classList.remove("is-arriving");
    set("done");
  })();

  return () => {
    dead = true;
    filling?.stop();
    signals.forEach((name) => window.removeEventListener(name, skip));
    lockScroll(false);
  };
}
