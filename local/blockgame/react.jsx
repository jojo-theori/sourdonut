// SourDonut 로컬: blockgame 에서만 쓰는 컴포넌트. 모양은 local/blockgame/components.css 가 정한다.
// 두 제품 이상에서 쓰이게 되면 system/react.jsx 로 옮긴다.
import { useEffect, useState } from "react";
import { cx, ICONS, Icon, Button, IconButton, Chip, Kbd } from "../../system/react.jsx";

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

