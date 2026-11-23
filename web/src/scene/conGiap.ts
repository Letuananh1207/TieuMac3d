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

/**
 * Ảnh quầng sẫm sau con giáp (chỉ ban ngày — R-HUD-6): RGBA `n`×`n` trắng, alpha 255 ở tâm, giữ đậm tới ~0,6 bán kính rồi
 * mềm dần (smoothstep) về 0 ở mép vòng tròn nội tiếp; ngoài vòng = 0. Màu thật lấy từ màu vật liệu (`haloColor`).
 */
export function quangAlpha(n: number): Uint8Array<ArrayBuffer> {
  const out = new Uint8Array(n * n * 4);
  const r = n / 2;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const d = Math.hypot(x + 0.5 - r, y + 0.5 - r) / r;
      const t = Math.min(1, Math.max(0, (1 - d) / 0.4));
      const i = (y * n + x) * 4;
      out[i] = out[i + 1] = out[i + 2] = 255;
      out[i + 3] = Math.round(255 * t * t * (3 - 2 * t));
    }
  }
  return out;
}
