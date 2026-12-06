/**
 * Mảnh hình của vòng học thầy vùng (thiết kế 2026-12-06.4 `LopVung-*`, `TuiDo-so-tien-do-doc`): **Ấn trúc** — con dấu son vuông bo góc,
 * lá trúc trắng (cỡ lớn thêm chữ "Ấn trúc" — không chữ Hán, R-HUD-4), token `an-truc`; ảnh tròn **Lão Trúc** (ảnh mặt NPC khi có,
 * chưa có → khóm trúc trên nền lá non như artboard giữ chỗ). DOM: createElement.
 */
import { TEN_DAU_AN } from '../zones/vongHoc';
import { THAY_THUNG_TRUC } from '../zones/vongHocThoai';
import { h } from './chatText';
import { svgIcon, type SvgNode } from './decorIcons';
import { npcFace } from './npcFace';

const p = (d: string, extra: Record<string, string> = {}): SvgNode => ['path', { d, ...extra }];
/** Cành trúc hai lá (viewBox 30 × 24). */
const LA_TRUC: readonly SvgNode[] = [p('M15 23V2'), p('M15 6c-4-3-9-3-12 0 4 2 8 2 12 0z', { fill: '#fff' }), p('M15 12c4-3 9-3 12 0-4 2-8 2-12 0z', { fill: '#fff' }), p('M12 23h6')];
/** Khóm trúc (viewBox 40 × 44) — chân dung giữ chỗ của Lão Trúc. */
const KHOM_TRUC: readonly SvgNode[] = [
  p('M14 44V4M26 44V12'),
  p('M14 10c-5-4-11-3-13 0 5 2 9 2 13 0z', { fill: '#4E8F4A' }),
  p('M26 18c5-4 11-3 13 0-5 2-9 2-13 0z', { fill: '#4E8F4A' }),
  p('M14 24c4-3 9-2 11 1-4 1-8 1-11-1z', { fill: '#4E8F4A' }),
];

/** Ấn trúc cỡ [px] (cạnh vuông): ≥ 40 có chữ "Ấn trúc" dưới lá; [xoay] độ nghiêng. */
export function anTruc(px: number, xoay = -8, cls = ''): HTMLElement {
  const e = h('span', `an-truc${cls ? ` ${cls}` : ''}`);
  e.setAttribute('aria-hidden', 'true');
  e.style.setProperty('--an', `${px}px`);
  e.style.transform = `rotate(${xoay}deg)`;
  const la = px >= 40 ? px * 0.6 : px * 0.72;
  e.append(svgIcon(LA_TRUC, Math.round(la), '0 0 30 24', { fill: 'none', stroke: '#fff', 'stroke-width': '2.2', 'stroke-linecap': 'round' }));
  if (px >= 40) e.append(h('span', 'an-truc-chu', TEN_DAU_AN));
  return e;
}

/** Ảnh tròn Lão Trúc (khung thầy của màn lớp vùng). */
export function matLaoTruc(): HTMLElement {
  const mat = h('div', 'lh-mat lv-mat');
  const f = npcFace(THAY_THUNG_TRUC);
  if (f) {
    const img = h('img');
    img.src = f.url;
    img.alt = '';
    img.draggable = false;
    mat.append(img);
  } else {
    mat.classList.add('lv-mat-truc');
    mat.append(svgIcon(KHOM_TRUC, 30, '0 0 40 44', { fill: 'none', stroke: '#4E8F4A', 'stroke-width': '2.4', 'stroke-linecap': 'round' }));
  }
  return mat;
}
