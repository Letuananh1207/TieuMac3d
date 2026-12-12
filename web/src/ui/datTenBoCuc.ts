/**
 * Bước **Đặt tên đệ tử** của màn Chọn đệ tử + hộp xác nhận gộp (thiết kế 2026-12-12.9, `design/docs/screen_specs.md` "Đặt tên đệ tử",
 * R-NV-5…8, V-364) — phần **thuần**: số đo theo artboard `design/source/DatTen-*.dc.html` (dọc 390 × 844, ngang 844 × 390; bàn phím mở
 * = `DatTen-go-*`: chỉ phần trên bàn phím). DOM ở `chonDeTuTen.ts` / `oTen.ts`. Không DOM, không three.
 */
import { bien, nut, theDeTu, type Rect } from './chonDeTuBoCuc';

type Nut = { nut: Rect; chu: Rect };

/** Ô nhập giấy (9 lát `nhan.png`): khung, viền lát [doc, ngang] (≈ 27 % cao ô / × 1,35), cỡ chữ tên + đếm "n/12". */
export type BoCucO = { o: Rect; vien: readonly [number, number]; co: number; coDem: number };

export type BoCucTen = {
  /** vùng của artboard khớp vào vùng nhìn thấy thật (bàn phím mở: chỉ phần trên bàn phím) */
  an: Rect;
  /** biển "Chọn đệ tử" / "Đặt tên đệ tử" + băng "Con tên là gì?"; `null` = ẩn (ngang khi bàn phím mở) */
  bien: { bien: Rect; chu: Rect; phu: Rect } | null;
  coBien: number;
  coPhu: number;
  /** đệ tử đã chọn: thẻ (null = không thẻ), bệ ngọc, hình, nhãn "Đệ tử nữ" (null = không nhãn); `null` = ẩn */
  deTu: { the: Rect | null; be: Rect; nv: Rect; nhan: Rect | null; coNhan: number } | null;
  /** "Con tên là gì?" chữ trắng trên ô (ngang khi bàn phím mở) */
  hoiGo: { r: Rect; co: number } | null;
  o: BoCucO;
  /** dòng nhắc "Đặt biệt danh…" (cùng chỗ dải lỗi) */
  nhac: { r: Rect; co: number; trai: boolean };
  /** dải lỗi giấy cao 30, chữ son */
  loi: { r: Rect; vien: readonly [number, number]; co: number };
  goiY: Nut & { co: number };
  /** `null` = không "Quay lại" (bàn phím mở) */
  quayLai: (Nut & { co: number }) | null;
  xong: Nut & { co: number };
  /** người chơi cũ: không "Quay lại", "Xong" dời giữa phải / giữa */
  xongCu: Nut & { co: number };
};

const rect = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });
const nutTrai = (x: number, y: number, w: number, co: number): Nut & { co: number } => ({ ...nut(x + w / 2, y, w), co });

/** Ngang, bàn phím đóng (`DatTen-trong-ngang`, `-loi-`, `-dai-`, `-xac-nhan-`, `-cu-ngang`). */
const TEN_NGANG: BoCucTen = (() => {
  const t = theDeTu(187.35, 112, 116);
  return {
    an: { x: 47, y: 0, w: 844 - 94, h: 390 - 21 },
    bien: bien(422, 8, 264),
    coBien: 21,
    coPhu: 10.5,
    deTu: { the: t.theChon, be: t.beChon, nv: t.nv, nhan: t.nhan, coNhan: 12 },
    hoiGo: null,
    o: { o: rect(352, 136, 300, 54), vien: [14.6, 19.7], co: 17, coDem: 11.6 },
    nhac: { r: rect(352, 198, 300, 22), co: 10.5, trai: true },
    loi: { r: rect(352, 198, 300, 30), vien: [9, 12.2], co: 11.5 },
    goiY: nutTrai(664, 143.5, 124, 12.5),
    quayLai: nutTrai(462, 284, 116, 13),
    xong: nutTrai(596, 276, 176, 16),
    xongCu: nutTrai(560, 276, 176, 16),
  };
})();

/** Dọc, bàn phím đóng (`DatTen-trong-doc`, …). */
const TEN_DOC: BoCucTen = (() => {
  const t = theDeTu(115, 183.9, 160);
  return {
    an: { x: 0, y: 47, w: 390, h: 844 - 47 - 34 },
    bien: bien(195, 52, 300),
    coBien: 24,
    coPhu: 11.5,
    deTu: { the: t.theChon, be: t.beChon, nv: t.nv, nhan: null, coNhan: 0 },
    hoiGo: null,
    o: { o: rect(36, 492, 318, 58), vien: [15.7, 21.1], co: 18, coDem: 12.2 },
    nhac: { r: rect(36, 558, 318, 24), co: 12, trai: false },
    loi: { r: rect(36, 558, 318, 30), vien: [9, 12.2], co: 11.5 },
    goiY: nutTrai(122, 598, 146, 14),
    quayLai: nutTrai(36, 696, 136, 15),
    xong: nutTrai(184, 686, 170, 19),
    xongCu: nutTrai(77, 684, 236, 20),
  };
})();

/** Ngang, bàn phím mở ≈ 215 (`DatTen-go-ngang`): một hàng ô + Gợi ý + Xong, biển + đệ tử ẩn. */
const GO_NGANG: BoCucTen = {
  an: { x: 47, y: 0, w: 844 - 94, h: 175 },
  bien: null,
  coBien: 21,
  coPhu: 10.5,
  deTu: null,
  hoiGo: { r: rect(60, 58, 380, 22), co: 13 },
  o: { o: rect(60, 92, 380, 52), vien: [14, 19], co: 17, coDem: 11.6 },
  nhac: { r: rect(60, 147, 380, 20), co: 10, trai: true },
  loi: { r: rect(60, 145, 380, 28), vien: [8.4, 11.4], co: 11 },
  goiY: nutTrai(452, 98, 124, 12.5),
  quayLai: null,
  xong: nutTrai(590, 89, 176, 16),
  xongCu: nutTrai(590, 89, 176, 16),
};

/** Dọc, bàn phím mở ≈ 300 (`DatTen-go-doc`): biển + đệ tử nhỏ trên bệ, ô, Gợi ý + Xong một hàng. */
const GO_DOC: BoCucTen = {
  an: { x: 0, y: 47, w: 390, h: 544 - 47 },
  bien: bien(195, 52, 300),
  coBien: 24,
  coPhu: 11.5,
  deTu: { the: null, be: rect(147.5, 292, 95, 60.5), nv: rect(160, 186, 70, 120), nhan: null, coNhan: 0 },
  hoiGo: null,
  o: { o: rect(36, 372, 318, 56), vien: [15.1, 20.4], co: 18, coDem: 12.2 },
  nhac: { r: rect(36, 432, 318, 20), co: 11, trai: false },
  loi: { r: rect(36, 432, 318, 30), vien: [9, 12.2], co: 11.5 },
  goiY: nutTrai(36, 466, 146, 14),
  quayLai: null,
  xong: nutTrai(196, 458, 158, 18),
  xongCu: nutTrai(196, 458, 158, 18),
};

export function boCucTen(kieu: 'doc' | 'ngang', banPhim: boolean): BoCucTen {
  if (kieu === 'ngang') return banPhim ? GO_NGANG : TEN_NGANG;
  return banPhim ? GO_DOC : TEN_DOC;
}

/** Hộp xác nhận gộp (`DatTen-xac-nhan-*`, `-cu-xac-nhan-*`): khung `the.png`, biển "Nhập môn", đệ tử, câu hỏi, 2 dòng ghi, hai nút. */
export type BoCucHopTen = {
  hop: Rect;
  bien: Rect;
  chuBien: Rect;
  coBien: number;
  nv: Rect;
  hoi: Rect;
  coHoi: number;
  ghi1: Rect;
  ghi2: Rect;
  coGhi: number;
  quayLai: Nut & { co: number };
  chon: Nut & { co: number };
};

export function hopTen(kieu: 'doc' | 'ngang', cu: boolean): BoCucHopTen {
  const d = cu ? 2 : 0; // hộp người chơi cũ: câu hỏi dời xuống 2
  if (kieu === 'ngang') {
    const b = bien(422, 4.1, 196.1);
    return {
      hop: rect(308, 42.8, 228, 324.4),
      bien: b.bien,
      chuBien: b.chu,
      coBien: 19,
      nv: rect(389.5, 88, 65, 111.5),
      hoi: rect(308, 204 + d, 228, 30),
      coHoi: cu ? 17 : 16.5,
      ghi1: rect(308, 234 + d, 228, 18),
      ghi2: rect(308, 251 + d, 228, 18),
      coGhi: 11,
      quayLai: nutTrai(327.4, 289, 91.2, 13),
      chon: nutTrai(425.4, 289, 91.2, 14),
    };
  }
  const b = bien(195, 192, 232.2);
  return {
    hop: rect(60, 237.9, 270, 384.1),
    bien: b.bien,
    chuBien: b.chu,
    coBien: 22,
    nv: rect(156, 290, 78, 133.8),
    hoi: rect(60, 432 + d, 270, 34),
    coHoi: cu ? 20 : 19,
    ghi1: rect(60, 466 + d, 270, 20),
    ghi2: rect(60, 486 + d, 270, 20),
    coGhi: 12.5,
    quayLai: nutTrai(80, 528, 108, 15),
    chon: nutTrai(202, 528, 108, 16),
  };
}

/** Bàn phím ảo đang mở: vùng nhìn thấy ([cao] — `visualViewport`) thấp hơn 80 % chiều cao lúc chưa gõ ([caoDu]). */
export function banPhimMo(cao: number, caoDu: number): boolean {
  return caoDu > 0 && cao < caoDu * 0.8;
}

/** Vùng an toàn [an] cắt theo vùng nhìn thấy (bàn phím ảo che phần dưới — `visualViewport` top / cao). */
export function catVungThay(an: Rect, top: number, cao: number): Rect {
  const y = Math.max(an.y, top);
  const day = Math.min(an.y + an.h, top + cao);
  return { x: an.x, y, w: an.w, h: Math.max(1, day - y) };
}
