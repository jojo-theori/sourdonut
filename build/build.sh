#!/bin/zsh
# 두 레포를 최신으로 받아 그래프 데이터를 다시 만들고 ../index.html 을 빌드한다.
# 클론은 ~/Library/Caches/design-catalog-repos 에 둔다.
set -e
HERE=${0:A:h}; PROJ=${HERE:h}
REPOS="${REPOS:-$HOME/Library/Caches/design-catalog-repos}"
mkdir -p "$REPOS"
for name in blockgame ccw; do
  if [[ -d "$REPOS/$name/.git" ]]; then
    git -C "$REPOS/$name" pull -q
  else
    git clone -q "https://github.com/thumbjiho/$name.git" "$REPOS/$name"
  fi
done
python3 -I "$HERE/graph.py" "$PROJ/system" "$REPOS/blockgame" "$REPOS/ccw" "$PROJ/catalog/src/graph-data.json"
cd "$PROJ/catalog"
[[ -d node_modules ]] || npm install --silent
npx vite build --logLevel warn
cp dist/index.html "$PROJ/index.html"
echo "updated: $PROJ/index.html"
