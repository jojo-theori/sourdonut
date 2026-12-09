#!/bin/zsh
# Sourdough 빌드: 프로젝트를 스캔하고 카탈로그를 단일 HTML 로 만든다.
# 사용: zsh sourdough/build.sh <프로젝트 폴더> [--repo <제품 id>=<클론 경로> ...]
# 프로젝트 폴더의 sourdough.config.json 이 무엇을 읽고 어디에 쓸지 정한다. 레포가 있는 제품은 --repo 로 클론 경로를 준다.
set -e
HERE=${0:A:h}
PROJECT=${1:A}; shift
python3 -I "$HERE/scan/scan.py" "$PROJECT" "$@"
# --repo id=경로 들을 Vite 에도 넘긴다
REPOS_JSON=$(python3 -I -c "import json,sys,os; print(json.dumps({a.split('=',1)[0]: os.path.abspath(a.split('=',1)[1]) for a in sys.argv[1:] if '=' in a}))" "$@")
cd "$HERE/app"
[[ -d node_modules ]] || npm install --silent
# 미리보기 문서(보여 주는 시스템만)를 먼저 만들고, 화면 문서가 그것을 묶어 넣는다
SOURDOUGH_TARGET=preview SOURDOUGH_PROJECT="$PROJECT" SOURDOUGH_REPOS="$REPOS_JSON" npx vite build --logLevel warn
SOURDOUGH_PROJECT="$PROJECT" SOURDOUGH_REPOS="$REPOS_JSON" npx vite build --logLevel warn
OUT=$(python3 -I -c "import json,sys; print(json.load(open(sys.argv[1]))['catalog']['out'])" "$PROJECT/sourdough.config.json")
cp dist/index.html "$PROJECT/$OUT"
# 미리보기 문서도 따로 둔다(파일 여러 개로 올리는 곳에서 window.SOURDOUGH_PREVIEW_URL 로 가리킨다)
cp dist-preview/preview.html "$PROJECT/${OUT%.html}.preview.html"
echo "sourdough: $PROJECT/$OUT"
