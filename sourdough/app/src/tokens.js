// 토큰 값 풀이: var() 를 따라가 실제 값을 얻고, 다른 토큰을 거쳐 쓰는 것까지 모은다
import data from "@sd-data";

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
// 토큰 값이 "11 105 255" 처럼 색 채널만 적힌 시스템(Tailwind 의 rgb(var(--x) / <alpha>) 방식)도 칠할 수 있게 한다
const CHANNELS = /^\d+(\.\d+)?\s+\d+(\.\d+)?\s+\d+(\.\d+)?(\s*\/\s*[\d.]+%?)?$/;
const paint = (value) => (CHANNELS.test(value.trim()) ? `rgb(${value.trim()})` : value);
// 값 안의 var() 를 모두 그 테마의 값으로 바꾼다
export const deepResolve = (value, theme, seen = new Set()) =>
  value.replace(/var\(--([\w-]+)\)/g, (whole, name) => (data.tokens[name] && !seen.has(name) ? deepResolve(declOf(name, theme), theme, new Set([...seen, name])) : whole));
// 지금 화면 테마에서 그 토큰의 색. 화면 문서에는 보여 주는 시스템의 CSS 변수가 없으므로 스캔한 값을 풀어 쓴다
export const swatchOf = (name) => paintOf(name, document.documentElement.dataset.theme === "light" ? "light" : "dark");
// 정한 테마에서 그 토큰의 색(두 테마를 나란히 보일 때)
export const paintOf = (name, theme) => paint(deepResolve(declOf(name, theme), theme));
