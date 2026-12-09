// SourDonut: React 래퍼. 모양은 전부 components.css 의 클래스가 정하고,
// 여기서는 클래스 이름을 조합하고 열림·고름 같은 상태만 다룬다.
import { useEffect, useLayoutEffect, useRef, useState } from "react";

export const cx = (...parts) => parts.filter(Boolean).join(" ");

export const ICONS = {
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

// loading(후보): 일하는 중. 폭은 그대로 두고 글자 자리에 스피너를 보이며, disabled 가 되어 마우스로도 키보드로도 누를 수 없습니다
export function Button({ variant = "secondary", tone = "neutral", size = "m", block = false, loading = false, disabled, icon, className, children, ...rest }) {
  return (
    <button type="button" className={cx("sd-btn", variant !== "secondary" && "is-" + variant, tone !== "neutral" && "is-" + tone, size !== "m" && "is-" + size, block && "is-block", loading && "is-loading", className)} disabled={loading || disabled} aria-busy={loading || undefined} {...rest}>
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
