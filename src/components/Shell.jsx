import { MotionConfig } from "framer-motion";
import SmoothScroll from "./SmoothScroll.jsx";
import Interactions from "./Interactions.jsx";
import AstryxRoot from "./AstryxRoot.jsx";
import LiquidGlass from "./LiquidGlass.jsx";

export default function Shell({ theme, children }) {
  return (
    <AstryxRoot theme={theme}>
      <MotionConfig reducedMotion="user">
      <SmoothScroll />
      <Interactions />
      <LiquidGlass />
      {children}
    </MotionConfig>
    </AstryxRoot>
  );
}
