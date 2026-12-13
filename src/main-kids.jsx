import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/page-kids.css";
import KidsApp from "./pages/kids/KidsApp.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <KidsApp />
  </StrictMode>,
);
