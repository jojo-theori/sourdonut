// 속성 탭 "모두 보기"의 값 목록과 조합. 화면 문서와 미리보기 문서가 함께 쓴다
export const valuesOf = (control) => (control.type === "select" ? control.options : control.type === "bool" ? [false, true] : null);
// 켠 속성들의 모든 값 조합
export const product = (controls) => controls.reduce((acc, control) => acc.flatMap((fixed) => valuesOf(control).map((value) => ({ ...fixed, [control.name]: value }))), [{}]);
