// SourDonut 로컬: ccw 에서만 쓰는 컴포넌트. 모양은 local/ccw/components.css 가 정한다.
// 두 제품 이상에서 쓰이게 되면 system/react.jsx 로 옮긴다.
import { cx, Icon } from "../../system/react.jsx";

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

export function Progress({ value = 0 }) {
  return (
    <div className="sd-progress" role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100} style={{ "--value": value }}>
      <i />
    </div>
  );
}

