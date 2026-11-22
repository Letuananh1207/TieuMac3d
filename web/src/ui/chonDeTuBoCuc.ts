/**
 * Màn Chọn đệ tử Nam / Nữ (thiết kế 2026-11-22.37, `design/docs/screen_specs.md` "Chọn đệ tử Nam / Nữ", R-NV-1/2) — phần **thuần**:
 * trạng thái màn (chọn · hộp xác nhận · đang vào) và bố cục theo artboard `design/source/ChonDeTu-*.dc.html` (dọc 390 × 844, ngang
 * 844 × 390; số đo khung, tỉ lệ ảnh cắt từ `design/icons/chon-de-tu/`). DOM ở `chonDeTu.ts`. Không DOM, không three.
 */
import type { Gender } from '../zones/gioiTinh';

// ---- trạng thái ----

/** `chon` = bên đang chọn (chưa lưu); `hop` = hộp xác nhận đang mở; `vao` = đã bấm "Chọn" (màn tải, không quay lại được). */
export type ManChon = { readonly chon: Gender | null; readonly hop: boolean; readonly vao: boolean };

export type HanhDong = { loai: 'chon'; gioi: Gender } | { loai: 'vao-hoc-xa' } | { loai: 'quay-lai' } | { loai: 'xac-nhan' };

export const MAN_DAU: ManChon = { chon: null, hop: false, vao: false };

/**
 * Bước trạng thái (R-NV-1): chạm một bên → chọn bên đó (chạm bên kia = đổi, chưa lưu); "Vào Học Xá" chỉ khi đã chọn → hộp xác nhận;
 * "Quay lại" → về màn chọn, giữ bên đã chọn; "Chọn" → đang vào. Không có bước đóng / bỏ qua.
 */
export function buoc(s: ManChon, a: HanhDong): ManChon {
  if (s.vao) return s;
  switch (a.loai) {
    case 'chon':
      return s.hop ? s : { ...s, chon: a.gioi };
    case 'vao-hoc-xa':
      return s.chon && !s.hop ? { ...s, hop: true } : s;
    case 'quay-lai':
      return s.hop ? { ...s, hop: false } : s;
    case 'xac-nhan':
      return s.hop && s.chon ? { ...s, hop: false, vao: true } : s;
  }
}

// ---- bố cục (đơn vị px của artboard) ----

export type Rect = { x: number; y: number; w: number; h: number };
export type KieuMan = 'doc' | 'ngang';

/** Tỉ lệ cao / rộng của đồ hoạ cắt từ mẫu (`icons/chon-de-tu/`, đặc tả). */
export const TI = {
  the: 828 / 582,
  theChon: 907 / 656,
  be: 290 / 569,
  beChon: 385 / 605,
  nhan: 165 / 449,
  nut: 1 / 3.08,
  bien: 1 / 2.985,
  /** nhân vật rộng / cao */
  nv: 0.583,
} as const;

/** Một thẻ đệ tử (thẻ + bệ + hình + nhãn + huy hiệu) khi thẻ thường rộng [w], góc trên trái (x, y). */
export function theDeTu(x: number, y: number, w: number): {
  the: Rect; theChon: Rect; be: Rect; beChon: Rect; nv: Rect; nhan: Rect; dau: Rect; coTen: number;
} {
  const th = w * TI.the;
  const the = { x, y, w, h: th };
  // bản chọn to hơn 1,127 × 1,095, đặt giữa thẻ thường, lệch lên 55 % phần dư
  const tcw = w * 1.127;
  const tch = th * 1.095;
  const theChon = { x: x + (w - tcw) / 2, y: y - (tch - th) * 0.55, w: tcw, h: tch };
  // bệ rộng = thẻ, đỉnh bệ = đáy thẻ − 28 % cao bệ; bệ ngọc 1,063 lần, canh đáy
  const bh = w * TI.be;
  const be = { x, y: y + th - 0.28 * bh, w, h: bh };
  const bcw = w * 1.063;
  const bch = bcw * TI.beChon;
  const beChon = { x: x + (w - bcw) / 2, y: be.y + bh - bch, w: bcw, h: bch };
  // nhân vật cao 0,9 thẻ, chân ở 32 % cao bệ
  const nh = 0.9 * th;
  const nw = nh * TI.nv;
  const nv = { x: x + (w - nw) / 2, y: be.y + 0.32 * bh - nh, w: nw, h: nh };
  // nhãn tên rộng 74 % thẻ, ngay dưới bệ (+4)
  const lw = 0.74 * w;
  const lh = lw * TI.nhan;
  const nhan = { x: x + (w - lw) / 2, y: be.y + bh + 4, w: lw, h: lh };
  // huy hiệu tích: 27 % rộng thẻ, góc trên phải, lố ra ngoài 8,125 % rộng
  const dw = 0.27 * w;
  const dau = { x: x + w + 0.08125 * w - dw, y: y - 0.08125 * w, w: dw, h: dw };
  return { the, theChon, be, beChon, nv, nhan, dau, coTen: Math.round(lh * 0.42) };
}

/** Biển tiêu đề rộng [w] tâm [cx], đỉnh [y]: biển, vùng chữ chính (62 % trên), băng giấy dưới. */
export function bien(cx: number, y: number, w: number): { bien: Rect; chu: Rect; phu: Rect } {
  const h = w * TI.bien;
  const x = cx - w / 2;
  return {
    bien: { x, y, w, h },
    chu: { x, y: y + (4 * w) / 300, w, h: 0.62 * h },
    phu: { x: x + 0.26 * w, y: y + 0.7104 * h, w: 0.48 * w, h: 0.22 * h },
  };
}

/** Nút ngọc / đá rộng [w] tâm [cx], đỉnh [y]; chữ nhích lên 3 % cao (như mẫu). */
export function nut(cx: number, y: number, w: number): { nut: Rect; chu: Rect } {
  const h = w * TI.nut;
  return { nut: { x: cx - w / 2, y, w, h }, chu: { x: cx - w / 2, y: y - 0.03 * h, w, h } };
}

/** Hộp xác nhận: khung `the.png` rộng [w] tâm [cx], đỉnh [y]. */
export function hopXacNhan(cx: number, y: number, w: number): {
  hop: Rect; bien: Rect; chuBien: Rect; nv: Rect; hoi: Rect; ghi: Rect; quayLai: { nut: Rect; chu: Rect }; chon: { nut: Rect; chu: Rect };
} {
  const h = w * TI.the;
  const hop = { x: cx - w / 2, y, w, h };
  const bw = 0.86 * w;
  const bh = bw * TI.bien;
  const bTop = y - 0.59 * bh;
  const nh = 0.4 * h;
  const nw = nh * TI.nv;
  const hoi = { x: hop.x, y: y + 0.6 * h, w, h: 0.09 * h };
  const nutW = 0.4 * w;
  const khe = 0.015 * w;
  const nutY = y + 0.78 * h;
  return {
    hop,
    bien: { x: cx - bw / 2, y: bTop, w: bw, h: bh },
    chuBien: { x: cx - bw / 2, y: bTop + (4 * bw) / 300, w: bw, h: 0.62 * bh },
    nv: { x: cx - nw / 2, y: y + 0.16 * h, w: nw, h: nh },
    hoi,
    ghi: { x: hop.x, y: hoi.y + hoi.h, w, h: 0.06 * h },
    quayLai: nut(cx - khe - nutW / 2, nutY, nutW),
    chon: nut(cx + khe + nutW / 2, nutY, nutW),
  };
}

/** Màn tải sau khi chọn: biển nơi đến, đệ tử trên bệ ngọc, thanh tiến trình trong nhãn giấy. */
export type BoCucVao = { bien: Rect; chu: Rect; phu: Rect; beChon: Rect; nv: Rect; khung: Rect; ray: Rect; so: Rect };

export type BoCuc = {
  kieu: KieuMan;
  W: number;
  H: number;
  /** vùng an toàn của artboard (màn mẫu có tai thỏ) — khớp vào vùng an toàn thật */
  an: Rect;
  bien: { bien: Rect; chu: Rect; phu: Rect };
  coBien: number;
  coPhu: number;
  nam: ReturnType<typeof theDeTu>;
  nu: ReturnType<typeof theDeTu>;
  vao: { nut: Rect; chu: Rect };
  coNut: number;
  ghi: Rect;
  coGhi: number;
  hop: ReturnType<typeof hopXacNhan>;
  coHop: { bien: number; hoi: number; ghi: number; quayLai: number; chon: number };
  manVao: BoCucVao;
  coVao: { bien: number; phu: number; so: number };
};

/** Thanh tiến trình trong nhãn giấy rộng [w], tâm [cx], đỉnh [y] (mẫu: nhãn 240 → ray 196 × 12 giữa nhãn). */
function khungTai(cx: number, y: number, w: number): { khung: Rect; ray: Rect; so: Rect } {
  const h = w * TI.nhan;
  const rw = (196 / 240) * w;
  const rh = (12 / 240) * w;
  return {
    khung: { x: cx - w / 2, y, w, h },
    ray: { x: cx - rw / 2, y: y + h / 2 - rh / 2, w: rw, h: rh },
    so: { x: cx - w / 2, y: y + h + 4, w, h: 22 },
  };
}

function manVao(cx: number, bienY: number, bienW: number, beY: number, beW: number, nvH: number, khungY: number, khungW: number, khungCx = cx): BoCucVao {
  const b = bien(cx, bienY, bienW);
  const bh = beW * TI.beChon;
  const beChon = { x: cx - beW / 2, y: beY, w: beW, h: bh };
  const nw = nvH * TI.nv;
  // chân ở 55 % cao bệ ngọc (mẫu `ChonDeTu-vao-doc`)
  const nv = { x: cx - nw / 2, y: beY + 0.55 * bh - nvH, w: nw, h: nvH };
  return { ...b, beChon, nv, ...khungTai(khungCx, khungY, khungW) };
}

/** Bố cục dọc 390 × 844 (`ChonDeTu-doc`, `-chon-doc`, `-xac-nhan-doc`, `-vao-doc`). */
export const DOC: BoCuc = {
  kieu: 'doc',
  W: 390,
  H: 844,
  an: { x: 0, y: 47, w: 390, h: 844 - 47 - 34 },
  bien: bien(195, 52, 300),
  coBien: 24,
  coPhu: 11.5,
  nam: theDeTu(22, 226, 160),
  nu: theDeTu(208, 226, 160),
  vao: nut(195, 604, 236),
  coNut: 20,
  ghi: { x: 20, y: 690, w: 350, h: 24 },
  coGhi: 12.5,
  hop: hopXacNhan(195, 237.9, 270),
  coHop: { bien: 19, hoi: 20, ghi: 14, quayLai: 16, chon: 17 },
  manVao: manVao(195, 120, 300, 470, 202, 250, 640, 240),
  coVao: { bien: 22, phu: 11.5, so: 12.5 },
};

/**
 * Bố cục ngang 844 × 390 (`ChonDeTu-ngang`, `-chon-ngang`, `-xac-nhan-ngang`). Màn tải ngang không có artboard — tự suy: biển như màn
 * chọn, đệ tử trên bệ ngọc giữa màn, thanh tiến trình ở chỗ nút "Vào Học Xá".
 */
export const NGANG: BoCuc = {
  kieu: 'ngang',
  W: 844,
  H: 390,
  an: { x: 47, y: 0, w: 844 - 94, h: 390 - 21 },
  bien: bien(422, 8, 264),
  coBien: 21,
  coPhu: 10.5,
  nam: theDeTu(290, 112, 116),
  nu: theDeTu(438, 112, 116),
  vao: nut(694, 280, 176),
  coNut: 16,
  ghi: { x: 586, y: 338, w: 220, h: 22 },
  coGhi: 10.5,
  hop: hopXacNhan(422, 42.8, 228),
  coHop: { bien: 19, hoi: 17, ghi: 11, quayLai: 13, chon: 14 },
  manVao: manVao(422, 8, 264, 240, 150, 190, 262, 176, 694),
  coVao: { bien: 19, phu: 10.5, so: 10.5 },
};

export function kieuMan(w: number, h: number): KieuMan {
  return w > h ? 'ngang' : 'doc';
}

/**
 * Khớp artboard vào màn thật: vùng an toàn của mẫu ([b].an) vừa khít vùng an toàn thật [an] (giữ tỉ lệ, canh giữa). Trả hệ số [k] và
 * độ dời của gốc artboard — `transform: translate(dx, dy) scale(k)`.
 */
export function khop(b: BoCuc, an: Rect): { k: number; dx: number; dy: number } {
  const k = Math.min(an.w / b.an.w, an.h / b.an.h);
  return { k, dx: an.x + (an.w - b.an.w * k) / 2 - b.an.x * k, dy: an.y + (an.h - b.an.h * k) / 2 - b.an.y * k };
}
