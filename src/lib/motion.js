export const ease = [0.16, 1, 0.3, 1];

const view = { once: true, margin: "0px 0px -8% 0px" };

export const reveal = {
  initial: { opacity: 0, y: 70, z: -260, rotateX: 18, transformPerspective: 1100 },
  whileInView: { opacity: 1, y: 0, z: 0, rotateX: 0, transitionEnd: { transform: "none" } },
  viewport: view,
  transition: { duration: 1.2, ease },
};

export const revealTitle = {
  initial: { opacity: 0, y: "0.6em", scale: 0.86, filter: "blur(12px)" },
  whileInView: { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", transitionEnd: { filter: "none" } },
  viewport: view,
  transition: { duration: 1.3, ease },
};

export const stagger = (i, base = 0) => ({
  ...reveal,
  transition: { duration: 1.2, ease, delay: base + i * 0.08 },
});

export const heroIn = (delay) => ({
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1.1, ease, delay },
});
