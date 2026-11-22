/**
 * HUD dắt đi dạo (R-NONG-20 — thiết kế 2026-11-22.14, artboard `design/screens/DatDiDao-*`): (1) hàng nút ở đáy thẻ con (`.ao-tip` —
 * Dắt đi dạo / Thả về / Dắt con này: viên cao 32, dấu chân / nhà 16 + chữ 13/700), (2) chỉ báo đang dắt = nút tròn cùng kiểu cột phải
 * (Cửa hàng / Kho) đứng ngay trên nút Cửa hàng nông trại: ảnh con + huy hiệu dấu chân + quầng ngọc, nhãn = tên con; chạm → bóng kính
 * sương bên trái "Đang dắt {Tên}" + Thả về, (3) dấu chân trên đầu con (đĩa trắng 24). Ô phím T (`phimNho`) trên nút / chỉ báo — bản
 * máy tính. Chỉ dựng DOM (createElement / textContent); luật ở `zones/datDiDao.ts`, ghép ở `web/src/datDiDao.ts`. CSS `datDiDao.css`.
 */
import './datDiDao.css';
import { dangDatText, NUT_DAT_TEXT, type NutDat } from '../zones/datDiDao';
import type { FarmGood } from '../zones/nong';
import { h } from './chatText';
import { goodImg } from './khoNongArt';
import { ganPhim } from './phimNho';

const SVG_NS = 'http://www.w3.org/2000/svg';

function svg(size: number, cls: string): SVGSVGElement {
  const s = document.createElementNS(SVG_NS, 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('width', String(size));
  s.setAttribute('height', String(size));
  s.setAttribute('aria-hidden', 'true');
  s.setAttribute('class', cls);
  return s;
}

/** Dấu chân (đệm + 4 ngón) tô `currentColor`. */
export function chanSvg(size: number): SVGSVGElement {
  const s = svg(size, 'dat-chan');
  const add = (tag: string, a: Record<string, number>): void => {
    const e = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v));
    e.setAttribute('fill', 'currentColor');
    s.append(e);
  };
  add('ellipse', { cx: 12, cy: 16, rx: 4.6, ry: 3.8 });
  for (const [cx, cy] of [[6.2, 10.4], [9.6, 6.6], [14.4, 6.6], [17.8, 10.4]]) add('circle', { cx, cy, r: 2 });
  return s;
}

/** Nhà nhỏ (nút Thả về) nét `currentColor`. */
function nhaSvg(size: number): SVGSVGElement {
  const s = svg(size, 'dat-nha');
  for (const d of ['M4 11l8-6 8 6', 'M6 10v9h12v-9', 'M10 19v-5h4v5']) {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke', 'currentColor');
    p.setAttribute('stroke-width', '2');
    p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('stroke-linejoin', 'round');
    s.append(p);
  }
  return s;
}

/** Nút viên của thẻ con / bóng: [nut] đổi biểu tượng + chữ + kiểu (Thả về = trắng viền ngọc). */
export class NutDatThe {
  readonly el = h('button', 'dat-nut');
  private readonly text = h('span');
  private nut: NutDat | null = null;

  constructor(onPress: (nut: NutDat) => void, key = true) {
    this.el.type = 'button';
    this.el.append(this.text);
    if (key) ganPhim(this.el, 'datDiDao');
    this.el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.nut) onPress(this.nut);
    });
  }

  /** `null` = ẩn (ban đêm). */
  set(nut: NutDat | null): void {
    if (nut === this.nut) return;
    this.nut = nut;
    this.el.hidden = !nut;
    if (!nut) return;
    this.el.querySelector('svg')?.remove();
    this.el.prepend(nut === 'tha' ? nhaSvg(16) : chanSvg(16));
    this.text.textContent = NUT_DAT_TEXT[nut];
    this.el.classList.toggle('tha', nut === 'tha');
  }
}

/** Chỉ báo đang dắt trong cột nút phải (con của nút Cửa hàng nông trại — theo đúng mọi luật vị trí của cột) + bóng Thả về. */
export class ChiBaoDat {
  private readonly el = h('div', 'dat-chibao');
  private readonly btn = h('button', 'dat-tron');
  private readonly lbl = h('span', 'lbl');
  private readonly bong = h('div', 'dat-bong');
  private readonly ten = h('b');
  private readonly tha: NutDatThe;
  private item: FarmGood | null = null;
  private timer = 0;

  constructor(on: { open(): void; release(): void }) {
    this.el.hidden = true;
    this.btn.type = 'button';
    this.btn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggle();
      if (!this.bong.hidden) on.open();
    });
    ganPhim(this.btn, 'datDiDao');
    const head = h('div', 'dat-bong-dau');
    head.append(chanSvg(14), document.createTextNode('Đang dắt '), this.ten);
    this.tha = new NutDatThe(() => on.release(), true);
    this.tha.set('tha');
    this.bong.append(head, this.tha.el, h('i', 'dat-mui'));
    this.bong.hidden = true;
    this.el.append(this.bong, this.btn, this.lbl);
    this.el.addEventListener('pointerdown', (e) => e.stopPropagation());
    // chạm ngoài → đóng bóng
    window.addEventListener('pointerdown', (e) => {
      if (!this.bong.hidden && !(e.target instanceof Node && this.el.contains(e.target))) this.bong.hidden = true;
    });
  }

  /** Gắn vào cột (nút Cửa hàng nông trại) — chỉ báo đứng ngay trên. */
  mount(col: HTMLElement): void {
    if (this.el.parentElement !== col) col.prepend(this.el);
  }

  /** Hiện chỉ báo con [item] tên [name]. */
  show(item: FarmGood, name: string): void {
    clearTimeout(this.timer);
    this.el.classList.remove('di');
    if (item !== this.item) {
      this.item = item;
      this.btn.querySelector('img')?.remove();
      const img = goodImg(item, '');
      img.classList.add('dat-anh');
      this.btn.prepend(img);
      if (!this.btn.querySelector('.dat-huy')) {
        const badge = h('span', 'dat-huy');
        badge.append(chanSvg(13));
        this.btn.append(badge);
      }
    }
    this.lbl.textContent = name;
    this.ten.textContent = name;
    this.btn.setAttribute('aria-label', dangDatText(name));
    this.el.hidden = false;
  }

  /** Thôi dắt: thu nhỏ rồi biến (0,2 s). */
  hide(): void {
    if (this.el.hidden) return;
    this.bong.hidden = true;
    this.el.classList.add('di');
    clearTimeout(this.timer);
    this.timer = window.setTimeout(() => {
      this.el.hidden = true;
      this.el.classList.remove('di');
      this.item = null;
    }, 200);
  }

  toggle(): void {
    this.bong.hidden = !this.bong.hidden;
  }

  get open(): boolean {
    return !this.bong.hidden;
  }
}

/** Dấu chân trên đầu con đang dắt (đĩa trắng 24 + dấu chân ngọc 15) — theo điểm màn. */
export class DauChan {
  private readonly el = h('div', 'dat-dau');

  constructor() {
    this.el.append(chanSvg(15));
    this.el.hidden = true;
    this.el.setAttribute('aria-hidden', 'true');
    document.body.append(this.el);
  }

  /** Đặt ở điểm màn (x, y); `null` = ẩn. */
  place(p: { x: number; y: number } | null): void {
    this.el.hidden = !p;
    if (!p) return;
    this.el.style.left = `${p.x}px`;
    this.el.style.top = `${p.y}px`;
  }
}
