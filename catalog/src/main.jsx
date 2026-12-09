import { createRoot } from "react-dom/client";
import "../../system/tokens.css";
import "../../system/components.css";
import "../../local/blockgame/components.css";
import "../../local/ccw/components.css";
import "../../local/proposed/components.css";
import "./catalog.css";
import { App } from "./App.jsx";

createRoot(document.getElementById("root")).render(<App />);
