/**
 * Túi đồ · Sách — khối **"SỔ TIẾN ĐỘ HSK"** đầu ngăn (thiết kế 2026-12-06.4 `TuiDo-so-tien-do-doc`, R-VONG-4): mỗi cấp của thầy vùng một
 * thẻ — đã bắt đầu: "HSK n" chip trúc + "Lão Trúc · Thung Trúc", vạch từ đã gặp, vạch bài, hàng Ấn trúc (tối đa 10, thừa "+n") + "Thi lên
 * cấp"; chưa học: thẻ mờ nét đứt "Chưa học — gặp Lão Trúc ở Thung Trúc". Dưới khối: nhãn "GIẤY CHỨNG NHẬN" (lưới giấy như cũ). Ngang:
 * thẻ vẫn một cột (thiết kế chưa vẽ ngang, cột phải hẹp). Chạm thẻ: chỉ xem (mở màn lớp khi đứng ở vùng — chờ học đường tre). DOM: createElement.
 */
import './lopVung.css';
import { hangAn, type TheTienDo } from '../zones/lopVungView';
import { TEN_DAU_AN } from '../zones/vongHoc';
import { anTruc } from './anTruc';
import { h } from './chatText';
import { svgIcon, type SvgNode } from './decorIcons';

const p = (d: string): SvgNode => ['path', { d }];
const ICON_SO: readonly SvgNode[] = [p('M4 5.5c3-1 5.5-.6 8 1 2.5-1.6 5-2 8-1V19c-3-1-5.5-.6-8 1-2.5-1.6-5-2-8-1z'), p('M12 6.5V20')];
const ICON_GIAY: readonly SvgNode[] = [['rect', { x: '3.5', y: '5', width: '17', height: '13', rx: '1.5' }], p('M7 9h10M7 12.5h6')];
const net = { fill: 'none', stroke: 'currentColor', 'stroke-width': '2.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
const XOAY = [-8, 4, -3, 6, -5, 2, -7, 5, -2, 3];

function vach(pct: number, cls: string): HTMLElement {
  const v = h('div', `lv-vach ${cls}`);
  const i = h('i');
  i.style.width = `${Math.max(0, Math.min(100, pct)).toFixed(1)}%`;
  v.append(i);
  return v;
}

function dong(text: string, pct: number, cls: string): HTMLElement {
  const r = h('div', 'bg-td-dong');
  r.append(h('span', '', text), vach(pct, cls));
  return r;
}

/** Thẻ một cấp đã bắt đầu. */
function the(t: TheTienDo): HTMLElement {
  const b = h('div', 'bg-td-the');
  b.setAttribute('role', 'group');
  b.setAttribute('aria-label', `Sổ tiến độ ${t.ten}`);
  const dau = h('div', 'bg-td-dau');
  dau.append(h('span', 'bg-td-chip', t.ten), h('b', '', t.thay), h('span', '', t.vung));
  const an = h('div', 'bg-td-an');
  const hang = h('span');
  const a = hangAn(t.dauAn);
  for (let i = 0; i < a.hien; i++) hang.append(anTruc(17, XOAY[i % XOAY.length]));
  if (a.thua) hang.append(h('b', '', `+${a.thua}`));
  const thi = h('span', 'bg-td-thi');
  thi.append('Thi lên cấp: ', h('b', '', t.thiText));
  an.append(hang, h('span', '', `${t.dauAn} ${TEN_DAU_AN}`), thi);
  b.append(dau, dong(`${t.gap} / ${t.tong} từ đã gặp`, t.tong ? (t.gap / t.tong) * 100 : 0, 'ngoc'), dong(`${t.baiXong} / ${t.soBai} bài`, t.soBai ? (t.baiXong / t.soBai) * 100 : 0, 'son'), an);
  return b;
}

/** Thẻ mờ cấp chưa học. */
function chua(t: TheTienDo): HTMLElement {
  const b = h('div', 'bg-td-chua');
  const txt = h('span');
  txt.append(`Chưa học — gặp `, h('b', '', t.thay), ` ở ${t.vung}`);
  b.append(h('span', 'bg-td-chip', t.ten), txt);
  return b;
}

function nhan(n: readonly SvgNode[], text: string): HTMLElement {
  const e = h('div', 'bg-td-nhan');
  e.append(svgIcon(n, 16, undefined, net), text);
  return e;
}

/** Khối Sổ tiến độ: [ve] vẽ lại; rỗng / ngăn khác → ẩn. */
export class SoTienDoTui {
  readonly el = h('div', 'bg-tien-do');

  /** [list] thẻ các cấp; [hien] = đang ở ngăn Sách; [coGiay] = có chứng chỉ (hiện nhãn "GIẤY CHỨNG NHẬN"). */
  ve(list: readonly TheTienDo[], hien: boolean, coGiay: boolean): void {
    this.el.hidden = !hien || !list.length;
    if (this.el.hidden) return this.el.replaceChildren();
    const cac = h('div', 'bg-td-cac');
    cac.append(...list.map((t) => (t.batDau ? the(t) : chua(t))));
    this.el.replaceChildren(nhan(ICON_SO, 'SỔ TIẾN ĐỘ HSK'), cac, ...(coGiay ? [nhan(ICON_GIAY, 'GIẤY CHỨNG NHẬN')] : []));
  }
}
