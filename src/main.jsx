import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import StartupPivotSimulator from "./startup-pivot-simulator.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <StartupPivotSimulator />
  </StrictMode>
);
