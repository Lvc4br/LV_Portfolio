import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import NexoPageViews from "./components/NexoPageViews.jsx";
import "./styles/global.css";
import "./styles/style.css";
import "./styles/responsive.css";
import "./styles/atelier-preview.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      <NexoPageViews />
      <App />
    </BrowserRouter>
  </StrictMode>
);
