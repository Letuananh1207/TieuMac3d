/**
 * Thoại thầy vùng (R-VONG-5, V-353): thầy HSK 1–2 = **Lão Trúc** (`thanh-truc`) ở gian bên Học Đường trong học viện (V-360 —
 * vùng Thung Trúc bỏ) — xưng "ta", gọi "cháu" (R-NPC-11), tên chỉ tiếng Việt (R-HUD-4). Thoại gọn: chào + "Vào lớp" (thêm lúc mở —
 * `web/src/vongHoc.ts`) + "Hỏi chuyện" = **Sổ tiến độ HSK 1, HSK 2** (R-VONG-4).
 * Thuần — không three, không DOM.
 */
import type { Dialog } from './dialogs';
import type { KhoaLuu } from './lopHoc';
import { ngayNgan } from './lopHocView';
import { soTienDo, TEN_DAU_AN, type SoTienDo } from './vongHoc';

/** Mã NPC thầy HSK 1–2 (Lão Trúc — tên mã giữ từ thời Thung Trúc). */
export const THAY_THUNG_TRUC = 'thanh-truc';
export const TEN_THAY_THUNG_TRUC = 'Lão Trúc';
/** Các cấp Lão Trúc dạy (R-VONG-5). */
export const CAP_THUNG_TRUC: readonly number[] = [1, 2];
/** Mã câu Sổ tiến độ trong thoại (trang "Hỏi chuyện" — `LOI_GON[thanh-truc].hoiTu`). */
export const CAU_SO = 'so';
/** Lời mời học (đầu câu Sổ tiến độ). */
const LOI_MOI = 'Muốn học thì "Vào lớp" — ta giảng cho cháu từ bài một.';

/** "HSK 1 · 12 / 500 từ đã gặp · 1 / 40 bài · 1 Ấn trúc · Thi lên cấp: chưa" (R-VONG-4). */
export function dongSoTienDo(s: SoTienDo): string {
  const thi = s.thi ? `đạt ${ngayNgan(s.thi.passDay)} (${s.thi.best} / 30)` : 'chưa';
  return `HSK ${s.cap} · ${s.gap} / ${s.tong} từ đã gặp · ${s.baiXong} / ${s.soBai} bài · ${s.dauAn} ${TEN_DAU_AN} · Thi lên cấp: ${thi}`;
}

/** Lời "Hỏi chuyện" của thầy: mời vào lớp + Sổ tiến độ từng cấp. */
export function loiSoTienDo(k: KhoaLuu, daGap: ReadonlySet<string>): string {
  const dong = CAP_THUNG_TRUC.map((c) => `${dongSoTienDo(soTienDo(k, c, daGap))}.`);
  return [LOI_MOI, 'Sổ của cháu:', ...dong].join(' ');
}

/** Thoại đầy đủ của thầy (thoại gọn R-NPC-2 tự rút: câu chào xoay vòng · "Hỏi chuyện" = câu [CAU_SO] · "Tạm biệt"). */
export function thayThungTrucDialog(soText = LOI_MOI): Dialog {
  return {
    npc: THAY_THUNG_TRUC,
    name: TEN_THAY_THUNG_TRUC,
    start: 'chao',
    lines: [
      {
        id: 'chao',
        text: 'Cháu đến rồi. Gian bên Học Đường này yên, hợp để học chữ.',
        choices: [
          { text: 'Sổ tiến độ', next: CAU_SO },
          { text: 'Tạm biệt', next: null },
        ],
      },
      { id: CAU_SO, text: soText, choices: [{ text: 'Tạm biệt', next: null }] },
    ],
  };
}
