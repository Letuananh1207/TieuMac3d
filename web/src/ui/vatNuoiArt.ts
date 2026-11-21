/**
 * Hình phẳng **tạm** của vật nuôi mới (V-196 — R-NONG-17): vịt, ngỗng, thỏ cho thẻ Cửa hàng nông trại + ô Kho nông trại — vẽ bằng
 * SVG trong code (elip + đường) vì chưa có ảnh mẫu (thay bằng hình cắt từ ảnh thiết kế khi có — `khoNongArt.ts`). Trả về URL
 * `data:` để dùng như ảnh `.webp` cắt sẵn (không mạng). Chữ không có (R-HUD-4).
 */
import type { Thu } from '../zones/nongLoai';

const OUT = '#5a4636';
const svg = (body: string): string =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g stroke="${OUT}" stroke-width="2.2" stroke-linejoin="round">${body}</g></svg>`)}`;
const eye = (x: number, y: number): string => `<circle cx="${x}" cy="${y}" r="2.6" fill="#2a2420" stroke="none"/><circle cx="${x + 0.9}" cy="${y - 0.9}" r="0.9" fill="#fff" stroke="none"/>`;

const ART: Readonly<Record<Thu, string>> = {
  // vịt trắng: thân bầu, đầu tròn, mỏ dẹt cam, cánh xếp, chân màng
  vit: svg(
    `<path d="M38 86 l-6 6 h12 z M58 86 l-6 6 h12 z" fill="#f0a040"/>` +
      `<ellipse cx="50" cy="68" rx="30" ry="19" fill="#fbf8f0"/>` +
      `<path d="M22 62 q-8 -6 -6 -14 q8 4 12 8" fill="#fbf8f0"/>` +
      `<ellipse cx="52" cy="66" rx="15" ry="9" fill="#ece6d8" transform="rotate(-12 52 66)"/>` +
      `<circle cx="70" cy="38" r="14" fill="#fbf8f0"/>` +
      `<path d="M80 40 q14 -2 15 4 q-6 5 -16 3 z" fill="#f0a040"/>` +
      `<circle cx="64" cy="44" r="3.2" fill="#f4b8b0" stroke="none"/>` +
      eye(73, 35),
  ),
  // ngỗng: cổ dài cong, thân to xám trắng, mỏ cam có u
  ngong: svg(
    `<path d="M36 88 l-6 6 h12 z M56 88 l-6 6 h12 z" fill="#f08a30"/>` +
      `<ellipse cx="46" cy="72" rx="30" ry="17" fill="#f6f3ec"/>` +
      `<ellipse cx="44" cy="70" rx="17" ry="9" fill="#d9d4ca" transform="rotate(-10 44 70)"/>` +
      `<path d="M62 64 q8 -18 2 -34 q-2 -12 8 -16 q10 -2 12 8 q2 8 -6 10 q-4 14 -2 30 z" fill="#f6f3ec"/>` +
      `<path d="M82 18 q10 0 12 4 q-4 4 -12 3 z" fill="#f08a30"/>` +
      `<circle cx="82" cy="14" r="3.4" fill="#f08a30"/>` +
      eye(76, 16),
  ),
  // thỏ: thân tròn ngồi, tai dài hồng trong, đuôi bông
  tho: svg(
    `<ellipse cx="34" cy="20" rx="7" ry="20" fill="#cbb9a6" transform="rotate(-14 34 20)"/>` +
      `<ellipse cx="34" cy="21" rx="3" ry="14" fill="#f2b8b0" stroke="none" transform="rotate(-14 34 21)"/>` +
      `<ellipse cx="52" cy="20" rx="7" ry="20" fill="#cbb9a6" transform="rotate(10 52 20)"/>` +
      `<ellipse cx="52" cy="21" rx="3" ry="14" fill="#f2b8b0" stroke="none" transform="rotate(10 52 21)"/>` +
      `<circle cx="80" cy="74" r="8" fill="#fbf8f0"/>` +
      `<ellipse cx="56" cy="70" rx="26" ry="22" fill="#d8c8b6"/>` +
      `<circle cx="42" cy="48" r="17" fill="#d8c8b6"/>` +
      `<ellipse cx="40" cy="90" rx="9" ry="4" fill="#cbb9a6"/>` +
      `<ellipse cx="62" cy="91" rx="9" ry="4" fill="#cbb9a6"/>` +
      `<circle cx="30" cy="54" r="2.4" fill="#e89a96" stroke="none"/>` +
      eye(36, 45),
  ),
};

/** URL hình vật nuôi mới [k]. */
export const thuArt = (k: Thu): string => ART[k];
