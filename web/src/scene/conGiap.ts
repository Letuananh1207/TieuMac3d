/**
 * Con giáp trên đỉnh nhật quỹ (R-HUD-6, V-256 — thiết kế 2026-11-23.1): chọn hình theo chỉ số canh giờ (0 = Tý … 11 = Hợi,
 * cùng chỉ số ô sáng trên đĩa — `zones/gioVN.ts` `chiSoCanhGio`) và độ nhấp nhô. Thuần (không three, không DOM).
 * 12 con giáp Việt Nam: Sửu = trâu, Mão = mèo, Hợi = lợn. Ảnh `design/icons/xuat/cg-*.webp` → `public/hinh/` (`npm run hinh`).
 */

/** mã hình (bỏ tiền tố `cg-`) theo thứ tự Tý → Hợi — Tỵ (rắn) là `ty-ran` để khỏi trùng Tý (chuột) */
export const CON_GIAP = ['ty', 'suu', 'dan', 'mao', 'thin', 'ty-ran', 'ngo', 'mui', 'than', 'dau', 'tuat', 'hoi'] as const;

/** Mã hình minh hoạ (`hinh.json`) của canh giờ `chi`; chỉ số ngoài 0…11 vòng lại (−1 → Hợi, 12 → Tý). */
export function conGiapHinh(chi: number): `cg-${(typeof CON_GIAP)[number]}` {
  const i = ((Math.floor(chi) % 12) + 12) % 12;
  return `cg-${CON_GIAP[i]}`;
}

/** Đường dẫn ảnh tương đối (WebView localhost lẫn trình duyệt, không mạng) — cỡ `co` px như `hinh.g.ts` (`<mã>@<cỡ>.webp`). */
export function conGiapUrl(chi: number, co: number): string {
  return `./hinh/${conGiapHinh(chi)}@${co}.webp`;
}

/** Độ lệch nhấp nhô (m) lúc `t` giây: sin biên độ `bob`, chu kỳ `period` giây; `period` ≤ 0 → đứng yên. */
export function nhipNho(t: number, bob: number, period: number): number {
  return period > 0 ? bob * Math.sin((t * 2 * Math.PI) / period) : 0;
}
