#!/bin/zsh
# 카탈로그를 고치면서 보기: 스캔은 하지 않고 지금 데이터로 개발 서버를 띄운다.
# 사용: zsh sourdough/dev.sh <프로젝트 폴더> [--repo <제품 id>=<클론 경로> ...]
set -e
HERE=${0:A:h}
PROJECT=${1:A}; shift
REPOS_JSON=$(python3 -I -c "import json,sys,os; print(json.dumps({a.split('=',1)[0]: os.path.abspath(a.split('=',1)[1]) for a in sys.argv[1:] if '=' in a}))" "$@")
cd "$HERE/app"
[[ -d node_modules ]] || npm install --silent
# 미리보기 문서 서버(5174)를 따로 띄우고, 화면 서버가 그 주소를 iframe 으로 연다
SOURDOUGH_TARGET=preview SOURDOUGH_PROJECT="$PROJECT" SOURDOUGH_REPOS="$REPOS_JSON" npx vite --port 5174 --strictPort &
trap "kill $! 2>/dev/null" EXIT
VITE_SOURDOUGH_PREVIEW_URL=http://localhost:5174/preview.html SOURDOUGH_PROJECT="$PROJECT" SOURDOUGH_REPOS="$REPOS_JSON" npx vite
