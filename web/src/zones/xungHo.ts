/**
 * Cách NPC gọi người chơi theo giới (R-NPC-11, V-251): lời NPC viết chỗ gọi bằng `{goi}` (giữa câu) / `{Goi}` (đầu câu) — trước khi
 * hiện (khung thoại, bong bóng, kênh chung, thẻ kết quả, mẹo bảng cách chơi) thay bằng **"công tử"** (Nam) / **"tiểu thư"** (Nữ).
 * Bỏ "thiếu hiệp" (người dùng 2026-11-22 — giọng giang hồ, không hợp trường học khoa cử). Thuần.
 */
import type { Dialog } from './dialogs';
import type { Gender } from './gioiTinh';

/** Danh xưng người chơi theo giới. */
export const GOI_NGUOI_CHOI: Readonly<Record<Gender, string>> = { nam: 'công tử', nu: 'tiểu thư' };

export const goiNguoiChoi = (g: Gender): string => GOI_NGUOI_CHOI[g];

const hoaDau = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** Thay `{goi}` / `{Goi}` trong [text] theo giới [g]. */
export function xungHo(text: string, g: Gender): string {
  const goi = GOI_NGUOI_CHOI[g];
  return text.replace(/\{Goi\}/g, hoaDau(goi)).replace(/\{goi\}/g, goi);
}

/** Khung thoại với mọi câu (lời NPC + lựa chọn) đã thay cách gọi theo giới [g]. */
export function xungHoDialog(d: Dialog, g: Gender): Dialog {
  return {
    ...d,
    lines: d.lines.map((l) => ({ ...l, text: xungHo(l.text, g), choices: l.choices.map((c) => ({ ...c, text: xungHo(c.text, g) })) })),
  };
}
