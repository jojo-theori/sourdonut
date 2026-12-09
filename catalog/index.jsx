// SourDonut 카탈로그의 내용. Sourdough 엔진(sourdough/app)이 이 파일 하나를 읽어 화면을 만든다.
// 보여 줄 디자인 시스템의 CSS 를 여기서 읽고, 컴포넌트 설명·토큰 페이지·로고를 넘긴다.
import "../system/tokens.css";
import "../system/components.css";
import "../local/blockgame/components.css";
import "../local/ccw/components.css";
import "../local/proposed/components.css";
import { Brand, credit } from "./brand.jsx";
import { COMPONENTS, CONTROL_DESC, GROUPS } from "./components.jsx";
import { GRAPH_MODES, TOKEN_PAGE_OF, TOKEN_PAGES } from "./tokens.jsx";

// 미리보기 문서의 바탕: SourDonut 은 .sd-root 안에서 글꼴·글자색·요소 초기화를 정한다
const Provider = ({ children }) => <div className="sd-root" style={{ background: "transparent" }}>{children}</div>;

export default {
  Brand,
  Provider,
  credit,
  components: COMPONENTS,
  controlDesc: CONTROL_DESC,
  groups: GROUPS,
  tokenPages: TOKEN_PAGES,
  tokenPageOf: TOKEN_PAGE_OF,
  graphModes: GRAPH_MODES,
};
