// 컴포넌트 페이지의 내용: 설명, 클래스 표, 속성 탭의 조절값, 예시.
import { useState } from "react";
import { ActionMenu, Button, Chip, Icon, ICON_NAMES, IconButton, Kbd, KeyValue, Menu, Segmented, Select, Stat, Tip } from "../../system/react.jsx";
import { Advanced, Checkbox, ChoiceList, Dialog, KeyHints, KeyStrokes, MultiSelect, Notice, Slider, SliderField, Stepper, Switch, Toast, TopBar, Well } from "../../local/blockgame/react.jsx";
import { Progress, Search } from "../../local/ccw/react.jsx";
import { Badge, Calendar, Spinner, Tabs, TextField } from "../../local/proposed/react.jsx";

const cls = (...parts) => parts.filter(Boolean).join(" ");
const pick = (name, options, initial) => ({ name, type: "select", options, initial: initial ?? options[0] });
const bool = (name, initial = false) => ({ name, type: "bool", initial });
const text = (name, initial) => ({ name, type: "text", initial });

const AXES = ["Spine", "Year", "Look", "Color"].map((label) => ({ value: label, label }));

function SegDemo({ options = AXES, initial, ...rest }) {
  const [value, setValue] = useState(initial ?? options.find((o) => o !== "sep").value);
  return <Segmented options={options} value={value} onChange={setValue} {...rest} />;
}
function SwitchDemo({ initial = true, ...rest }) {
  const [on, setOn] = useState(initial);
  return <Switch checked={on} onChange={setOn} {...rest} />;
}
function CheckDemo({ initial = true, label }) {
  const [on, setOn] = useState(initial);
  return <Checkbox checked={on} onChange={setOn} label={label} />;
}
function ChipsDemo({ items, grid, initial = [0], dots }) {
  const [on, setOn] = useState(initial);
  return (
    <div className={cls("sd-chips", grid && "is-grid")} style={grid ? { "--cols": grid, width: 220 } : undefined}>
      {items.map((item, index) => (
        <Chip key={item} on={on.includes(index)} dot={dots?.[index]} onClick={() => setOn(on.includes(index) ? on.filter((i) => i !== index) : [...on, index])}>
          {item}
        </Chip>
      ))}
    </div>
  );
}
function SelectDemo({ block }) {
  const [value, setValue] = useState("srs");
  return (
    <div style={block ? { width: 220 } : undefined}>
      <Select block={block} value={value} onChange={setValue} label="회전 규칙" options={[{ value: "srs", label: "SRS" }, { value: "srs+", label: "SRS+" }, { value: "ars", label: "ARS", note: "준비 중", disabled: true }]} />
    </div>
  );
}
function SearchDemo({ open = false, initial = "" }) {
  const [value, setValue] = useState(initial);
  return <Search value={value} onChange={setValue} open={open} />;
}
function SliderDemo() {
  const [value, setValue] = useState(60);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "180px 40px", gap: 16, alignItems: "center" }}>
      <Slider min={0} max={100} value={value} onChange={(e) => setValue(Number(e.target.value))} aria-label="값" />
      <span className="sd-stat__k" style={{ textAlign: "right" }}>{value}</span>
    </div>
  );
}
function DialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>열기</Button>
      {open && <Dialog icon="trash" align="center" title="이 맵을 지울까요?" body="지운 맵은 되돌릴 수 없습니다." confirmLabel="지우기" danger onConfirm={() => setOpen(false)} onCancel={() => setOpen(false)} />}
    </>
  );
}
function ToastDemo() {
  const [n, setN] = useState(0);
  return (
    <>
      <Button onClick={() => setN(n + 1)}>띄우기</Button>
      {n > 0 && (
        <div className="sd-toast-zone" key={n}>
          <Toast>링크를 복사했습니다</Toast>
        </div>
      )}
    </>
  );
}
function ProgressDemo() {
  const [value, setValue] = useState(0.4);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <Progress value={value} />
      <Button size="s" variant="ghost" onClick={() => setValue(value >= 1 ? 0 : Math.min(1, value + 0.2))}>{Math.round(value * 100)}%</Button>
    </div>
  );
}

function StepperDemo({ initial = 0, min = -3, max = 3, format }) {
  const [value, setValue] = useState(initial);
  return <Stepper value={value} onChange={setValue} min={min} max={max} label="값" format={format} />;
}
function AdvancedDemo({ initial = false, changed = ["Gravity 2", "Lock delay off"] }) {
  const [open, setOpen] = useState(initial);
  return (
    <div style={{ width: 300 }}>
      <Advanced open={open} onToggle={() => setOpen(!open)} changed={changed}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, paddingTop: 12 }}>
          <SwitchDemo label="Rising floor" initial={false} style={{ "--i": 0, maxWidth: "none" }} />
          <SwitchDemo label="Lock delay" initial={false} style={{ "--i": 1, maxWidth: "none" }} />
          <SwitchDemo label="Ghost piece" style={{ "--i": 2, maxWidth: "none" }} />
        </div>
      </Advanced>
    </div>
  );
}
const LINES = [{ value: 20, label: "20", unit: "lines" }, { value: 40, label: "40", unit: "lines" }, { value: 100, label: "100", unit: "lines" }];
function ChoiceDemo({ options = LINES, initial = 40 }) {
  const [value, setValue] = useState(initial);
  return <ChoiceList options={options} value={value} onChange={setValue} label="길이" />;
}
const PIECES = ["I", "O", "T", "S", "Z", "J", "L"].map((p) => ({ value: p, label: p }));
function MultiDemo({ options = PIECES, initial = ["T"], ...rest }) {
  const [values, setValues] = useState(initial);
  return <MultiSelect options={options} values={values} onChange={setValues} {...rest} />;
}
function SliderFieldDemo({ initial = 60, def = 50, unit = "%" }) {
  const [value, setValue] = useState(initial);
  return <div style={{ width: 260 }}><SliderField value={value} onChange={setValue} min={0} max={100} def={def} unit={unit} label="값" /></div>;
}
const BIND = { rotateCCW: "KeyZ", rotateCW: "KeyX", rotate180: "KeyA", hold: "KeyC", left: "ArrowLeft", softdrop: "ArrowDown", right: "ArrowRight", harddrop: "Space" };
function TopBarDemo() {
  const [lang, setLang] = useState("ko");
  const [theme, setTheme] = useState("dark");
  return <TopBar inline lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} />;
}

const btnClass = (p) => cls("sd-btn", p.variant !== "secondary" && "is-" + p.variant, p.tone !== "neutral" && "is-" + p.tone, p.size !== "m" && "is-" + p.size, p.block && "is-block");
const iconClass = (p) => cls("sd-iconbtn", p.size !== "s" && "is-" + p.size, p.variant !== "ghost" && "is-" + p.variant, p.tone !== "neutral" && "is-" + p.tone);

// 이름만으로 알기 어려운 조절값에만 붙는 설명(속성 탭의 i 버튼)
export const CONTROL_DESC = {
  variant: "얼마나 눈에 띄는지를 놓이는 면의 모양으로 나눕니다.",
  tone: "danger 는 지우는 동작, accent 는 화면이 정한 --accent 색.",
  block: "자리 폭을 채웁니다.",
  pressed: "켜고 끄는 버튼의 켜진 상태(aria-pressed).",
  pill: "고른 칸으로 미끄러지는 알약. 끄면 고른 칸에 바로 바탕이 생깁니다.",
  bare: "이름 줄 없이 손잡이만 그립니다.",
  open: "포커스가 없어도 펼쳐 둡니다.",
  note: "여러 줄 설명을 담는 넓은 툴팁.",
  align: "start 는 왼쪽 정렬에 버튼을 오른쪽으로 모으고, center 는 가운데 정렬에 버튼을 같은 폭으로 나란히 둡니다.",
  confirm: "확인 버튼의 세기. text 는 글자만, tonal 은 옅은 바탕, primary 는 채움.",
};

// ── 새로 제안한 후보의 데모 ──
const PROPOSED = "제안";
function LoadingButtonDemo({ variant = "primary", tone, children = "Save" }) {
  const [loading, setLoading] = useState(false);
  return <Button variant={variant} tone={tone} loading={loading} onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1600); }}>{children}</Button>;
}
function TabsDemo({ options = ["Overview", "Props", "Usage"].map((label) => ({ value: label, label })) }) {
  const [value, setValue] = useState(options[0].value);
  return <Tabs options={options} value={value} onChange={setValue} label="보기" />;
}
function TextFieldDemo({ initial = "", ...rest }) {
  const [value, setValue] = useState(initial);
  return <div style={{ width: 240 }}><TextField value={value} onChange={(e) => setValue(e.target.value)} {...rest} /></div>;
}
function CalendarDemo({ initial = "2026-12-09", ...rest }) {
  const [value, setValue] = useState(initial);
  return <Calendar value={value} onChange={setValue} today="2026-12-09" {...rest} />;
}

// 후보(spec.candidate)는 비교하기 쉽게 가까운 컴포넌트 바로 뒤에 둡니다
export const GROUPS = [
  { title: "액션", keys: ["button", "iconButton", "topBar"] },
  { title: "선택", keys: ["segmented", "tabs", "choiceList", "chip", "multiSelect", "switch", "checkbox", "stepper", "slider", "sliderField", "advanced", "textField", "calendar"] },
  { title: "메뉴·검색", keys: ["menu", "search"] },
  { title: "오버레이·피드백", keys: ["tooltip", "dialog", "toast", "progress", "spinner", "notice"] },
  { title: "표시", keys: ["stat", "keyValue", "kbd", "keyHints", "keyStrokes", "well", "badge", "icon"] },
];

export const COMPONENTS = {
  button: {
    title: "Button",
    react: "Button",
    desc: "글자가 적힌 알약 버튼. 화면마다 주된 동작 하나만 primary 로 둡니다.",
    api: [
      [".sd-btn", "기본(secondary). 높이 36px, 옅은 바탕과 테두리"],
      [".is-primary", "주된 동작. 글자색으로 채움"],
      [".is-ghost", "조용한 동작. 바탕과 테두리 없음"],
      [".is-danger", "지우는 동작. primary·ghost 와 함께 쓸 수 있습니다"],
      [".is-accent", ".is-primary 와 함께. 화면이 정한 --accent 색으로 채움"],
      [".is-s · .is-l", "높이 32px · 40px"],
      [".is-block", "자리 폭을 채움"],
      [":disabled", "흐리게, 누를 수 없음"],
    ],
    controls: [pick("variant", ["primary", "secondary", "ghost"], "primary"), pick("tone", ["neutral", "danger", "accent"]), pick("size", ["s", "m", "l"], "m"), bool("icon"), bool("block"), bool("disabled"), text("label", "Start")],
    render: (p) => (
      <div style={{ width: p.block ? 240 : undefined, "--accent": "var(--blue-500)" }}>
        <Button variant={p.variant} tone={p.tone} size={p.size} block={p.block} disabled={p.disabled} icon={p.icon ? "check" : undefined}>{p.label}</Button>
      </div>
    ),
    code: (p) => `<button class="${btnClass(p)}"${p.disabled ? " disabled" : ""}>${p.icon ? '\n  <svg class="sd-icon" viewBox="0 0 24 24">…</svg>\n  ' : ""}${p.label}${p.icon ? "\n" : ""}</button>`,
    examples: [
      ["주된 동작과 되돌아가기", <><Button variant="ghost">Back</Button><Button variant="primary">Start</Button></>],
      ["지우기 — 확인 전에는 옅게, 확인에서는 채워서", <><Button tone="danger">Delete</Button><Button variant="primary" tone="danger">Delete</Button></>],
      ["화면의 강조색 — --accent 를 화면에서 바꿉니다", <span style={{ display: "contents", "--accent": "var(--purple-500)" }}><Button variant="primary" tone="accent">Start</Button></span>],
      ["아이콘과 함께", <Button icon="copy" size="s">Copy link</Button>],
    ],
  },
  iconButton: {
    title: "IconButton",
    react: "IconButton",
    desc: "아이콘 하나를 담은 둥근 버튼. 이름은 aria-label 로 줍니다.",
    api: [
      [".sd-iconbtn", "기본(ghost). 32px, 바탕 없음"],
      [".is-filled", "옅은 면 위에 놓인 버튼"],
      [".is-lead", "주된 동작. 글자색으로 채움"],
      ["[aria-pressed=\"true\"]", "켜진 상태. is-lead 와 같은 모양"],
      [".is-danger", "올려놓으면 빨갛게"],
      [".is-m · .is-l", "36px · 40px"],
    ],
    controls: [pick("variant", ["ghost", "filled", "lead"], "filled"), pick("tone", ["neutral", "danger"]), pick("size", ["s", "m", "l"], "m"), pick("icon", ICON_NAMES, "eye"), bool("pressed"), bool("disabled")],
    render: (p) => <IconButton icon={p.icon} label={p.icon} variant={p.variant} tone={p.tone} size={p.size} pressed={p.pressed || undefined} disabled={p.disabled} />,
    code: (p) => `<button class="${iconClass(p)}" aria-label="${p.icon}"${p.pressed ? ' aria-pressed="true"' : ""}${p.disabled ? " disabled" : ""}>\n  <svg class="sd-icon" viewBox="0 0 24 24">…</svg>\n</button>`,
    examples: [
      ["머리줄 도구", <><IconButton icon="eye" label="Machine view" variant="filled" size="m" /><IconButton icon="search" label="Search" variant="filled" size="m" /><IconButton icon="close" label="Close" variant="filled" size="m" /></>],
      ["켜고 끄기", <><IconButton icon="eye" label="끔" variant="filled" size="m" pressed={false} /><IconButton icon="eye" label="켬" variant="filled" size="m" pressed /></>],
      ["줄 안의 조용한 동작", <><IconButton icon="copy" label="복사" /><IconButton icon="trash" label="지우기" tone="danger" /></>],
      ["확대·축소 묶음", <div className="sd-seg"><IconButton icon="plus" label="Zoom in" size="s" /><IconButton icon="minus" label="Zoom out" size="s" /></div>],
    ],
  },
  segmented: {
    title: "Segmented",
    react: "Segmented",
    desc: "여럿 중 하나를 고르는 알약 묶음. 고른 칸으로 흰 알약이 미끄러집니다.",
    api: [
      [".sd-seg", "묶음. 안의 button 이 칸"],
      ["button.is-on", "고른 칸"],
      [".sd-seg__sep", "칸 사이 1px 선"],
      ["[data-pill]", "스크립트가 --pill-x, --pill-w 를 넣으면 알약이 움직입니다. 없으면 고른 칸에 바로 바탕이 생깁니다"],
      [".is-vertical", "세로 목록. 좁은 화면에서 드롭다운 안에 씁니다"],
      ["button:disabled", "흐리게, 누를 수 없음"],
    ],
    controls: [bool("pill", true), bool("vertical"), bool("separator"), bool("icons")],
    render: (p) => <SegDemo key={JSON.stringify(p)} pill={p.pill} vertical={p.vertical} options={(p.icons ? [{ value: "a", label: "Original", icon: "eye" }, { value: "b", label: "Trace", icon: "sun" }] : AXES).flatMap((o, i) => (p.separator && i === 2 ? ["sep", o] : [o]))} />,
    code: (p) => `<div class="${cls("sd-seg", p.vertical && "is-vertical")}" role="group"${p.pill && !p.vertical ? " data-pill" : ""}>\n  <button class="is-on">Spine</button>\n  <button>Year</button>${p.separator ? '\n  <span class="sd-seg__sep"></span>' : ""}\n  <button>Look</button>\n</div>`,
    examples: [
      ["보기 축 고르기", <SegDemo />],
      ["묶음 사이 선", <SegDemo options={[AXES[0], AXES[1], "sep", AXES[2], AXES[3]]} />],
      ["고를 수 없는 칸", <SegDemo options={[{ value: "40", label: "40" }, { value: "100", label: "100" }, { value: "1000", label: "1000", disabled: true }]} />],
      ["세로 목록", <SegDemo vertical />],
    ],
  },
  chip: {
    title: "Chip",
    react: "Chip",
    desc: "켜고 끌 수 있는 알약. 여러 개를 함께 고를 때 씁니다.",
    api: [
      [".sd-chip", "기본. 높이 32px"],
      [".is-on", "고른 것"],
      [".is-danger", "올려놓으면 빨갛게(지우는 칩)"],
      [".sd-chip__dot", "앞에 붙는 색 점"],
      [".sd-chips", "칩을 감싸는 줄. .is-grid 와 --cols 로 같은 폭의 열"],
    ],
    controls: [bool("on", true), pick("tone", ["neutral", "danger"]), bool("dot"), text("label", "T-Spin")],
    render: (p) => <Chip on={p.on} tone={p.tone} dot={p.dot ? "var(--purple-500)" : undefined}>{p.label}</Chip>,
    code: (p) => `<button class="${cls("sd-chip", p.on && "is-on", p.tone !== "neutral" && "is-" + p.tone)}" aria-pressed="${p.on}">${p.dot ? '<i class="sd-chip__dot"></i>' : ""}${p.label}</button>`,
    examples: [
      ["여러 개 고르기", <ChipsDemo items={["Tetris", "T-Spin", "Combo", "B2B"]} initial={[0, 2]} />],
      ["같은 폭의 열", <ChipsDemo grid={4} items={["I", "O", "T", "S", "Z", "J", "L", "All"]} initial={[2]} />],
      ["색 점", <ChipsDemo items={["Sprint", "Opening", "Battle"]} dots={["var(--blue-500)", "var(--purple-500)", "var(--red-500)"]} />],
    ],
  },
  switch: {
    title: "Switch",
    react: "Switch",
    desc: "켜고 끄는 설정 한 줄. 줄 전체가 버튼입니다.",
    api: [
      [".sd-switch", "줄. role=\"switch\" 와 aria-checked 로 상태를 줍니다"],
      [".sd-switch__label · .sd-switch__hint", "이름과 한 줄 설명"],
      [".sd-switch__track", "손잡이가 움직이는 자리. 켜지면 --accent"],
      [".is-bare", "줄 없이 손잡이만"],
    ],
    controls: [bool("checked", true), bool("hint", true), bool("bare")],
    render: (p) => <SwitchDemo key={JSON.stringify(p)} initial={p.checked} bare={p.bare} label="Ghost piece" hint={p.hint ? "떨어질 자리를 미리 보여줍니다" : undefined} />,
    code: (p) => (p.bare ? `<button class="sd-switch is-bare" role="switch" aria-checked="${p.checked}" aria-label="Ghost piece">\n  <span class="sd-switch__track"></span>\n</button>` : `<button class="sd-switch" role="switch" aria-checked="${p.checked}">\n  <span class="sd-switch__text">\n    <span class="sd-switch__label">Ghost piece</span>${p.hint ? '\n    <span class="sd-switch__hint">떨어질 자리를 미리 보여줍니다</span>' : ""}\n  </span>\n  <span class="sd-switch__track"></span>\n</button>`),
    examples: [
      ["설정 줄", <div style={{ width: 260, display: "flex", flexDirection: "column", gap: 8 }}><SwitchDemo label="Sound" /><SwitchDemo initial={false} label="Rising floor" hint="바닥이 조금씩 올라옵니다" /></div>],
      ["손잡이만", <SwitchDemo bare label="Machine view" />],
      ["화면의 강조색", <div style={{ width: 240, "--accent": "var(--blue-500)", "--on-accent": "var(--gray-1000)" }}><SwitchDemo label="Finesse hints" /></div>],
    ],
  },
  checkbox: {
    title: "Checkbox",
    react: "Checkbox",
    desc: "목록 안에서 여러 항목을 켜고 끌 때 쓰는 작은 네모.",
    api: [
      [".sd-check", "줄. role=\"checkbox\" 와 aria-checked 로 상태를 줍니다"],
      [".sd-check__box", "네모. 켜지면 --accent"],
    ],
    controls: [bool("checked", true), text("label", "Show grid")],
    render: (p) => <CheckDemo key={JSON.stringify(p)} initial={p.checked} label={p.label} />,
    code: (p) => `<button class="sd-check" role="checkbox" aria-checked="${p.checked}">\n  <span class="sd-check__box"><svg viewBox="0 0 24 24">…</svg></span>\n  ${p.label}\n</button>`,
    examples: [["항목 목록", <div style={{ display: "flex", flexDirection: "column", gap: 2 }}><CheckDemo label="Show grid" /><CheckDemo initial={false} label="Show ghost" /><CheckDemo label="Lock delay" /></div>]],
  },
  slider: {
    title: "Slider",
    react: "Slider",
    desc: "범위 안의 값을 끌어서 정합니다. input[type=range] 에 클래스만 붙입니다.",
    controls: [pick("width", ["120", "180", "240"], "180"), bool("disabled")],
    render: (p) => <div style={{ width: Number(p.width) }}><Slider min={0} max={100} defaultValue={60} disabled={p.disabled} aria-label="값" /></div>,
    api: [[".sd-slider", "1px 선과 14px 손잡이"]],
    examples: [["값과 함께", <SliderDemo />]],
    showcase: <SliderDemo />,
    code: () => `<input class="sd-slider" type="range" min="0" max="100" value="60" />`,
  },
  menu: {
    title: "Menu",
    react: "Select, ActionMenu, Menu",
    desc: "띄워서 고르는 목록. 드롭다운, 더 보기 메뉴, 검색 결과가 같은 면과 줄을 씁니다.",
    api: [
      [".sd-select", "지금 값을 보여주는 알약 버튼. aria-expanded 로 열림을 줍니다"],
      [".sd-select.is-block", "자리 폭을 채우는 네모난 버튼"],
      [".sd-menu", "떠 있는 면"],
      [".sd-menu__item", "줄 하나. .is-on 고른 것, .is-danger 지우는 동작, :disabled"],
      [".sd-menu__note · .sd-menu__sep", "줄 끝의 작은 글자 · 묶음 사이 선"],
      [".sd-pop · .sd-pop__body", "기준 요소 아래에 띄웁니다. .is-open 열림, .is-end 오른쪽 맞춤"],
    ],
    controls: [bool("icons", true), bool("separator", true), bool("danger", true), bool("selected"), bool("disabled")],
    render: (p) => <Menu items={[{ label: "Rename", icon: p.icons ? "copy" : undefined, on: p.selected }, { label: "Duplicate", icon: p.icons ? "plus" : undefined, disabled: p.disabled }, ...(p.separator ? ["sep"] : []), { label: "Delete", icon: p.icons ? "trash" : undefined, danger: p.danger }]} />,
    showcase: <Menu items={[{ label: "Rename", icon: "copy" }, { label: "Duplicate", icon: "plus" }, "sep", { label: "Delete", icon: "trash", danger: true }]} />,
    code: () => `<div class="sd-pop is-open">\n  <button class="sd-select" aria-expanded="true">SRS <svg class="sd-icon">…</svg></button>\n  <div class="sd-menu sd-pop__body" role="menu">\n    <button class="sd-menu__item is-on" role="menuitem">SRS</button>\n    <button class="sd-menu__item" role="menuitem">SRS+</button>\n    <div class="sd-menu__sep"></div>\n    <button class="sd-menu__item is-danger" role="menuitem">Reset</button>\n  </div>\n</div>`,
    examples: [
      ["값 고르기", <SelectDemo />],
      ["자리 폭을 채우는 선택", <SelectDemo block />],
      ["더 보기", <ActionMenu end={false} items={[{ label: "Rename", icon: "copy" }, { label: "Duplicate", icon: "plus" }, "sep", { label: "Delete", icon: "trash", danger: true }]} />],
      ["고른 것과 고를 수 없는 것", <Menu items={[{ label: "Spine", on: true }, { label: "Year" }, { label: "Objects", note: "없음", disabled: true }]} />],
    ],
  },
  search: {
    title: "Search",
    react: "Search",
    desc: "평소에는 돋보기만 있는 동그라미, 누르면 옆으로 펼쳐지는 검색.",
    api: [
      [".sd-search", "감싸는 요소. --search-width 로 펼친 폭(기본 280px)"],
      [".sd-search__input", "입력. 포커스하면 펼쳐집니다"],
      [".has-value", "값이 있으면 펼친 채로 둡니다"],
      [".is-open", "포커스가 없어도 펼친 채로 둡니다"],
      [".sd-search__clear", "지우기 버튼. 값이 있거나 포커스일 때만 보입니다"],
    ],
    controls: [bool("open", true), text("value", "")],
    render: (p) => <SearchDemo key={JSON.stringify(p)} open={p.open} initial={p.value} />,
    code: (p) => `<div class="${cls("sd-search", p.value && "has-value", p.open && "is-open")}">\n  <svg class="sd-icon" viewBox="0 0 24 24">…</svg>\n  <input class="sd-search__input" type="search" placeholder="Search"${p.value ? ` value="${p.value}"` : ""} />\n  <button class="sd-search__clear" aria-label="지우기">…</button>\n</div>`,
    examples: [
      ["접힌 상태 — 눌러 보세요", <SearchDemo />],
      ["검색어가 있을 때", <SearchDemo initial="Kurosawa" />],
    ],
  },
  tooltip: {
    title: "Tooltip",
    react: "Tip",
    desc: "올려놓으면 뜨는 이름과 단축키. 긴 설명은 note 로 씁니다.",
    api: [
      [".sd-tip", "한 줄짜리 이름표. 안에 .sd-kbd 를 넣을 수 있습니다"],
      [".sd-tip.is-note", "여러 줄 설명. 폭 250px"],
      [".sd-has-tip", "기준 요소. 올려놓거나 포커스하면 안의 .sd-tip 이 0.25초 뒤에 뜹니다"],
    ],
    controls: [text("label", "Machine view"), bool("keys", true), bool("note")],
    render: (p) => <Tip label={p.label} keys={p.keys && !p.note ? ["space"] : []} note={p.note} />,
    showcase: <Tip label="Machine view" keys={["space"]} />,
    code: () => `<button class="sd-iconbtn sd-has-tip" aria-label="Machine view">\n  <svg class="sd-icon">…</svg>\n  <span class="sd-tip" role="tooltip">Machine view <kbd class="sd-kbd">space</kbd></span>\n</button>`,
    examples: [
      ["이름과 단축키", <Tip label="Search" keys={["F"]} />],
      ["올려놓으면 뜨게", <button type="button" className="sd-iconbtn is-filled is-m sd-has-tip" aria-label="Close"><Icon name="close" size={18} /><Tip label="Close" keys={["esc"]} /></button>],
      ["여러 줄 설명", <Tip note>회전 규칙에 따라 벽을 차는 위치가 달라집니다.</Tip>],
    ],
  },
  dialog: {
    title: "Dialog",
    react: "Dialog",
    desc: "하던 일을 멈추고 결정을 묻습니다. 제목과 설명, 아래의 버튼 둘로 이루어집니다.",
    api: [
      [".sd-dialog-back", "화면을 덮는 막. --veil"],
      [".sd-dialog", "가운데 카드. 폭 320px, 모서리 28px"],
      [".sd-dialog__icon", "제목 위의 아이콘. 40px 동그라미 안에 20px"],
      [".sd-dialog__title · __body", "큰 제목과 설명"],
      [".sd-dialog__actions", "버튼 둘. 기본은 오른쪽에 모읍니다. 취소는 글자만(.is-ghost), 확인은 세기에 따라 고릅니다"],
      [".sd-dialog.is-center", "아이콘, 제목, 설명을 가운데로 두고 버튼은 같은 폭으로 나란히"],
    ],
    controls: [pick("align", ["start", "center"]), bool("icon"), pick("confirm", ["text", "tonal", "primary"], "tonal"), bool("danger"), bool("body", true), text("title", "설정을 되돌릴까요?"), text("confirmLabel", "되돌리기")],
    render: (p) => <Dialog inline title={p.title} body={p.body ? "바꾼 값이 모두 처음 상태로 돌아갑니다." : undefined} icon={p.icon ? (p.danger ? "trash" : "info") : undefined} align={p.align} confirm={p.confirm} danger={p.danger} confirmLabel={p.confirmLabel} />,
    showcase: <Dialog inline icon="trash" align="center" title="이 맵을 지울까요?" body="지운 맵은 되돌릴 수 없습니다." confirmLabel="지우기" danger />,
    code: (p) => {
      const confirm = cls("sd-btn", { text: "is-ghost", tonal: "", primary: "is-primary" }[p.confirm ?? "tonal"], p.danger && "is-danger", "is-l");
      return `<div class="sd-dialog-back">\n  <div class="${cls("sd-dialog", p.align === "center" && "is-center")}" role="alertdialog" aria-modal="true">${p.icon ? '\n    <div class="sd-dialog__icon"><svg class="sd-icon" viewBox="0 0 24 24">…</svg></div>' : ""}\n    <p class="sd-dialog__title">${p.title ?? "설정을 되돌릴까요?"}</p>${p.body === false ? "" : '\n    <p class="sd-dialog__body">바꾼 값이 모두 처음 상태로 돌아갑니다.</p>'}\n    <div class="sd-dialog__actions">\n      <button class="sd-btn is-ghost is-l">취소</button>\n      <button class="${confirm}">${p.confirmLabel ?? "되돌리기"}</button>\n    </div>\n  </div>\n</div>`;
    },
    examples: [
      ["기본 — 제목, 설명, 글자 버튼 둘", <Dialog inline title="설정을 되돌릴까요?" body="바꾼 값이 모두 처음 상태로 돌아갑니다." confirm="text" confirmLabel="되돌리기" />],
      ["아이콘과 가운데 정렬 — 지우는 확인", <Dialog inline icon="trash" align="center" title="이 맵을 지울까요?" body="지운 맵은 되돌릴 수 없습니다." confirmLabel="지우기" danger />],
      ["가운데 정렬, 채운 확인", <Dialog inline align="center" title="게임을 끝낼까요?" confirm="primary" confirmLabel="끝내기" />],
      ["화면 위에 띄우기", <DialogDemo />],
    ],
  },
  toast: {
    title: "Toast",
    react: "Toast",
    desc: "화면 아래에 잠깐 떴다 사라지는 한 마디.",
    api: [
      [".sd-toast", "글자색으로 채운 알약. 높이 40px"],
      [".sd-toast-zone", "화면 아래 가운데에 고정하는 자리"],
    ],
    controls: [text("label", "링크를 복사했습니다"), bool("icon", true)],
    render: (p) => <Toast icon={p.icon ? "check" : null}>{p.label}</Toast>,
    showcase: <Toast>링크를 복사했습니다</Toast>,
    code: () => `<div class="sd-toast-zone" aria-live="polite">\n  <div class="sd-toast" role="status">\n    <svg class="sd-icon">…</svg>\n    링크를 복사했습니다\n  </div>\n</div>`,
    examples: [
      ["화면 아래에 띄우기", <ToastDemo />],
      ["아이콘 없이", <Toast icon={null}>저장했습니다</Toast>],
    ],
  },
  progress: {
    title: "Progress",
    react: "Progress",
    desc: "첫 로딩처럼 얼마나 진행됐는지 보여주는 1px 선.",
    api: [
      [".sd-progress", "선. 폭 180px"],
      ["--value", "0 에서 1 사이의 진행 정도"],
    ],
    controls: [pick("value", ["0", "0.25", "0.5", "0.75", "1"], "0.5")],
    render: (p) => <Progress value={Number(p.value)} />,
    showcase: <ProgressDemo />,
    code: () => `<div class="sd-progress" role="progressbar" style="--value: 0.4"><i></i></div>`,
    examples: [["이름, 선, 퍼센트", <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}><span className="sd-stat__k">The Criterion Collection World</span><Progress value={0.65} /><span className="sd-stat__k">65%</span></div>]],
  },
  stat: {
    title: "Stat",
    react: "Stat",
    desc: "작은 이름 위, 큰 값 아래. 두 프로젝트 화면 어디에나 있는 정보 표시.",
    api: [
      [".sd-stat", "묶음"],
      [".sd-stat__k", "이름. 작고 흐리게"],
      [".sd-stat__v", "값. 숫자는 폭이 같은 글자로"],
      [".is-s · .is-l", "값 크기 text-5 · text-7 (기본 text-6)"],
    ],
    controls: [pick("size", ["s", "m", "l"], "m"), text("k", "Arranged by"), text("v", "Color")],
    render: (p) => <Stat size={p.size} k={p.k} v={p.v} />,
    code: (p) => `<div class="${cls("sd-stat", p.size !== "m" && "is-" + p.size)}">\n  <div class="sd-stat__k">${p.k}</div>\n  <div class="sd-stat__v">${p.v}</div>\n</div>`,
    examples: [
      ["화면 왼쪽 아래의 제목", <Stat size="l" k="Grouped by" v="Composition lines" />],
      ["게임 옆 기록", <div style={{ display: "flex", gap: 32 }}><Stat size="s" k="Time" v="0:42.18" /><Stat size="s" k="Lines" v="27 / 40" /><Stat size="s" k="PPS" v="2.31" /></div>],
    ],
  },
  keyValue: {
    title: "KeyValue",
    react: "KeyValue",
    desc: "이름과 값을 두 열로 늘어놓는 상세 정보.",
    api: [
      [".sd-kv", "dl. 이름 열 7.5em, 값 열 나머지"],
      ["dt · dd", "이름(흐리게) · 값"],
      [".sd-link", "값 안의 링크. 밑줄 대신 아래 선"],
    ],
    controls: [pick("rows", ["2", "4"], "4"), bool("link")],
    render: (p) => <div style={{ width: 300 }}><KeyValue rows={[["Director", "Akira Kurosawa"], ["Year", "1954"], ["Runtime", "207 min"], ["Source", p.link ? <a className="sd-link" href="#/components/keyValue">criterion.com</a> : "criterion.com"]].slice(0, Number(p.rows))} /></div>,
    showcase: <div style={{ width: 300 }}><KeyValue rows={[["Director", "Akira Kurosawa"], ["Year", "1954"], ["Runtime", "207 min"], ["Country", "Japan"]]} /></div>,
    code: () => `<dl class="sd-kv">\n  <dt>Director</dt><dd>Akira Kurosawa</dd>\n  <dt>Year</dt><dd>1954</dd>\n</dl>`,
    examples: [["링크가 있는 값", <div style={{ width: 260 }}><KeyValue rows={[["Spine", "#2"], ["Source", <a className="sd-link" href="#/components/keyValue">criterion.com</a>]]} /></div>]],
  },
  kbd: {
    title: "Kbd",
    react: "Kbd",
    desc: "키 하나. 단축키 안내 줄과 툴팁 안에서 씁니다.",
    api: [
      [".sd-kbd", "키. 높이 18px"],
      [".sd-keys", "키와 설명을 늘어놓는 줄. 안의 span 이 한 쌍"],
    ],
    controls: [text("label", "space"), bool("hint", true)],
    render: (p) => (p.hint ? <div className="sd-keys"><span><Kbd>{p.label}</Kbd> Hard drop</span></div> : <Kbd>{p.label}</Kbd>),
    showcase: <div className="sd-keys"><span><Kbd>←</Kbd><Kbd>→</Kbd> Move</span><span><Kbd>space</Kbd> Hard drop</span><span><Kbd>C</Kbd> Hold</span></div>,
    code: () => `<div class="sd-keys">\n  <span><kbd class="sd-kbd">space</kbd> Hard drop</span>\n  <span><kbd class="sd-kbd">C</kbd> Hold</span>\n</div>`,
    examples: [["키 하나", <><Kbd>esc</Kbd><Kbd>F</Kbd><Kbd>1</Kbd></>]],
  },
  well: {
    title: "Well",
    react: "Well",
    desc: "무언가를 담는 옅은 상자. 비어 있으면 안내 한 줄을 가운데에 둡니다.",
    api: [
      [".sd-well", "옅은 면, 모서리 12px"],
      [".is-empty · .sd-well__hint", "빈 상태와 안내 글"],
    ],
    controls: [bool("empty", true), text("hint", "조각을 눌러 순서를 만드세요")],
    render: (p) => (p.empty ? <Well hint={p.hint} style={{ width: 240, height: 80 }} /> : <Well style={{ width: 240 }}><ChipsDemo items={["T", "S", "Z", "I"]} initial={[]} /></Well>),
    showcase: <Well hint="조각을 눌러 순서를 만드세요" style={{ width: 240, height: 80 }} />,
    code: () => `<div class="sd-well is-empty">\n  <p class="sd-well__hint">조각을 눌러 순서를 만드세요</p>\n</div>`,
    examples: [["내용이 있을 때", <Well style={{ width: 240 }}><ChipsDemo items={["T", "S", "Z", "I"]} initial={[]} /></Well>]],
  },
  icon: {
    title: "Icon",
    react: "Icon",
    desc: "24 격자에 선으로 그린 아이콘. 색은 글자색을 따릅니다.",
    api: [[".sd-icon", "16px, 선 굵기 1.7, 끝과 이음은 둥글게"]],
    controls: [pick("name", ICON_NAMES, "eye"), pick("size", ["16", "20", "24"], "20")],
    render: (p) => <span style={{ color: "var(--fg)" }}><Icon name={p.name} size={Number(p.size)} /></span>,
    showcase: <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 32px)", gap: 8, placeItems: "center", color: "var(--fg)" }}>{ICON_NAMES.map((name) => <Icon key={name} name={name} size={20} />)}</div>,
    code: () => `<svg class="sd-icon" viewBox="0 0 24 24" aria-hidden="true">\n  <path d="M7 10l5 5 5-5" />\n</svg>`,
    examples: [],
  },

  // ════════ 후보: 새로 제안한 것. 두 제품에는 아직 없지만 다음 프로젝트에서 필요해질 것으로 본 컴포넌트 ════════
  spinner: {
    title: "Spinner",
    react: "Spinner, Button",
    candidate: { from: PROPOSED, decide: ["두 제품에는 기다리는 표시가 Progress(첫 로딩의 1px 선)뿐입니다. 저장·전송처럼 버튼을 누른 뒤 기다리는 경우를 다루는 것이 없어 넣었습니다.", "Button 에 loading 을 더했습니다. 기존 Button 의 동작은 그대로이고, .is-loading 일 때만 글자 자리에 스피너가 보입니다.", "움직임 줄이기 설정에서는 돌지 않고 멈춘 고리로 보입니다. 그때 '…' 같은 글자로 바꿀지 정합니다."] },
    desc: "얼마나 걸릴지 모르는 기다림을 알립니다. 버튼 안에서는 폭을 바꾸지 않고 글자 자리에 들어갑니다.",
    api: [
      [".sd-spinner", "16px 고리. 색은 글자색을 따릅니다"],
      [".is-l", "24px"],
      [".sd-btn.is-loading", "일하는 중인 버튼. 글자를 숨기고 안의 .sd-spinner 를 가운데에 둡니다. disabled 를 함께 주어 누를 수 없게 하되 흐리게 하지 않습니다"],
    ],
    controls: [pick("in", ["button", "alone"]), pick("variant", ["primary", "secondary", "ghost"], "primary"), pick("tone", ["neutral", "danger"]), bool("loading", true), text("label", "Save")],
    render: (p) => (p.in === "alone" ? <span style={{ color: "var(--fg)" }}><Spinner size="l" /></span> : <Button variant={p.variant} tone={p.tone} loading={p.loading}>{p.label}</Button>),
    code: (p) => (p.in === "alone" ? `<span class="sd-spinner is-l" role="status" aria-label="불러오는 중"></span>` : `<button class="${cls("sd-btn", p.variant !== "secondary" && "is-" + p.variant, p.tone === "danger" && "is-danger", p.loading && "is-loading")}"${p.loading ? ' disabled aria-busy="true"' : ""}>\n  ${p.label}${p.loading ? '\n  <span class="sd-spinner" aria-hidden="true"></span>' : ""}\n</button>`),
    examples: [
      ["누르면 잠깐 일하는 버튼 — 눌러 보세요", <><LoadingButtonDemo /><LoadingButtonDemo variant="secondary">Send</LoadingButtonDemo></>],
      ["버튼 종류마다 — 스피너가 글자색을 따릅니다", <><Button variant="primary" loading>Save</Button><Button loading>Save</Button><Button variant="primary" tone="danger" loading>Delete</Button></>],
      ["혼자 쓸 때", <span style={{ display: "inline-flex", alignItems: "center", gap: 12, color: "var(--fg-dim)" }}><Spinner /><Spinner size="l" /></span>],
    ],
  },
  tabs: {
    title: "Tabs",
    react: "Tabs",
    candidate: { from: PROPOSED, decide: ["Segmented 는 값을 고르는 것이고 Tabs 는 화면의 보기를 바꾸는 것입니다. 둘을 나눠 둘지, Segmented 하나로 갈지 정합니다.", "이 카탈로그의 '개요 · 속성' 탭이 같은 모양(c-tabs)을 따로 갖고 있습니다. 합치면 카탈로그가 이것을 쓰도록 바꿉니다.", "'평평하게, 테두리선을 쓰지 않는다'는 후보 규칙과 아래 선이 어긋납니다."] },
    desc: "한 화면 안에서 보기를 바꿉니다. 고른 탭 아래에 선이 생깁니다.",
    api: [
      [".sd-tabs", "묶음. 아래에 1px 선"],
      ["button.is-on", "고른 탭. 아래 2px 선과 진한 글자"],
      ["button:disabled", "고를 수 없는 탭"],
    ],
    controls: [pick("count", ["2", "3", "5"], "3"), bool("disabled")],
    render: (p) => <div style={{ width: 320 }}><TabsDemo key={JSON.stringify(p)} options={["Overview", "Props", "Usage", "Tokens", "History"].slice(0, Number(p.count)).map((label, i, all) => ({ value: label, label, disabled: p.disabled && i === all.length - 1 }))} /></div>,
    code: () => `<div class="sd-tabs" role="tablist">\n  <button class="is-on" role="tab" aria-selected="true">Overview</button>\n  <button role="tab" aria-selected="false">Props</button>\n</div>`,
    examples: [["두 개", <div style={{ width: 220 }}><TabsDemo options={[{ value: "a", label: "개요" }, { value: "b", label: "속성" }]} /></div>]],
  },
  textField: {
    title: "TextField",
    react: "TextField",
    candidate: { from: PROPOSED, decide: ["두 제품에서 글을 입력하는 곳은 ccw 의 Search 와 blockgame 의 숫자 입력뿐이라, 일반 입력란이 시스템에 없습니다. 폼이 있는 프로젝트라면 가장 먼저 필요해집니다.", "이 카탈로그의 속성 탭 입력란(c-input)이 같은 모양을 따로 갖고 있습니다. 합치면 카탈로그가 이것을 쓰도록 바꿉니다.", "바탕은 --fill 입니다. Select 의 --surface 와 달라서, 둘이 나란히 놓일 때 어느 쪽으로 맞출지 정합니다."] },
    desc: "한 줄 또는 여러 줄의 글을 입력합니다. 이름표, 도움말, 오류 문구를 함께 둘 수 있습니다.",
    api: [
      [".sd-input", "입력란. 높이 36px, 옅은 바탕"],
      [".sd-input.is-area", "여러 줄(textarea)"],
      [".sd-field", "이름표·입력란·도움말을 묶는 틀"],
      [".sd-field__label · __hint", "위의 이름표 · 아래의 도움말"],
      [".sd-field.is-invalid", "오류. 입력란에 빨간 선, 도움말이 빨갛게"],
      [":disabled", "흐리게, 입력할 수 없음"],
    ],
    controls: [bool("label", true), pick("state", ["default", "hint", "error"]), bool("area"), bool("disabled"), text("placeholder", "name@example.com")],
    render: (p) => <TextFieldDemo key={JSON.stringify(p)} label={p.label ? "Email" : undefined} hint={p.state === "hint" ? "로그인에 쓰는 주소입니다" : undefined} error={p.state === "error" ? "주소 형식이 맞지 않습니다" : undefined} area={p.area} disabled={p.disabled} placeholder={p.placeholder} aria-label="Email" />,
    code: (p) => `<div class="${cls("sd-field", p.state === "error" && "is-invalid")}">${p.label ? '\n  <label class="sd-field__label" for="email">Email</label>' : ""}\n  <${p.area ? "textarea" : "input"} id="email" class="${cls("sd-input", p.area && "is-area")}" placeholder="${p.placeholder}"${p.disabled ? " disabled" : ""}${p.area ? "></textarea>" : " />"}${p.state === "hint" ? '\n  <span class="sd-field__hint">로그인에 쓰는 주소입니다</span>' : p.state === "error" ? '\n  <span class="sd-field__hint">주소 형식이 맞지 않습니다</span>' : ""}\n</div>`,
    examples: [
      ["오류", <TextFieldDemo label="Email" initial="name@" error="주소 형식이 맞지 않습니다" />],
      ["여러 줄", <TextFieldDemo label="Memo" area placeholder="남길 말을 적어 주세요" />],
      ["이름표 없이", <TextFieldDemo placeholder="Map name" aria-label="Map name" />],
    ],
  },
  calendar: {
    title: "Calendar",
    react: "Calendar",
    candidate: { from: PROPOSED, decide: ["두 제품에는 날짜를 고르는 곳이 없습니다. 일정·기록을 다루는 프로젝트를 위해 미리 넣었습니다.", "하루만 고릅니다. 기간 고르기와, 입력란에 붙는 DatePicker 는 넣지 않았습니다. 필요해지면 이 위에 얹습니다.", "달 이름과 요일은 브라우저의 Intl 로 씁니다(locale). 한 주의 시작은 weekStart 로 바꿉니다."] },
    desc: "한 달을 보여 주고 하루를 고릅니다. 오늘은 옅은 고리로, 고른 날은 채워서 표시합니다.",
    api: [
      [".sd-cal", "달력 한 장. 날 한 칸이 36px"],
      [".sd-cal__head · __title · __nav", "달 이름과 이전·다음 달 버튼"],
      [".sd-cal__dow", "요일 이름"],
      [".sd-cal__day", "날. .is-on 고른 날, .is-today 오늘, .is-out 다른 달의 날, :disabled 고를 수 없는 날"],
    ],
    controls: [pick("weekStart", ["0", "1"]), pick("locale", ["ko", "en"]), bool("limit")],
    render: (p) => <CalendarDemo key={JSON.stringify(p)} weekStart={Number(p.weekStart)} locale={p.locale} min={p.limit ? "2026-12-05" : undefined} max={p.limit ? "2026-12-24" : undefined} />,
    code: () => `<div class="sd-cal" role="group" aria-label="2026년 12월">\n  <div class="sd-cal__head">\n    <span class="sd-cal__title">2026년 12월</span>\n    <div class="sd-cal__nav">\n      <button class="sd-iconbtn is-prev" aria-label="이전 달">…</button>\n      <button class="sd-iconbtn is-next" aria-label="다음 달">…</button>\n    </div>\n  </div>\n  <div class="sd-cal__grid">\n    <span class="sd-cal__dow">일</span> …\n    <button class="sd-cal__day is-out">29</button> …\n    <button class="sd-cal__day is-today is-on" aria-pressed="true">9</button> …\n  </div>\n</div>`,
    examples: [["고를 수 있는 범위를 정했을 때 — 월요일 시작", <CalendarDemo weekStart={1} min="2026-12-05" max="2026-12-24" initial="2026-12-12" />]],
  },
  badge: {
    title: "Badge",
    react: "Badge",
    candidate: { from: PROPOSED, decide: ["blockgame 의 메뉴 줄 꼬리표(.tag)와 이 카탈로그의 '후보' 딱지(c-badge)가 같은 역할입니다. 합치면 둘을 이것으로 바꿉니다.", "노랑·초록은 글자색으로 쓰지 않고 앞의 점으로만 알립니다. 밝은 테마에서 글자가 읽히지 않기 때문입니다(Notice 와 같은 문제).", "Chip 과 닮았지만 누를 수 없는 표시입니다."] },
    desc: "상태나 종류를 알리는 작은 이름표. 누를 수 없습니다.",
    api: [
      [".sd-badge", "기본. 높이 20px, 옅은 바탕"],
      [".is-solid", "글자색으로 채움"],
      [".is-danger", "빨간 바탕과 글자"],
      [".is-ok · .is-warn", "앞의 점만 초록 · 노랑"],
      [".sd-badge__dot", "앞에 붙는 점"],
    ],
    controls: [pick("tone", ["neutral", "danger", "ok", "warn"]), bool("solid"), bool("dot"), text("label", "Beta")],
    render: (p) => <Badge tone={p.tone} solid={p.solid} dot={p.dot}>{p.label}</Badge>,
    code: (p) => `<span class="${cls("sd-badge", p.solid && "is-solid", p.tone !== "neutral" && "is-" + p.tone)}">${p.dot || p.tone === "ok" || p.tone === "warn" ? '<i class="sd-badge__dot"></i>' : ""}${p.label}</span>`,
    examples: [
      ["상태", <><Badge tone="ok">Online</Badge><Badge tone="warn">Syncing</Badge><Badge tone="danger">Failed</Badge></>],
      ["제목 옆에", <span style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: "var(--text-4)", color: "var(--fg)" }}>Battle<Badge>Soon</Badge></span>],
      ["개수", <><Badge solid>3</Badge><Badge>12</Badge></>],
    ],
  },

  // ════════ 후보: umjo-ui 에서 옮겨 온 것. candidate 에 합칠지 정할 때 볼 점을 적습니다 ════════
  stepper: {
    title: "Stepper",
    react: "Stepper",
    candidate: { from: "umjo-ui", decide: ["blockgame 에만 있습니다. ROADMAP 의 '두 제품에서 나온 것만 넣는다'에 따르면 아직은 blockgame 에 둘 쪽입니다.", "ROADMAP 5단계 후보 목록에 이미 있습니다. 두 번째 제품에서 필요해지면 합칩니다."] },
    desc: "− 값 + 로 작은 범위(예: −3…+3)의 수를 고릅니다. 끝에 닿으면 그쪽 버튼이 흐려집니다.",
    api: [
      [".sd-stepper", "묶음. 높이 32px, 옅은 바탕"],
      [".sd-stepper__btn", "− · + 버튼. :disabled 면 흐리게"],
      [".sd-stepper__value", "가운데 값. 폭이 같은 숫자"],
    ],
    controls: [pick("range", ["−3…3", "0…5"], "−3…3"), bool("signed", true)],
    render: (p) => <StepperDemo key={JSON.stringify(p)} min={p.range === "0…5" ? 0 : -3} max={p.range === "0…5" ? 5 : 3} format={p.signed ? (v) => (v > 0 ? "+" + v : String(v)) : undefined} />,
    code: () => `<div class="sd-stepper" role="group">\n  <button class="sd-stepper__btn" aria-label="줄이기">…</button>\n  <span class="sd-stepper__value">0</span>\n  <button class="sd-stepper__btn" aria-label="늘리기">…</button>\n</div>`,
    examples: [["끝에 닿은 상태", <StepperDemo initial={3} />]],
  },
  advanced: {
    title: "Advanced",
    react: "Advanced",
    candidate: { from: "umjo-ui", decide: ["blockgame 설정 화면에만 있습니다.", "'들어올 때마다 접혀 있고, 접힌 동안 바꾼 값을 보여준다'를 시스템 규칙으로 둘지 함께 정합니다."] },
    desc: "대부분 바꾸지 않는 설정을 접어 둡니다. 접힌 동안에는 바꾼 값을 한 줄로 보여줍니다.",
    api: [
      [".sd-adv", "묶음. .is-open 이면 펼침"],
      [".sd-adv__toggle", "여닫는 버튼"],
      [".sd-adv__sum", "접힌 동안 바꾼 값"],
      [".sd-adv__body · __inner", "높이를 늘리는 자리. 안의 줄은 --i 순서로 45ms 씩 늦게 나타납니다"],
    ],
    controls: [bool("open"), bool("changed", true)],
    render: (p) => <AdvancedDemo key={JSON.stringify(p)} initial={p.open} changed={p.changed ? ["Gravity 2", "Lock delay off"] : []} />,
    code: () => `<div class="sd-adv">\n  <button class="sd-adv__toggle" aria-expanded="false">Advanced settings <svg class="sd-icon">…</svg></button>\n  <div class="sd-adv__sum">Gravity 2 · Lock delay off</div>\n  <div class="sd-adv__body"><div class="sd-adv__inner">\n    <div>\n      <button class="sd-switch" style="--i: 0">…</button>\n    </div>\n  </div></div>\n</div>`,
    examples: [["펼친 상태", <AdvancedDemo initial />]],
  },
  choiceList: {
    title: "ChoiceList",
    react: "ChoiceList",
    candidate: { from: "umjo-ui", decide: ["하나를 고른다는 점에서 Segmented 와 역할이 겹칩니다.", "Segmented 의 큰 세로 변형으로 합칠지, 따로 둘지 정합니다.", "고른 칸 표시가 Segmented(채움)와 다르게 테두리(--accent)입니다."] },
    desc: "자리가 넓을 때 몇 개 중 하나를 큰 버튼으로 고릅니다. 숫자와 단위를 나눠 씁니다.",
    api: [
      [".sd-choices", "세로 목록. 폭 280px"],
      ["button.is-on", "고른 것. 테두리가 --accent"],
      [".sd-choices__n · __u", "큰 숫자 · 작은 단위"],
    ],
    controls: [bool("unit", true)],
    render: (p) => <ChoiceDemo key={String(p.unit)} options={p.unit ? LINES : LINES.map(({ unit, ...o }) => o)} />,
    code: () => `<div class="sd-choices" role="radiogroup">\n  <button role="radio" aria-checked="true" class="is-on">\n    <span class="sd-choices__n">40</span><span class="sd-choices__u">lines</span>\n  </button>\n  …\n</div>`,
    examples: [["화면의 강조색", <div style={{ "--accent": "var(--blue-500)" }}><ChoiceDemo /></div>]],
  },
  multiSelect: {
    title: "MultiSelect",
    react: "MultiSelect",
    candidate: { from: "umjo-ui", decide: ["Chip 묶음에 '적어도 하나는 켜 둔다'와 'All 칩' 규칙, 개수 표시만 더한 래퍼입니다.", "합친다면 Chip 페이지의 예시와 react 래퍼로 들어가고, 새 클래스는 .sd-chip__count 하나입니다.", "blockgame 의 .multi · <MultiSelect> 사용 수는 Chip 에서 이쪽으로 옮겨 셉니다."] },
    desc: "여러 개를 함께 고르는 칩 묶음. 적어도 하나는 켜 두고, All 칩으로 한 번에 켭니다.",
    api: [
      [".sd-chips · .sd-chip", "Chip 의 클래스를 그대로 씁니다"],
      [".sd-chip__count", "칩 끝의 개수"],
    ],
    controls: [bool("all", true), bool("count"), bool("grid")],
    render: (p) => <MultiDemo key={JSON.stringify(p)} all={p.all} grid={p.grid ? 4 : undefined} options={p.count ? PIECES.map((o, i) => ({ ...o, count: [12, 8, 21, 5, 5, 9, 7][i] })) : PIECES} />,
    code: () => `<div class="sd-chips" role="group">\n  <button class="sd-chip" aria-pressed="false">All</button>\n  <button class="sd-chip is-on" aria-pressed="true">T <span class="sd-chip__count">21</span></button>\n</div>`,
    examples: [["색 점과 개수", <MultiDemo options={[{ value: "s", label: "Sprint", dot: "var(--blue-500)", count: 12 }, { value: "o", label: "Opening", dot: "var(--purple-500)", count: 4 }, { value: "b", label: "Battle", dot: "var(--red-500)", count: 7 }]} initial={["s", "b"]} />]],
  },
  sliderField: {
    title: "SliderField",
    react: "SliderField",
    candidate: { from: "umjo-ui", decide: ["Slider 에 기본값 눈금, 두 번 눌러 되돌리기, 숫자를 눌러 입력하기를 더한 것입니다.", "합친다면 Slider 의 변형(값 칸이 있는 Slider)으로 넣습니다."] },
    desc: "기본값을 눈금으로 보여주는 슬라이더. 두 번 누르면 기본값으로 돌아가고, 숫자를 눌러 직접 입력합니다.",
    api: [
      [".sd-slider-field", "슬라이더와 값 칸 두 열"],
      [".sd-slider-field__def", "기본값 눈금. 값이 기본값이면 .is-at 으로 숨김"],
      [".sd-slider-field__num · __edit", "누르면 입력 칸으로 바뀌는 숫자"],
    ],
    controls: [bool("unit", true), bool("atDefault")],
    render: (p) => <SliderFieldDemo key={JSON.stringify(p)} initial={p.atDefault ? 50 : 70} unit={p.unit ? "%" : undefined} />,
    code: () => `<div class="sd-slider-field">\n  <div class="sd-slider-field__track">\n    <input class="sd-slider" type="range" />\n    <span class="sd-slider-field__def" style="left: …"></span>\n  </div>\n  <div class="sd-slider-field__value"><button class="sd-slider-field__num">70</button><span class="sd-slider-field__unit"> %</span></div>\n</div>`,
    examples: [["숫자를 눌러 보세요", <SliderFieldDemo initial={30} def={50} />]],
  },
  topBar: {
    title: "TopBar",
    react: "TopBar",
    candidate: { from: "umjo-ui", decide: ["blockgame 에만 있습니다. ccw 머리줄에도 테마·전체 화면 버튼이 생기면 합칠 만합니다.", "언어 전환(한/EN)은 sourdonut 에 아직 없는 개념입니다."] },
    desc: "화면 오른쪽 위에 늘 있는 언어·테마·전체 화면 버튼 묶음.",
    api: [
      [".sd-topbar", "오른쪽 위에 고정. .is-inline 이면 제자리"],
      [".sd-iconbtn", "버튼은 IconButton 을 그대로 씁니다"],
      [".sd-topbar__lang", "글자로 쓴 언어 버튼"],
    ],
    controls: [],
    render: () => <TopBarDemo />,
    code: () => `<div class="sd-topbar">\n  <button class="sd-iconbtn sd-topbar__lang">한</button>\n  <button class="sd-iconbtn" aria-label="밝게 보기">…</button>\n  <button class="sd-iconbtn" aria-label="전체 화면">…</button>\n</div>`,
    examples: [],
  },
  notice: {
    title: "Notice",
    react: "Notice",
    candidate: { from: "umjo-ui", decide: ["umjo-ui 의 .warn 입니다.", "밝은 테마에서 노란 글자가 잘 보이지 않습니다. 넣는다면 색을 아이콘에만 둘지 정합니다."] },
    desc: "아이콘이 붙은 한 줄 경고.",
    api: [
      [".sd-notice", "경고. 글자와 아이콘이 --warn"],
      [".is-danger", "빨간 경고"],
    ],
    controls: [pick("tone", ["warn", "danger"]), text("label", "저장하지 않은 변경이 있습니다")],
    render: (p) => <Notice tone={p.tone}>{p.label}</Notice>,
    code: (p) => `<span class="${cls("sd-notice", p.tone === "danger" && "is-danger")}" role="note">\n  <svg class="sd-icon">…</svg>\n  ${p.label}\n</span>`,
    examples: [["빨간 경고", <Notice tone="danger">연결이 끊겼습니다</Notice>]],
  },
  keyHints: {
    title: "KeyHints",
    react: "KeyHints, KeyCap",
    candidate: { from: "umjo-ui", decide: ["Kbd 와 다른 점은 화살표 키를 둥근 삼각형으로 그리는 것뿐입니다.", "합치면 Kbd 가 화살표를 알아서 그리게 되고 이 페이지는 Kbd 의 예시가 됩니다.", "umjo-ui 는 설명을 대문자로 썼습니다(.is-caps). 어느 쪽을 기본으로 할지 정합니다."] },
    desc: "키와 설명을 늘어놓는 안내 줄. 화살표 키는 글자 대신 삼각형으로 그립니다.",
    api: [
      [".sd-kbd.is-arrow · .sd-kbd__arrow", "화살표 키와 그 삼각형"],
      [".sd-keys.is-caps", "설명을 대문자로"],
    ],
    controls: [bool("caps")],
    render: (p) => <KeyHints caps={p.caps} items={[[["←", "→"], "Move"], [["↓"], "Soft drop"], [["space"], "Hard drop"]]} />,
    code: () => `<div class="sd-keys">\n  <span><kbd class="sd-kbd is-arrow" aria-label="←"><svg class="sd-kbd__arrow">…</svg></kbd> Move</span>\n</div>`,
    examples: [["메뉴 안내", <KeyHints caps items={[[["↑", "↓"], "Choose"], [["Enter"], "Open"], [["esc"], "Back"]]} />]],
  },
  keyStrokes: {
    title: "KeyStrokes",
    react: "KeyStrokes",
    candidate: { from: "umjo-ui", decide: ["blockgame 게임 화면 전용입니다.", "ROADMAP 원칙 4(한 제품에만 있는 부품은 그 제품에 둔다)에 따르면 빼는 쪽입니다."] },
    desc: "게임 중 누르고 있는 키를 작은 자판으로 보여줍니다. 이 페이지에서 Z X A C ← ↓ → space 를 눌러 보세요.",
    api: [
      [".sd-strokes · __title · __row", "묶음 · 제목 · 줄"],
      [".sd-stroke", "키 하나. .is-on 누르는 중(--accent), .is-wide 한 줄을 다 쓰는 키"],
    ],
    controls: [],
    render: () => <KeyStrokes bind={BIND} />,
    code: () => `<div class="sd-strokes">\n  <div class="sd-strokes__title">Input</div>\n  <div class="sd-strokes__row"><span class="sd-stroke">Z</span>…</div>\n  <div class="sd-strokes__row"><span class="sd-stroke is-wide">Space</span></div>\n</div>`,
    examples: [],
  },
};
