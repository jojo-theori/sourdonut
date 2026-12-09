// SourDonut: React 래퍼. 모양은 전부 components.css 의 클래스가 정하고,
// 여기서는 클래스 이름을 조합하고 열림·고름 같은 상태만 다룬다.
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

export const cx = (...parts) => parts.filter(Boolean).join(" ");

const ICONS = {
  chevron: <path d="M7 10l5 5 5-5" />,
  close: <path d="M7.5 7.5l9 9M16.5 7.5l-9 9" />,
  check: <path d="M5.5 12.5l4.2 4.2L18.5 8" />,
  search: <><circle cx="10.5" cy="10.5" r="6.2" /><path d="M15.2 15.2 20 20" /></>,
  plus: <path d="M12 5.5v13M5.5 12h13" />,
  minus: <path d="M5.5 12h13" />,
  more: <><circle cx="6" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="18" cy="12" r="1" /></>,
  trash: <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />,
  eye: <><path d="M2.8 12s3.4-6 9.2-6 9.2 6 9.2 6-3.4 6-9.2 6-9.2-6-9.2-6z" /><circle cx="12" cy="12" r="2.6" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5.5M12 7.6v.2" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.6 9.6a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.2 1-1.2 1.9M12 16.9v.2" /></>,
  back: <path d="M19 12H5M11 6l-6 6 6 6" />,
  arrowUpRight: <path d="M7 17 17 7M8.5 7H17v8.5" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" /></>,
  moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.500 10.500Z" />,
  copy: <><rect x="8.500" y="8.500" width="11" height="11" rx="2" /><path d="M15.500 5.500v-1a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h1" /></>,
  expand: <path d="M4.500 9.500v-5h5M19.500 14.500v5h-5M4.500 4.500l6 6M19.500 19.500l-6-6" />,
  code: <path d="M8.5 7.5 4 12l4.5 4.5M15.5 7.5 20 12l-4.5 4.5M13.5 5.5l-3 13" />,
  sound: <><path d="M4.500 9.500h3l4-3.500v12l-4-3.500h-3z" /><path d="M15 9.200a4 4 0 0 1 0 5.600" /></>,
};
export const ICON_NAMES = Object.keys(ICONS);

export function Icon({ name, size }) {
  return (
    <svg className="sd-icon" viewBox="0 0 24 24" aria-hidden="true" style={size ? { width: size, height: size } : undefined}>
      {ICONS[name]}
    </svg>
  );
}

// loading(후보): 일하는 중. 폭은 그대로 두고 글자 자리에 스피너를 보이며 누를 수 없습니다
export function Button({ variant = "secondary", tone = "neutral", size = "m", block = false, loading = false, icon, className, children, ...rest }) {
  return (
    <button type="button" className={cx("sd-btn", variant !== "secondary" && "is-" + variant, tone !== "neutral" && "is-" + tone, size !== "m" && "is-" + size, block && "is-block", loading && "is-loading", className)} aria-busy={loading || undefined} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
      {loading && <span className="sd-spinner" aria-hidden="true" />}
    </button>
  );
}

// tip: 올려놓으면 이름을 바로 띄운다(없으면 브라우저 기본 title)
export function IconButton({ icon, label, variant = "ghost", tone = "neutral", size = "s", pressed, tip = false, className, ...rest }) {
  return (
    <button type="button" className={cx("sd-iconbtn", size !== "s" && "is-" + size, variant !== "ghost" && "is-" + variant, tone !== "neutral" && "is-" + tone, tip && "sd-has-tip", className)} aria-label={label} title={tip ? undefined : label} aria-pressed={pressed} {...rest}>
      <Icon name={icon} size={size === "s" ? 16 : 18} />
      {tip && <Tip label={label} />}
    </button>
  );
}

// options: [{ value, label, icon?, disabled? } | "sep"]
export function Segmented({ options, value, onChange, pill = true, vertical = false, label, className }) {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !pill || vertical) return;
    const place = () => {
      const on = el.querySelector("button.is-on");
      if (!on) return;
      el.style.setProperty("--pill-x", on.offsetLeft + "px");
      el.style.setProperty("--pill-w", on.offsetWidth + "px");
      setReady(true);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(el);
    return () => observer.disconnect();
  }, [value, pill, vertical, options.length]);
  return (
    <div ref={ref} className={cx("sd-seg", vertical && "is-vertical", className)} role="group" aria-label={label} data-pill={pill && !vertical && ready ? "" : undefined}>
      {options.map((option, index) =>
        option === "sep" ? (
          <span key={"sep" + index} className="sd-seg__sep" />
        ) : (
          <button key={option.value} type="button" className={option.value === value ? "is-on" : undefined} aria-pressed={option.value === value} disabled={option.disabled} onClick={() => onChange?.(option.value)}>
            {option.icon && <Icon name={option.icon} />}
            {option.label}
          </button>
        ),
      )}
    </div>
  );
}

export function Chip({ on = false, tone = "neutral", dot, className, children, ...rest }) {
  return (
    <button type="button" className={cx("sd-chip", on && "is-on", tone !== "neutral" && "is-" + tone, className)} aria-pressed={on} {...rest}>
      {dot && <i className="sd-chip__dot" style={{ background: dot }} />}
      {children}
    </button>
  );
}

export function Switch({ checked, onChange, label, hint, bare = false, className, ...rest }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={bare ? label : undefined} className={cx("sd-switch", bare && "is-bare", className)} onClick={() => onChange?.(!checked)} {...rest}>
      {!bare && (
        <span className="sd-switch__text">
          <span className="sd-switch__label">{label}</span>
          {hint && <span className="sd-switch__hint">{hint}</span>}
        </span>
      )}
      <span className="sd-switch__track" />
    </button>
  );
}

export function Checkbox({ checked, onChange, label }) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} className="sd-check" onClick={() => onChange?.(!checked)}>
      <span className="sd-check__box">
        <svg viewBox="0 0 24 24" aria-hidden="true">{ICONS.check}</svg>
      </span>
      {label}
    </button>
  );
}

export function Slider(props) {
  return <input type="range" className="sd-slider" {...props} />;
}

// 바깥을 누르거나 esc 를 누르면 닫히는 열림 상태
function useOpen() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const down = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const key = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  return [open, setOpen, ref];
}

// items: [{ label, icon?, note?, on?, danger?, disabled?, onClick? } | "sep"]
export function Menu({ items, className, onPick, ...rest }) {
  return (
    <div className={cx("sd-menu", className)} role="menu" {...rest}>
      {items.map((item, index) =>
        item === "sep" ? (
          <div key={"sep" + index} className="sd-menu__sep" />
        ) : (
          <button key={item.label} type="button" role="menuitem" className={cx("sd-menu__item", item.on && "is-on", item.danger && "is-danger")} disabled={item.disabled} onClick={() => { item.onClick?.(); onPick?.(item); }}>
            {item.icon && <Icon name={item.icon} />}
            {item.label}
            {item.note && <span className="sd-menu__note">{item.note}</span>}
            {item.on && <Icon name="check" />}
          </button>
        ),
      )}
    </div>
  );
}

// text: 고른 값 대신 보여줄 글자. disabled: 열 수 없는 상태
export function Select({ value, options, onChange, block = false, label, text, disabled = false }) {
  const [open, setOpen, ref] = useOpen();
  const current = options.find((option) => option.value === value);
  return (
    <div ref={ref} className={cx("sd-pop", open && "is-open")} style={block ? { display: "block" } : undefined}>
      <button type="button" className={cx("sd-select", block && "is-block")} aria-haspopup="true" aria-expanded={open} aria-label={label} disabled={disabled} onClick={() => setOpen(!open)}>
        <span>{text ?? current?.label}</span>
        <Icon name="chevron" />
      </button>
      <Menu className="sd-pop__body" style={block ? { right: 0 } : undefined} onPick={() => setOpen(false)} items={options.map((option) => ({ label: option.label, note: option.note, disabled: option.disabled, on: option.value === value, onClick: () => onChange?.(option.value) }))} />
    </div>
  );
}

export function ActionMenu({ items, icon = "more", label = "더 보기", end = true }) {
  const [open, setOpen, ref] = useOpen();
  return (
    <div ref={ref} className={cx("sd-pop", end && "is-end", open && "is-open")}>
      <IconButton icon={icon} label={label} aria-expanded={open} onClick={() => setOpen(!open)} />
      <Menu className="sd-pop__body" items={items} onPick={() => setOpen(false)} />
    </div>
  );
}

export function Search({ value, onChange, placeholder = "Search", width, open = false, children }) {
  return (
    <div className={cx("sd-search", value && "has-value", open && "is-open")} style={width ? { "--search-width": width + "px" } : undefined}>
      <Icon name="search" />
      <input className="sd-search__input" type="search" value={value} placeholder={placeholder} aria-label={placeholder} autoComplete="off" spellCheck={false} onChange={(e) => onChange?.(e.target.value)} />
      <button type="button" className="sd-search__clear" aria-label="지우기" onClick={() => onChange?.("")}>
        <Icon name="close" />
      </button>
      {children}
    </div>
  );
}

export const Kbd = ({ children }) => <kbd className="sd-kbd">{children}</kbd>;

export function Tip({ label, keys = [], note = false, children, ...rest }) {
  return (
    <span className={cx("sd-tip", note && "is-note")} role="tooltip" {...rest}>
      {label && <span>{label}</span>}
      {keys.map((key) => (
        <Kbd key={key}>{key}</Kbd>
      ))}
      {children}
    </span>
  );
}

export function Stat({ k, v, size = "m" }) {
  return (
    <div className={cx("sd-stat", size !== "m" && "is-" + size)}>
      <div className="sd-stat__k">{k}</div>
      <div className="sd-stat__v">{v}</div>
    </div>
  );
}

export function KeyValue({ rows }) {
  return (
    <dl className="sd-kv">
      {rows.map(([key, value]) => [<dt key={key + "k"}>{key}</dt>, <dd key={key + "v"}>{value}</dd>])}
    </dl>
  );
}

export function Well({ hint, className, children, ...rest }) {
  return (
    <div className={cx("sd-well", hint && "is-empty", className)} {...rest}>
      {hint ? <p className="sd-well__hint">{hint}</p> : children}
    </div>
  );
}

export function Toast({ icon = "check", children }) {
  return (
    <div className="sd-toast" role="status">
      {icon && <Icon name={icon} />}
      {children}
    </div>
  );
}

// align: "start"(기본, 버튼은 오른쪽에 모음) | "center"(가운데 정렬, 버튼은 같은 폭으로 나란히)
// confirm: 확인 버튼의 세기. "text"(글자만) | "tonal"(옅은 바탕, 기본) | "primary"(채움)
const CONFIRM_VARIANT = { text: "ghost", tonal: "secondary", primary: "primary" };
export function Dialog({ title, body, icon, align = "start", confirm = "tonal", confirmLabel = "확인", cancelLabel = "취소", danger = false, onConfirm, onCancel, inline = false }) {
  const card = (
    <div className={cx("sd-dialog", align === "center" && "is-center")} role="alertdialog" aria-modal={!inline} aria-label={title}>
      {icon && <div className="sd-dialog__icon"><Icon name={icon} /></div>}
      <p className="sd-dialog__title">{title}</p>
      {body && <p className="sd-dialog__body">{body}</p>}
      <div className="sd-dialog__actions">
        <Button size="l" variant="ghost" onClick={onCancel}>{cancelLabel}</Button>
        <Button size="l" variant={CONFIRM_VARIANT[confirm]} tone={danger ? "danger" : "neutral"} onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </div>
  );
  if (inline) return card;
  return (
    <div className="sd-dialog-back" onPointerDown={(e) => e.target === e.currentTarget && onCancel?.()}>
      {card}
    </div>
  );
}

export function Progress({ value = 0 }) {
  return (
    <div className="sd-progress" role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100} style={{ "--value": value }}>
      <i />
    </div>
  );
}

// ════════ 후보 ════════
// umjo-ui 에서 옮겨 온 것. 합칠지 정하기 전이라 카탈로그에 "후보" 딱지가 붙는다.
// 합치기로 하면 위로 옮기고, 빼기로 하면 components.css·origins.json·catalog 의 같은 이름과 함께 지운다.

// − 값 + 로 작은 범위의 수를 고릅니다. 끝에 닿으면 그쪽 버튼이 흐려집니다.
export function Stepper({ value, onChange, min, max, label, format = (v) => String(v) }) {
  const step = (d) => () => {
    const next = Math.min(max, Math.max(min, value + d));
    if (next !== value) onChange?.(next);
  };
  return (
    <div className="sd-stepper" role="group" aria-label={label}>
      <button type="button" className="sd-stepper__btn" onClick={step(-1)} disabled={value <= min} aria-label="줄이기"><Icon name="minus" /></button>
      <span className="sd-stepper__value" aria-live="polite">{format(value)}</span>
      <button type="button" className="sd-stepper__btn" onClick={step(1)} disabled={value >= max} aria-label="늘리기"><Icon name="plus" /></button>
    </div>
  );
}

// 대부분 바꾸지 않는 설정을 접어 둡니다. 들어올 때마다 접혀 있고, 접힌 동안 바꾼 값을 한 줄로 보여줍니다.
// children 은 한 겹 감싼 줄 목록이어야 줄마다 차례로 나타납니다(style={{ "--i": n }}).
export function Advanced({ open, onToggle, changed = [], label = "Advanced settings", children }) {
  return (
    <div className={cx("sd-adv", open && "is-open")}>
      <button type="button" className="sd-adv__toggle" aria-expanded={open} onClick={onToggle}>
        <span>{label}</span>
        <Icon name="chevron" />
      </button>
      {!open && changed.length > 0 && <div className="sd-adv__sum">{changed.join(" · ")}</div>}
      <div className="sd-adv__body" aria-hidden={!open}>
        <div className="sd-adv__inner">{children}</div>
      </div>
    </div>
  );
}

// options: [{ value, label, unit? }]. 자리가 넓을 때 몇 개 중 하나를 큰 버튼으로 고릅니다.
export function ChoiceList({ options, value, onChange, label }) {
  return (
    <div className="sd-choices" role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button key={String(option.value)} type="button" role="radio" aria-checked={option.value === value} className={option.value === value ? "is-on" : undefined} onClick={() => onChange?.(option.value)}>
          <span className="sd-choices__n">{option.label}</span>
          {option.unit && <span className="sd-choices__u">{option.unit}</span>}
        </button>
      ))}
    </div>
  );
}

// options: [{ value, label, dot?, count? }]. 적어도 min 개는 켜 둡니다. all 이면 앞에 "All" 칩.
export function MultiSelect({ options, values, onChange, min = 1, all = false, allLabel = "All", grid, label }) {
  const on = new Set(values);
  const everything = options.every((option) => on.has(option.value));
  const toggle = (value) => {
    const next = new Set(on);
    if (next.has(value)) {
      if (next.size <= min) return;
      next.delete(value);
    } else next.add(value);
    onChange?.(options.filter((option) => next.has(option.value)).map((option) => option.value));
  };
  return (
    <div className={cx("sd-chips", grid && "is-grid")} style={grid ? { "--cols": grid } : undefined} role="group" aria-label={label}>
      {all && <Chip on={everything} onClick={() => !everything && onChange?.(options.map((option) => option.value))}>{allLabel}</Chip>}
      {options.map((option) => (
        <Chip key={String(option.value)} on={on.has(option.value)} dot={option.dot} onClick={() => toggle(option.value)}>
          {option.label}
          {option.count != null && <span className="sd-chip__count">{option.count}</span>}
        </Chip>
      ))}
    </div>
  );
}

// 화살표 키는 글자 대신 둥근 삼각형으로 그립니다
const ARROWS = { "↑": 0, "→": 90, "↓": 180, "←": 270, ArrowUp: 0, ArrowRight: 90, ArrowDown: 180, ArrowLeft: 270 };
export function ArrowKey({ rotate = 0 }) {
  return (
    <svg className="sd-kbd__arrow" viewBox="0 0 24 24" aria-hidden="true" style={{ transform: `rotate(${rotate}deg)` }}>
      <path d="M12 6.5 19 17H5Z" />
    </svg>
  );
}
export function KeyCap({ children }) {
  const rotate = typeof children === "string" ? ARROWS[children] : undefined;
  if (rotate === undefined) return <Kbd>{children}</Kbd>;
  return <kbd className="sd-kbd is-arrow" aria-label={children}><ArrowKey rotate={rotate} /></kbd>;
}
// items: [[["↑", "↓"], "Move"], [["Enter"], "Open"]]. caps 면 설명도 대문자로
export function KeyHints({ items, caps = false }) {
  return (
    <div className={cx("sd-keys", caps && "is-caps")}>
      {items.map(([keys, text], index) => (
        <span key={index}>
          {keys.map((key) => <KeyCap key={key}>{key}</KeyCap>)}
          {text}
        </span>
      ))}
    </div>
  );
}

// Slider 에 기본값 눈금, 두 번 눌러 되돌리기, 숫자를 눌러 직접 입력하기를 더합니다
export function SliderField({ value, onChange, min, max, def, unit, display, label }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const pct = ((def - min) / (max - min)) * 100;
  const commit = () => {
    const n = Math.round(Number(draft.replace(/[^0-9.-]/g, "")));
    if (draft.trim() !== "" && Number.isFinite(n)) onChange?.(Math.min(max, Math.max(min, n)));
    setEditing(false);
  };
  return (
    <div className="sd-slider-field">
      <div className="sd-slider-field__track">
        <input type="range" className="sd-slider" min={min} max={max} value={value} aria-label={label} onChange={(e) => onChange?.(Number(e.target.value))} onDoubleClick={() => onChange?.(def)} title={`두 번 누르면 ${def}(으)로 되돌립니다`} />
        <span className={cx("sd-slider-field__def", value === def && "is-at")} style={{ left: `calc(${pct}% + ${(0.5 - pct / 100) * 14}px)` }} aria-hidden="true" />
      </div>
      <div className="sd-slider-field__value">
        {editing ? (
          <input className="sd-slider-field__edit" autoFocus inputMode="numeric" value={draft} onChange={(e) => setDraft(e.target.value)} onFocus={(e) => e.target.select()} onBlur={commit} onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Enter") commit(); else if (e.key === "Escape") setEditing(false); }} />
        ) : (
          <button type="button" className="sd-slider-field__num" onClick={() => { setDraft(String(value)); setEditing(true); }}>{display ?? value}</button>
        )}
        {unit && display == null && <span className="sd-slider-field__unit"> {unit}</span>}
      </div>
    </div>
  );
}

// 게임 중 누르고 있는 키를 작은 자판으로 보여줍니다. bind: { 동작: e.code }, rows: 줄마다 동작 이름
const STROKE_ROWS = [["rotateCCW", "rotateCW", "rotate180", "hold"], ["left", "softdrop", "right"], ["harddrop"]];
export function KeyStrokes({ bind, rows = STROKE_ROWS, title = "Input", label = (code) => code?.replace(/^Key|^Digit/, "") }) {
  const [down, setDown] = useState(() => new Set());
  useEffect(() => {
    const codes = new Set(Object.values(bind));
    const set = (code, on) => {
      if (!codes.has(code)) return;
      setDown((prev) => {
        if (prev.has(code) === on) return prev;
        const next = new Set(prev);
        if (on) next.add(code);
        else next.delete(code);
        return next;
      });
    };
    const onDown = (e) => set(e.code, true);
    const onUp = (e) => set(e.code, false);
    const clear = () => setDown(new Set());
    window.addEventListener("keydown", onDown, true);
    window.addEventListener("keyup", onUp, true);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", onDown, true);
      window.removeEventListener("keyup", onUp, true);
      window.removeEventListener("blur", clear);
    };
  }, [bind]);
  return (
    <div className="sd-strokes" aria-hidden="true">
      {title && <div className="sd-strokes__title">{title}</div>}
      {rows.map((row, r) => (
        <div key={r} className="sd-strokes__row">
          {row.map((action) => {
            const code = bind[action];
            return (
              <span key={action} className={cx("sd-stroke", row.length === 1 && "is-wide", down.has(code) && "is-on")}>
                {ARROWS[code] !== undefined ? <ArrowKey rotate={ARROWS[code]} /> : label(code)}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

// 화면 오른쪽 위에 늘 있는 언어·테마·전체 화면 버튼. inline 이면 제자리에 그립니다
const SHRINK = <path d="M9 4.5V9H4.5M15 4.5V9h4.5M9 19.5V15H4.5M15 19.5V15h4.5" />;
const GROW = <path d="M4.5 9V4.5H9M19.5 9V4.5H15M4.5 15v4.5H9M19.5 15v4.5H15" />;
export function TopBar({ lang, setLang, theme, setTheme, inline = false, labels = {} }) {
  const L = { light: "밝게 보기", dark: "어둡게 보기", full: "전체 화면", exitFull: "전체 화면 끝내기", ...labels };
  const [full, setFull] = useState(() => typeof document !== "undefined" && !!document.fullscreenElement);
  useEffect(() => {
    const on = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);
  const canFull = typeof document !== "undefined" && !!document.documentElement.requestFullscreen;
  const toggleFull = () => (full ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});
  return (
    <div className={cx("sd-topbar", inline && "is-inline")}>
      {setLang && (
        <button type="button" className="sd-iconbtn sd-topbar__lang" aria-label={lang === "ko" ? "Switch to English" : "한국어로 보기"} title={lang === "ko" ? "Switch to English" : "한국어로 보기"} onClick={() => setLang(lang === "ko" ? "en" : "ko")}>
          {lang === "ko" ? "한" : "EN"}
        </button>
      )}
      {setTheme && <IconButton icon={theme === "light" ? "moon" : "sun"} label={theme === "light" ? L.dark : L.light} onClick={() => setTheme(theme === "light" ? "dark" : "light")} />}
      {canFull && (
        <button type="button" className="sd-iconbtn" aria-label={full ? L.exitFull : L.full} title={full ? L.exitFull : L.full} onClick={toggleFull}>
          <svg className="sd-icon" viewBox="0 0 24 24" aria-hidden="true">{full ? SHRINK : GROW}</svg>
        </button>
      )}
    </div>
  );
}

// 한 줄 경고. tone="danger" 면 빨갛게
const WARN = <><path d="M12 4.5 21 19.5H3Z" /><path d="M12 10v4.2M12 16.8v.2" /></>;
export function Notice({ tone = "warn", children }) {
  return (
    <span className={cx("sd-notice", tone === "danger" && "is-danger")} role="note">
      <svg className="sd-icon" viewBox="0 0 24 24" aria-hidden="true">{WARN}</svg>
      {children}
    </span>
  );
}

// ════════ 후보: 새로 제안한 것 ════════
// 두 제품에는 아직 없지만 다음 프로젝트에서 바로 필요해질 것으로 보고 넣은 것. 카탈로그에 "후보" 딱지가 붙는다.

// 얼마나 걸릴지 모르는 기다림. 버튼 안에서는 Button 의 loading 을 씁니다
export function Spinner({ size = "m", label = "불러오는 중" }) {
  return <span className={cx("sd-spinner", size === "l" && "is-l")} role="status" aria-label={label} />;
}

// 한 화면 안에서 보기를 바꿉니다. options: [{ value, label, disabled? }]
export function Tabs({ options, value, onChange, label }) {
  return (
    <div className="sd-tabs" role="tablist" aria-label={label}>
      {options.map((option) => (
        <button key={option.value} type="button" role="tab" aria-selected={option.value === value} className={option.value === value ? "is-on" : undefined} disabled={option.disabled} onClick={() => onChange?.(option.value)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

// 한 줄 또는 여러 줄(area) 글 입력. error 가 있으면 hint 자리에 빨갛게 보입니다
export function TextField({ label, hint, error, area = false, className, ...rest }) {
  const id = useId();
  const Input = area ? "textarea" : "input";
  return (
    <div className={cx("sd-field", error && "is-invalid", className)}>
      {label && <label className="sd-field__label" htmlFor={id}>{label}</label>}
      <Input id={id} className={cx("sd-input", area && "is-area")} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? id + "-hint" : undefined} {...rest} />
      {(error || hint) && <span id={id + "-hint"} className="sd-field__hint">{error || hint}</span>}
    </div>
  );
}

// 한 달을 보여 주고 하루를 고릅니다. value 와 min·max 는 "YYYY-MM-DD"
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export function Calendar({ value, onChange, min, max, weekStart = 0, locale = "ko", today = iso(new Date()) }) {
  const start = value || today;
  const [view, setView] = useState({ y: Number(start.slice(0, 4)), m: Number(start.slice(5, 7)) - 1 });
  const first = new Date(view.y, view.m, 1);
  const lead = (first.getDay() - weekStart + 7) % 7;
  const days = Array.from({ length: 42 }, (_, i) => new Date(view.y, view.m, 1 - lead + i));
  const rows = days.slice(35).some((d) => d.getMonth() === view.m) ? 42 : 35;
  const move = (step) => { const d = new Date(view.y, view.m + step, 1); setView({ y: d.getFullYear(), m: d.getMonth() }); };
  const title = new Intl.DateTimeFormat(locale, { year: "numeric", month: "long" }).format(first);
  const dow = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale, { weekday: "narrow" }).format(new Date(2023, 0, 1 + weekStart + i)));
  return (
    <div className="sd-cal" role="group" aria-label={title}>
      <div className="sd-cal__head">
        <span className="sd-cal__title" aria-live="polite">{title}</span>
        <div className="sd-cal__nav">
          <IconButton className="is-prev" icon="chevron" label={locale === "ko" ? "이전 달" : "Previous month"} onClick={() => move(-1)} />
          <IconButton className="is-next" icon="chevron" label={locale === "ko" ? "다음 달" : "Next month"} onClick={() => move(1)} />
        </div>
      </div>
      <div className="sd-cal__grid">
        {dow.map((name, i) => <span key={i} className="sd-cal__dow">{name}</span>)}
        {days.slice(0, rows).map((d) => {
          const key = iso(d);
          return (
            <button key={key} type="button" className={cx("sd-cal__day", d.getMonth() !== view.m && "is-out", key === today && "is-today", key === value && "is-on")} aria-pressed={key === value} aria-current={key === today ? "date" : undefined} disabled={(min && key < min) || (max && key > max) || undefined} onClick={() => onChange?.(key)}>
              {d.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// 상태나 개수를 알리는 작은 이름표. tone: "neutral" | "danger" | "ok" | "warn". ok·warn 은 앞의 점으로만 색을 냅니다
export function Badge({ tone = "neutral", solid = false, dot = false, children }) {
  return (
    <span className={cx("sd-badge", solid && "is-solid", tone !== "neutral" && "is-" + tone)}>
      {(dot || tone === "ok" || tone === "warn") && <i className="sd-badge__dot" />}
      {children}
    </span>
  );
}
