/**
 * Nét dùng chung của giao diện nhiệm vụ (thiết kế 2026-12-02.1 — `design/docs/components.md` mục 2026-12-02.1): dấu "!" / "?", biển
 * danh hiệu (triện gỗ, bậc vàng Tiến sĩ trở lên, xám = chưa có), biểu tượng nét (mắt, cờ, ổ khoá, đồng hồ cát, ✓, bản đồ, ghim), chữ
 * có chữ Hán. DOM bằng createElement.
 */
import type { Chuong } from '../zones/nhiemVu/kieu';
import { bacDanhHieu } from '../zones/nhiemVu/xem';
import { fillChatText, h } from './chatText';
import { STROKE, svgIcon, type SvgNode } from './decorIcons';
import './nhiemVu.css';

const p = (d: string): SvgNode => ['path', { d }];
export const NV_MAT: readonly SvgNode[] = [p('M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z'), ['circle', { cx: '12', cy: '12', r: '3' }]];
export const NV_CO: readonly SvgNode[] = [p('M5 21V4'), p('M5 4h11l-2 4 2 4H5')];
export const NV_KHOA: readonly SvgNode[] = [['rect', { x: '5', y: '11', width: '14', height: '10', rx: '2' }], p('M8 11V8a4 4 0 0 1 8 0v3')];
export const NV_CAT: readonly SvgNode[] = [p('M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9')];
export const NV_XONG: readonly SvgNode[] = [p('M5 12l5 5 9-10')];
export const NV_BAN_DO: readonly SvgNode[] = [p('M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z'), p('M9 4v14M15 6v14')];
export const NV_GHIM: readonly SvgNode[] = [p('M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10z'), ['circle', { cx: '12', cy: '11', r: '2.2' }]];
export const NV_TRAI: readonly SvgNode[] = [p('M15 6l-6 6 6 6')];
export const NV_PHAI: readonly SvgNode[] = [p('M9 6l6 6-6 6')];
/** Người giữ chỗ (NPC chưa có ảnh mặt). */
export const NV_NGUOI: readonly SvgNode[] = [['circle', { cx: '12', cy: '8.5', r: '3.6' }], p('M5 20c.8-4 3.6-6.2 7-6.2s6.2 2.2 7 6.2')];
export const NV_XUONG: readonly SvgNode[] = [p('M6 9l6 6 6-6')];

/** Biểu tượng nét màu [mau], cỡ [size], nét [w]. */
export const net = (nodes: readonly SvgNode[], size: number, mau = 'currentColor', w = '2.6'): SVGElement =>
  svgIcon(nodes, size, undefined, { ...STROKE, stroke: mau, 'stroke-width': w });

/** Dấu tròn: "!" vàng (việc mới) · "?" son (trả được) · ✓ ngọc. [d] = đường kính px (bỏ trống → theo CSS). */
export function dauTron(kieu: '!' | '?' | '✓', d?: number): HTMLElement {
  const e = h('span', `nv-dau ${kieu === '!' ? 'moi' : kieu === '?' ? 'tra' : 'ngoc'}`);
  if (d) e.style.setProperty('--d', `${d}px`);
  if (kieu === '✓') e.append(net(NV_XONG, Math.round((d ?? 30) * 0.55), '#fff', '3.2'));
  else e.textContent = kieu;
  e.setAttribute('aria-hidden', 'true');
  return e;
}

/** Biển danh hiệu của chương [c] ở cỡ [k] (1 = gốc 34 cao); [xam] = chưa có. */
export function bienDanhHieu(c: Chuong, k = 1, xam = false): HTMLElement {
  const e = h('span', `nv-bien${xam ? ' xam' : bacDanhHieu(c.so) === 'thuong' ? '' : ' vang'}`, c.danhHieu);
  e.style.setProperty('--bk', String(k));
  e.append(h('i'));
  return e;
}

/** Phần tử [tag] với chữ có chữ Hán (bọc `.han`). */
export function chuHan<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text: string): HTMLElementTagNameMap[K] {
  const e = h(tag, cls);
  fillChatText(e, text);
  return e;
}

/** Hai chữ V (mũi tên dưới chân / mép): SVG ngọc viền trắng. */
export function chuV(size: number, cls: string): SVGElement {
  const s = svgIcon([['path', { d: 'M4 3 L22 13 L4 23 L9 13Z' }]], size, '0 0 26 26', { fill: '#3E8C6A', stroke: '#fff', 'stroke-width': '2.2', 'stroke-linejoin': 'round' });
  s.setAttribute('class', cls);
  return s;
}
