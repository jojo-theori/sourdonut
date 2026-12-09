import { createRoot } from "react-dom/client";
import project from "@sd-catalog";
import "./ui.js";
import "./catalog.css";
import { App } from "./App.jsx";
import { registerTitles } from "./kit.jsx";

registerTitles(project.components);
// 프로젝트가 감싸개를 주면(툴팁·토스트 Provider 등) 화면 전체를 감싼다
const Provider = project.Provider ?? (({ children }) => children);
createRoot(document.getElementById("root")).render(<Provider><App /></Provider>);
