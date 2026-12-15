import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import Appprev from "./Apppersona.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Appprev />
  </StrictMode>,
);
