// 카탈로그 엔진의 공용 부품과 데이터. 프로젝트의 토큰 페이지 같은 내용 쪽 코드도 이것을 가져다 쓴다.
import { useState } from "react";
import data from "@sd-data";
import { IconButton } from "./ui.js";
import { closure, declOf, deepResolve, paintOf, resolve, swatchOf } from "./tokens.js";

export { data, closure, declOf, deepResolve, paintOf, resolve, swatchOf };

// 컴포넌트 이름표(title)는 프로젝트 설정에 있다. 엔진이 시작할 때 알려 준다
let titles = {};
export const registerTitles = (components) => { titles = Object.fromEntries(Object.entries(components).map(([key, spec]) => [key, spec.title])); };

export const tokensOf = (group) => Object.entries(data.tokens).filter(([, token]) => token.group === group);
export const startsWith = (prefix) => Object.entries(data.tokens).filter(([name]) => name.startsWith(prefix));
export const range = (value) => value.replace(/clamp\(([^,]+),.*,\s*([^)]+)\)/, "$1 – $2");

// 그 토큰을 쓰는 컴포넌트 이름들(다른 토큰을 거쳐 쓰는 경우 포함)
export const usersOf = (name, theme) =>
  Object.entries(data.components)
    .filter(([, component]) => closure(Object.keys(component.tokens), theme).has(name))
    .map(([key]) => titles[key] ?? key);

export const Section = ({ id, title, note, children }) => (
  <section id={id} className="c-section">
    <h2>{title}</h2>
    {note && <p className="c-note">{note}</p>}
    {children}
  </section>
);

export const Table = ({ head, children }) => (
  <div className="c-scroll">
    <table className="c-table">
      <thead>
        <tr>{head.map((h) => <th key={h}>{h}</th>)}</tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  </div>
);

export function Code({ code }) {
  const [copied, setCopied] = useState(false);
  return (
    <pre className="c-code">
      <code>{code}</code>
      <IconButton
        icon={copied ? "check" : "copy"}
        label="복사"
        onClick={() => navigator.clipboard?.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1200); })}
      />
    </pre>
  );
}

export const Ref = ({ name, theme }) => (
  <span className="c-ref">
    <i className="c-swatch" style={{ background: paintOf(name, theme) }} />
    {declOf(name, theme).replace(/^var\(--([\w-]+)\)$/, "$1")}
  </span>
);

