#!/bin/zsh
# Sourdough 빌드: 프로젝트를 스캔하고 카탈로그를 단일 HTML 로 만든다.
# 사용: zsh sourdough/build.sh <프로젝트 폴더> [--repo <제품 id>=<클론 경로> ...]
# 프로젝트 폴더의 sourdough.config.json 이 무엇을 읽고 어디에 쓸지 정한다. 레포가 있는 제품은 --repo 로 클론 경로를 준다.
set -e
HERE=${0:A:h}
PROJECT=${1:A}; shift
python3 -I "$HERE/scan/scan.py" "$PROJECT" "$@"
cd "$HERE/app"
[[ -d node_modules ]] || npm install --silent
SOURDOUGH_PROJECT="$PROJECT" npx vite build --logLevel warn
OUT=$(python3 -I -c "import json,sys; print(json.load(open(sys.argv[1]))['catalog']['out'])" "$PROJECT/sourdough.config.json")
cp dist/index.html "$PROJECT/$OUT"
echo "sourdough: $PROJECT/$OUT"
