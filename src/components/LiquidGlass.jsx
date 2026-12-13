import { useEffect } from "react";
import { bendsBackdrop } from "../lib/env.js";

export default function LiquidGlass() {
  useEffect(() => {
    document.documentElement.classList.toggle("has-liquid", bendsBackdrop);
  }, []);

  return (
    <svg className="liquid-defs" width="0" height="0" aria-hidden="true">
      <filter id="liquid-button" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.02 0.04" numOctaves="1" seed="1" result="turbulence" />
        <feGaussianBlur in="turbulence" stdDeviation="2" result="ripples" />
        <feDisplacementMap in="SourceGraphic" in2="ripples" scale="56" xChannelSelector="R" yChannelSelector="B" result="bent" />
        <feGaussianBlur in="bent" stdDeviation="2.4" />
      </filter>
    </svg>
  );
}
