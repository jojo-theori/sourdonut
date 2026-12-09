import { createRoot } from "react-dom/client";
import project from "@sd-catalog";
import "./ui.js";
import "./catalog.css";
import "virtual:sourdough-chrome.css";
import { App } from "./App.jsx";
import { registerTitles } from "./kit.jsx";

registerTitles(project.components);
createRoot(document.getElementById("root")).render(<App />);
