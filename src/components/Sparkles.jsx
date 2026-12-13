import { useMemo } from "react";
import { rand, reduceMotion } from "../lib/env.js";

const place = (el) => {
  el.style.left = `${rand(-6, 100)}%`;
  el.style.top = `${rand(-30, 90)}%`;
  const s = `${rand(8, 18)}px`;
  el.style.width = s;
  el.style.height = s;
};

export default function Sparkles({ children, count = 6, className = "" }) {
  const delays = useMemo(() => Array.from({ length: count }, () => `${rand(0, 1.8).toFixed(2)}s`), [count]);
  return (
    <span className={`sparkles ${className}`.trim()}>
      {children}
      {!reduceMotion &&
        delays.map((d, i) => (
          <span
            key={i}
            className="sparkle"
            aria-hidden="true"
            style={{ animationDelay: d }}
            ref={(el) => el && !el.style.left && place(el)}
            onAnimationIteration={(e) => place(e.currentTarget)}
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0z" />
            </svg>
          </span>
        ))}
    </span>
  );
}
