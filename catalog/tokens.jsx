// SourDonut 의 토큰 페이지. 토큰 이름 규칙(gray-·text-·h-·sp-·r-·dur-)에 맞춘 내용이라 엔진이 아니라 여기에 둔다.
import { data, deepResolve, declOf, range, Ref, Section, startsWith, Table, tokensOf, usersOf } from "@sourdough/kit";

// 화면 문서의 CSS 변수가 아니라 스캔한 시스템 값으로 그린다
const themeNow = () => (document.documentElement.dataset.theme === "light" ? "light" : "dark");
const valueOf = (name) => deepResolve(declOf(name, themeNow()), themeNow());

const RAMPS = [
  ["회색", "gray-"],
  ["종이", "paper-"],
  ["유채색", /^(red|yellow|green|blue|purple)-\d/],
  ["투명 층", /-a\d+$/],
];

function ColorPage({ theme }) {
  const primitives = tokensOf("primitive");
  return (
    <>
      <Section id="primitive" title="기본 색" note="두 레포에 직접 적혀 있던 색을 가까운 것끼리 합쳐 단계로 만들었습니다. 컴포넌트는 기본 색을 직접 쓰지 않습니다.">
        {RAMPS.map(([title, test]) => (
          <div key={title} className="c-section">
            <h3>{title}</h3>
            <div className="c-ramp">
              {primitives
                .filter(([name]) => (typeof test === "string" ? name.startsWith(test) : test.test(name)) && (title === "투명 층" || !/-a\d+$/.test(name)))
                .map(([name, token]) => (
                  <div key={name}>
                    <i style={{ background: token.value }} />
                    <b>{name}</b>
                    <span>{token.value.replace(/rgba\((.*), (.*)\)/, (_, rgb, a) => `${a.replace("0.", "")}%`)}</span>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </Section>
      <Section id="merged" title="합친 값" note="각 단계로 모은 원래 값과, 그 값이 두 레포에 나오는 횟수.">
        <Table head={["토큰", "값", "원래 값 (" + Object.keys(Object.values(data.colors)[0]?.[0]?.counts ?? {}).join(" · ") + ")"]}>
          {Object.entries(data.colors).map(([name, merged]) => (
            <tr key={name} data-token={name}>
              <td><span className="c-ref"><i className="c-swatch" style={{ background: data.tokens[name].value }} />{name}</span></td>
              <td className="c-num">{data.tokens[name].value}</td>
              <td>
                <div className="c-merged">
                  {merged.map((m) => (
                    <span key={m.value} className="c-ref c-num">
                      <i className="c-swatch" style={{ background: m.value }} />
                      {m.value} ({Object.values(m.counts).join(" · ")})
                    </span>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </Table>
      </Section>
      <Section id="semantic" title="의미 토큰" note="쓰임새로 이름 붙인 색. 테마마다 다른 기본 색을 가리킵니다.">
        <Table head={["토큰", "어두운 테마", "밝은 테마", "쓰는 컴포넌트"]}>
          {tokensOf("semantic").map(([name]) => {
            const users = usersOf(name, theme);
            return (
              <tr key={name} data-token={name}>
                <td>{name}</td>
                <td><Ref name={name} theme="dark" /></td>
                <td><Ref name={name} theme="light" /></td>
                <td>{users.length ? users.join(", ") : "–"}</td>
              </tr>
            );
          })}
        </Table>
      </Section>
    </>
  );
}

function TypePage() {
  return (
    <>
      <Section id="size" title="크기" note="폰(390px)의 값과 1440px 의 값을 잇는 가변 크기. 화면 구간마다 끊지 않습니다.">
        <Table head={["토큰", "크기", "보기", "원래 이름"]}>
          {startsWith("text-").map(([name, token]) => (
            <tr key={name} data-token={name}>
              <td>{name}</td>
              <td className="c-num">{range(token.value)}</td>
              <td><span className="c-type" style={{ fontSize: valueOf(name) }}>Seven Samurai 40줄</span></td>
              <td>{data.scales[name]}</td>
            </tr>
          ))}
        </Table>
      </Section>
      <Section id="detail" title="행간·굵기·자간">
        <Table head={["토큰", "값", "쓰임"]}>
          {[
            ["leading-flat", "한 줄짜리 컨트롤 글자"],
            ["leading-tight", "제목, 큰 값"],
            ["leading-body", "본문, 설명"],
            ["weight-regular", "기본"],
            ["weight-medium", "제목, 강조"],
            ["weight-bold", "이름, 로고"],
            ["ls-caps", "대문자로 쓰는 이름표"],
            ["ls-tight", "큰 제목, 큰 숫자"],
            ["font", "모든 글자"],
            ["font-code", "코드"],
          ].map(([name, use]) => (
            <tr key={name} data-token={name}>
              <td>{name}</td>
              <td>{data.tokens[name].value}</td>
              <td>{use}</td>
            </tr>
          ))}
        </Table>
      </Section>
    </>
  );
}

function LayoutPage() {
  const px = (value) => parseInt(value, 10);
  return (
    <>
      <Section id="height" title="컨트롤 높이" note="버튼, 칩, 세그먼트가 함께 쓰는 다섯 단계. 2px 차이로 흩어져 있던 높이를 합쳤습니다.">
        <Table head={["토큰", "값", "보기", "원래 값"]}>
          {startsWith("h-").map(([name, token]) => (
            <tr key={name} data-token={name}>
              <td>{name}</td>
              <td className="c-num">{token.value}</td>
              <td><i className="c-height" style={{ height: token.value }} /></td>
              <td className="c-num">{data.scales[name]}</td>
            </tr>
          ))}
        </Table>
      </Section>
      <Section id="space" title="간격">
        <Table head={["토큰", "값", "보기"]}>
          {startsWith("sp-").map(([name, token]) => (
            <tr key={name} data-token={name}>
              <td>{name}</td>
              <td className="c-num">{token.value}</td>
              <td><i className="c-bar" style={{ width: px(token.value) }} /></td>
            </tr>
          ))}
        </Table>
      </Section>
      <Section id="radius" title="모서리">
        <Table head={["토큰", "값", "보기", "원래 값"]}>
          {startsWith("r-").map(([name, token]) => (
            <tr key={name} data-token={name}>
              <td>{name}</td>
              <td className="c-num">{token.value}</td>
              <td><i className="c-corner" style={{ borderRadius: token.value }} /></td>
              <td className="c-num">{data.scales[name]}</td>
            </tr>
          ))}
        </Table>
      </Section>
    </>
  );
}

function EffectPage() {
  return (
    <>
      <Section id="motion" title="움직임" note="모든 전환이 같은 감속 곡선을 씁니다. 줄에 올려놓으면 그 시간으로 움직입니다.">
        <Table head={["토큰", "값", "보기", "원래 값(초)"]}>
          {startsWith("dur-").map(([name, token]) => (
            <tr key={name} data-token={name}>
              <td>{name}</td>
              <td className="c-num">{token.value}</td>
              <td><div className="c-motion"><i style={{ transition: `transform ${valueOf(name)} ${valueOf("ease-out")}` }} /></div></td>
              <td className="c-num">{data.scales[name]}</td>
            </tr>
          ))}
          <tr data-token="ease-out">
            <td>ease-out</td>
            <td className="c-num" colSpan={3}>{data.tokens["ease-out"].value}</td>
          </tr>
        </Table>
      </Section>
      <Section id="shadow" title="그림자">
        <Table head={["토큰", "값", "보기", "쓰임"]}>
          {[["shadow-pop", "메뉴, 다이얼로그, 토스트"], ["shadow-tip", "툴팁"]].map(([name, use]) => (
            <tr key={name} data-token={name}>
              <td>{name}</td>
              <td>{data.tokens[name].value.replace("var(--shadow-color)", "shadow-color")}</td>
              <td style={{ padding: "24px 32px 32px 8px" }}><i className="c-shadow" style={{ boxShadow: valueOf(name) }} /></td>
              <td>{use}</td>
            </tr>
          ))}
        </Table>
      </Section>
    </>
  );
}


export const TOKEN_PAGES = [
  { id: "color", title: "색상", meta: [[tokensOf("primitive").length, "기본 색"], [tokensOf("semantic").length, "의미 토큰"]], Page: ColorPage, toc: [["primitive", "기본 색"], ["merged", "합친 값"], ["semantic", "의미 토큰"]] },
  { id: "type", title: "타이포그래피", meta: [[startsWith("text-").length, "크기"], [tokensOf("type").length - startsWith("text-").length, "세부 값"]], Page: TypePage, toc: [["size", "크기"], ["detail", "행간·굵기·자간"]] },
  { id: "layout", title: "높이·간격·모서리", meta: [[startsWith("h-").length, "높이"], [startsWith("sp-").length, "간격"], [startsWith("r-").length, "모서리"]], Page: LayoutPage, toc: [["height", "컨트롤 높이"], ["space", "간격"], ["radius", "모서리"]] },
  { id: "effect", title: "움직임·그림자", meta: [[tokensOf("motion").length, "움직임 값"], [tokensOf("shadow").length, "그림자"]], Page: EffectPage, toc: [["motion", "움직임"], ["shadow", "그림자"]] },
];

// 토큰 칩을 누르면 갈 페이지: 토큰 묶음 → 페이지 id
export const TOKEN_PAGE_OF = { semantic: "color", primitive: "color", type: "type", size: "layout", space: "layout", radius: "layout", motion: "effect", shadow: "effect" };

// 토큰 그래프의 종류
export const GRAPH_MODES = [
  { value: "color", label: "색상", group: "semantic" },
  { value: "type", label: "타이포그래피", group: "type" },
  { value: "size", label: "높이", group: "size" },
  { value: "radius", label: "모서리", group: "radius" },
  { value: "space", label: "간격", group: "space" },
  { value: "motion", label: "움직임", group: "motion" },
];
