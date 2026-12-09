#!/bin/zsh
# SourDonut 카탈로그를 다시 만든다: 제품 레포(blockgame, ccw)를 최신으로 받고 Sourdough 로 스캔·빌드한다.
# 클론은 ~/Library/Caches/design-catalog-repos 에 둔다.  사용: zsh build/build.sh
set -e
HERE=${0:A:h}; PROJ=${HERE:h}
REPOS="${REPOS:-$HOME/Library/Caches/design-catalog-repos}"
mkdir -p "$REPOS"
args=()
for name url in blockgame https://github.com/thumbjiho/blockgame.git ccw https://github.com/thumbjiho/ccw.git; do
  if [[ -d "$REPOS/$name/.git" ]]; then git -C "$REPOS/$name" pull -q; else git clone -q "$url" "$REPOS/$name"; fi
  args+=(--repo "$name=$REPOS/$name")
done
zsh "$PROJ/sourdough/build.sh" "$PROJ" "${args[@]}"
