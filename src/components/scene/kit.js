export const BETWEEN = 4;

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export const above = (el) => {
  const list = [];
  for (let p = el.parentElement; p && p.tagName !== "MAIN"; p = p.parentElement) list.push(p);
  return list;
};
