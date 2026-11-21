/**
 * Khung quầy chợ mái ngói dùng chung cho **Cửa hàng gia viên** (R-VUON-14) và **Cửa hàng nông trại** (R-NONG-11, V-171 — người
 * dùng 2026-11-21: "tham khảo của cửa hàng gia viên"): mái ngói + dải tên + nút đóng son, hàng tab lớn, bảng giấy (dòng phụ, lưới
 * thẻ treo dây, chân: xu + lật "‹ 1/1 ›"), ô trống viền nét đứt, hộp xác nhận × 1 · × 5 · × 10, tấm "Đã mua". CSS: `cuaHang.css`
 * (lớp `ch-*`). Không giữ luật — chữ + số do từng bảng đưa vào. DOM dựng bằng `createElement`.
 */
import { COIN, STROKE, svgIcon, type SvgNode } from './decorIcons';
import { ganPhim } from './phimNho';
import { coinIcon } from './wallet';
import './cuaHang.css';

const ICON_X: readonly SvgNode[] = [['path', { d: 'M7 7l10 10M17 7L7 17' }]];
const CLOCK: readonly SvgNode[] = [['circle', { cx: '12', cy: '12', r: '8.5' }], ['path', { d: 'M12 7.5V12l3 2' }]];
const BASKET: readonly SvgNode[] = [
  ['path', { d: 'M7 10a5 5 0 0 1 10 0', fill: 'none', stroke: '#8A5A34', 'stroke-width': '1.8' }],
  ['circle', { cx: '9', cy: '10.5', r: '2.6', fill: '#D9573B' }],
  ['circle', { cx: '14.5', cy: '10', r: '2.6', fill: '#7DB54E' }],
  ['path', { d: 'M3.5 11.5h17l-2 8.5H5.5z', fill: '#C8955B', stroke: '#8A5A34', 'stroke-width': '1.2' }],
  ['path', { d: 'M5 15h14', stroke: '#8A5A34', 'stroke-width': '1' }],
];

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

export function button(cls: string, ...kids: (Node | string)[]): HTMLButtonElement {
  const b = h('button', cls);
  b.type = 'button';
  b.append(...kids);
  return b;
}

export const coin = (size: number): SVGElement => svgIcon(COIN, size, '0 0 100 100');
export const clockIcon = (): SVGElement => svgIcon(CLOCK, 15, undefined, { ...STROKE, 'stroke-width': '2' });
export const basketIcon = (): SVGElement => svgIcon(BASKET, 16);

/** Một dòng nhỏ trên thẻ: biểu tượng + chữ. */
export const line = (icon: SVGElement, text: string): HTMLElement => {
  const r = h('span', 'ch-row');
  r.append(icon, h('span', '', text));
  return r;
};

/** Các phần của quầy để bảng điền nội dung. */
export interface Stall {
  stall: HTMLElement;
  tabs: HTMLElement;
  sub: HTMLElement;
  grid: HTMLUListElement;
  foot: HTMLElement;
  confirm: HTMLElement;
  toast: HTMLElement;
}

/** Quầy chợ: mái ngói + dải tên [title] + nút đóng, cột gỗ hai bên, hàng tab, bảng giấy (dòng phụ, lưới, chân). */
export function buildStall(title: string, onClose: () => void): Stall {
  const stall = h('div', 'ch-stall');
  const roof = h('div', 'ch-roof');
  roof.setAttribute('aria-hidden', 'true');
  const name = h('div', 'ch-title');
  name.append(h('h2', '', title));
  const close = button('ch-close', svgIcon(ICON_X, 26, undefined, { ...STROKE, 'stroke-width': '3.4' }));
  close.setAttribute('aria-label', 'Đóng');
  close.addEventListener('click', onClose);
  ganPhim(close, 'dong', 'tp');
  const tabs = h('div', 'ch-tabs');
  tabs.setAttribute('role', 'tablist');
  const sub = h('div', 'ch-sub');
  const grid = h('ul', 'ch-grid');
  const foot = h('div', 'ch-foot');
  const board = h('div', 'ch-board');
  const head = h('div', 'ch-head');
  head.append(sub);
  board.append(head, grid, foot);
  const frame = h('div', 'ch-frame');
  frame.append(tabs, board);
  const confirm = h('div', 'ch-confirm');
  confirm.hidden = true;
  confirm.setAttribute('role', 'dialog');
  const toast = h('div', 'ch-toast');
  toast.hidden = true;
  toast.setAttribute('role', 'status');
  stall.append(roof, name, close, frame, confirm, toast);
  return { stall, tabs, sub, grid, foot, confirm, toast };
}

/** Tab lớn (viên): biểu tượng + nhãn; đang chọn = son viền ngọc. */
export function tabButton(icon: Node, label: string, on: boolean, onPick: () => void): HTMLButtonElement {
  const b = button(on ? 'ch-tab on' : 'ch-tab', icon, h('span', '', label));
  b.setAttribute('role', 'tab');
  b.setAttribute('aria-selected', String(on));
  b.addEventListener('click', onPick);
  return b;
}

/** Ô xu số dư ở chân bảng. */
export function moneyChip(el: HTMLElement, balance: string): void {
  el.replaceChildren(coin(20), h('b', '', balance));
  el.setAttribute('aria-label', `Văn tiền: ${balance}`);
}

/** Móc trống cho đủ trang (như quầy còn chỗ treo) — chỉ trang trí. */
export function blanks(n: number): HTMLLIElement[] {
  return Array.from({ length: Math.max(0, n) }, () => {
    const li = h('li', 'ch-card blank');
    li.setAttribute('aria-hidden', 'true');
    li.append(h('span', 'ch-blank'));
    return li;
  });
}

/** "‹ 1/2 ›" trên bảng gỗ nhỏ. */
export function pager(p: { page: number; pages: number }, text: string, turn: (d: number) => void): HTMLElement {
  const wrap = h('div', 'ch-pager');
  const prev = button('ch-turn', '‹');
  const next = button('ch-turn', '›');
  prev.setAttribute('aria-label', 'Trang trước');
  next.setAttribute('aria-label', 'Trang sau');
  prev.disabled = p.page <= 0;
  next.disabled = p.page >= p.pages - 1;
  prev.addEventListener('click', () => turn(-1));
  next.addEventListener('click', () => turn(1));
  ganPhim(prev, 'trangTruoc');
  ganPhim(next, 'trangSau', 'tp');
  wrap.append(prev, h('span', 'ch-pageNo', text), next);
  return wrap;
}

/** Nội dung hộp xác nhận mua. */
export interface ConfirmSpec {
  art: Node[];
  title: string;
  sub: string;
  qtyLabel: string;
  qtys: readonly number[];
  qty: number;
  rows: readonly (readonly [string, string])[];
  buyText: string;
  /** không mua được (thiếu tiền…) → nút "Mua" nét đứt, không bấm được */
  blocked: boolean;
  onQty(k: number): void;
  onCancel(): void;
  onBuy(): void;
}

/** Hộp xác nhận mua: hình + câu hỏi + dòng phụ, × 1 · × 5 · × 10, Đang có / Giá / Còn lại, "Thôi" + "Mua · n". */
export function confirmNodes(c: ConfirmSpec): HTMLElement[] {
  const top = h('div', 'ch-cTop');
  const art = h('span', 'ch-art');
  art.append(...c.art);
  const txt = h('div', 'ch-cTxt');
  txt.append(h('b', '', c.title), h('span', '', c.sub));
  top.append(art, txt);
  const qty = h('div', 'ch-qty');
  qty.setAttribute('role', 'radiogroup');
  qty.setAttribute('aria-label', c.qtyLabel);
  for (const k of c.qtys) {
    const b = button(k === c.qty ? 'on' : '', `× ${k}`);
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(k === c.qty));
    b.addEventListener('click', () => c.onQty(k));
    qty.append(b);
  }
  const dl = h('dl');
  for (const [k, val] of c.rows) dl.append(h('dt', '', k), h('dd', '', val));
  const cancel = button('ch-cancel', 'Thôi');
  ganPhim(cancel, 'huy'); // Esc = Thôi
  cancel.addEventListener('click', c.onCancel);
  const buy = c.blocked ? button('ch-buy short', c.buyText) : button('ch-buy', coinIcon(20), c.buyText);
  if (c.blocked) buy.setAttribute('aria-disabled', 'true');
  else buy.addEventListener('click', c.onBuy);
  const row = h('div', 'ch-cRow');
  row.append(cancel, buy);
  return [top, qty, dl, row];
}

/** Tấm báo trong quầy (title + dòng phụ) hiện [ms] rồi ẩn; trả mã hẹn giờ. */
export function showToast(toast: HTMLElement, title: string, sub: string, ms: number, timer: number): number {
  const txt = h('div', 'ch-cTxt');
  txt.append(h('b', '', title));
  if (sub) txt.append(h('span', '', sub));
  toast.replaceChildren(txt);
  toast.hidden = false;
  window.clearTimeout(timer);
  return window.setTimeout(() => (toast.hidden = true), ms);
}
