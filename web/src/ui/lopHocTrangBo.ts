/**
 * Mảnh riêng của **khoá Bộ thủ** trên màn lớp học (thiết kế 2026-11-24.1 `LopBoThu-chon-*`, `-lo-trinh-*`): ô buổi lưới 6 × 6 (bộ
 * tiêu biểu + số buổi), chip bộ thủ của thẻ "Buổi kế" (bộ + biến thể mờ + tên Hán Việt), hình "Treo ở Nhà của ta" của hàng ô thưởng.
 * Chữ Hán chỉ là nội dung học (R-HUD-4). DOM: createElement / textContent.
 */
import { boTheoMa, tenHanViet } from '../zones/boThu/boThu';
import type { OBuoi } from '../zones/lopHocView';
import { h } from './chatText';
import { ICON_CHECK, ICON_LOCK, STROKE, svgIcon, type SvgNode } from './decorIcons';

const p = (d: string): SvgNode => ['path', { d }];
/** Nhà nhỏ + khung giấy treo (ô thưởng "Treo ở Nhà của ta"). */
const ICON_NHA_TREO: readonly SvgNode[] = [
  p('M3 11.5 12 4l9 7.5'),
  p('M5.5 10v10h13V10'),
  ['rect', { x: '8.5', y: '12', width: '7', height: '5', rx: '0.6' }],
  p('M10 13.8h4M10 15.3h2.4'),
];

/** Hình ô thưởng "Treo ở Nhà của ta". */
export function nhaTreo(): HTMLElement {
  const box = h('span', 'lh-nha-treo');
  box.append(svgIcon(ICON_NHA_TREO, 44, undefined, { ...STROKE, 'stroke-width': '1.8' }));
  return box;
}

/** Bộ tiêu biểu của buổi (bộ đầu tiên). */
const boTieuBieu = (o: OBuoi): string => boTheoMa(o.lesson.tu[0])?.goc ?? '';

/** Ô buổi Bộ thủ: bộ tiêu biểu (Hán) + số buổi; trạng thái như ô buổi HSK. */
export function oBuoiBo(o: OBuoi, hoc: (o: OBuoi) => void): HTMLElement {
  const b = h('button', `lh-o lh-o-bo lh-o-${o.state}`);
  b.type = 'button';
  const han = h('b', 'han', boTieuBieu(o));
  han.lang = 'zh';
  b.append(han, h('span', '', String(o.index)));
  if (o.state === 'xong') {
    const d = h('i', 'lh-o-dau');
    d.append(svgIcon(ICON_CHECK, 12, undefined, { ...STROKE, 'stroke-width': '3.4' }));
    b.append(d);
  } else if (o.state === 'khoa') b.append(svgIcon(ICON_LOCK, 9, undefined, { ...STROKE, 'stroke-width': '2.6' }));
  else if (o.state === 'ke') b.prepend(h('em', 'lh-o-tag', 'Học tiếp'));
  b.setAttribute('aria-label', `Buổi ${o.index} · ${o.lesson.ten}${o.state === 'xong' ? ' — đã học' : o.state === 'khoa' ? ' — chưa mở' : ''}`);
  if (o.state !== 'khoa') b.addEventListener('click', () => hoc(o));
  else b.disabled = true;
  return b;
}

/** Chip bộ thủ (thẻ "Buổi kế"): bộ + biến thể mờ + tên Hán Việt. */
export function chipBo(id: string): HTMLElement {
  const bo = boTheoMa(id);
  const c = h('span', 'lh-chip-bo');
  if (!bo) return c;
  const han = h('b', 'han', bo.goc);
  han.lang = 'zh';
  if (bo.bien.length) han.append(h('i', '', bo.bien[0]));
  c.append(han, h('small', '', tenHanViet(bo)));
  return c;
}
