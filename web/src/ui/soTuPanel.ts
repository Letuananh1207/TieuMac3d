/**
 * Sổ từ (R-VAT-6 — thiết kế 2026-11-21.3 `so-tu.png`): album hai trang dùng **nguyên khung túi đồ** (gỗ + giấy kem + gáy, cột
 * tab mép phải, nút đóng tròn son — `bag.css`, khung bảng chung R-HUD-5 qua `bangFit`), thêm dải son "n/N" trên cùng. Tab = nơi
 * (chữ, chưa có hình nơi). Ô đã nhặt: pinyin to + chữ Hán nhỏ + loa (chạm → phát âm) + sao ngọc nếu đã nói được; chưa nhặt: bóng
 * xám "?". Chưa có hình từng từ → không hình (phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-vat.md`). Chỉ là bộ sưu tập — không
 * nối lịch ôn. Dữ liệu dựng sẵn ở `zones/tuVatView.ts` (`soTu`). DOM dựng bằng createElement / textContent.
 */
import './bag.css';
import './tuVat.css';
import { bangFit } from './bang';
import type { OTu, SoTuView } from '../zones/tuVatView';
import { tuTheoMa } from '../zones/tuVung/tu';
import { phatTu } from './amTu';
import { nhanCap } from './theTu';
import { h } from './chatText';
import { STROKE, svgIcon } from './decorIcons';
import { ICON_CLOSE } from './toolbarIcons';
import { ICON_LOA, ICON_SAO } from './tuVatIcons';

/** ô mỗi trang (3 × 3) */
const PER_PAGE = 9;

export class SoTuPanel {
  private readonly dim = h('div');
  private readonly root = h('section');
  private readonly dai = h('div', 'st-dai');
  private readonly left = h('div', 'bg-grid');
  private readonly right = h('div', 'bg-grid');
  private readonly tabs = h('div', 'bg-tabs');

  constructor(
    private readonly close: () => void,
    private readonly pickTab: (i: number) => void,
  ) {
    this.dim.id = 'soTuDim';
    this.dim.hidden = true;
    this.dim.addEventListener('pointerdown', () => this.close());
    this.root.id = 'soTuPanel';
    this.root.hidden = true;
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', 'Sổ từ');
    const book = h('div', 'bg-book');
    const paper = h('div', 'bg-paper');
    const p1 = h('div', 'bg-page bg-right');
    const p2 = h('div', 'bg-page bg-right');
    p1.append(this.left);
    p2.append(this.right);
    paper.append(p1, p2);
    const shut = h('button', 'bg-close');
    shut.type = 'button';
    shut.setAttribute('aria-label', 'Đóng Sổ từ');
    shut.append(svgIcon(ICON_CLOSE, 22, undefined, { ...STROKE, 'stroke-width': '3.4' }));
    shut.addEventListener('click', () => this.close());
    book.append(paper, this.dai, shut);
    this.tabs.setAttribute('role', 'tablist');
    this.root.append(book, this.tabs);
    document.body.append(this.dim, this.root);
    window.addEventListener('resize', () => this.isOpen && bangFit(this.root));
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  show(on: boolean): void {
    this.root.hidden = !on;
    this.dim.hidden = !on;
    if (on) bangFit(this.root); // khung bảng chung (R-HUD-5)
  }

  render(v: SoTuView): void {
    this.dai.textContent = v.ribbon;
    this.dai.setAttribute('aria-label', `Đã nhặt ${v.ribbon} từ`);
    this.tabs.replaceChildren(...v.tabs.map((name, i) => this.tab(name, i === v.tab, i)));
    this.left.replaceChildren(...this.page(v.cells.slice(0, PER_PAGE)));
    this.right.replaceChildren(...this.page(v.cells.slice(PER_PAGE, PER_PAGE * 2)));
  }

  private tab(name: string, on: boolean, i: number): HTMLButtonElement {
    const b = h('button', on ? 'bg-tab st-tab on' : 'bg-tab st-tab', name);
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(on));
    b.addEventListener('click', () => this.pickTab(i));
    return b;
  }

  private page(cells: readonly OTu[]): HTMLElement[] {
    const out: HTMLElement[] = cells.map((c) => this.cell(c));
    while (out.length < PER_PAGE) out.push(h('span', 'bg-cell empty'));
    return out;
  }

  private cell(c: OTu): HTMLElement {
    const t = tuTheoMa(c.word);
    if (!c.got || !t) {
      const o = h('span', 'bg-cell st-o chua', '?');
      o.setAttribute('aria-label', 'Từ chưa nhặt');
      return o;
    }
    const o = h('button', 'bg-cell st-o');
    o.type = 'button';
    o.setAttribute('aria-label', `Nghe ${t.pinyin} — ${t.meaning}${c.star ? ', đã nói được' : ''}`);
    const han = h('span', 'han', t.han);
    han.lang = 'zh';
    o.append(nhanCap(t, 'tv-cap st-cap'), h('b', '', t.pinyin), han);
    const loa = svgIcon(ICON_LOA, 18, undefined, { ...STROKE, 'stroke-width': '2' });
    loa.classList.add('st-loa');
    o.append(loa);
    if (c.star) {
      const sao = svgIcon(ICON_SAO, 28);
      sao.classList.add('st-sao');
      o.append(sao);
    }
    o.addEventListener('click', () => phatTu(t));
    return o;
  }
}
