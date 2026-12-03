/**
 * Trò Long Cung ôn giáo trình 《新HSK教程4》 theo bài (V-324 — R-TRO-2/3/4): từ của một bài, chọn từ cho ván (12 lượt, chỉ từ của bài,
 * từ chưa hỏi trước, không lặp, không ôn lại từ sai), sao theo % đúng lần đầu. Thuần, không DOM.
 */
import { GIAO_TRINH_HSK4, THIEU, type BaiGiaoTrinh } from '../../zones/giaoTrinh/hskK4';
import { hanCuaMa } from '../../zones/sach/word';
import { coAmCau, coAmTu } from '../../zones/tuVung/am';
import { thanhCua } from '../../zones/tuVung/thanh';
import type { Cap, Tu } from '../../zones/tuVung/tu';
import { xao } from './de';

/** Số lượt mỗi ván (R-TRO-4). */
export const LUOT_VAN = 12;
/** Dây ngọc thành câu: số câu mỗi ván (R-TRO-11). */
export const CAU_DAY_NGOC = 8;
/** Số bài giáo trình. */
export const SO_BAI = GIAO_TRINH_HSK4.length;
/** Số bài mỗi trang màn chọn bài (4A / 4B — R-TRO-3). */
export const BAI_MOI_TRANG = 10;

/** Bài [so] (bắt đầu 1). */
export const baiSo = (so: number): BaiGiaoTrinh | undefined => GIAO_TRINH_HSK4[so - 1];

/** Từ dựng tạm cho mục `THIEU` (chưa có trong sổ): chữ + pinyin + nghĩa ngắn của danh mục, chưa có câu ví dụ. */
function tuThieu(id: string): Tu | undefined {
  const t = THIEU[id];
  if (!t) return undefined;
  return {
    id,
    han: hanCuaMa(id),
    pinyin: t.pinyin,
    thanh: thanhCua(t.pinyin) ?? [],
    meaning: t.nghia,
    example: { han: '', pinyin: '', meaning: '' },
    cap: (t.cap ?? 7) as Cap,
    bai: '',
    am: coAmTu(id),
    amCau: coAmCau(id),
  };
}

/** Từ của bài [b] theo thứ tự danh mục (R-TRO-2): mục sổ tra bằng [tra], mục `THIEU` dựng tạm; mã không tra được bỏ. */
export function tuCuaBaiGT(b: BaiGiaoTrinh, tra: (id: string) => Tu | undefined): Tu[] {
  return b.tu.map((id) => tra(id) ?? tuThieu(id)).filter((t): t is Tu => !!t);
}

/**
 * Từ của một ván (R-TRO-4): chỉ từ trong [tu] (từ của bài) thoả [dung]; từ **chưa hỏi** ([daHoi]) xáo trước, rồi từ đã hỏi xáo; lấy
 * [so] từ khác nhau (không lặp, không ưu tiên / lặp lại từ sai).
 */
export function chonTuVan(tu: readonly Tu[], daHoi: ReadonlySet<string>, rand: () => number, so = LUOT_VAN, dung: (t: Tu) => boolean = () => true): Tu[] {
  const ok = tu.filter(dung);
  return [...xao(ok.filter((t) => !daHoi.has(t.id)), rand), ...xao(ok.filter((t) => daHoi.has(t.id)), rand)].slice(0, so);
}

/** Sao theo % đúng lần đầu (R-TRO-4): ≥ 90 % ★★★ · ≥ 70 % ★★ · ≥ 50 % ★ · còn lại 0. */
export function saoTheoTiLe(dungLanDau: number, tong: number): number {
  if (tong <= 0) return 0;
  const p = dungLanDau / tong;
  return p >= 0.9 ? 3 : p >= 0.7 ? 2 : p >= 0.5 ? 1 : 0;
}

/** Bài "Tiểu Mặc đứng" (R-TRO-3): bài chơi gần nhất, chưa có → bài 1. */
export const baiDung = (ganNhat: number | null | undefined): number => (ganNhat && ganNhat >= 1 && ganNhat <= SO_BAI ? ganNhat : 1);
