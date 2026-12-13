import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/page-home.css";
import HomeApp from "./pages/home/HomeApp.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <HomeApp />
  </StrictMode>,
);
