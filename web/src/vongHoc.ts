/**
 * Ghép vòng học theo vùng (R-VONG-1…7, V-353): thoại thầy Thung Trúc (`zones/vongHocThoai.ts`) — "Hỏi chuyện" đọc **Sổ tiến độ**
 * HSK 1, HSK 2 từ khoá học đã nạp (`lopHoc.ts` — `getCourse` / ví thử) + từ đã gặp (từ đã học ∪ từ nhặt qua thẻ vật).
 * **Màn lớp thầy vùng** (thiết kế 2026-12-06.4 — `ui/lopHocPanel.ts` chế độ vùng) đã dựng; lối mở "Vào lớp" từ thoại Lão Trúc **tắt**
 * tới khi có học đường tre (`LOP_VUNG_MO`, người dùng 2026-12-06 chọn chờ học đường). Xem màn: bản thử `?lop-vung=<trạng thái>`
 * (`preview`). 2 trò tre + bảng thử thách: chờ phiếu `2026-12-06-tro-thung-truc` / học đường. `main.ts` chỉ gọi `dialog`, `preview`.
 */
import type { LopHoc } from './lopHoc';
import { baiHsk12 } from './zones/giaoTrinh/hsk12';
import type { Dialog } from './zones/dialogs';
import type { KhoaLuu } from './zones/lopHoc';
import { maNgayVN } from './zones/gioVN';
import { CAU_SO, loiSoTienDo, THAY_THUNG_TRUC } from './zones/vongHocThoai';

/** Mở màn lớp từ thoại Lão Trúc ("Vào lớp"). **Mở khi có học đường tre** (chỗ giảng — R-VONG-5, concept chờ duyệt). */
export const LOP_VUNG_MO = false;

export interface VongHocHost {
  /** khoá học đã nạp (gồm dấu ấn) */
  khoa(): KhoaLuu;
  /** từ đã gặp (R-VONG-4) */
  daGap(): ReadonlySet<string>;
}

export class VongHoc {
  constructor(private readonly host: VongHocHost) {}

  /** Thoại thầy vùng: câu Sổ tiến độ thay theo tiến độ lúc mở (R-VONG-5); có học đường → thêm "Vào lớp"; NPC khác → như [base]. */
  dialog(npcId: string, base: Dialog | undefined): Dialog | undefined {
    if (!base || npcId !== THAY_THUNG_TRUC || base.npc !== npcId) return base;
    const text = loiSoTienDo(this.host.khoa(), this.host.daGap());
    const lines = base.lines.map((l) => (l.id === CAU_SO ? { ...l, text } : l));
    if (!LOP_VUNG_MO) return { ...base, lines };
    return { ...base, lines: lines.map((l) => (l.id === base.start ? { ...l, choices: [{ text: 'Vào lớp', next: null, action: 'lop' as const, lop: 'vung' as const }, ...l.choices] } : l)) };
  }

  /**
   * Bản thử màn lớp (chụp so thiết kế, không lưu): `?lop-vung=khoa` (artboard `LopVung-khoa-*`: bài 1–3 có ấn, bài 4 đã nghe giảng +
   * trò 1) · `moi` (người mới) · `dat` / `chua-dat` (kết thử thách bài 4) · `chung-chi` (HSK 1 đạt, 40 ấn) · `nhap-mon` (cột Mặc Ông).
   */
  preview(params: URLSearchParams, lop: LopHoc): void {
    const q = params.get('lop-vung');
    if (q === null) return;
    const b1 = baiHsk12(1);
    const gap = new Set(b1.slice(0, 4).flatMap((b) => b.tu));
    const today = maNgayVN(Date.now());
    if (q === 'nhap-mon') return lop.moLop(-1);
    if (q === 'moi') {
      lop.thuKhoa({ registered: [], exams: {} }, [], new Set());
      return lop.moLopVung(1);
    }
    if (q === 'chung-chi') {
      lop.thuKhoa({ registered: [1], exams: { '1': { passDay: today, best: 26, failDay: -1 } }, stamps: b1.map((b) => b.id) }, b1.map((b) => b.id), new Set(b1.flatMap((b) => b.tu)));
      return lop.moLopVung(1);
    }
    lop.thuKhoa({ registered: [1], exams: {}, stamps: ['h1-01', 'h1-02', 'h1-03'], played: { 'h1-04': ['mang-gio'] } }, ['h1-01', 'h1-02', 'h1-03', 'h1-04'], gap);
    if (q === 'dat' || q === 'chua-dat') {
      const dat = q === 'dat';
      return lop.moKetThuThach({ cap: 1, index: 4, ten: b1[3].ten, correct: dat ? 9 : 6, passed: dat, lanDau: dat, baiKe: { index: 5, ten: b1[4].ten } });
    }
    lop.moLopVung(1);
  }
}
