import parts from "@/data/parts.json";
import { allProducts, type Product } from "@/lib/shop-products";
import mountPhoto from "@/assets/mall/product_12943124940_detail.jpg.asset.json";
import propPhoto from "@/assets/mall/product_12943080012_detail.jpg.asset.json";
import cameraPhoto from "@/assets/mall/product_12942918341_detail.jpg.asset.json";
import puttyPhoto from "@/assets/mall/product_12942716768_detail.jpg.asset.json";
import a3Photo from "@/assets/mall/product_12942689901_detail.jpg.asset.json";
import nazaPhoto from "@/assets/mall/product_12942624051_detail.jpg.asset.json";

export const SHOP_ORIGIN = "https://drone-part-compass.lovable.app";
type Pair = [string, string];
export type ProductDetail = {
  temporary: boolean;
  headline: string;
  subtitle: string;
  desc: string;
  summary: string;
  specs: Pair[];
  features: Pair[];
  faq: Pair[];
  cautions: string[];
  notice: string;
  source: { label: string; url?: string; date?: string };
  brand?: string;
  showPropellerReference: boolean;
  gallery: { url: string; alt: string; caption: string }[];
};
type CatalogInfo = { model: string; purpose: string; checks: string; specs?: Pair[]; brand?: string; note?: string; sourceId?: string; faq?: Pair[]; photo?: { url: string }; photoAlt?: string };
const catalog: Record<string, CatalogInfo> = {
  "EDC-S01": { model: "전술 밀리터리 가방 블랙", purpose: "헬스·캠핑·등산·바이크 용품을 담는 가방", checks: "가방의 실제 용량, 가로·세로·높이, 수납 구획과 스트랩 구성", specs: [["색상", "블랙"]] },
  "EDC-S02": { model: "전술 밀리터리 가방 검정색", purpose: "헬스·캠핑·등산·바이크 용품을 담는 가방", checks: "가방의 실제 크기와 용량, 착용 방식과 수납 구성", specs: [["색상", "검정색"]], note: "블랙 가방(EDC-S01)과 별도 상품으로 등록되어 있습니다. 두 상품의 크기·구성 차이는 확인이 필요합니다." },
  "EDC-S03": { model: "1045 CCW/CW", purpose: "드론 조립·교체용 10×4.5인치 정·역회전 프로펠러", checks: "모터 축 지름, 어댑터 규격, 회전 방향과 모터 제조사의 권장 프로펠러", sourceId: "12943189093", specs: [["지름", "10인치 (25.4cm / 254mm)"], ["피치", "4.5인치 (11.43cm)"], ["회전 방향", "CW 1개 + CCW 1개 (첨부 설명 기준)"], ["재질", "플라스틱·나일론 (첨부 설명 기준)"], ["색상", "확인 필요: 텍스트는 블랙, 상세 이미지에는 화이트·레드·그린 표기"]], note: "첨부 상품정보의 제조사·모델 표기(HOBBYWING / 41135)와 1045 제목이 서로 다릅니다. 브랜드와 판매 색상·구성은 판매자 확인 전 확정하지 않습니다." },
  "EDC-S04": { model: "41135", brand: "HOBBYWING", purpose: "X11 모터용으로 등록된 Hobbywing 드론 프로펠러", checks: "X11 모터의 세부 모델, 체결 방식, CW/CCW 옵션 및 판매 단위", sourceId: "12943164806", specs: [["제조사", "HOBBYWING"], ["품번", "hobbywing_41135"], ["원산지", "중국 (첨부 상품정보 기준)"], ["대상 모터", "X11 (상품명 기준)"]], note: "첨부 사진은 상품 형태를 참고하는 자료입니다. 사진에 보이는 날개 수가 실제 판매 구성 수량을 의미하지 않습니다." },
  "EDC-S05": { model: "3090 마운트", brand: "HOBBYWING", sourceId: "12943124940", photo: mountPhoto, photoAlt: "Hobbywing 3090 프로펠러 마운트와 체결 나사", purpose: "Hobbywing 3090 프로펠러 장착용으로 등록된 마운트", checks: "마운트의 장착 간격, 나사 규격, 모터와 프로펠러 체결 방식", specs: [["제조사·브랜드", "HOBBYWING"], ["품번", "hobbywing_3090_M"], ["원산지", "중국 (첨부 상품정보 기준)"]], note: "첨부 상품정보의 모델명은 2388 X6로 기재되어 있으나 제목과 품번은 3090 마운트입니다. 2388·X6 호환성을 확정하지 않습니다. 사진 속 나사 수량은 실제 판매 구성과 다를 수 있습니다.", faq: [["3090 마운트에 프로펠러 날개가 포함되나요?", "마운트 상품이며 날개 포함 여부는 제공 자료에서 확정되지 않았습니다. 마운트·나사·프로펠러의 판매 단위를 각각 확인해 주세요."]] },
  "EDC-S06": { model: "3090 X8", brand: "HOBBYWING", sourceId: "12943080012", photo: propPhoto, photoAlt: "Hobbywing 3090 X8 접이식 프로펠러 CW·CCW 형태", purpose: "하비윙 X8용으로 등록된 CW/CCW 접이식 프로펠러", checks: "X8 모터의 세부 모델, 마운트 규격, 정·역회전과 판매 구성", specs: [["형태", "접이식 (상품명 기준)"], ["회전 방향", "CW/CCW (필수 방향 옵션, 판매 단위 확인 필요)"], ["재질", "탄소 섬유 + 나일론 (첨부 상세 설명 기준)"], ["탄소 섬유 함량 표기", "38% (판매자 설명, 시험자료 미제공)"], ["대상 모터", "Hobbywing X8 (판매자 설명 기준)"], ["원산지", "중국 (첨부 상품정보 기준)"]], note: "제목·상세 설명은 3090 X8이나 상품정보의 모델명·품번은 2388 X6 / hobbywing_2388로 기재되어 있습니다. 낮은 소음·소비전력과 배터리 수명 향상은 판매자 설명이며 성능 시험으로 검증된 수치가 아닙니다.", faq: [["3090 프로펠러는 어떤 재질인가요?", "첨부 설명에는 탄소 섬유와 나일론, 탄소 섬유 함량 38%로 기재되어 있습니다. 제조사 시험자료는 제공되지 않아 성능을 보장하지 않습니다."], ["CW와 CCW를 한 쌍으로 구매하나요?", "상세 설명은 CW·CCW 쌍을 소개하지만 구매 화면에는 필수 방향 옵션이 있습니다. 한 쌍 판매인지 방향별 판매인지 주문 전에 확인해 주세요."]] },
  "EDC-S07": { model: "3011 X8", brand: "HOBBYWING", purpose: "하비윙 X8용으로 등록된 CW/CCW 접이식 프로펠러", checks: "모터 제조사의 3011 권장 여부, 마운트 규격, 회전 방향과 구성", specs: [["형태", "접이식 (상품명 기준)"], ["회전 방향", "CW/CCW (옵션·구성 확인 필요)"]] },
  "EDC-S08": { model: "2388 X6", brand: "HOBBYWING", purpose: "농업용 방제드론의 하비윙 X6용으로 등록된 접이식 프로펠러", checks: "X6 모터의 세부 모델, 체결 규격, 회전 방향과 권장 프로펠러", specs: [["형태", "접이식 (상품명 기준)"], ["회전 방향", "CW/CCW (옵션·구성 확인 필요)"]] },
  "EDC-S09": { model: "VD32 LED 카메라", sourceId: "12942918341", photo: cameraPhoto, photoAlt: "VD32 카메라 본체와 양쪽 LED 및 연결 케이블", purpose: "VD32 모델로 등록된 LED 카메라", checks: "전원 전압, 영상 출력 방식, 연결 단자와 장착 치수", specs: [["등록 모델", "VD32"], ["사진에서 확인되는 형태", "중앙 카메라·양측 LED·연결 케이블"], ["전압·해상도·영상 출력", "자료 미제공 · 확인 필요"]], note: "첨부 상품정보의 모델명에는 카메라와 무관한 2388 X6 프로펠러가 기재되어 있어 해당 표기는 사양에서 제외했습니다. 사진만으로 야간 촬영 성능이나 방수 기능을 확정하지 않습니다.", faq: [["VD32 카메라는 어떤 전원과 영상 단자를 사용하나요?", "전원 전압과 영상 출력·단자 규격이 첨부 자료에 없습니다. 기체 전원과 영상 장치의 규격을 판매자에게 확인한 후 연결해 주세요."]] },
  "EDC-S10": { model: "XT60", brand: "AMASS", purpose: "드론 전원 연결 등에 사용하는 암·수 단자 커넥터 플러그", checks: "암·수 구분, 배선 극성, 전선 굵기와 제조사의 정격 전류", specs: [["단자 구분", "암 / 수 (선택 옵션·판매 단위 확인 필요)"]] },
  "EDC-S11": { model: "일신빠데 1+1", brand: "일신", sourceId: "12942716768", photo: puttyPhoto, photoAlt: "일신 빠데 상자와 튜브 제품 사진", purpose: "일신빠데 1+1 구성으로 등록된 보수용 소모품", checks: "제품 용량, 적용 소재, 경화 조건과 안전자료", specs: [["제조사·브랜드", "일신 (첨부 상품정보 기준)"], ["등록 구성", "1+1 (상품명 기준)"], ["용량·경화 시간·적용 소재", "자료 미제공 · 확인 필요"]], note: "상품정보의 모델명은 무관한 프로펠러 이름으로 기재되어 제외했습니다. 드론의 구조·하중 부위 보수 적합성은 확인되지 않았으며 원산지와 정확한 구성은 제품 라벨 확인이 필요합니다.", faq: [["일신빠데로 드론 프레임을 보수해도 되나요?", "드론 구조·하중 부위 보수 적합성은 확인되지 않았습니다. 적용 소재와 안전자료를 확인하고, 파손된 비행 구조 부품의 사용 여부는 담당 기술자의 점검을 받으세요."]] },
  "EDC-S12": { model: "DJI A3 FC", brand: "DJI", sourceId: "12942689901", photo: a3Photo, photoAlt: "DJI A3 비행제어 장치와 첨부 구성품 사진", purpose: "농업용 드론 FC로 등록된 DJI A3 비행제어 장치", checks: "기체 구성, 전원·주변장치 연결, 펌웨어와 구성품 목록", specs: [["제조사·브랜드", "DJI"], ["품번", "DJI_A3_FC"], ["원산지", "중국 (첨부 상품정보 기준)"], ["선택 옵션", "내용품 (첨부 화면, 상세 구성 확인 필요)"]], note: "EDC-S14와 같은 모델명이나 구성품·버전·보증 차이는 미확인입니다. 첨부 상품정보 모델명의 2388 X6 프로펠러 표기는 제외했습니다. 사진은 판매 구성의 확정 목록이 아닙니다.", faq: [["다른 DJI A3 상품과 무엇이 다른가요?", "EDC-S12와 EDC-S14는 같은 모델명으로 등록되어 있습니다. 첨부 자료만으로 구성·버전·보증 차이가 확인되지 않으므로 상품번호와 내용품 옵션을 비교해 주세요."]] },
  "EDC-S13": { model: "NAZA M LITE GPS Combo", brand: "DJI", sourceId: "12942624051", photo: nazaPhoto, photoAlt: "DJI NAZA M LITE GPS Combo 포장과 모듈 사진", purpose: "자작 드론용으로 등록된 DJI NAZA M LITE GPS Combo 비행제어 장치", checks: "지원 기체, GPS 구성, 전원 연결, 펌웨어와 제조사 설정 절차", specs: [["제조사·브랜드", "DJI"], ["품번", "DJI_NAZA_M_FC"], ["등록 구성", "GPS Combo (상품명 기준, 동봉품 확인 필요)"], ["원산지", "중국 (첨부 상품정보 기준)"]], note: "첨부 상품정보의 모델명은 2388 X6 프로펠러로 잘못 반복되어 제외했습니다. GPS Combo 제목과 사진만으로 전체 구성·지원 기체·소프트웨어 지원 상태를 확정하지 않습니다.", faq: [["NAZA M LITE GPS Combo는 초보자가 바로 비행할 수 있나요?", "완성 기체가 아닌 비행제어 장치입니다. 지원 기체와 주변장치 연결, 펌웨어·설정 절차를 확인하고 안전 점검 후 사용해야 합니다."], ["GPS가 포함되어 있나요?", "상품명에는 GPS Combo로 표기되어 있습니다. GPS 모듈·케이블 등 정확한 동봉품과 작동 상태를 판매자에게 확인해 주세요."]] },
  "EDC-S14": { model: "DJI A3 FC", brand: "DJI", purpose: "농업용 드론 FC로 등록된 DJI A3 비행제어 장치", checks: "기체 구성, 전원·주변장치 연결, 펌웨어와 구성품 목록", note: "EDC-S12와 같은 모델명으로 등록되어 있습니다. 구성품·버전·보증 차이는 확인이 필요합니다." },
  "EDC-S15": { model: "EFT 410P", brand: "EFT", purpose: "농업용 방제드론 10L 프레임키트로 등록된 제품", checks: "프레임 구성품, 탱크 포함 여부, 모터 장착 규격과 조립 공간", specs: [["등록 용량 표기", "10L (상품명 기준)"], ["상품 유형", "프레임키트"]], note: "프레임키트는 완성 드론과 구분됩니다. 모터·FC·배터리 등 포함 여부를 확인해 주세요." },
};

export function getProductDetail(id: string): ProductDetail {
  const p = allProducts.find((item) => item.id === id);
  if (!p) throw new Error("등록되지 않은 상품입니다.");
  const part = parts.find((item) => item.id === id);
  const info = catalog[id];
  const temporary = Boolean(part);
  const model = info?.model ?? part?.model ?? p.name;
  const purpose = info?.purpose ?? `${part?.name ?? p.name} 부품`;
  const checks = info?.checks ?? part?.compat ?? "제조사 규격, 구성품과 장착 조건";
  const desc = `${p.name}. ${purpose}입니다. ${part ? `예시 규격: ${part.spec}. ` : ""}구매 전 ${checks}을 확인해 주세요.`;
  const source: ProductDetail["source"] = info?.sourceId
    ? { label: "네이버 스마트스토어 이디씨드론몰 · 첨부 상품 상세 캡처", url: `https://smartstore.naver.com/edc3307/products/${info.sourceId}`, date: "2026-11-29" }
    : part ? { label: "사용자 제공 드론 가상부품 255종 자료 (예시)" }
    : { label: "네이버 스마트스토어 이디씨드론몰 · 제공 상품 목록 캡처", url: "https://smartstore.naver.com/edc3307/best?cp=1", date: "2026-11-27" };
  return {
    temporary, headline: model, subtitle: p.cat, desc,
    summary: `${p.name}은(는) ${purpose}입니다. ${temporary ? "가상 부품 자료를 바탕으로 한 예시 상품으로 실제 판매 규격이 아닙니다." : "상품명과 제공 자료에서 확인 가능한 정보만 안내합니다."}`,
    specs: [["상품번호", p.id], ["모델·등록명", model], ["분류", p.cat], ...(part ? [["예시 규격", part.spec] as Pair] : info?.specs ?? [])],
    features: [["등록 용도", purpose], ["구매 전 비교 항목", checks], ["구성 확인", "판매 단위·선택 옵션·동봉품을 확인한 뒤 구매해 주세요."]],
    faq: [[`${model}은(는) 어떤 상품인가요?`, `${purpose}입니다. ${temporary ? `가상 부품 자료의 예시 규격은 ${part?.spec ?? p.desc}입니다.` : "세부 사양은 아래 제품 사양과 출처를 확인해 주세요."}`],
      ...(info?.faq ?? []),
      ["제 기체에 바로 사용할 수 있나요?", `${checks}을 비교해야 합니다. 같은 모델명이거나 같은 분류여도 호환을 보장하지 않습니다.`],
      ["판매 구성과 배송 조건은 어떻게 확인하나요?", `${part ? "실제 판매 구성과 배송 조건은 미확인입니다." : `등록 배송 안내는 '${p.desc}'입니다.`} 옵션과 동봉품은 판매자에게 확인해 주세요. 가상 결제 합계에는 배송비가 반영되지 않습니다.`],
      ["이 사이트에서 실제 결제가 되나요?", "현재 구매하기는 가상 결제이며 실제 금액이 청구되지 않습니다. 실제 구매는 네이버 스마트스토어의 판매 조건을 확인해 주세요."]],
    cautions: [`설치·사용 전 ${checks}을 확인하세요.`, "전원을 분리한 상태에서 장착하고 제조사 설명서와 안전수칙을 따르세요.", ...(p.cat === "프로펠러" || p.cat === "추진" ? ["파손·변형된 프로펠러는 사용하지 마세요. 회전 방향을 확인하고 설정 작업 시 프로펠러를 분리하세요."] : [])],
    notice: info?.note ?? (temporary ? "가상 부품 자료의 예시입니다. 실제 제조사·판매 모델·구성·규격 확인이 필요합니다." : "정확한 치수·재질·구성품·보증 조건은 제공 자료만으로 확인되지 않아 임의로 표기하지 않습니다."),
    source, ...(info?.brand ? { brand: info.brand } : {}), showPropellerReference: id === "EDC-S03",
    gallery: info?.photo ? [{ url: info.photo.url, alt: info.photoAlt ?? model, caption: "첨부 스마트스토어 상품 사진 · 사진에 보이는 구성과 실제 판매 단위는 다를 수 있습니다." }] : [],
  };
}

// Do not advertise a real offer: checkout is simulated and live price overrides are client-loaded.
export function productStructuredData(p: Product, d: ProductDetail) {
  const url = `${SHOP_ORIGIN}/product/${p.id}`;
  return { "@context": "https://schema.org", "@graph": [
    { "@type": "Product", "@id": `${url}#product`, name: p.name, description: d.desc, sku: p.id, category: p.cat, url,
      ...(d.brand ? { brand: { "@type": "Brand", name: d.brand } } : {}),
      ...(d.source.url ? { isBasedOn: d.source.url } : {}),
      ...(d.source.date ? { dateModified: d.source.date } : {}),
      additionalProperty: d.specs.map(([name, value]) => ({ "@type": "PropertyValue", name, value })) },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "이디씨드론몰", item: SHOP_ORIGIN },
      { "@type": "ListItem", position: 2, name: p.name, item: url },
    ] },
  ] };
}
