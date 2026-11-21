/**
 * Ô phím nhỏ trên nút — MỘT component chung (R-DIEU-9, người dùng 2026-11-21): kiểu ô phím thanh công cụ bản máy tính (M / G / H / B / J,
 * `toolbarMay.css`). Chỉ hiện ở `body.ban-may` (CSS `phimNho.css`); cảm ứng / điện thoại không hiện. Chữ lấy từ bảng phân phím
 * (`zones/phimNut.ts`), không gõ tay: `ganPhim(nut, 'hanhDong')` → "E". Góc mặc định trên-trái; nút bị đè ở góc đó → `goc` 'tp'.
 */
import { nhanNut, type PhimNutId } from '../zones/phimNut';
import './phimNho.css';

/** Góc đặt ô: trên-trái (mặc định) · trên-phải · giữa-trên (nút nổi dài). */
export type GocPhim = 'tl' | 'tp';

/** Ô phím với chữ [nhan] (đã có sẵn; vd "Esc"). Riêng ` vẽ SVG như mặt phím thật cạnh số 1 (~ trên, ` dưới) — chữ ` quá mảnh (R-THANH-4). */
export function phimNho(nhan: string, goc: GocPhim = 'tl'): HTMLElement {
  const e = document.createElement('kbd');
  const huyen = nhan === '`';
  e.className = `tv-phim phim-o${goc === 'tp' ? ' phim-tp' : ''}${/^[‹›▲▼]$/u.test(nhan) ? ' phim-mt' : ''}${huyen ? ' phim-huyen' : ''}`;
  if (huyen) e.append(matPhimHuyen());
  else e.textContent = nhan;
  e.setAttribute('aria-hidden', 'true');
  return e;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Mặt phím ` (cạnh số 1): dấu ~ nửa trên, dấu ` nửa dưới, nét trắng đậm đầu tròn. */
function matPhimHuyen(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 20 20');
  for (const [d, w] of [
    ['M4.5 6.6C6 4.4 7.8 4.4 10 6s4 1.6 5.5-.6', '2.2'],
    ['M8.2 10.6l3.4 4.4', '2.8'],
  ] as const) {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke', 'currentColor');
    p.setAttribute('stroke-width', w);
    p.setAttribute('stroke-linecap', 'round');
    svg.append(p);
  }
  return svg;
}

/** Gắn ô phím của hành động [id] vào [nut] (làm `nut` thành mốc định vị); trả ô để người gọi bỏ / đổi nếu cần. */
export function ganPhim(nut: HTMLElement, id: PhimNutId, goc: GocPhim = 'tl'): HTMLElement {
  const e = phimNho(nhanNut(id), goc);
  nut.classList.add('co-phim');
  nut.append(e);
  return e;
}
