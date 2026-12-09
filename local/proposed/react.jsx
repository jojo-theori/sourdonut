// SourDonut 로컬: 아직 쓰는 제품이 없는 제안 컴포넌트. 모양은 local/proposed/components.css 가 정한다.
// 두 제품 이상에서 쓰이게 되면 system/react.jsx 로 옮긴다.
import { useId, useState } from "react";
import { cx, Button, IconButton } from "../../system/react.jsx";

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
