/**
 * Bộ thủ — nội dung học của khoá Bộ thủ ở Học Đường (V-261 B, R-TU-1, R-LOP-3): 214 bộ Khang Hi (`duLieu.ts`) đọc thành đối
 * tượng, tra theo mã, vùng tô phấn vàng của bộ trong chữ ví dụ (thiết kế 2026-11-24.1 `LopBoThu-giang-*`), và **dạng "từ"** của
 * một bộ (`tuCuaBo`) để buổi giảng / câu hỏi / bài kiểm tra của lớp dùng chung khung với từ vựng. Thuần — không three, không DOM.
 */
import type { Tu } from '../tuVung/tu';
import { BO_ROWS } from './duLieu';

/** Vị trí bộ trong chữ ví dụ (xem đầu `duLieu.ts`). */
export type ViTriBo = 'l' | 'r' | 't' | 'b' | 'c' | 'v' | 'tl' | 'tr' | 'bl' | 'o' | 'k';

export interface ViDuBo {
  han: string;
  vi: ViTriBo;
  pinyin: string;
  nghia: string;
}

export interface BoThu {
  /** mã ASCII theo Hán Việt (`thuy`) — tiến độ `hanh-trinh.bo-thu` */
  id: string;
  /** số thứ tự Khang Hi 1…214 */
  so: number;
  /** dạng hiện to (giản thể khi có: 门 马 车…) */
  goc: string;
  /** biến thể khi đứng trong chữ (氵 扌 讠…) */
  bien: string[];
  /** số nét của dạng hiện */
  net: number;
  /** âm Hán Việt, chữ thường ("thuỷ") */
  hv: string;
  nghia: string;
  /** pinyin của bộ */
  pinyin: string;
  /** tên gọi tiếng Trung (三点水 · sān diǎn shuǐ); bộ không có tên riêng → chính bộ + pinyin */
  ten: { han: string; pinyin: string };
  viDu: ViDuBo[];
}

const VI_TRI: readonly ViTriBo[] = ['l', 'r', 't', 'b', 'c', 'v', 'tl', 'tr', 'bl', 'o', 'k'];

function viDu(s: string): ViDuBo[] {
  if (!s) return [];
  return s.split('|').map((x) => {
    const [han, vi, pinyin, nghia] = x.split(':');
    if (!VI_TRI.includes(vi as ViTriBo)) throw new Error(`vị trí bộ lạ: ${x}`);
    return { han, vi: vi as ViTriBo, pinyin, nghia };
  });
}

/** 214 bộ theo số thứ tự Khang Hi. */
export const BO_THU: readonly BoThu[] = BO_ROWS.map(([id, goc, bien, net, hv, nghia, pinyin, ten, vd], i) => {
  const [th, tp] = ten ? ten.split(':') : [goc, pinyin];
  return { id, so: i + 1, goc, bien: bien ? bien.split(' ') : [], net, hv, nghia, pinyin, ten: { han: th, pinyin: tp }, viDu: viDu(vd) };
});

const BY_ID = new Map(BO_THU.map((b) => [b.id, b]));

export const boTheoMa = (id: string): BoThu | undefined => BY_ID.get(id);

/** Tên Hán Việt viết hoa chữ đầu ("Thuỷ", "Nhân đi") — trên bảng / ô đáp án. */
export const tenHanViet = (b: Pick<BoThu, 'hv'>): string => b.hv.charAt(0).toUpperCase() + b.hv.slice(1);

/** Dạng bộ khi đứng trong chữ: biến thể đầu nếu có, không thì dạng hiện (câu "Chữ … có bộ nào?"). */
export const dangTrongChu = (b: Pick<BoThu, 'bien' | 'goc'>): string => b.bien[0] ?? b.goc;

/**
 * Vùng tô phấn vàng của bộ trong chữ ví dụ: các hình chữ nhật [x0, y0, x1, y1] theo phần ô chữ (0…1) — hợp lại thành vùng cắt
 * (thiết kế: lớp chữ vàng chồng cắt `clip-path`, bộ bên trái ~ 34 %).
 */
export const VUNG_TO: Readonly<Record<ViTriBo, readonly (readonly [number, number, number, number])[]>> = {
  l: [[0, 0, 0.36, 1]],
  r: [[0.56, 0, 1, 1]],
  t: [[0, 0, 1, 0.42]],
  b: [[0, 0.55, 1, 1]],
  c: [[0, 0, 1, 1]],
  v: [[0.4, 0, 0.6, 1]],
  tl: [
    [0, 0, 1, 0.3],
    [0, 0, 0.3, 1],
  ],
  tr: [
    [0, 0, 1, 0.3],
    [0.68, 0, 1, 1],
  ],
  bl: [
    [0, 0, 0.36, 1],
    [0, 0.74, 1, 1],
  ],
  o: [
    [0, 0, 1, 0.24],
    [0, 0, 0.22, 1],
    [0.78, 0, 1, 1],
  ],
  k: [
    [0, 0, 1, 0.2],
    [0, 0, 0.24, 1],
    [0, 0.8, 1, 1],
  ],
};

/** Một bộ ở dạng "từ" của lớp học (buổi giảng, câu hỏi, bài kiểm tra) + dữ liệu bộ (`bo`). */
export type TuBo = Tu & { bo: BoThu };

export const laBo = (t: Tu): t is TuBo => 'bo' in t && !!(t as TuBo).bo;

const VI_DU_TRONG = { han: '', pinyin: '', meaning: '' };

/**
 * Dạng "từ" của bộ [b] trong buổi [bai]: mã = mã bộ, chữ = dạng hiện, pinyin = pinyin bộ, nghĩa = nghĩa bộ, "câu ví dụ" = chữ
 * ví dụ đầu (chỉ để đo nhịp). Không có âm (âm Trung tên bộ chưa tạo — R-AM-6), cấp 0, không thanh.
 */
export function tuCuaBo(b: BoThu, bai = ''): TuBo {
  const v = b.viDu[0];
  return {
    id: b.id,
    han: b.goc,
    pinyin: b.pinyin,
    thanh: [],
    meaning: b.nghia,
    example: v ? { han: v.han, pinyin: v.pinyin, meaning: v.nghia } : VI_DU_TRONG,
    cap: 0,
    bai,
    am: false,
    amCau: false,
    bo: b,
  };
}

/** Mọi bộ ở dạng "từ" (bể nhiễu câu hỏi bộ thủ — R-TU-2). */
export const TU_BO: readonly TuBo[] = BO_THU.map((b) => tuCuaBo(b));
