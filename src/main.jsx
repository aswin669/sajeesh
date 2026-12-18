import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
// Outfit for all text on the site, in every weight the styles use.
import "@fontsource/outfit/400.css";
import "@fontsource/outfit/500.css";
import "@fontsource/outfit/600.css";
import "@fontsource/outfit/700.css";
import "./styles/global.css";
import "./styles/pages.css";
import App from "./App.jsx";

if ("scrollRestoration" in history) history.scrollRestoration = "manual";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
