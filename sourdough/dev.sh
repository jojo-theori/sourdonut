#!/bin/zsh
# 카탈로그를 고치면서 보기: 스캔은 하지 않고 지금 데이터로 개발 서버를 띄운다.
# 사용: zsh sourdough/dev.sh <프로젝트 폴더>
set -e
HERE=${0:A:h}
PROJECT=${1:A}
cd "$HERE/app"
[[ -d node_modules ]] || npm install --silent
SOURDOUGH_PROJECT="$PROJECT" npx vite
