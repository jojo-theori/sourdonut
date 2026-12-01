// 토큰 → 컴포넌트 → 두 레포의 원래 위치를 이어 그린다. 무엇을 바꾸면 어디가 바뀌는지 본다.
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Chip, Icon, Segmented } from "../../system/react.jsx";
import { COMPONENTS } from "./components.jsx";
import data from "./graph-data.json";

const MODES = [
  { value: "color", label: "색상", group: "semantic" },
  { value: "type", label: "타이포그래피", group: "type" },
  { value: "size", label: "높이", group: "size" },
  { value: "radius", label: "모서리", group: "radius" },
  { value: "space", label: "간격", group: "space" },
  { value: "motion", label: "움직임", group: "motion" },
];

const refsOf = (value) => [...value.matchAll(/var\(--([\w-]+)/g)].map((m) => m[1]);
export const declOf = (name, theme) => (theme === "light" && data.tokens[name].light) || data.tokens[name].value;
// var() 를 끝까지 따라가 실제 값을 얻는다
export const resolve = (name, theme) => {
  const value = declOf(name, theme);
  const ref = /^var\(--([\w-]+)\)$/.exec(value);
  return ref ? resolve(ref[1], theme) : value;
};
// 컴포넌트가 쓰는 토큰에, 그 토큰이 다시 가리키는 토큰까지 더한다(shadow-pop → shadow-color)
export const closure = (names, theme) => {
  const seen = new Set();
  const visit = (name) => {
    if (seen.has(name) || !data.tokens[name]) return;
    seen.add(name);
    refsOf(declOf(name, theme)).forEach(visit);
  };
  names.forEach(visit);
  return seen;
};

function build(mode, theme) {
  const group = MODES.find((m) => m.value === mode).group;
  const nodes = [];
  const edges = [];
  const add = (column, id, label, extra) => nodes.push({ column, id, label, ...extra });
  const usedTokens = new Set();

  for (const [key, component] of Object.entries(data.components)) {
    const all = closure(Object.keys(component.tokens), theme);
    const mine = [...all].filter((name) => data.tokens[name].group === group);
    if (mine.length === 0) continue;
    add("component", "c:" + key, COMPONENTS[key]?.title ?? key, { href: "#/components/" + key });
    for (const name of mine) {
      usedTokens.add(name);
      edges.push(["t:" + name, "c:" + key]);
    }
    for (const [repo, origin] of Object.entries(component.origins)) {
      for (const area of Object.keys(origin.areas)) edges.push(["c:" + key, `a:${repo}:${area}`]);
    }
  }

  const tokenNames = Object.keys(data.tokens).filter((name) => data.tokens[name].group === group && usedTokens.has(name));
  for (const name of tokenNames) add("token", "t:" + name, name, { swatch: group === "semantic" ? `var(--${name})` : undefined, value: group === "semantic" ? undefined : declOf(name, theme).replace(/clamp\(([^,]+),.*,\s*([^)]+)\)/, "$1 – $2") });

  if (mode === "color") {
    const primitives = new Set();
    for (const name of tokenNames) {
      for (const ref of closure([name], theme)) {
        if (data.tokens[ref].group === "primitive") {
          primitives.add(ref);
          edges.push(["p:" + ref, "t:" + name]);
        }
      }
    }
    for (const name of Object.keys(data.tokens)) if (primitives.has(name)) add("primitive", "p:" + name, name, { swatch: `var(--${name})` });
  }

  const areas = new Map();
  for (const component of Object.values(data.components)) {
    for (const [repo, origin] of Object.entries(component.origins)) {
      for (const [area, count] of Object.entries(origin.areas)) {
        const id = `a:${repo}:${area}`;
        areas.set(id, { repo, area, count: (areas.get(id)?.count ?? 0) + count });
      }
    }
  }
  const linked = new Set(edges.map(([, to]) => to));
  for (const repo of ["sourdonut", "blockgame", "ccw"]) {
    [...areas.entries()]
      .filter(([id, a]) => a.repo === repo && linked.has(id))
      .sort((a, b) => b[1].count - a[1].count)
      .forEach(([id, a], index) => add("area", id, a.area, { count: a.count, sub: index === 0 ? repo : undefined }));
  }

  const columns = [
    ...(mode === "color" ? [{ key: "primitive", title: "기본 색" }] : []),
    { key: "token", title: mode === "color" ? "의미 토큰" : "토큰" },
    { key: "component", title: "컴포넌트" },
    { key: "area", title: "사용 현황" },
  ];
  return { nodes, edges: [...new Set(edges.map((e) => e.join(">")))].map((e) => e.split(">")), columns };
}

// 고른 것에서 앞뒤로 이어진 모든 것
function reach(id, edges) {
  const on = new Set([id]);
  const walk = (from, forward) => {
    for (const [a, b] of edges) {
      const [source, target] = forward ? [a, b] : [b, a];
      if (source === from && !on.has(target)) {
        on.add(target);
        walk(target, forward);
      }
    }
  };
  walk(id, true);
  const forward = new Set(on);
  on.clear();
  on.add(id);
  walk(id, false);
  return new Set([...forward, ...on]);
}

export function TokenGraph({ theme }) {
  const [mode, setMode] = useState("color");
  const [picked, setPicked] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [paths, setPaths] = useState([]);
  // 양 끝 열(기본 색, 사용 현황)만 숨길 수 있다. 가운데 열은 늘 보인다
  const [showFirst, setShowFirst] = useState(true);
  const [showLast, setShowLast] = useState(true);
  const ref = useRef(null);
  const graph = useMemo(() => build(mode, theme), [mode, theme]);
  const hasPrimitive = graph.columns[0].key === "primitive";
  const columns = graph.columns.filter((column) => (column.key !== "primitive" || showFirst) && (column.key !== "area" || showLast));
  const focus = hovered ?? picked;
  const on = useMemo(() => (focus ? reach(focus, graph.edges) : null), [focus, graph]);

  useLayoutEffect(() => {
    const el = ref.current;
    const draw = () => {
      const box = el.getBoundingClientRect();
      const rect = (id) => el.querySelector(`[data-id="${CSS.escape(id)}"]`)?.getBoundingClientRect();
      setPaths(
        graph.edges.flatMap(([from, to]) => {
          const a = rect(from);
          const b = rect(to);
          if (!a || !b) return [];
          const x1 = a.right - box.left;
          const y1 = a.top + a.height / 2 - box.top;
          const x2 = b.left - box.left;
          const y2 = b.top + b.height / 2 - box.top;
          const mid = (x1 + x2) / 2;
          return [{ from, to, d: `M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2},${y2}` }];
        }),
      );
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(el);
    return () => observer.disconnect();
  }, [graph, columns.length]);

  return (
    <>
      <div className="c-graph-bar">
        <Segmented options={MODES} value={mode} onChange={(next) => { setMode(next); setPicked(null); }} label="토큰 종류" />
        <div className="sd-chips c-graph-toggles">
          <Chip on={hasPrimitive && showFirst} disabled={!hasPrimitive} onClick={() => setShowFirst(!showFirst)}>기본 색</Chip>
          <Chip on={showLast} onClick={() => setShowLast(!showLast)}>사용 현황</Chip>
        </div>
      </div>
      <div ref={ref} className={"c-graph" + (focus ? " is-picked" : "")} style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
        <svg aria-hidden="true">
          {paths.map((path) => (
            <path key={path.from + path.to} d={path.d} className={on && on.has(path.from) && on.has(path.to) ? "is-on" : undefined} />
          ))}
        </svg>
        {columns.map((column) => (
          <div key={column.key} className="c-col">
            <span className="c-col__title">{column.title}</span>
            {graph.nodes
              .filter((node) => node.column === column.key)
              .map((node) => (
                <div key={node.id} style={{ display: "contents" }}>
                  {node.sub && <span className="c-col__sub">{node.sub}</span>}
                  <span className="c-node-wrap">
                    <button
                      type="button"
                      data-id={node.id}
                      className={"c-node" + (on?.has(node.id) ? " is-on" : "") + (focus === node.id ? " is-picked" : "")}
                      onMouseEnter={() => setHovered(node.id)}
                      onMouseLeave={() => setHovered(null)}
                      onClick={() => setPicked(picked === node.id ? null : node.id)}
                    >
                      {node.swatch && <i className="c-swatch" style={{ background: node.swatch }} />}
                      <span>{node.label}</span>
                      {(node.value || node.count) && <em>{node.value ?? node.count}</em>}
                    </button>
                    {node.href && (
                      <a className="c-node__go" href={node.href} aria-label={node.label + " 페이지로"} onMouseEnter={() => setHovered(node.id)} onMouseLeave={() => setHovered(null)}>
                        <Icon name="arrowUpRight" />
                      </a>
                    )}
                  </span>
                </div>
              ))}
          </div>
        ))}
      </div>
    </>
  );
}
