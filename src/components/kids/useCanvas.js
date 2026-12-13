import { useEffect, useRef } from "react";

export function useCanvasLoop(setup, enabled = true) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !enabled) return;
    const ctx = canvas.getContext("2d");
    const state = { w: 0, h: 0, visible: true };
    const api = setup(canvas, ctx, state);
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.w = canvas.clientWidth;
      state.h = canvas.clientHeight;
      canvas.width = state.w * dpr;
      canvas.height = state.h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      api.resize?.();
    };
    resize();
    const io = new IntersectionObserver(([e]) => (state.visible = e.isIntersecting));
    io.observe(canvas);
    window.addEventListener("resize", resize);
    let raf = 0;
    const start = performance.now();
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (state.visible) api.frame((now - start) / 1000);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
      api.destroy?.();
    };
  }, [enabled]);
  return ref;
}
