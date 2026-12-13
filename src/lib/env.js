export const reduceMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const isTouch = typeof window !== "undefined" && window.matchMedia("(hover: none), (pointer: coarse)").matches;
export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = (arr) => arr[(Math.random() * arr.length) | 0];
export const kyivNow = () => new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Kyiv" }));
export const bendsBackdrop = typeof navigator !== "undefined" && !isTouch && Boolean(navigator.userAgentData?.brands?.some(({ brand }) => brand === "Chromium"));
