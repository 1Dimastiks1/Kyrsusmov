import { useEffect, useRef } from "react";
import { pick, rand, reduceMotion } from "../lib/env.js";

const PALETTE = ["#d7263d", "#f39c27", "#2a5db0", "#ffc56b", "#5d8bd6", "#e2667e", "#7ea4ff"];
let parts = [];
let wake = () => {};

const push = (p) => {
  parts.push(p);
  wake();
};

export const fx = {
  confetti(x, y, n = 60, power = 1) {
    if (reduceMotion) return;
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2);
      const s = rand(3, 10) * power;
      push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - rand(2, 6) * power, g: 0.22, drag: 0.985,
        rot: rand(0, 6), vr: rand(-0.3, 0.3), size: rand(7, 14), color: pick(PALETTE),
        shape: pick(["rect", "rect", "circle", "star"]), life: 1.4, decay: rand(0.008, 0.014),
      });
    }
  },
  rain(n = 160) {
    if (reduceMotion) return;
    for (let i = 0; i < n; i++) {
      push({
        x: rand(0, window.innerWidth), y: rand(-window.innerHeight * 0.6, -10), vx: rand(-1.5, 1.5), vy: rand(2, 5),
        g: 0.05, drag: 0.995, rot: rand(0, 6), vr: rand(-0.2, 0.2), size: rand(8, 15), color: pick(PALETTE),
        shape: pick(["rect", "circle", "star"]), life: 2.2, decay: 0.006,
      });
    }
  },
};

export const celebrate = (el) => {
  const r = el.getBoundingClientRect();
  fx.confetti(r.left + r.width / 2, r.top + r.height / 2, 120, 1.3);
  fx.rain(120);
};

export default function Confetti() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let w, h, raf = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const star = (r) => {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const rr = i % 2 ? r * 0.45 : r;
        ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
    };
    const loop = () => {
      ctx.clearRect(0, 0, w, h);
      parts = parts.filter((p) => p.life > 0);
      for (const p of parts) {
        p.vy += p.g;
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        p.life -= p.decay;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === "rect") {
          ctx.scale(1, Math.cos(p.rot * 3));
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        } else if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else star(p.size / 2);
        ctx.restore();
      }
      raf = parts.length ? requestAnimationFrame(loop) : 0;
    };
    wake = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    resize();
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(raf);
      wake = () => {};
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="fx-confetti" aria-hidden="true" />;
}
