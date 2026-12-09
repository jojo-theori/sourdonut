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
