/**
 * Ô phím nhỏ trên nút — MỘT component chung (R-DIEU-9, người dùng 2026-11-21): kiểu ô phím thanh công cụ bản máy tính (M / G / H / B / J,
 * `toolbarMay.css`). Chỉ hiện ở `body.ban-may` (CSS `phimNho.css`); cảm ứng / điện thoại không hiện. Chữ lấy từ bảng phân phím
 * (`zones/phimNut.ts`), không gõ tay: `ganPhim(nut, 'hanhDong')` → "E". Góc mặc định trên-trái; nút bị đè ở góc đó → `goc` 'tp'.
 */
import { nhanNut, type PhimNutId } from '../zones/phimNut';
import './phimNho.css';

/** Góc đặt ô: trên-trái (mặc định) · trên-phải · giữa-trên (nút nổi dài). */
export type GocPhim = 'tl' | 'tp';

/** Ô phím với chữ [nhan] (đã có sẵn; vd "Esc"). */
export function phimNho(nhan: string, goc: GocPhim = 'tl'): HTMLElement {
  const e = document.createElement('kbd');
  e.className = `tv-phim phim-o${goc === 'tp' ? ' phim-tp' : ''}${/^[‹›▲▼]$/u.test(nhan) ? ' phim-mt' : ''}${/^[`´^~]$/u.test(nhan) ? ' phim-dau' : ''}`;
  e.textContent = nhan;
  e.setAttribute('aria-hidden', 'true');
  return e;
}

/** Gắn ô phím của hành động [id] vào [nut] (làm `nut` thành mốc định vị); trả ô để người gọi bỏ / đổi nếu cần. */
export function ganPhim(nut: HTMLElement, id: PhimNutId, goc: GocPhim = 'tl'): HTMLElement {
  const e = phimNho(nhanNut(id), goc);
  nut.classList.add('co-phim');
  nut.append(e);
  return e;
}
