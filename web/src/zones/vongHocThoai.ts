/**
 * Thoại thầy vùng (R-VONG-5, V-353): Thung Trúc = **Thanh Trúc tiên sinh** (`thanh-truc`) — xưng "ta", gọi "cháu" (R-NPC-11), tên chỉ
 * tiếng Việt (R-HUD-4). Tới khi có học đường tre + màn lớp thầy vùng (chờ concept / thiết kế): thoại gọn chỉ chào + "Hỏi chuyện" =
 * học đường đang dựng + **Sổ tiến độ HSK 1, HSK 2** (R-VONG-4) — chưa giảng, chưa thi (như Long Vương "sắp khai giảng").
 * Thuần — không three, không DOM.
 */
import type { Dialog } from './dialogs';
import type { KhoaLuu } from './lopHoc';
import { ngayNgan } from './lopHocView';
import { soTienDo, TEN_DAU_AN, type SoTienDo } from './vongHoc';

/** Mã NPC thầy Thung Trúc. */
export const THAY_THUNG_TRUC = 'thanh-truc';
export const TEN_THAY_THUNG_TRUC = 'Thanh Trúc tiên sinh';
/** Các cấp thầy Thung Trúc dạy (R-VONG-5). */
export const CAP_THUNG_TRUC: readonly number[] = [1, 2];
/** Mã câu Sổ tiến độ trong thoại (trang "Hỏi chuyện" — `LOI_GON[thanh-truc].hoiTu`). */
export const CAU_SO = 'so';

/** "HSK 1 · 12 / 500 từ đã gặp · 1 / 40 bài · 1 Ấn trúc · Thi lên cấp: chưa" (R-VONG-4). */
export function dongSoTienDo(s: SoTienDo): string {
  const thi = s.thi ? `đạt ${ngayNgan(s.thi.passDay)} (${s.thi.best} / 30)` : 'chưa';
  return `HSK ${s.cap} · ${s.gap} / ${s.tong} từ đã gặp · ${s.baiXong} / ${s.soBai} bài · ${s.dauAn} ${TEN_DAU_AN} · Thi lên cấp: ${thi}`;
}

/** Lời "Hỏi chuyện" của thầy: học đường đang dựng + Sổ tiến độ từng cấp. */
export function loiSoTienDo(k: KhoaLuu, daGap: ReadonlySet<string>): string {
  const dong = CAP_THUNG_TRUC.map((c) => `${dongSoTienDo(soTienDo(k, c, daGap))}.`);
  return ['Học đường tre còn đang dựng — dựng xong ta giảng cho cháu từ bài một.', 'Sổ của cháu:', ...dong].join(' ');
}

/** Thoại đầy đủ của thầy (thoại gọn R-NPC-2 tự rút: câu chào xoay vòng · "Hỏi chuyện" = câu [CAU_SO] · "Tạm biệt"). */
export function thayThungTrucDialog(soText = 'Học đường tre còn đang dựng — dựng xong ta giảng cho cháu từ bài một.'): Dialog {
  return {
    npc: THAY_THUNG_TRUC,
    name: TEN_THAY_THUNG_TRUC,
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Cháu đến rồi. Thung trúc này yên, hợp để học chữ.',
        choices: [
          { text: 'Sổ tiến độ', next: CAU_SO },
          { text: 'Tạm biệt', next: null },
        ],
      },
      { id: CAU_SO, text: soText, choices: [{ text: 'Tạm biệt', next: null }] },
    ],
  };
}
