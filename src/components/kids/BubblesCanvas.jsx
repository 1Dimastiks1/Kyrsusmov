import { animate } from "framer-motion";
import { pick, rand, reduceMotion } from "../../lib/env.js";
import { fx } from "../Confetti.jsx";
import { useCanvasLoop } from "./useCanvas.js";

const PALETTE = ["#d7263d", "#1b2f5e", "#b96a08"];
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export default function BubblesCanvas({ className }) {
  const ref = useCanvasLoop((canvas, ctx, s) => {
    let list = [];
    const mouse = { x: -999, y: -999 };
    const make = (fromBottom) => {
      const r = rand(24, s.w < 700 ? 34 : 46);
      return {
        x: rand(s.w > 1100 ? s.w * 0.42 : r, s.w - r), y: fromBottom ? s.h * 0.75 + rand(0, 120) : rand(280, s.h * 0.75),
        r, vy: -rand(0.25, 0.7), vx: 0, phase: rand(0, Math.PI * 2), letter: LETTERS[(Math.random() * 26) | 0], color: pick(PALETTE), scale: fromBottom ? 1 : 0,
      };
    };
    const hit = (x, y) => list.find((b) => Math.hypot(b.x - x, b.y - y) < b.r * b.scale);
    const local = (e) => {
      const r = canvas.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const move = (e) => {
      [mouse.x, mouse.y] = local(e);
      canvas.style.cursor = hit(mouse.x, mouse.y) ? "pointer" : "default";
    };
    const leave = () => (mouse.x = mouse.y = -999);
    const down = (e) => {
      const [x, y] = local(e);
      const b = hit(x, y);
      if (!b) {
        fx.confetti(e.clientX, e.clientY, 14, 0.5);
        return;
      }
      fx.confetti(e.clientX, e.clientY, 50, 0.9);
      animate(b.scale, 1.5, { duration: 0.12, onUpdate: (v) => (b.scale = v), onComplete: () => Object.assign(b, make(true)) });
    };
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointerdown", down);

    const draw = (b, t) => {
      if (b.scale <= 0.01) return;
      const r = b.r * b.scale * Math.min(1, Math.max(0, (b.y - 200) / 90));
      if (r < 1) return;
      const wob = Math.sin(t * 2 + b.phase) * 0.06;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.scale(1 + wob, 1 - wob);
      const g = ctx.createRadialGradient(0, 0, r * 0.55, 0, 0, r);
      g.addColorStop(0, "rgba(255,255,255,0.04)");
      g.addColorStop(0.75, "rgba(255,255,255,0.1)");
      g.addColorStop(0.92, b.color + "55");
      g.addColorStop(1, "rgba(255,255,255,0.7)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      const rim = ctx.createLinearGradient(-r, -r, r, r);
      rim.addColorStop(0, "rgba(255,197,107,.9)");
      rim.addColorStop(0.5, "rgba(120,160,255,.7)");
      rim.addColorStop(1, "rgba(255,120,150,.8)");
      ctx.strokeStyle = rim;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(0, r - 0.7), 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.9)";
      ctx.beginPath();
      ctx.ellipse(-r * 0.42, -r * 0.42, r * 0.2, r * 0.1, -0.75, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = b.color;
      ctx.font = `italic 600 ${r * 1.15}px "Playfair Display", Georgia, serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(b.letter, 0, r * 0.04);
      ctx.restore();
    };

    return {
      resize() {
        list = Array.from({ length: s.w < 700 ? 3 : 5 }, () => make(false));
        list.forEach((b, i) =>
          animate(0, 1, { type: "spring", stiffness: 140, damping: 9, delay: 0.6 + i * 0.06, onUpdate: (v) => (b.scale = v) }),
        );
      },
      frame(t) {
        ctx.clearRect(0, 0, s.w, s.h);
        for (const b of list) {
          if (!reduceMotion) {
            const dx = b.x - mouse.x, dy = b.y - mouse.y, d = Math.hypot(dx, dy);
            if (d < 140 && d > 0) {
              b.vx += (dx / d) * 0.25;
              b.y += (dy / d) * 0.6;
            }
            b.vx *= 0.94;
            b.x += b.vx + Math.sin(t + b.phase) * 0.35;
            b.y += b.vy;
            if (b.y < 200) Object.assign(b, make(true));
            b.x = Math.max(s.w > 1100 ? s.w * 0.4 : b.r, Math.min(s.w - b.r, b.x));
          }
          draw(b, t);
        }
      },
      destroy() {
        canvas.removeEventListener("pointermove", move);
        canvas.removeEventListener("pointerleave", leave);
        canvas.removeEventListener("pointerdown", down);
      },
    };
  });
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
