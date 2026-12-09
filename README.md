# SourDonut

이름은 sourdough와 donut을 합친 말입니다. 계속 먹이를 주며 오래 이어 쓰는 발효종처럼 쓰면서 자라고, 도넛처럼 둥근 모양을 가진 디자인 시스템이라는 뜻입니다. 클래스 접두사 `sd-`도 여기서 왔습니다.

[blockgame](https://github.com/thumbjiho/blockgame)과 [ccw](https://github.com/thumbjiho/ccw)의 코드에 흩어진 값과 부품을 하나의 디자인 시스템으로 모으고, 그것을 카탈로그로 보여줍니다. 카탈로그 화면도 이 시스템으로 그립니다.

- `index.html`: 더블클릭으로 열리는 단일 파일 카탈로그. 어둡게/밝게 전환
- `system/tokens.css`: 기본 값과 의미 토큰
- `system/components.css`, `system/react.jsx`: 공통 컴포넌트의 클래스(`sd-*`)와 React 래퍼. 바닐라 HTML과 React 어디서나 씁니다
- `local/<이름>/components.css`, `local/<이름>/react.jsx`: 로컬 컴포넌트. `blockgame`, `ccw` 는 그 제품에서만 쓰는 것, `proposed` 는 아직 쓰는 제품이 없는 제안
- `system/favicon.svg`: 탭 아이콘. 바탕 없이 꽉 채운 회색 마크이고, 브라우저 기본 아이콘과 같은 회색(`#9aa0a6`) 한 가지를 씁니다
- `system/wordmark.svg`, `system/logo-full.svg`: 이름만 있는 워드마크와, 마크와 이름을 합친 로고. 이름은 서체 없이도 같은 모양으로 보이게 Fraunces(굵기 600, SOFT 100, opsz 20)의 외곽선을 도형으로 넣었습니다
- `system/logo.svg`, `system/thumbnail.svg`: 로고(글자색을 따르는 마크)와 썸네일(어두운 바탕의 정사각형). 왼쪽 반은 도넛, 오른쪽 반은 신 과일의 단면이고 가운데에 틈이 있습니다. 단면의 맨 위 조각 하나는 껍질까지 비어 있습니다. 색은 글자색을 따르는 무채색입니다(2026-12-01, 디자인 랩의 L6으로 결정)
- 로고의 이름은 소문자 "sourdonut"으로, 세리프 서체 Fraunces(굵기 600, SOFT 100)로 씁니다. 글에서는 SourDonut으로 적습니다. 시스템 서체(Helvetica Neue)의 유일한 예외이고, 로고 밖에서는 쓰지 않습니다(2026-12-01, 디자인 랩의 W4에서 소문자로 바꾼 W10으로 결정). 비율은 기준 글자 크기에 대해 마크 1.429배(0.095em 아래로), 이름 1.37배, Design System 1.3배, 마크와 이름 사이 0.15em, 이름과 Design System 사이 0.47em입니다(2026-12-01, 디자인 랩에서 결정)
- `design-lab.html`: 시안을 나란히 비교하는 디자인 랩. 지금은 확정한 로고 마크와 워드마크만 있습니다
- `system/origins.json`: 각 토큰·컴포넌트로 합친 원래 값, 원래 클래스·컴포넌트 이름
- `sourdough.config.json`: 카탈로그를 만드는 도구 Sourdough 의 설정. 토큰·층·제품·스캔 규칙과 카탈로그 머리 정보
- `catalog/`: 카탈로그의 내용. 컴포넌트 설명(`components.jsx`), 토큰 페이지(`tokens.jsx`), 로고(`brand.jsx`), 스캔 결과(`sourdough-data.json`), 공유 이미지(`public/og.png`)
- `sourdough/`: 카탈로그 엔진. 디자인 시스템과 상관없는 스캐너와 화면입니다. [sourdough/README.md](sourdough/README.md)
- `build/build.sh`: 두 레포를 최신으로 받아 Sourdough 로 데이터와 `index.html`을 다시 만듭니다

카탈로그는 https://sd.umjo.me 에 있습니다.

## 다시 빌드하기

```bash
zsh build/build.sh
```

카탈로그를 sd.umjo.me 에 올리려면 커밋한 뒤 `zsh build/deploy.sh` 를 실행합니다(Cloudflare Workers, Worker 이름 sourdonut). 공유 이미지는 `catalog/public/og.png` 입니다.

토큰이나 컴포넌트를 바꾸면 `system/`을 고치고 다시 빌드합니다. 새 컴포넌트는 `components.css`에 `/* @component 이름 */` 주석으로 경계를 두고, `origins.json`과 `catalog/components.jsx`에 같은 이름으로 추가합니다.

이 시스템을 실제로 쓰는 첫 프로젝트는 이 카탈로그입니다. 사용 현황의 `sourdonut`은 카탈로그 화면 틀(`sourdough/app/src/App.jsx`, `graph.jsx`)이 컴포넌트를 쓰는 횟수이고, `blockgame`과 `ccw`는 아직 적용 전이라 바꿀 대상이 코드에 나오는 횟수입니다.

## 공통과 로컬

컴포넌트는 쓰이는 범위에 따라 두 층으로 나눕니다(2026-12-09).

- **공통** (`system/`): 두 제품 이상에서 쓰이는 것. 지금은 blockgame 과 ccw 모두에서 쓰이는 Icon, Button, IconButton, Segmented, Chip, Menu, Kbd, Tooltip, Stat, KeyValue 10개입니다. Chip 은 원래 코드 기준으로는 blockgame 에만 있지만 ccw 머리줄에 적용했기 때문에 공통에 둡니다.
- **로컬** (`local/<이름>/`): 한 제품에서만 쓰이지만 공통이 될 만한 것. 모양과 클래스 이름(`sd-*`), 토큰만 쓰는 규칙은 공통과 같고 파일 위치만 다릅니다.
  - `local/blockgame/`: Switch, Checkbox, Slider, Well, Toast, Dialog, 그리고 umjo-ui 에서 옮겨 온 9개
  - `local/ccw/`: Search, Progress
  - `local/proposed/`: 아직 쓰는 제품이 없는 제안 5개(Spinner, Tabs, TextField, Calendar, Badge)
- **올리기**: 로컬 컴포넌트가 두 번째 제품에서 쓰이게 되면 그 블록을 `system/` 로 옮깁니다. 클래스 이름이 같아서 제품 쪽 코드는 바뀌지 않습니다. **내리기**: 공통인데 한 제품에만 남으면 그 제품의 로컬로 내립니다.
- 층은 파일 위치로만 정해집니다. Sourdough 스캐너가 `sourdough.config.json` 의 층 목록대로 위치를 읽어 카탈로그의 사이드바·개요·경로를 층별로 나눕니다.
- 제품은 공통 CSS 다음에 자기 로컬 CSS 를 읽습니다. React 래퍼도 `sourdonut/local/<이름>/react.jsx` 에서 가져옵니다.
- **호환**: 패키지 이름 경로 `sourdonut/components.css` 와 `sourdonut/react` 는 나누기 전처럼 공통과 로컬을 모두 담습니다(`all.css`, `all.jsx`). 0.1.0 에서 이 두 경로를 쓰던 제품은 고치지 않아도 됩니다.

카탈로그에서 노란 점이 붙은 컴포넌트는 후보입니다. 아래 두 절의 컴포넌트가 해당하고, 각 페이지의 "합칠지 정할 점"에 판단할 거리가 있습니다.

## 후보: umjo-ui 에서 옮겨 온 것

umjo-ui 는 sourdonut 보다 먼저 같은 두 제품(blockgame = `26-1/tetris-sprint`, ccw = 크라이테리온월드)에서 뽑았던 디자인 시스템입니다. 2026-12-01 에 sourdonut 으로 통일하면서, sourdonut 에 없던 부품과 규칙을 **후보**로 옮겼습니다. 카탈로그에서는 "후보" 딱지가 붙고, 각 페이지 맨 위에 "합칠지 정할 점"이 있습니다. 정하면 딱지를 떼거나(합치기) 지웁니다(빼기).

- 코드 위치: `local/blockgame/`, `system/origins.json`, `catalog/components.jsx` 의 `candidate` 항목
- 컴포넌트 9개: Stepper, Advanced, ChoiceList, MultiSelect, SliderField, TopBar, Notice, KeyHints(화살표 키), KeyStrokes

### 컴포넌트로 옮기지 않은 차이

이미 sourdonut 에 있는 컴포넌트와 겹치지만 동작이 달랐던 곳입니다. 합칠 때 어느 쪽을 따를지 정합니다.

| umjo-ui | sourdonut | 다른 점 |
| --- | --- | --- |
| `Dropdown` | `Select` | umjo-ui 는 목록이 버튼 위에 열려 지금 값이 버튼 자리에 오고(네이티브 select 처럼), 줄이 30ms 씩 차례로 나타나며, 지금 값에 "Current" 를 적고 다시 고르면 닫기만 합니다 |
| `ConfirmDialog` | `Dialog` | umjo-ui 는 열릴 때 포커스가 취소에 있고(실수로 Enter 를 눌러도 지우지 않음), esc 로 닫힙니다 |
| `ActionMenu` | `ActionMenu` | umjo-ui 는 줄이 차례로 나타납니다 |
| `.btn` | `Button` | umjo-ui 는 글자가 대문자이고 최소 폭 120px, 누르면 살짝 줄어듭니다 |
| `.card` | `Well` | umjo-ui 는 안쪽 여백 20px, 모서리 18px |
| `onFeedback` | 없음 | umjo-ui 는 모든 컴포넌트가 사용자가 바꿀 때 부르는 콜백을 받아, 제품이 클릭 소리나 진동을 붙일 수 있었습니다 |

## 후보: 새로 제안한 것

두 제품에는 아직 없지만 다음 프로젝트에서 바로 필요해질 것으로 보고 넣은 컴포넌트입니다(2026-12-09). umjo-ui 후보와 같은 방식으로 카탈로그에 "후보" 딱지가 붙고, 각 페이지의 "합칠지 정할 점"에 판단할 거리를 적었습니다. ROADMAP 의 "제품에서 두 번 나온 것만 넣는다"에는 맞지 않으므로, 실제로 쓰게 될 때 합치고 그렇지 않으면 뺍니다.

- 코드 위치: `local/proposed/`, `catalog/components.jsx` 의 `candidate.from` 이 "제안"인 항목
- Spinner 와 `Button` 의 `loading`: 버튼을 누른 뒤의 기다림. 폭을 바꾸지 않고 글자 자리에 스피너
- Tabs: 한 화면 안에서 보기를 바꾸는 밑줄 탭
- TextField: 이름표·도움말·오류 문구가 붙는 한 줄 또는 여러 줄 입력
- Calendar: 한 달을 보여 주고 하루를 고름. 기간 고르기와 DatePicker 는 넣지 않음
- Badge: 상태나 종류를 알리는 작은 이름표

기존 컴포넌트 가운데 바뀐 것은 `Button` 하나이고, `loading` 을 주지 않으면 전과 같습니다. `loading` 의 스피너 모양은 `local/proposed/components.css` 에 있어서, 쓰려면 그 파일도 읽어야 합니다.

### 디자인 규칙 (후보)

umjo-ui README 에 있던 규칙입니다. sourdonut 의 규칙으로 삼을지 정하기 전입니다.

- 평평하게: 컨트롤에는 단색 채움만 쓰고 테두리선·그라데이션을 쓰지 않습니다. 쉬고 있는 버튼에는 옅은 채움(`--fill`)을 줍니다.
- 제목 같은 글자(제목, 이름표, 버튼, 탭)와 키는 대문자로 씁니다. 설명은 문장 그대로 씁니다.
- 글자는 작게, 여백은 넉넉하게. 여백이 빡빡해 보이면 안 됩니다.
- 페이지 배치: 제목은 위의 정해진 자리에 둡니다. 내용이 바뀌는 설정 묶음은 위로 맞추고, 바뀌지 않는 묶음은 가운데에 둡니다. 동작 버튼은 아래에 붙입니다. 내용이 바뀌는 자리는 크기를 고정해 아무것도 밀리지 않게 합니다.
- 움직임은 중간에 끊을 수 있고(CSS 전환), 차례를 두며(30–45ms 간격), 낙관적입니다(상태가 먼저 바뀌고 움직임이 따라옵니다). `prefers-reduced-motion` 을 따릅니다.
- 키 안내는 게임하는 동안에만 보여줍니다. 설정 화면이나 덮개 위에는 두지 않습니다.
- 새 화면은 그 화면이 될 수 있는 모든 상태를 스크린샷으로 찍어 겹치거나 잘리는 곳이 없는지 확인합니다.

## 가져다 쓰기

저장소: https://github.com/thumbjiho/sourdonut (공개). 제품은 태그로 버전을 고정해서 씁니다.

- 빌드가 있는 프로젝트(React + Vite): `npm i github:thumbjiho/sourdonut#<태그>` 다음에
  ```js
  import "sourdonut/tokens.css";
  import "sourdonut/components.css"; // 공통과 로컬 모두
  import { Button, Dialog, Segmented } from "sourdonut/react"; // 공통과 로컬 모두
  ```
  필요한 층만 읽으려면 공통 다음에 그 제품의 로컬을 읽습니다.
  ```js
  import "sourdonut/system/components.css";
  import "sourdonut/local/blockgame/components.css";
  import { Button } from "sourdonut/system/react.jsx";
  import { Dialog } from "sourdonut/local/blockgame/react.jsx";
  ```
- 빌드가 없는 한 파일 페이지: jsDelivr 로 같은 태그의 CSS 를 읽습니다. `all.css` 는 공통과 로컬을 모두 읽습니다.
  ```html
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/thumbjiho/sourdonut@<태그>/system/tokens.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/thumbjiho/sourdonut@<태그>/all.css">
  <!-- 또는 공통과 그 제품의 로컬만 -->
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/thumbjiho/sourdonut@<태그>/system/components.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/thumbjiho/sourdonut@<태그>/local/ccw/components.css">
  ```
- 공통과 로컬로 나눈 것은 0.1.0 다음의 변경입니다. 0.1.0 에는 `local/` 과 `all.css` 가 없고 `system/components.css` 한 파일에 모두 들어 있습니다. 패키지 이름 경로(`sourdonut/components.css`, `sourdonut/react`)는 그대로 모두를 가리키므로 바꿀 것이 없습니다. jsDelivr 로 `system/components.css` 를 읽던 페이지는 새 버전으로 올릴 때 `all.css` 로 바꾸거나 로컬 CSS 를 더합니다.

## 버전

모양이 바뀌는 변경은 버전을 올리고 여기에 한 줄 남깁니다.

- 0.1.0 (2026-12-01): 첫 공개. 컴포넌트 18개와 umjo-ui 에서 옮겨 온 후보 9개.
