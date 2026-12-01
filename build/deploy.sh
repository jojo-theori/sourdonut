#!/bin/zsh
# 카탈로그를 sd.umjo.me 에 올린다: git 에 올라간 index.html 과 og.png 만 모아 Cloudflare Workers 정적 자산으로.
# 먼저 build/build.sh 로 index.html 을 만들고 커밋한 뒤 실행한다.  사용: zsh build/deploy.sh
set -e
HERE=${0:A:h}; PROJ=${HERE:h}
STAGE=$(mktemp -d)
mkdir -p "$STAGE/site"
git -C "$PROJ" show HEAD:index.html > "$STAGE/site/index.html"
git -C "$PROJ" show HEAD:catalog/public/og.png > "$STAGE/site/og.png"
cd "$STAGE"
npx wrangler deploy --assets ./site --name sourdonut --compatibility-date 2026-12-01 --domain sd.umjo.me
rm -rf "$STAGE"
