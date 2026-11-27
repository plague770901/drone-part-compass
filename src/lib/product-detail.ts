// 제품 상세 내용. 1045 프로펠러(EDC-S03) 내용을 모든 상품에 임시로 사용합니다.
export type ProductDetail = {
  temporary: boolean;
  headline: string;
  subtitle: string;
  desc: string;
  summary: string;
  bigValue: string;
  bigCaption: string;
  specs: [string, string][];
  features: [string, string][];
  colors: string[];
  faq: [string, string][];
  cautions: string[];
};

const base: Omit<ProductDetail, "temporary"> = {
  headline: "1045 CCW/CW",
  subtitle: "10인치 드론 프로펠러",
  desc: "10×4.5인치 1045 드론 프로펠러 CW·CCW 1세트. 화이트·레드·그린 3색, 정밀 성형 블레이드로 진동을 줄인 안정 비행. F450·F550 등 10인치 프롭 쿼드콥터 교체용.",
  summary: "이디씨 1045 프로펠러는 지름 10인치·피치 4.5인치의 CW/CCW 한 쌍으로, F450·F550 같은 10인치 쿼드콥터의 교체·예비용으로 쓰기 좋은 정밀 성형 프로펠러입니다.",
  bigValue: "10 inch",
  bigCaption: "지름 약 254mm · 피치 4.5인치",
  specs: [
    ["모델명", "1045 CCW/CW"], ["크기", "10인치 (지름 약 254mm)"], ["피치", "4.5인치"],
    ["회전 방향", "CW(정회전) 1개 + CCW(역회전) 1개"], ["색상", "화이트 / 레드 / 그린"], ["브랜드", "이디씨(EDC)"],
  ],
  features: [
    ["정밀 균형", "블레이드 무게 편차를 줄여 진동과 소음을 낮춥니다."],
    ["CW·CCW 한 쌍", "정·역회전이 짝으로 구성되어 바로 장착할 수 있습니다."],
    ["3가지 컬러", "색을 나눠 달면 비행 중 기체 앞뒤 구분이 쉽습니다."],
  ],
  colors: ["화이트", "레드", "그린"],
  faq: [
    ["1045 프로펠러는 무슨 뜻인가요?", "앞 두 자리 10은 지름 10인치, 뒤 두 자리 45는 피치 4.5인치를 뜻합니다. 한 바퀴 회전할 때 이론상 4.5인치 전진하는 블레이드 각도입니다."],
    ["CW와 CCW는 어떻게 구분하나요?", "CW는 시계 방향, CCW는 반시계 방향으로 도는 프로펠러입니다. 쿼드콥터는 대각선 모터끼리 같은 방향으로 회전하므로 CW·CCW를 짝으로 장착해야 합니다."],
    ["어떤 드론에 맞나요?", "F450, F550 등 10인치 프로펠러를 쓰는 멀티콥터 프레임과 모터에 사용합니다. 구매 전 모터 축 지름과 권장 프롭 크기를 꼭 확인해 주세요."],
    ["색상을 섞어 써도 되나요?", "네. 앞쪽은 레드, 뒤쪽은 화이트처럼 색을 나누면 비행 중 기체 방향을 쉽게 알아볼 수 있습니다."],
  ],
  cautions: [
    "장착 전 회전 방향(CW/CCW)과 모터 회전 방향이 맞는지 확인하세요.",
    "시운전 시에는 반드시 프로펠러를 분리한 상태에서 설정하세요.",
    "파손·변형된 프로펠러는 즉시 교체하세요.",
  ],
};

const details: Record<string, Omit<ProductDetail, "temporary">> = { "EDC-S03": base };

export function getProductDetail(id: string): ProductDetail {
  const d = details[id];
  return d ? { ...d, temporary: false } : { ...base, temporary: true };
}
