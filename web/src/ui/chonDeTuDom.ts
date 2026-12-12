/**
 * Mảnh DOM dùng chung của màn Chọn đệ tử, bước Đặt tên và hộp Đổi tên ở Sổ (thiết kế 2026-11-22.37 / 2026-12-12.9): ảnh cắt
 * `design/icons/chon-de-tu/` (Vite gói thẳng từ design/), đặt mảnh theo khung artboard, nút ảnh + chữ, hình SVG nhỏ. Chỉ
 * `createElement` / `textContent` (không `innerHTML`).
 */
import type { Rect } from './chonDeTuBoCuc';

const FILES = import.meta.glob('../../../design/icons/chon-de-tu/*.{png,jpg}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

/** Đường dẫn một ảnh cắt trong `design/icons/chon-de-tu/`. */
export const anh = (ten: string): string => FILES[`../../../design/icons/chon-de-tu/${ten}`] ?? '';

export function tao<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent?: HTMLElement): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  parent?.append(e);
  return e;
}

export function hinh(ten: string, cls: string, parent: HTMLElement): HTMLImageElement {
  const i = tao('img', `cdt-anh ${cls}`, parent);
  i.src = anh(ten);
  i.alt = '';
  i.draggable = false;
  return i;
}

export function chu(text: string, cls: string, parent: HTMLElement): HTMLDivElement {
  const d = tao('div', `cdt-chu ${cls}`, parent);
  d.textContent = text;
  return d;
}

/** Đặt [e] theo khung [r] (px artboard), tương đối với gốc [goc] của khung cha. */
export function dat(e: HTMLElement, r: Rect, goc: { x: number; y: number } = { x: 0, y: 0 }): void {
  e.style.left = `${r.x - goc.x}px`;
  e.style.top = `${r.y - goc.y}px`;
  e.style.width = `${r.w}px`;
  e.style.height = `${r.h}px`;
}

export type NutAnh = { nut: HTMLButtonElement; nen: HTMLImageElement; chu: HTMLDivElement };

/** Nút ảnh (`nut.png` ngọc; đổi `nen.src` sang `nut-mo.png` cho nút đá) + chữ. */
export function taoNut(cls: string, parent: HTMLElement, bam: () => void): NutAnh {
  const nut = tao('button', `cdt-nut ${cls}`, parent);
  nut.type = 'button';
  nut.addEventListener('click', bam);
  return { nut, nen: hinh('nut.png', '', nut), chu: chu('', 'cdt-nut-chu', nut) };
}

/** Đặt nút theo khung nút + khung chữ, cỡ chữ [co]. */
export function datNut(n: NutAnh, r: { nut: Rect; chu: Rect }, co: number): void {
  dat(n.nut, r.nut);
  dat(n.nen, r.nut, r.nut);
  dat(n.chu, r.chu, r.nut);
  n.chu.style.fontSize = `${co}px`;
}

/** Nút sáng (ngọc, chữ trắng) / mờ (đá, chữ xám — thiết kế "Xong" khi chưa có tên hợp lệ). */
export function nutSang(n: NutAnh, sang: boolean): void {
  n.nen.src = anh(sang ? 'nut.png' : 'nut-mo.png');
  n.nut.classList.toggle('cdt-nut-mo', !sang);
}

type SvgNut = [string, Record<string, string>];

export function svg(w: number, viewBox: string, nodes: readonly SvgNut[], cls = ''): SVGSVGElement {
  const NS = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('width', String(w));
  s.setAttribute('height', String(w));
  s.setAttribute('viewBox', viewBox);
  s.setAttribute('aria-hidden', 'true');
  if (cls) s.setAttribute('class', cls);
  for (const [tag, attrs] of nodes) {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    s.append(n);
  }
  return s;
}

const NAU = '#5B3B26';
const cham = (cx: string, cy: string): SvgNut => ['circle', { cx, cy, r: '1.6', fill: NAU }];

/** Xúc xắc của nút "Gợi ý tên" (artboard `DatTen-*`). */
export const XUC_XAC: readonly SvgNut[] = [
  ['rect', { x: '2', y: '2', width: '16', height: '16', rx: '4', fill: '#FFF8E8', stroke: NAU, 'stroke-width': '1.8' }],
  cham('6.5', '6.5'),
  cham('13.5', '6.5'),
  cham('10', '10'),
  cham('6.5', '13.5'),
  cham('13.5', '13.5'),
];

/** Chấm than tròn son của dải lỗi. */
export const CHAM_THAN: readonly SvgNut[] = [
  ['circle', { cx: '7', cy: '7', r: '6.3', fill: '#A8322A' }],
  ['rect', { x: '6.1', y: '3.2', width: '1.8', height: '4.8', rx: '.9', fill: '#fff' }],
  ['circle', { cx: '7', cy: '10.3', r: '1.05', fill: '#fff' }],
];

/** Bút son của viên "Đổi tên" (Sổ › Thành tích). */
export const BUT: readonly SvgNut[] = [
  ['path', { d: 'M4 20h4L19 9l-4-4L4 16z', fill: 'none', stroke: '#B7412C', 'stroke-width': '2.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }],
  ['path', { d: 'M13.5 6.5l4 4', fill: 'none', stroke: '#B7412C', 'stroke-width': '2.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }],
];
