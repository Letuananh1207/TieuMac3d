/**
 * Sổ từ (R-VAT-6 — thiết kế 2026-11-21.3 `so-tu.png`): album hai trang dùng **nguyên khung túi đồ** (gỗ + giấy kem + gáy, cột
 * tab mép phải, nút đóng tròn son — `bag.css`, khung bảng chung R-HUD-5 qua `bangFit`), thêm dải son "n/N" trên cùng. Tab = cấp HSK
 * (V-156; chữ "HSK n", dải son = tiến độ cấp đó; nơi tìm thấy chỉ ở nhãn trợ năng — ô không đủ chỗ). **Đủ 304 từ** (V-161): 18 ô / mặt,
 * lật trang "‹ n/m ›" chân trang phải (kiểu túi đồ `.bg-pager`), dòng gợi ý chân trang trái. Ô đã nhặt: hình của từ (hình Gemini
 * `hinhTu` 2026-11-21.5 → ảnh chụp chính vật V-153 → chưa có thì thôi) + pinyin + chữ Hán nhỏ + loa + sao ngọc nếu đã nói được —
 * chạm → thẻ từ (phát âm); chưa nhặt: cùng ảnh tô xám nếu đã có, không thì bóng xám "?" — chạm → dòng gợi ý. Chỉ là bộ sưu tập —
 * không nối lịch ôn. Dữ liệu dựng sẵn ở `zones/tuVatView.ts` (`soTu`). DOM dựng bằng createElement / textContent.
 */
import './bag.css';
import './tuVat.css';
import { bangFit } from './bang';
import type { OTu, SoTuView } from '../zones/tuVatView';
import { tuTheoMa } from '../zones/tuVung/tu';
import { nhanCap } from './theTu';
import { h } from './chatText';
import { STROKE, svgIcon } from './decorIcons';
import { ICON_CLOSE } from './toolbarIcons';
import { ICON_LOA, ICON_SAO } from './tuVatIcons';

/** ô mỗi trang (3 × 3) — hai trang = `SO_TU_O` */
const PER_PAGE = 9;

export class SoTuPanel {
  private readonly dim = h('div');
  private readonly root = h('section');
  private readonly dai = h('div', 'st-dai');
  private readonly left = h('div', 'bg-grid');
  private readonly right = h('div', 'bg-grid');
  private readonly tabs = h('div', 'bg-tabs');
  private readonly goi = h('div', 'bg-info st-goi');
  private readonly prev = h('button', 'bg-turn');
  private readonly next = h('button', 'bg-turn');
  private readonly pageNo = h('span', 'bg-pageNo');
  private anh: (word: string) => string | null = () => null;
  private view: SoTuView | null = null;
  /** ô chưa nhặt đang chọn (viền son + dòng gợi ý) */
  private chon: string | null = null;

  constructor(
    private readonly close: () => void,
    private readonly pickTab: (i: number) => void,
    /** lật mặt sổ: chỉ số mặt mới */
    private readonly pickPage: (page: number) => void = () => {},
    /** chạm ô đã nhặt → thẻ từ */
    private readonly openWord: (word: string) => void = () => {},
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
    this.goi.setAttribute('aria-live', 'polite');
    const chan1 = h('div', 'st-chan');
    chan1.append(this.goi);
    const pager = h('div', 'bg-pager st-chan');
    this.turn(this.prev, '‹', 'Trang trước', -1);
    this.turn(this.next, '›', 'Trang sau', 1);
    pager.append(this.prev, this.pageNo, this.next);
    p1.append(this.left, chan1);
    p2.append(this.right, pager);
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

  /** [anh] = ảnh vật theo mã từ (`null` = chưa có). */
  render(v: SoTuView, anh: (word: string) => string | null = () => null): void {
    if (this.view && (this.view.tab !== v.tab || this.view.page !== v.page)) this.chon = null;
    this.view = v;
    this.anh = anh;
    const chon = v.cells.find((c) => c.word === this.chon && !c.got);
    if (!chon) this.chon = null;
    this.goi.textContent = chon?.goi ?? '';
    this.pageNo.textContent = v.pageLabel;
    this.pageNo.setAttribute('aria-label', `Trang ${v.page + 1} trên ${v.pages}`);
    this.prev.disabled = v.page <= 0;
    this.next.disabled = v.page >= v.pages - 1;
    this.dai.textContent = v.progress;
    this.dai.setAttribute('aria-label', `Đã nhặt ${v.progress} từ ${v.tabs[v.tab] ?? ''}`);
    this.tabs.replaceChildren(...v.tabs.map((name, i) => this.tab(name, i === v.tab, i, v.caps[i])));
    this.left.replaceChildren(...this.page(v.cells.slice(0, PER_PAGE)));
    this.right.replaceChildren(...this.page(v.cells.slice(PER_PAGE, PER_PAGE * 2)));
  }

  private turn(b: HTMLButtonElement, text: string, label: string, step: number): void {
    b.type = 'button';
    b.textContent = text;
    b.setAttribute('aria-label', label);
    b.addEventListener('click', () => this.view && this.pickPage(this.view.page + step));
  }

  private tab(name: string, on: boolean, i: number, cap: number): HTMLButtonElement {
    const b = h('button', `bg-tab st-tab cap-${cap}${on ? ' on' : ''}`, name);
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
    const url = this.anh(c.word);
    if (!c.got || !t) {
      const o = h('button', `bg-cell st-o chua${url ? ' co-hinh' : ''}${c.word === this.chon ? ' on' : ''}`, url ? '' : '?');
      o.type = 'button';
      if (url) o.append(hinhVat(url, 'st-hinh xam'));
      o.setAttribute('aria-label', `Từ chưa nhặt — ${c.goi}`);
      o.addEventListener('click', () => {
        this.chon = c.word;
        if (this.view) this.render(this.view, this.anh);
      });
      return o;
    }
    const o = h('button', 'bg-cell st-o');
    o.type = 'button';
    o.setAttribute('aria-label', `Mở thẻ ${t.pinyin} — ${t.meaning}${c.star ? ', đã nói được' : ''}${c.place ? ` — ở ${c.place}` : ''}`);
    const han = h('span', 'han', t.han);
    han.lang = 'zh';
    o.append(nhanCap(t, 'tv-cap st-cap'));
    if (url) o.append(hinhVat(url, 'st-hinh'));
    o.append(h('b', '', t.pinyin), han);
    o.classList.toggle('co-hinh', !!url);
    const loa = svgIcon(ICON_LOA, 18, undefined, { ...STROKE, 'stroke-width': '2' });
    loa.classList.add('st-loa');
    o.append(loa);
    if (c.star) {
      const sao = svgIcon(ICON_SAO, 28);
      sao.classList.add('st-sao');
      o.append(sao);
    }
    o.addEventListener('click', () => this.openWord(t.id)); // thẻ từ phát âm khi mở (R-VAT-3)
    return o;
  }
}

/** Ảnh vật nhỏ (trang trí — trình đọc màn hình đọc nhãn ô). */
export function hinhVat(url: string, cls: string): HTMLImageElement {
  const i = h('img', cls);
  i.alt = '';
  i.draggable = false;
  i.decoding = 'async';
  i.src = url; // hình từ vựng không nạp sẵn — chỉ tải khi ô / thẻ / cuộn tạo <img>
  return i;
}
