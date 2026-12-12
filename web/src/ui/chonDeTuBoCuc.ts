/**
 * Màn Chọn đệ tử Nam / Nữ (thiết kế 2026-11-22.37, `design/docs/screen_specs.md` "Chọn đệ tử Nam / Nữ", R-NV-1/2) — phần **thuần**:
 * trạng thái màn (chọn giới · bước Đặt tên · hộp xác nhận gộp · đang vào — V-364, bố cục bước tên ở `datTenBoCuc.ts`) và bố cục theo artboard `design/source/ChonDeTu-*.dc.html` (dọc 390 × 844, ngang
 * 844 × 390; số đo khung, tỉ lệ ảnh cắt từ `design/icons/chon-de-tu/`). DOM ở `chonDeTu.ts`. Không DOM, không three.
 */
import type { Gender } from '../zones/gioiTinh';

// ---- trạng thái ----

/**
 * `chon` = giới đang chọn (chưa lưu); `buoc` = bước chọn giới / bước Đặt tên (V-364); `hop` = hộp xác nhận gộp đang mở; `vao` = đã bấm
 * "Chọn" (màn tải, không quay lại được); `cu` = người chơi cũ (đã có giới, chưa có tên — R-NV-8): chỉ bước tên, không "Quay lại" ở bước tên.
 */
export type ManChon = {
  readonly chon: Gender | null;
  readonly buoc: 'gioi' | 'ten';
  readonly hop: boolean;
  readonly vao: boolean;
  readonly cu: boolean;
};

export type HanhDong =
  | { loai: 'chon'; gioi: Gender }
  | { loai: 'vao-hoc-xa' }
  | { loai: 'quay-lai' }
  /** "Xong" ở bước tên; [ok] = tên hợp lệ (R-NV-6) — lỗi thì màn báo dưới ô, không mở hộp */
  | { loai: 'xong'; ok: boolean }
  | { loai: 'xac-nhan' };

export const MAN_DAU: ManChon = { chon: null, buoc: 'gioi', hop: false, vao: false, cu: false };

/** Người chơi cũ có giới [gioi], chưa có tên (R-NV-8): vào thẳng bước tên. */
export function manCu(gioi: Gender): ManChon {
  return { chon: gioi, buoc: 'ten', hop: false, vao: false, cu: true };
}

/**
 * Bước trạng thái (R-NV-1, R-NV-5): chạm một bên → chọn bên đó (chạm bên kia = đổi, chưa lưu); "Vào Học Xá" chỉ khi đã chọn → bước
 * Đặt tên; "Xong" với tên hợp lệ → hộp xác nhận gộp; "Quay lại" → hộp về bước tên (giữ chữ), bước tên về chọn giới (giữ bên đã chọn —
 * người chơi cũ không có); "Chọn" → đang vào. Không có bước đóng / bỏ qua.
 */
export function buoc(s: ManChon, a: HanhDong): ManChon {
  if (s.vao) return s;
  switch (a.loai) {
    case 'chon':
      return s.hop || s.buoc !== 'gioi' ? s : { ...s, chon: a.gioi };
    case 'vao-hoc-xa':
      return s.chon && s.buoc === 'gioi' ? { ...s, buoc: 'ten' } : s;
    case 'xong':
      return a.ok && s.buoc === 'ten' && !s.hop ? { ...s, hop: true } : s;
    case 'quay-lai':
      if (s.hop) return { ...s, hop: false };
      return s.buoc === 'ten' && !s.cu ? { ...s, buoc: 'gioi' } : s;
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
export function khop(b: { an: Rect }, an: Rect): { k: number; dx: number; dy: number } {
  const k = Math.min(an.w / b.an.w, an.h / b.an.h);
  return { k, dx: an.x + (an.w - b.an.w * k) / 2 - b.an.x * k, dy: an.y + (an.h - b.an.h * k) / 2 - b.an.y * k };
}
