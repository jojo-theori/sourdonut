import { useEffect, useRef, useState } from "react";
import { Button, Icon, IconButton, Select, Tip } from "../../system/react.jsx";
import { Switch } from "../../local/blockgame/react.jsx";
import { Search } from "../../local/ccw/react.jsx";
import { COMPONENTS, CONTROL_DESC, GROUPS } from "./components.jsx";
import { closure, declOf, resolve, TokenGraph } from "./graph.jsx";
import data from "./graph-data.json";
import { WORDMARK } from "./wordmark.js";

const tokensOf = (group) => Object.entries(data.tokens).filter(([, token]) => token.group === group);
const startsWith = (prefix) => Object.entries(data.tokens).filter(([name]) => name.startsWith(prefix));
const range = (value) => value.replace(/clamp\(([^,]+),.*,\s*([^)]+)\)/, "$1 – $2");

// 그 토큰을 쓰는 컴포넌트 이름들(다른 토큰을 거쳐 쓰는 경우 포함)
const usersOf = (name, theme) =>
  Object.entries(data.components)
    .filter(([, component]) => closure(Object.keys(component.tokens), theme).has(name))
    .map(([key]) => COMPONENTS[key]?.title ?? key);

const Section = ({ id, title, note, children }) => (
  <section id={id} className="c-section">
    <h2>{title}</h2>
    {note && <p className="c-note">{note}</p>}
    {children}
  </section>
);

const Table = ({ head, children }) => (
  <div className="c-scroll">
    <table className="c-table">
      <thead>
        <tr>{head.map((h) => <th key={h}>{h}</th>)}</tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  </div>
);

function Code({ code }) {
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

const Ref = ({ name, theme }) => (
  <span className="c-ref">
    <i className="c-swatch" style={{ background: resolve(name, theme) }} />
    {declOf(name, theme).replace(/^var\(--([\w-]+)\)$/, "$1")}
  </span>
);

// ── 토큰 페이지 ──
const RAMPS = [
  ["회색", "gray-"],
  ["종이", "paper-"],
  ["유채색", /^(red|yellow|green|blue|purple)-\d/],
  ["투명 층", /-a\d+$/],
];

function ColorPage({ theme }) {
  const primitives = tokensOf("primitive");
  return (
    <>
      <Section id="primitive" title="기본 색" note="두 레포에 직접 적혀 있던 색을 가까운 것끼리 합쳐 단계로 만들었습니다. 컴포넌트는 기본 색을 직접 쓰지 않습니다.">
        {RAMPS.map(([title, test]) => (
          <div key={title} className="c-section">
            <h3>{title}</h3>
            <div className="c-ramp">
              {primitives
                .filter(([name]) => (typeof test === "string" ? name.startsWith(test) : test.test(name)) && (title === "투명 층" || !/-a\d+$/.test(name)))
                .map(([name, token]) => (
                  <div key={name}>
                    <i style={{ background: token.value }} />
                    <b>{name}</b>
                    <span>{token.value.replace(/rgba\((.*), (.*)\)/, (_, rgb, a) => `${a.replace("0.", "")}%`)}</span>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </Section>
      <Section id="merged" title="합친 값" note="각 단계로 모은 원래 값과, 그 값이 두 레포에 나오는 횟수.">
        <Table head={["토큰", "값", "원래 값 (blockgame · ccw)"]}>
          {Object.entries(data.colors).map(([name, merged]) => (
            <tr key={name} data-token={name}>
              <td><span className="c-ref"><i className="c-swatch" style={{ background: data.tokens[name].value }} />{name}</span></td>
              <td className="c-num">{data.tokens[name].value}</td>
              <td>
                <div className="c-merged">
                  {merged.map((m) => (
                    <span key={m.value} className="c-ref c-num">
                      <i className="c-swatch" style={{ background: m.value }} />
                      {m.value} ({m.blockgame} · {m.ccw})
                    </span>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </Table>
      </Section>
      <Section id="semantic" title="의미 토큰" note="쓰임새로 이름 붙인 색. 테마마다 다른 기본 색을 가리킵니다.">
        <Table head={["토큰", "어두운 테마", "밝은 테마", "쓰는 컴포넌트"]}>
          {tokensOf("semantic").map(([name]) => {
            const users = usersOf(name, theme);
            return (
              <tr key={name} data-token={name}>
                <td>{name}</td>
                <td><Ref name={name} theme="dark" /></td>
                <td><Ref name={name} theme="light" /></td>
                <td>{users.length ? users.join(", ") : "–"}</td>
              </tr>
            );
          })}
        </Table>
      </Section>
    </>
  );
}

function TypePage() {
  return (
    <>
      <Section id="size" title="크기" note="폰(390px)의 값과 1440px 의 값을 잇는 가변 크기. 화면 구간마다 끊지 않습니다.">
        <Table head={["토큰", "크기", "보기", "원래 이름"]}>
          {startsWith("text-").map(([name, token]) => (
            <tr key={name} data-token={name}>
              <td>{name}</td>
              <td className="c-num">{range(token.value)}</td>
              <td><span className="c-type" style={{ fontSize: `var(--${name})` }}>Seven Samurai 40줄</span></td>
              <td>{data.scales[name]}</td>
            </tr>
          ))}
        </Table>
      </Section>
      <Section id="detail" title="행간·굵기·자간">
        <Table head={["토큰", "값", "쓰임"]}>
          {[
            ["leading-flat", "한 줄짜리 컨트롤 글자"],
            ["leading-tight", "제목, 큰 값"],
            ["leading-body", "본문, 설명"],
            ["weight-regular", "기본"],
            ["weight-medium", "제목, 강조"],
            ["weight-bold", "이름, 로고"],
            ["ls-caps", "대문자로 쓰는 이름표"],
            ["ls-tight", "큰 제목, 큰 숫자"],
            ["font", "모든 글자"],
            ["font-code", "코드"],
          ].map(([name, use]) => (
            <tr key={name} data-token={name}>
              <td>{name}</td>
              <td>{data.tokens[name].value}</td>
              <td>{use}</td>
            </tr>
          ))}
        </Table>
      </Section>
    </>
  );
}

function LayoutPage() {
  const px = (value) => parseInt(value, 10);
  return (
    <>
      <Section id="height" title="컨트롤 높이" note="버튼, 칩, 세그먼트가 함께 쓰는 다섯 단계. 2px 차이로 흩어져 있던 높이를 합쳤습니다.">
        <Table head={["토큰", "값", "보기", "원래 값"]}>
          {startsWith("h-").map(([name, token]) => (
            <tr key={name} data-token={name}>
              <td>{name}</td>
              <td className="c-num">{token.value}</td>
              <td><i className="c-height" style={{ height: token.value }} /></td>
              <td className="c-num">{data.scales[name]}</td>
            </tr>
          ))}
        </Table>
      </Section>
      <Section id="space" title="간격">
        <Table head={["토큰", "값", "보기"]}>
          {startsWith("sp-").map(([name, token]) => (
            <tr key={name} data-token={name}>
              <td>{name}</td>
              <td className="c-num">{token.value}</td>
              <td><i className="c-bar" style={{ width: px(token.value) }} /></td>
            </tr>
          ))}
        </Table>
      </Section>
      <Section id="radius" title="모서리">
        <Table head={["토큰", "값", "보기", "원래 값"]}>
          {startsWith("r-").map(([name, token]) => (
            <tr key={name} data-token={name}>
              <td>{name}</td>
              <td className="c-num">{token.value}</td>
              <td><i className="c-corner" style={{ borderRadius: token.value }} /></td>
              <td className="c-num">{data.scales[name]}</td>
            </tr>
          ))}
        </Table>
      </Section>
    </>
  );
}

function EffectPage() {
  return (
    <>
      <Section id="motion" title="움직임" note="모든 전환이 같은 감속 곡선을 씁니다. 줄에 올려놓으면 그 시간으로 움직입니다.">
        <Table head={["토큰", "값", "보기", "원래 값(초)"]}>
          {startsWith("dur-").map(([name, token]) => (
            <tr key={name} data-token={name}>
              <td>{name}</td>
              <td className="c-num">{token.value}</td>
              <td><div className="c-motion"><i style={{ transition: `transform var(--${name}) var(--ease-out)` }} /></div></td>
              <td className="c-num">{data.scales[name]}</td>
            </tr>
          ))}
          <tr data-token="ease-out">
            <td>ease-out</td>
            <td className="c-num" colSpan={3}>{data.tokens["ease-out"].value}</td>
          </tr>
        </Table>
      </Section>
      <Section id="shadow" title="그림자">
        <Table head={["토큰", "값", "보기", "쓰임"]}>
          {[["shadow-pop", "메뉴, 다이얼로그, 토스트"], ["shadow-tip", "툴팁"]].map(([name, use]) => (
            <tr key={name} data-token={name}>
              <td>{name}</td>
              <td>{data.tokens[name].value.replace("var(--shadow-color)", "shadow-color")}</td>
              <td style={{ padding: "24px 32px 32px 8px" }}><i className="c-shadow" style={{ boxShadow: `var(--${name})` }} /></td>
              <td>{use}</td>
            </tr>
          ))}
        </Table>
      </Section>
    </>
  );
}

// ── 틀 ──
const Toc = ({ items }) => (
  <nav className="c-toc" aria-label="이 페이지에서">
    {items.length > 0 && <span>이 페이지에서</span>}
    {items.map(([key, title]) => (
      <a key={key} href={"#" + key} onClick={(e) => { e.preventDefault(); document.getElementById(key)?.scrollIntoView({ behavior: "smooth" }); }}>{title}</a>
    ))}
  </nav>
);

// 후보 표시: 점 하나. 시스템에 합칠지 정하기 전인 컴포넌트(umjo-ui 에서 옮겨 온 것, 새로 제안한 것)
const Badge = () => <span className="c-badge" role="img" aria-label="후보" title="후보. 합칠지 정하기 전입니다" />;
// 층: 공통(system/)과 로컬(local/<이름>/). 파일 위치로 정해지고 graph-data.json 의 tier 에 담긴다
const TIERS = [["core", "공통"], ["blockgame", "로컬 · blockgame"], ["ccw", "로컬 · ccw"], ["proposed", "제안"]];
const tierOf = (key) => data.components[key]?.tier ?? "core";
const TIER_LABEL = Object.fromEntries(TIERS);
const groupsIn = (tier, keep = () => true) => GROUPS.map((group) => ({ ...group, keys: group.keys.filter((key) => tierOf(key) === tier && keep(key)) })).filter((group) => group.keys.length > 0);
const CANDIDATES = Object.keys(COMPONENTS).filter((key) => COMPONENTS[key].candidate);

const Crumbs = ({ items }) => <span className="c-crumbs">{items.join(" / ")}</span>;

// ── 컴포넌트 페이지 ──
const typeOf = (control) => (control.type === "select" ? control.options.map((o) => `'${o}'`).join(" | ") : control.type === "bool" ? "boolean" : "string");

// 모두 보기를 켤 수 있는 조절값의 값 목록
const valuesOf = (control) => (control.type === "select" ? control.options : control.type === "bool" ? [false, true] : null);
const product = (axes) => axes.reduce((rows, axis) => rows.flatMap((row) => valuesOf(axis).map((value) => ({ ...row, [axis.name]: value }))), [{}]);

function usePlayground(spec) {
  const initial = () => Object.fromEntries(spec.controls.map((c) => [c.name, c.initial]));
  const [props, setProps] = useState(initial);
  const [expanded, setExpanded] = useState([]);
  return {
    props,
    expanded,
    set: (name, value) => setProps({ ...props, [name]: value }),
    toggle: (name) => setExpanded(expanded.includes(name) ? expanded.filter((n) => n !== name) : [...expanded, name]),
    reset: () => { setProps(initial()); setExpanded([]); },
    // 모두 보기를 켤 수 있는 항목을 한꺼번에 켠다. 이미 다 켜져 있으면 끈다
    toggleAll: () => {
      const names = spec.controls.filter(valuesOf).map((c) => c.name);
      setExpanded(names.every((name) => expanded.includes(name)) ? [] : names);
    },
    allExpanded: spec.controls.filter(valuesOf).every((c) => expanded.includes(c.name)),
  };
}

// 모두 보기를 켠 항목들을 곱으로 늘어놓는다. 값이 가장 많은 것이 열, 그다음이 행, 나머지는 표를 위아래로 반복한다
// 캔버스 보기: 끌어서 옮기고 휠로 확대한다. 확대는 포인터 자리를 기준으로
const ZOOM_MIN = 0.25;
const ZOOM_MAX = 4;
const ZOOM_STEPS = [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4];
const clampZoom = (z) => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));
// 컴포넌트 위에서는 그 컴포넌트의 조작이 먼저다
const INTERACTIVE = "button, a, input, select, textarea, label, [role=slider], [role=switch], [role=checkbox], [contenteditable]";

function useCanvasView() {
  const ref = useRef(null);
  const [view, setView] = useState({ x: 0, y: 0, z: 1 });
  const drag = useRef(null);
  // 화면의 한 점(px, py: 캔버스 가운데 기준)을 고정한 채 배율을 바꾼다
  const zoomAt = (next, px = 0, py = 0) => setView((v) => {
    const z = clampZoom(next(v.z));
    const k = z / v.z;
    return { z, x: px - (px - v.x) * k, y: py - (py - v.y) * k };
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onWheel = (e) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const px = e.clientX - r.left - r.width / 2;
      const py = e.clientY - r.top - r.height / 2;
      // 트랙패드 핀치(ctrlKey)는 작은 값이 자주 오므로 더 민감하게
      const factor = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015));
      zoomAt((z) => z * factor, px, py);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);
  const onPointerDown = (e) => {
    if (e.button !== 0 || e.target.closest(INTERACTIVE) || e.target.closest(".c-canvas__tools")) return;
    drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.classList.add("is-dragging");
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    setView((v) => ({ ...v, x: d.vx + e.clientX - d.sx, y: d.vy + e.clientY - d.sy }));
  };
  const onPointerUp = (e) => {
    if (!drag.current) return;
    drag.current = null;
    e.currentTarget.classList.remove("is-dragging");
  };
  const step = (dir) => zoomAt((z) => (dir > 0 ? ZOOM_STEPS.find((s) => s > z + 0.001) ?? ZOOM_MAX : [...ZOOM_STEPS].reverse().find((s) => s < z - 0.001) ?? ZOOM_MIN));
  const reset = () => setView({ x: 0, y: 0, z: 1 });
  // 전체 보기: 내용이 캔버스 안에 다 들어오게 줄이고 가운데로. 이미 들어오면 100% 보다 키우지 않는다
  const content = useRef(null);
  // 캔버스와 내용의 크기를 지켜보다가, 전체 보기 배율을 다시 계산한다
  const [fitZ, setFitZ] = useState(1);
  useEffect(() => {
    const el = ref.current, inner = content.current;
    if (!el || !inner) return;
    const measure = () => setFitZ(clampZoom(Math.min(1, (el.clientWidth - 48) / inner.offsetWidth, (el.clientHeight - 96) / inner.offsetHeight)));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(inner);
    return () => observer.disconnect();
  }, []);
  const fit = () => setView({ x: 0, y: 0, z: fitZ });
  const near = (a, b) => Math.abs(a - b) < 0.001;
  const centered = near(view.x, 0) && near(view.y, 0);
  const isOrigin = centered && near(view.z, 1);
  const isFit = centered && near(view.z, fitZ);
  return { ref, content, view, step, reset, fit, isOrigin, isFit, handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp } };
}

function PlayStage({ spec, play }) {
  const canvas = useCanvasView();
  const { x, y, z } = canvas.view;
  // 점 간격: 16px 격자를 배율에 맞추되, 화면에서 12px 보다 촘촘해지면 두 배로 벌리고 24px 이상 벌어지면 반으로 좁힌다
  let dot = 16 * z;
  while (dot < 12) dot *= 2;
  while (dot >= 24) dot /= 2;
  const axes = spec.controls.filter((c) => play.expanded.includes(c.name)).sort((x, y) => valuesOf(y).length - valuesOf(x).length);
  const [columns, rows, ...rest] = axes;
  const cell = (extra) => {
    const props = { ...play.props, ...extra };
    return <div key={JSON.stringify(props)} className="c-matrix__cell">{spec.render(props)}</div>;
  };
  const table = (fixed) => {
    if (!rows) {
      return (
        <div className="c-matrix is-row">
          {valuesOf(columns).map((value) => (
            <div key={String(value)} className="c-matrix__tile">
              {cell({ ...fixed, [columns.name]: value })}
              <span className="c-matrix__label">{String(value)}</span>
            </div>
          ))}
        </div>
      );
    }
    return (
      <div className="c-matrix" style={{ gridTemplateColumns: `max-content repeat(${valuesOf(columns).length}, minmax(max-content, 1fr))` }}>
        <span className="c-matrix__label is-corner">{rows.name} \ {columns.name}</span>
        {valuesOf(columns).map((value) => <span key={String(value)} className="c-matrix__label">{String(value)}</span>)}
        {valuesOf(rows).map((row) => [
          <span key={"h" + row} className="c-matrix__label is-row">{String(row)}</span>,
          ...valuesOf(columns).map((value) => cell({ ...fixed, [rows.name]: row, [columns.name]: value })),
        ])}
      </div>
    );
  };
  return (
    <section id="preview" className="c-section">
      <div
        ref={canvas.ref}
        className="c-stage is-preview"
        style={{ backgroundSize: `${dot}px ${dot}px`, backgroundPosition: `calc(50% + ${x}px) calc(50% + ${y}px)` }}
        {...canvas.handlers}
      >
        <div ref={canvas.content} className={"c-canvas__in" + (columns ? " is-matrix" : "")} style={{ transform: `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${z})` }}>
          {!columns && spec.render(play.props)}
          {columns && product(rest).map((fixed) => (
            <div key={JSON.stringify(fixed)} className="c-matrix__group">
              {rest.length > 0 && <span className="c-matrix__title">{Object.entries(fixed).map(([name, value]) => `${name} = ${value}`).join(" · ")}</span>}
              {table(fixed)}
            </div>
          ))}
        </div>
        <div className="c-canvas__tools">
          <button type="button" className="c-canvas__pill is-icon" aria-label="원점으로" title="원점으로" disabled={canvas.isOrigin} onClick={canvas.reset}>
            <svg className="sd-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6" /><path d="M12 3v4M12 17v4M3 12h4M17 12h4" /></svg>
          </button>
          <button type="button" className="c-canvas__pill is-icon" aria-label="전체 보기" title="전체 보기" disabled={canvas.isFit} onClick={canvas.fit}>
            <svg className="sd-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
          </button>
          <div className="c-canvas__pill is-zoom" role="group" aria-label="확대">
            <button type="button" aria-label="축소" disabled={z <= ZOOM_MIN + 0.001} onClick={() => canvas.step(-1)}><Icon name="minus" /></button>
            <span className="c-canvas__pct" aria-live="polite">{Math.round(z * 100)}%</span>
            <button type="button" aria-label="확대" disabled={z >= ZOOM_MAX - 0.001} onClick={() => canvas.step(1)}><Icon name="plus" /></button>
          </div>
        </div>
      </div>
    </section>
  );
}

function PlayControls({ spec, play }) {
  return (
    <aside className="c-props" aria-label="Props">
      <div className="c-props-head">
        <h2>Props</h2>
        <div className="c-props-head__actions">
          <Button variant="ghost" size="s" aria-pressed={play.allExpanded} onClick={play.toggleAll}>모두 보기</Button>
          <Button variant="ghost" size="s" onClick={play.reset}>초기화</Button>
        </div>
      </div>
      {spec.controls.map((control) => {
        const all = play.expanded.includes(control.name);
        const value = play.props[control.name];
        return (
          <div key={control.name} className="c-prop">
            <div className="c-prop__head">
              <span className="c-prop__name">
                {control.name}
                {CONTROL_DESC[control.name] && (
                  <button type="button" className="c-prop__info sd-has-tip" aria-label={control.name + " 설명"}>
                    <Icon name="info" size={14} />
                    <Tip note>{CONTROL_DESC[control.name]}</Tip>
                  </button>
                )}
              </span>
            </div>
            <div className="c-prop__row">
              {valuesOf(control) && <IconButton icon="eye" label="모두 보기" title={undefined} pressed={all} onClick={() => play.toggle(control.name)} />}
              {control.type === "select" && <Select block disabled={all} text={all ? control.options.join(" · ") : undefined} value={value} onChange={(next) => play.set(control.name, next)} label={control.name} options={control.options.map((option) => ({ value: option, label: option }))} />}
              {control.type === "bool" && <Switch disabled={all} label={all ? "false · true" : String(value)} checked={value} onChange={(next) => play.set(control.name, next)} />}
              {control.type === "text" && <input className="c-input" aria-label={control.name} value={value} onChange={(e) => play.set(control.name, e.target.value)} />}
            </div>
          </div>
        );
      })}
    </aside>
  );
}

// 토큰 종류 → 그 토큰이 있는 페이지
const TOKEN_PAGE_OF = { semantic: "color", primitive: "color", type: "type", size: "layout", space: "layout", radius: "layout", motion: "effect", shadow: "effect" };
const REPO_PATH = { blockgame: "src/ui · src/styles", ccw: "web/index.html", sourdonut: "catalog/src" };
// sourdonut 은 이 카탈로그가 실제로 쓰는 횟수, 나머지는 이 컴포넌트로 바꿀 코드가 나오는 횟수
const REPO_KIND = { sourdonut: "이 카탈로그, 실제 사용", blockgame: "바꿀 대상", ccw: "바꿀 대상" };
const REPO_ORDER = ["sourdonut", "blockgame", "ccw"];
const TAB_KEY = "ds-catalog:tab";
const readTab = () => {
  try { return window.localStorage.getItem(TAB_KEY) === "props" ? "props" : "overview"; } catch { return "overview"; }
};

function ComponentPage({ id }) {
  const spec = COMPONENTS[id];
  const info = data.components[id];
  const group = GROUPS.find((g) => g.keys.includes(id));
  const [tab, setTabState] = useState(readTab);
  const setTab = (next) => {
    setTabState(next);
    try { window.localStorage.setItem(TAB_KEY, next); } catch { /* 이번에만 */ }
  };
  const defaults = Object.fromEntries(spec.controls.map((c) => [c.name, c.initial]));
  const play = usePlayground(spec);
  const origins = Object.entries(info.origins).sort(([a], [b]) => REPO_ORDER.indexOf(a) - REPO_ORDER.indexOf(b));
  const tokens = Object.keys(info.tokens).sort();
  // 제목이 위로 지나가면 붙어 있는 탭 줄 오른쪽에 요약을 띄운다
  const headRef = useRef(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const el = headRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setCompact(!entry.isIntersecting && entry.boundingClientRect.top < 0), { rootMargin: "-48px 0px 0px 0px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, [id]);
  const meta = (
    <>
      {origins.map(([repo, origin]) => (
        <span key={repo}>{repo} <b>{origin.total}</b></span>
      ))}
      <span>토큰 <b>{tokens.length}</b></span>
    </>
  );
  const toc = [spec.candidate && ["candidate", "합칠지 정할 점"], ["usage", "사용법"], ["api", "클래스"], spec.examples.length > 0 && ["examples", "예시"], ["tokens", "쓰는 토큰"], origins.length > 0 && ["origin", "사용 현황"]].filter(Boolean);
  return (
    <>
      <article className="c-page is-component">
        <header className="c-head" ref={headRef}>
          <Crumbs items={[TIER_LABEL[tierOf(id)], group.title]} />
          <h1>{spec.title}{spec.candidate && <Badge />}</h1>
          <p className="c-meta">{meta}</p>
        </header>
        <div className={"c-sticky" + (compact ? " is-compact" : "")}>
          <div className="c-tabs" role="tablist">
            {[["overview", "개요"], ["props", "속성"]].map(([value, label]) => (
              <button key={value} type="button" role="tab" aria-selected={tab === value} className={tab === value ? "is-on" : undefined} onClick={() => setTab(value)}>{label}</button>
            ))}
            <div className="c-sticky__sum" aria-hidden={!compact}>
              <b>{spec.title}</b>
              <p className="c-meta">{meta}</p>
            </div>
          </div>
        </div>
        {tab === "props" ? (
          <PlayStage spec={spec} play={play} />
        ) : (
          <>
            <div className="c-stage">{spec.showcase ?? spec.render(defaults)}</div>
            {spec.candidate && (
              <Section id="candidate" title="합칠지 정할 점" note={`${spec.candidate.from === "제안" ? "두 제품에는 아직 없지만 필요해질 것으로 보고 제안한 후보입니다." : spec.candidate.from + " 에서 옮겨 온 후보입니다."} 정하면 딱지를 떼거나(합치기) 시스템에서 지웁니다(빼기).`}>
                <ul className="c-decide">
                  {spec.candidate.decide.map((line) => <li key={line}>{line}</li>)}
                </ul>
              </Section>
            )}
            <Section id="usage" title="사용법" note={spec.desc}>
              <Code code={spec.code(defaults)} />
              <span className="c-small">React: import {"{ "}{spec.react}{" }"} from "system/react.jsx"</span>
            </Section>
            <Section id="api" title="클래스">
              <Table head={["클래스", "설명"]}>
                {spec.api.map(([name, desc]) => (
                  <tr key={name} data-token={name}>
                    <td>{name}</td>
                    <td>{desc}</td>
                  </tr>
                ))}
              </Table>
            </Section>
            {spec.examples.length > 0 && (
              <Section id="examples" title="예시">
                <div className="c-examples">
                  {spec.examples.map(([label, node]) => {
                    const [title, ...rest] = label.split(" — ");
                    return (
                      <div key={label} className="c-example">
                        <div className="c-example__body">{node}</div>
                        <span className="c-example__label"><b>{title}</b>{rest.length > 0 && " — " + rest.join(" — ")}</span>
                      </div>
                    );
                  })}
                </div>
              </Section>
            )}
            <Section id="tokens" title="쓰는 토큰">
              <div className="sd-chips c-tokens">
                {tokens.map((name) => (
                  <a key={name} className="sd-chip" href={`#/tokens/${TOKEN_PAGE_OF[data.tokens[name].group]}/${name}`}>
                    {data.tokens[name].group === "semantic" && <i className="sd-chip__dot" style={{ background: `var(--${name})` }} />}
                    {name}
                  </a>
                ))}
              </div>
            </Section>
            {origins.length > 0 && (
              <Section id="origin" title="사용 현황">
                <div className="c-usage">
                  {origins.map(([repo, origin]) => (
                    <div key={repo} className="c-usage__card">
                      <div className="c-usage__head">
                        <div>
                          <strong>{repo}</strong>
                          <span>{REPO_KIND[repo]} · {REPO_PATH[repo]}</span>
                        </div>
                        <b>{origin.total}</b>
                      </div>
                      <dl className="c-usage__areas">
                        {Object.entries(origin.areas).map(([area, count]) => [<dt key={area}>{area}</dt>, <dd key={area + "n"}>{count}</dd>])}
                      </dl>
                      <p className="c-usage__names">{origin.names.join("  ")}</p>
                    </div>
                  ))}
                </div>
              </Section>
            )}
          </>
        )}
        <Pager current={"components/" + id} />
      </article>
      {tab === "props" ? <PlayControls spec={spec} play={play} /> : <Toc items={toc} />}
    </>
  );
}

const TOKEN_PAGES = [
  { id: "color", title: "색상", meta: [[tokensOf("primitive").length, "기본 색"], [tokensOf("semantic").length, "의미 토큰"]], Page: ColorPage, toc: [["primitive", "기본 색"], ["merged", "합친 값"], ["semantic", "의미 토큰"]] },
  { id: "type", title: "타이포그래피", meta: [[startsWith("text-").length, "크기"], [tokensOf("type").length - startsWith("text-").length, "세부 값"]], Page: TypePage, toc: [["size", "크기"], ["detail", "행간·굵기·자간"]] },
  { id: "layout", title: "높이·간격·모서리", meta: [[startsWith("h-").length, "높이"], [startsWith("sp-").length, "간격"], [startsWith("r-").length, "모서리"]], Page: LayoutPage, toc: [["height", "컨트롤 높이"], ["space", "간격"], ["radius", "모서리"]] },
  { id: "effect", title: "움직임·그림자", meta: [[tokensOf("motion").length, "움직임 값"], [tokensOf("shadow").length, "그림자"]], Page: EffectPage, toc: [["motion", "움직임"], ["shadow", "그림자"]] },
];

// 개요: 모든 컴포넌트를 실제로 그린 미리보기 격자. 미리보기는 그대로 동작하고, 아래 이름을 누르면 그 페이지로 간다
function OverviewPage() {
  return (
    <article className="c-page is-wide">
      <header className="c-head">
        <h1>개요</h1>
        <p className="c-meta">
          {TIERS.map(([tier, label]) => <span key={tier}>{label} <b>{Object.keys(COMPONENTS).filter((key) => tierOf(key) === tier).length}</b></span>)}
        </p>
      </header>
      {TIERS.map(([tier, label]) => (
        <section key={tier} className="c-section">
          <h2>{label}</h2>
          <div className="c-gallery">
            {groupsIn(tier).flatMap((group) => group.keys).map((key) => {
              const spec = COMPONENTS[key];
              const defaults = Object.fromEntries(spec.controls.map((c) => [c.name, c.initial]));
              return (
                <div key={key} className="c-gallery__card">
                  <div className="c-gallery__stage">{spec.showcase ?? spec.render(defaults)}</div>
                  <a className="c-gallery__name" href={"#/components/" + key}>
                    <span>{spec.title}{spec.candidate && <Badge />}</span>
                    <Icon name="chevron" />
                  </a>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </article>
  );
}

// 사이드바 순서대로 늘어놓은 모든 페이지
const PAGE_ORDER = [
  ...TOKEN_PAGES.map((page) => ({ to: "tokens/" + page.id, title: page.title, section: "토큰" })),
  ...TIERS.flatMap(([tier]) => groupsIn(tier).flatMap((group) => group.keys.map((key) => ({ to: "components/" + key, title: COMPONENTS[key].title, section: group.title })))),
];

function Pager({ current }) {
  const index = PAGE_ORDER.findIndex((entry) => entry.to === current);
  const link = (entry, direction) =>
    entry ? (
      <a href={"#/" + entry.to} className={"c-pager__link is-" + direction} aria-label={(direction === "prev" ? "이전: " : "다음: ") + entry.title}>
        <Icon name="chevron" />
        <b>{entry.title}</b>
      </a>
    ) : (
      <span />
    );
  return (
    <nav className="c-pager" aria-label="이전·다음 페이지">
      {link(PAGE_ORDER[index - 1], "prev")}
      {link(PAGE_ORDER[index + 1], "next")}
    </nav>
  );
}

const useRoute = () => {
  const read = () => window.location.hash.replace(/^#\/?/, "") || "overview";
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const on = () => { setRoute(read()); window.scrollTo(0, 0); };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route.split("/");
};

const NavLink = ({ to, current, children }) => (
  <a href={"#/" + to} aria-current={current === to ? "page" : undefined}>{children}</a>
);

function NavSection({ title, forceOpen, children }) {
  const [opened, setOpen] = useState(true);
  const open = opened || forceOpen;
  return (
    <div className="c-nav__section">
      <button type="button" className="c-nav__head" aria-expanded={open} onClick={() => setOpen(!open)}>
        {title}
        <Icon name="chevron" />
      </button>
      {open && children}
    </div>
  );
}

export function App() {
  const [theme, setTheme] = useState(() => {
    try { return window.localStorage.getItem("ds-catalog:theme") || "dark"; } catch { return "dark"; }
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { window.localStorage.setItem("ds-catalog:theme", theme); } catch { /* 저장할 수 없으면 이번에만 */ }
  }, [theme]);
  const [section, id, target] = useRoute();
  // 토큰 칩에서 넘어오면 그 토큰의 줄로 가서 잠깐 강조한다
  useEffect(() => {
    if (section !== "tokens" || !target) return;
    let row;
    const find = setTimeout(() => {
      row = document.querySelector(`tr[data-token="${CSS.escape(target)}"]`);
      row?.scrollIntoView({ block: "center" });
      row?.setAttribute("data-highlighted", "");
    }, 60);
    const clear = setTimeout(() => row?.removeAttribute("data-highlighted"), 2400);
    return () => { clearTimeout(find); clearTimeout(clear); row?.removeAttribute("data-highlighted"); };
  }, [section, id, target]);
  const current = section + (id ? "/" + id : "");
  const tokenPage = section === "tokens" && TOKEN_PAGES.find((page) => page.id === id);
  const [query, setQuery] = useState("");
  const keyword = query.trim().toLowerCase();
  const matches = (title) => title.toLowerCase().includes(keyword);
  const tokenLinks = PAGE_ORDER.filter((entry) => entry.section === "토큰" && matches(entry.title));
  const tierSections = TIERS.map(([tier, label]) => ({ tier, label, groups: groupsIn(tier, (key) => matches(COMPONENTS[key].title)) })).filter((section) => section.groups.length > 0);

  return (
    <div className="c-app sd-root">
      <header className="c-top">
        <a className="c-brand" href="#/overview">
          <svg className="c-logo" viewBox="0 0 24 24" aria-hidden="true">
            <clipPath id="logo-right"><rect x="12" y="0" width="12" height="24" /></clipPath>
    <mask id="logo-cut">
      <rect width="24" height="24" fill="#fff" />
      <rect x="11.3" y="0" width="1.4" height="24" fill="#000" />
      <path d="M12 8.8a3.2 3.2 0 0 0 0 6.4z" fill="#000" />
      <g clipPath="url(#logo-right)">
        <g fill="none" stroke="#000" strokeWidth="1.3">
          <circle cx="12" cy="12" r="8" />
          <path d="M20.2 12H3.8M12 20.2V3.8M17.8 17.8 6.2 6.2M17.8 6.2 6.2 17.8" />
        </g>
        <path d="M12 12 19.78 4.22" fill="none" stroke="#000" strokeWidth="1.3"/><path d="M12 12V1A11 11 0 0 1 19.78 4.22Z" fill="#000" />
        <circle cx="12" cy="12" r="2.8" fill="#000" />
      </g>
    </mask>
    <circle cx="12" cy="12" r="10" mask="url(#logo-cut)" />
          </svg>
          <span className="c-brand__text">
            <svg className="c-wordmark" viewBox="0 -75 489 75" role="img" aria-label="SourDonut">
              <path d={WORDMARK} />
            </svg>
            <span>Design System</span>
          </span>
        </a>
        <nav>
          <NavLink to="overview" current={current}>개요</NavLink>
          <NavLink to="graph" current={current}>그래프</NavLink>
          <IconButton icon={theme === "dark" ? "sun" : "moon"} label={theme === "dark" ? "밝게 보기" : "어둡게 보기"} onClick={() => setTheme(theme === "dark" ? "light" : "dark")} />
        </nav>
      </header>
      <div className="c-body">
        <aside className="c-side">
          <Search open value={query} onChange={setQuery} placeholder="컴포넌트 검색…" />
          <nav className="c-nav">
            {tokenLinks.length > 0 && (
              <NavSection title="토큰" forceOpen={keyword !== ""}>
                <div className="c-nav__list">
                  {tokenLinks.map((entry) => <NavLink key={entry.to} to={entry.to} current={current}>{entry.title}</NavLink>)}
                </div>
              </NavSection>
            )}
            {tierSections.map((section) => (
              <NavSection key={section.tier} title={section.label} forceOpen={keyword !== ""}>
                {section.groups.map((group) => (
                  <div key={group.title}>
                    <span className="c-nav__sub">{group.title}</span>
                    <div className="c-nav__list">
                      {group.keys.map((key) => <NavLink key={key} to={"components/" + key} current={current}>{COMPONENTS[key].title}{COMPONENTS[key].candidate && <Badge />}</NavLink>)}
                    </div>
                  </div>
                ))}
              </NavSection>
            ))}
            {tokenLinks.length + tierSections.length === 0 && <span className="c-nav__sub">찾는 것이 없습니다</span>}
          </nav>
          <p className="c-credit">Made with love by <a href="https://umjo.me" target="_blank" rel="noopener">umjo.me</a></p>
        </aside>
        <main className="c-main">
          {section === "overview" && <OverviewPage />}
          {tokenPage && (
            <>
              <article className="c-page">
                <header className="c-head">
                  <Crumbs items={["토큰"]} />
                  <h1>{tokenPage.title}</h1>
                  <p className="c-meta">
                    {tokenPage.meta.map(([count, label]) => (
                      <span key={label}>{label} <b>{count}</b></span>
                    ))}
                  </p>
                </header>
                <tokenPage.Page theme={theme} />
                <Pager current={current} />
              </article>
              <Toc items={tokenPage.toc} />
            </>
          )}
          {section === "graph" && (
            <article className="c-page is-wide">
              <header className="c-head">
                <Crumbs items={["토큰"]} />
                <h1>토큰 그래프</h1>
                <p className="c-meta">
                  <span>토큰 <b>{Object.keys(data.tokens).length}</b></span>
                  <span>컴포넌트 <b>{Object.keys(data.components).length}</b></span>
                  <span>프로젝트 <b>{new Set(Object.values(data.components).flatMap((c) => Object.keys(c.origins))).size}</b></span>
                </p>
              </header>
              <TokenGraph theme={theme} />
            </article>
          )}
          {section === "components" && COMPONENTS[id] && <ComponentPage key={id} id={id} />}
        </main>
      </div>
    </div>
  );
}
