import { useSyncExternalStore } from "react";

let state = { open: false, title: "", interest: "", done: false };
const subs = new Set();

export const modalStore = {
  get: () => state,
  subscribe: (fn) => {
    subs.add(fn);
    return () => subs.delete(fn);
  },
  set: (patch) => {
    state = { ...state, ...patch };
    subs.forEach((fn) => fn());
  },
};

export const useModal = () => useSyncExternalStore(modalStore.subscribe, modalStore.get);

export const openModal = (title, interest) => (e) => {
  e?.preventDefault?.();
  modalStore.set({ open: true, done: false, title: title || state.title, interest: interest || state.interest });
};

export const closeModal = () => modalStore.set({ open: false });

let lenisRef = null;
export const setLenis = (l) => (lenisRef = l);
export const getLenis = () => lenisRef;

export function scrollToTarget(target) {
  const el = typeof target === "string" ? document.querySelector(target) : target;
  if (!el) return;
  if (lenisRef?.isStopped) lockScroll(false);
  const anchor = el.closest?.(".fly") || el;
  const place = () => (el === document.body ? 0 : anchor.getBoundingClientRect().top + window.scrollY);
  const easing = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const settle = () => {
    if (lenisRef && Math.abs(place() - window.scrollY) > 2) lenisRef.scrollTo(place(), { duration: 0.6, easing });
  };
  if (lenisRef) lenisRef.scrollTo(place(), { duration: 2.2, easing, onComplete: settle });
  else if (el === document.body) window.scrollTo({ top: 0, behavior: "smooth" });
  else el.scrollIntoView({ behavior: "smooth" });
}

export const scrollToTop = () => scrollToTarget(document.body);

export function lockScroll(lock) {
  if (lenisRef) lock ? lenisRef.stop() : lenisRef.start();
  document.documentElement.classList.toggle("is-locked", lock);
}
