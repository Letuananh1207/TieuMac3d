/**
 * Kiểu của tuyến nhiệm vụ (V-281, R-NHIEM-*): mục tiêu HSK, chương của tuyến chính, việc phụ của NPC, các loại bước. Thuần — không
 * three, không DOM. Kế hoạch `docs/tasks/2026-12-02-tuyen-nhiem-vu-hsk.md`.
 */
import type { DiemMa } from '../diemTro';
import type { TroMa } from '../troLuu';

/** Cấp của khoá / chương: 0 = Bộ thủ, 1…6 = HSK n, 7 = HSK 7–9 (trùng mã khoá trên cầu nối — R-LOP-2). */
export type CapNv = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** Mục tiêu HSK người chơi chọn với Mặc Ông (R-NHIEM-1): 1…6, 7 = HSK 7–9. */
export type MucTieu = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export const laMucTieu = (v: unknown): v is MucTieu => typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 7;

/** Tên cấp hiển thị ("Bộ thủ", "HSK 3", "HSK 7–9"). */
export const tenCapNv = (cap: number): string => (cap === 0 ? 'Bộ thủ' : cap === 7 ? 'HSK 7–9' : `HSK ${cap}`);

/**
 * Một bước — mỗi loại một điều kiện (R-NHIEM-3). `nguoiCu` (bước làng / đò / cổng của Tuần 1 — R-LANG-10, R-TRUYEN-1): người cũ (đã gặp
 * Mặc Ông, đã chọn mục tiêu hoặc đã trả Chương 0 cũ — `laNguoiCu`) → bước tự xong.
 */
export type Buoc =
  /** nói chuyện với NPC ở cảnh (sự kiện, ghi khi mở thoại) */
  | { loai: 'gap'; npc: string; canh: string; ten: string; nguoiCu?: true }
  /** đã chọn mục tiêu */
  | { loai: 'muc-tieu' }
  /** đã đến cảnh (sự kiện, ghi khi vào cảnh) */
  | { loai: 'den'; canh: string; ten: string; nguoiCu?: true }
  /** đã đăng ký khoá (hoặc đã có chứng chỉ) */
  | { loai: 'dang-ky'; cap: CapNv }
  /** đã học ≥ so buổi của khoá */
  | { loai: 'hoc-buoi'; cap: CapNv; so: number }
  /** có chứng chỉ cấp (thi thường hay "Thi ngay") */
  | { loai: 'thi'; cap: CapNv }
  /** Sổ từ có ≥ so từ đã nhặt của cấp (R-VAT-8) */
  | { loai: 'nhat-tu'; cap: CapNv; so: number }
  /** đã nhặt đủ các từ này (chạm vật / học bài) */
  | { loai: 'nhat'; tu: readonly string[]; ten: string; nguoiCu?: true }
  /** trò từ vựng: đã qua màn `qua` (≥ 1 sao) ở cấp */
  | { loai: 'tro'; tro: TroMa; cap: CapNv; qua: number }
  /** tổng sao của các trò ở cấp ≥ so */
  | { loai: 'sao'; tro: readonly TroMa[]; cap: CapNv; so: number }
  /** quỹ điểm trò (tổng) ≥ so — Cờ caro, Đàn cầm (R-DIEM-4) */
  | { loai: 'diem'; tro: DiemMa; so: number; ten: string }
  /** sự kiện có tên (vd. `ban-mang` — bán măng; cảnh truyện `truyen:<cảnh>` — R-TRUYEN-5); `npc` + `canh` = đích chỉ đường */
  | { loai: 'su'; su: string; ten: string; npc?: string; canh?: string; nguoiCu?: true }
  /** đã chọn viện ở Lễ Bốn Chuông (R-VIEN-2) */
  | { loai: 'vien' }
  /** có dấu ấn bài giáo trình [bai] (`h1-04` — R-VONG-1) */
  | { loai: 'bai'; bai: string; ten: string }
  /** số sự kiện có tiền tố [tien] ≥ [so] (lời chào `chao:`, hỏi `hoi:` — R-TRUYEN-7) */
  | { loai: 'dem'; tien: string; so: number; ten: string }
  /** câu đố trong thoại: trả lời đúng `so` câu (R-NHIEM-7); `nhom` = từ ưu tiên hỏi */
  | { loai: 'do'; cap: CapNv; so: number; nhom?: readonly string[]; ten: string }
  /** nội dung chưa có — luôn "Sắp có" (R-NHIEM-4) */
  | { loai: 'sap-co'; ten: string }
  /** bước cuối: về báo NPC giao (trả chương / việc) */
  | { loai: 'bao'; npc: string };

/** Chương của tuyến chính (R-NHIEM-2). */
export interface Chuong {
  /** mã chương = mã danh hiệu */
  id: string;
  cap: CapNv;
  /** số thứ tự 0…8 */
  so: number;
  ten: string;
  /** tên vùng hiển thị */
  vung: string;
  /** NPC giao / trả (Mặc Ông) */
  giao: string;
  danhHieu: string;
  buoc: readonly Buoc[];
  /** chương truyện Hồi 1 (R-TRUYEN-1): tên không kèm "Chương n", "Thi ngay" không áp */
  truyen?: true;
  /** không chặn chương sau khi chưa trả (Tuần 2, 3 — chương chờ bài) */
  khongChan?: true;
}

/** Tên chương đầy đủ: "Chương 2 · HSK 1"; chương truyện → "Tuần 1 · Ngược dòng". */
export const tenDayDu = (c: Pick<Chuong, 'so' | 'ten' | 'truyen'>): string => (c.truyen ? c.ten : `Chương ${c.so} · ${c.ten}`);

/** Việc phụ của một NPC (R-NHIEM-6). */
export interface ViecPhu {
  id: string;
  npc: string;
  /** cảnh có NPC đó */
  canh: string;
  cap: CapNv;
  ten: string;
  /** NPC kể việc */
  loiNho: string;
  /** NPC cảm ơn khi trả */
  loiTra: string;
  buoc: readonly Buoc[];
  /** chỉ mở (giao, "!") khi đã có sự kiện này (R-NHIEM-6 — việc truyện R-TRUYEN-7) */
  moKhi?: string;
}

/** Trạng thái một bước (R-NHIEM-3/4). */
export type TrangThaiBuoc = 'xong' | 'chua' | 'sap-co';
