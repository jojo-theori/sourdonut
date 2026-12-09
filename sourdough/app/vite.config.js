// Sourdough 카탈로그 앱. 보여 줄 프로젝트는 SOURDOUGH_PROJECT(기본: 이 저장소 뿌리)의 sourdough.config.json 이 정한다.
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, mergeConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const here = path.dirname(fileURLToPath(import.meta.url));
const project = path.resolve(process.env.SOURDOUGH_PROJECT ?? path.join(here, "../.."));
const config = JSON.parse(fs.readFileSync(path.join(project, "sourdough.config.json"), "utf8"));
const catalog = config.catalog;
const modules = path.join(here, "node_modules") + "/";
// 레포가 있는 제품의 클론 경로: build.sh 가 --repo 로 받은 것을 넘긴다. 설정 경로의 "@<id>/..." 를 이것으로 푼다
const repos = JSON.parse(process.env.SOURDOUGH_REPOS ?? "{}");
const at = (p) => {
  const m = /^@([\w-]+)\/(.*)$/.exec(p);
  return m && repos[m[1]] ? path.join(repos[m[1]], m[2]) : path.join(project, p);
};

const escapeHtml = (s = "") => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
// index.html 의 머리 정보: 제목, 설명, 공유 카드, 탭 아이콘을 설정에서 채운다
const head = () => {
  const tags = [`<title>${escapeHtml(catalog.title ?? config.name)}</title>`];
  if (catalog.description) tags.push(`<meta name="description" content="${escapeHtml(catalog.description)}" />`);
  const og = catalog.og;
  if (og) {
    tags.push('<meta property="og:type" content="website" />');
    for (const [key, value] of Object.entries({ url: og.url, title: og.title, description: og.description, image: og.image })) if (value) tags.push(`<meta property="og:${key}" content="${escapeHtml(value)}" />`);
    if (og.image) tags.push('<meta property="og:image:width" content="1200" />', '<meta property="og:image:height" content="630" />', '<meta name="twitter:card" content="summary_large_image" />');
  }
  if (catalog.favicon) {
    const svg = fs.readFileSync(at(catalog.favicon), "utf8").replace(/\s+/g, " ").replace(/> </g, "><").trim();
    tags.push(`<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${encodeURIComponent(svg)}" />`);
  }
  return tags.join("\n    ");
};

const base = defineConfig({
  plugins: [
    react(),
    viteSingleFile(),
    { name: "sourdough-head", transformIndexHtml: (html) => html.replace("<!-- sourdough:head -->", head()).replace('lang="ko"', `lang="${catalog.lang ?? "ko"}"`) },
  ],
  publicDir: catalog.public ? at(catalog.public) : false,
  resolve: {
    alias: [
      // 프로젝트 폴더의 파일도 이 앱의 react 를 쓰게 한다
      { find: /^react(\/.*)?$/, replacement: modules + "react$1" },
      { find: "@sd-catalog", replacement: at(catalog.entry) },
      { find: "@sd-data", replacement: at(config.data) },
      { find: "@sourdough/kit", replacement: path.join(here, "src/kit.jsx") },
    ],
  },
  server: { fs: { allow: [project, path.join(here, "../.."), ...Object.values(repos)] } },
  build: { outDir: "dist", emptyOutDir: true },
});

// 프로젝트가 빌드에 더할 것(Tailwind 같은 CSS 처리, 경로 별칭 등): catalog.vite 파일의 기본 내보내기 함수가 설정 조각을 돌려준다
export default async () => {
  if (!catalog.vite) return base;
  const { default: extend } = await import(at(catalog.vite));
  return mergeConfig(base, await extend({ project, repos, at, here }));
};
