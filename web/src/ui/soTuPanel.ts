/**
 * Sổ từ (R-VAT-6 — thiết kế 2026-11-21.3 `so-tu.png`): album dùng **nguyên khung túi đồ** (gỗ + giấy kem + gáy, cột tab mép phải,
 * nút đóng tròn son — `bag.css`, khung bảng chung R-HUD-5 qua `bangFit`), thêm dải son "n/N" trên cùng. Tab = cấp HSK (V-156).
 * **Đủ 304 từ** (V-161). **Ô to lấp kín trang** (V-168, người dùng 2026-11-21 "các ô đang nhỏ và để trống"): màn ngang / máy tính
 * hai trang 3 × 3 (18 ô / mặt), màn dọc một trang 3 × 4 (12 ô / mặt) — `soTu.css`; lật trang "‹ n/m ›", dòng gợi ý ô chưa nhặt.
 * Ô đã nhặt: hình của từ + pinyin + chữ Hán + nhãn HSK + sao nếu đã nói được — **chạm → lật sang "trang từ"** ngay trong sổ (V-168,
 * không phát âm ngay): trang trái hình to + chữ Hán to + pinyin + nhãn + nghĩa + nút nghe; trang phải câu ví dụ + nghe câu + Nói theo
 * + nơi tìm thấy / bài học; "‹ Quay lại" về đúng mặt lưới. Màn dọc: trang từ là một trang cuộn. Chưa nhặt: ảnh xám / "?" — chạm →
 * dòng gợi ý. Bản máy tính (R-DIEU-9): ← / → (PageUp / PageDown) lật mặt, ↑ / ↓ chọn ô (viền sáng), Enter mở, Q / E đổi tab, Esc đóng; trang
 * từ: Space / Shift+Space nghe từ / câu, R Nói theo, 1 / 2 tự chấm, ← / → từ trước / sau, Backspace về lưới (`key`); cảm ứng: vuốt ngang = ← / →. Dữ liệu dựng sẵn ở `zones/tuVatView.ts` (`soTu`), `zones/soTuTrang.ts` (`trangTu`). DOM: createElement / textContent.
 */
import './bag.css';
import './tuVat.css';
import './soTu.css';
import { bangFit } from './bang';
import { SO_TU_O, SO_TU_O_DOC, doiMat, type OTu, type SoTuView } from '../zones/tuVatView';
import { chamO, quayLai, type SoTuNav, type TrangTu } from '../zones/soTuTrang';
import { diO, phimLuoi, phimTrang } from '../zones/phimTu';
import { nhanNut } from '../zones/phimNut';
import { vuotLat } from './latTrang';
import { tuTheoMa, type Tu } from '../zones/tuVung/tu';
import { phatTu } from './amTu';
import { ngheButton, nhanCap } from './theTu';
import { h } from './chatText';
import { STROKE, svgIcon } from './decorIcons';
import { NoiTheo, phimNho } from './noiTheo';
import { ganPhim } from './phimNho';
import { ICON_CLOSE } from './toolbarIcons';
import { ICON_LOA, ICON_SAO } from './tuVatIcons';

const DOC = '(orientation:portrait)';

export interface SoTuHooks {
  close(): void;
  pickTab(i: number): void;
  /** lật mặt sổ: chỉ số mặt mới */
  pickPage(page: number): void;
  /** dữ liệu trang từ của mã từ */
  trang(word: string): TrangTu | null;
  /** ← / → ở trang từ: từ đã nhặt kế trong tab ([d] = 1 sau, −1 trước; [per] = ô mỗi mặt) + mặt lưới của nó; hết → `null` */
  ke(word: string, d: 1 | -1, per: number): { word: string; page: number } | null;
  /** "Giống rồi" trên trang từ → sao (R-VAT-4) */
  said(t: Tu): void;
}

export class SoTuPanel {
  private readonly dim = h('div');
  private readonly root = h('section');
  private readonly dai = h('div', 'st-dai');
  private readonly left = h('div', 'bg-grid st-luoi-o');
  private readonly right = h('div', 'bg-grid st-luoi-o');
  private readonly tabs = h('div', 'bg-tabs');
  private readonly goi = h('div', 'bg-info st-goi');
  private readonly prev = h('button', 'bg-turn');
  private readonly next = h('button', 'bg-turn');
  private readonly pageNo = h('span', 'bg-pageNo');
  /** mặt "trang từ": trang trái (chữ) + trang phải (câu, Nói theo) */
  private readonly tp = h('div', 'st-tp');
  private readonly tpTrai = h('div', 'bg-page st-tp-trai');
  private readonly tpPhai = h('div', 'bg-page st-tp-phai');
  private readonly noiTheo: NoiTheo;
  private anh: (word: string) => string | null = () => null;
  private view: SoTuView | null = null;
  private nav: SoTuNav = { tab: 0, page: 0, tu: null, chon: null };
  /** từ đang dựng trên trang từ (Nói theo chỉ đặt lại khi đổi từ) */
  private tpWord: string | null = null;
  private per = SO_TU_O;
  /** ô đang chọn bằng phím trên mặt lưới (chỉ số trong mặt) + phần tử ô đang vẽ */
  private oPhim = 0;
  private oEls: HTMLElement[] = [];

  constructor(private readonly hooks: SoTuHooks) {
    this.noiTheo = new NoiTheo((t) => hooks.said(t));
    this.dim.id = 'soTuDim';
    this.dim.hidden = true;
    this.dim.addEventListener('pointerdown', () => hooks.close());
    this.root.id = 'soTuPanel';
    this.root.hidden = true;
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', 'Sổ từ');
    const book = h('div', 'bg-book');
    const paper = h('div', 'bg-paper');
    const p1 = h('div', 'bg-page bg-right st-luoi');
    const p2 = h('div', 'bg-page bg-right st-luoi');
    this.goi.setAttribute('aria-live', 'polite');
    const chan1 = h('div', 'st-chan');
    chan1.append(this.goi);
    const chan2 = h('div', 'st-chan');
    this.turn(this.prev, '‹', 'Trang trước', -1);
    this.turn(this.next, '›', 'Trang sau', 1);
    this.prev.classList.add('st-tai', 'st-tai-trai');
    this.next.classList.add('st-tai', 'st-tai-phai');
    this.pageNo.classList.add('st-so');
    p1.append(this.left, chan1);
    p2.append(this.right, chan2);
    this.tp.append(this.tpTrai, this.tpPhai);
    paper.append(p1, p2, this.tp, this.pageNo);
    const shut = h('button', 'bg-close');
    shut.type = 'button';
    shut.setAttribute('aria-label', 'Đóng Sổ từ');
    shut.append(svgIcon(ICON_CLOSE, 22, undefined, { ...STROKE, 'stroke-width': '3.4' }), phimNho(nhanNut('dong')));
    shut.addEventListener('click', () => hooks.close());
    book.append(paper, this.dai, this.prev, this.next, shut);
    this.tabs.setAttribute('role', 'tablist');
    this.root.append(book, this.tabs);
    document.body.append(this.dim, this.root);
    window.addEventListener('resize', () => this.isOpen && this.xoay());
    vuotLat(this.root, (d) => this.lat(d)); // vuốt ngang = lật mặt (lưới) / sang từ trước-sau (trang từ)
  }

  /** Lật một bước: lưới → mặt trước / sau; trang từ → từ đã nhặt trước / sau trong tab. `true` = đã lật. */
  private lat(d: -1 | 1): boolean {
    const v = this.view;
    if (!this.isOpen || !v) return false;
    if (!this.nav.tu) {
      const sang = v.page + d;
      if (sang < 0 || sang >= v.pages) return false;
      this.hooks.pickPage(sang);
      return true;
    }
    const k = this.hooks.ke(this.nav.tu, d, this.per);
    if (!k) return false;
    if (k.page !== v.page) this.hooks.pickPage(k.page); // render đưa về lưới → mở lại trang từ ngay dưới
    this.nav = { ...this.nav, tu: k.word, chon: null };
    const i = this.view?.cells.findIndex((c) => c.word === k.word) ?? -1;
    if (i >= 0) {
      this.oPhim = i;
      this.veOPhim();
    }
    this.veTrang();
    return true;
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  /** Ô mỗi mặt theo hướng màn: dọc một trang 3 × 4, ngang hai trang 3 × 3. */
  get perFace(): number {
    return typeof matchMedia === 'function' && matchMedia(DOC).matches ? SO_TU_O_DOC : SO_TU_O;
  }

  /** Đang xem trang từ. */
  get xemTu(): boolean {
    return this.isOpen && this.nav.tu !== null;
  }

  show(on: boolean): void {
    this.root.hidden = !on;
    this.dim.hidden = !on;
    if (!on) this.veLuoi();
    if (on) bangFit(this.root); // khung bảng chung (R-HUD-5)
  }

  /** "‹ Quay lại" / Esc trên trang từ → đúng mặt lưới trước. */
  quayLai(): void {
    this.nav = quayLai(this.nav);
    this.veLuoi();
  }

  /** [anh] = ảnh vật theo mã từ (`null` = chưa có). Đổi tab / mặt → về lưới. */
  render(v: SoTuView, anh: (word: string) => string | null = () => null): void {
    this.per = this.perFace;
    if (this.view && (this.view.tab !== v.tab || this.view.page !== v.page)) {
      this.nav = { ...this.nav, tu: null, chon: null };
      if (this.view.tab !== v.tab) this.oPhim = 0;
    }
    this.nav = { ...this.nav, tab: v.tab, page: v.page };
    this.view = v;
    this.anh = anh;
    const chon = v.cells.find((c) => c.word === this.nav.chon && !c.got);
    if (!chon) this.nav = { ...this.nav, chon: null };
    this.goi.textContent = chon?.goi ?? '';
    this.pageNo.textContent = v.pageLabel;
    this.pageNo.setAttribute('aria-label', `Trang ${v.page + 1} trên ${v.pages}`);
    this.prev.disabled = v.page <= 0;
    this.next.disabled = v.page >= v.pages - 1;
    this.dai.textContent = v.progress;
    this.dai.setAttribute('aria-label', `Đã nhặt ${v.progress} từ ${v.tabs[v.tab] ?? ''}`);
    this.tabs.replaceChildren(...v.tabs.map((name, i) => this.tab(name, i === v.tab, i, v.caps[i])));
    const doc = this.per === SO_TU_O_DOC;
    const half = doc ? this.per : this.per / 2;
    this.left.replaceChildren(...this.page(v.cells.slice(0, half), half));
    this.right.replaceChildren(...(doc ? [] : this.page(v.cells.slice(half, this.per), half)));
    this.oEls = [...this.left.children, ...this.right.children].filter((e): e is HTMLElement => e instanceof HTMLElement && e.classList.contains('st-o'));
    this.oPhim = Math.max(0, Math.min(this.oPhim, this.oEls.length - 1));
    this.veOPhim();
    this.veTrang();
  }

  /**
   * Phím khi sổ đang mở (bản máy tính — R-DIEU-9; [key] chữ thường). Trang từ: Space nghe từ, Shift+Space nghe câu, R Nói theo,
   * 1 / 2 tự chấm, ← / → từ trước / sau, Backspace về lưới, Esc đóng. Lưới: ← / → (PageUp / PageDown) lật mặt, ↑ / ↓ chọn ô, Enter mở, Q / E đổi tab, Esc đóng.
   * Phím đi / hành động của nhân vật bị nuốt. `true` = đã dùng phím.
   */
  key(key: string, shift: boolean): boolean {
    if (!this.isOpen || !this.view) return false;
    const v = this.view;
    if (this.nav.tu) {
      const a = phimTrang(key, shift);
      const t = tuTheoMa(this.nav.tu);
      if (!a) return false;
      if ((a === 'ngheTu' || a === 'ngheCau') && t) phatTu(t, a === 'ngheCau');
      else if (a === 'noi') this.noiTheo.bam();
      else if (a === 'giong' || a === 'chua') this.noiTheo.chamPhim(a === 'giong');
      else if (a === 'lai') this.quayLai();
      else if (a === 'truoc' || a === 'sau') this.lat(a === 'sau' ? 1 : -1);
      else if (a === 'dong') this.hooks.close();
      return true;
    }
    const a = phimLuoi(key);
    if (!a) return false;
    if (a === 'len' || a === 'xuong') {
      const d = diO(this.oPhim, a, this.per, this.per === SO_TU_O_DOC, this.oEls.length);
      const sang = v.page + d.mat;
      if (d.mat && (sang < 0 || sang >= v.pages)) return true; // mép mặt đầu / cuối: đứng yên
      this.oPhim = d.i;
      if (d.mat) this.hooks.pickPage(sang);
      else this.veOPhim();
    } else if (a === 'mo') {
      const c = v.cells[this.oPhim];
      if (c) this.cham(c);
    } else if (a === 'matTruoc' || a === 'matSau') {
      this.lat(a === 'matSau' ? 1 : -1);
    } else if (a === 'tabTruoc' || a === 'tabSau') {
      const n = v.tabs.length;
      if (n > 1) this.hooks.pickTab((v.tab + (a === 'tabSau' ? 1 : n - 1)) % n);
    } else if (a === 'dong') this.hooks.close();
    return true;
  }

  /** Viền sáng ô đang chọn bằng phím (CSS chỉ hiện ở bản máy tính). */
  private veOPhim(): void {
    this.oEls.forEach((e, i) => e.classList.toggle('phim-chon', i === this.oPhim));
  }

  /** Xoay màn: số ô mỗi mặt đổi → mặt mới chứa ô đầu của mặt cũ. */
  private xoay(): void {
    bangFit(this.root);
    const per = this.perFace;
    if (per !== this.per && this.view) this.hooks.pickPage(doiMat(this.view.page, this.per, per));
  }

  private veLuoi(): void {
    this.nav = { ...this.nav, tu: null };
    this.veTrang();
  }

  /** Bật / tắt mặt trang từ theo `nav.tu`. */
  private veTrang(): void {
    const d = this.nav.tu ? this.hooks.trang(this.nav.tu) : null;
    const t = d ? tuTheoMa(d.word) : undefined;
    this.root.classList.toggle('xem-tu', !!t);
    if (!d || !t) {
      if (this.tpWord) this.noiTheo.dung();
      this.tpWord = null;
      return;
    }
    if (this.tpWord !== d.word) {
      this.noiTheo.datTu(t, d.star);
      this.tp.scrollTop = 0;
    }
    this.tpWord = d.word;
    this.dungTrai(d, t);
    this.dungPhai(d, t);
  }

  private dungTrai(d: TrangTu, t: Tu): void {
    const lai = h('button', 'tt-so st-lai', '‹ Quay lại');
    lai.type = 'button';
    lai.append(phimNho(nhanNut('quayLai')));
    lai.setAttribute('aria-label', 'Quay lại trang ô từ');
    lai.addEventListener('click', () => this.quayLai());
    const dau = h('div', 'st-tp-dau');
    dau.append(lai, nhanCap(t, 'tv-cap st-tp-cap'));
    if (d.star) {
      const sao = svgIcon(ICON_SAO, 30);
      sao.classList.add('st-tp-sao');
      sao.setAttribute('aria-label', 'Đã nói được');
      dau.append(sao);
    }
    const url = this.anh(d.word);
    const han = h('div', 'han st-tp-han', d.han);
    han.lang = 'zh';
    const am = h('div', 'st-tp-am');
    am.style.setProperty('--n', String(Math.max(1, [...d.pinyin].length)));
    am.append(h('b', 'st-tp-py', d.pinyin), ngheButton(t, 30, nhanNut('ngheLai')));
    this.tpTrai.replaceChildren(dau, ...(url ? [hinhVat(url, 'st-tp-hinh')] : []), han, am, h('div', 'st-tp-nghia', d.meaning));
  }

  private dungPhai(d: TrangTu, t: Tu): void {
    const cau = h('div', 'st-tp-cau');
    const han = h('div', 'han st-tp-cau-han', d.example.han);
    han.lang = 'zh';
    const nghe = h('button', t.amCau ? 'tv-nghe st-tp-nghe' : 'tv-nghe st-tp-nghe im');
    nghe.type = 'button';
    nghe.setAttribute('aria-label', 'Nghe câu ví dụ');
    nghe.append(svgIcon(ICON_LOA, 26, undefined, { ...STROKE, 'stroke-width': '2.2' }));
    nghe.append(phimNho(`⇧ ${nhanNut('ngheLai')}`));
    nghe.addEventListener('click', () => phatTu(t, true));
    const dong = h('div', 'st-tp-dong');
    dong.append(han, nghe);
    cau.append(h('div', 'st-tp-nhan', 'Câu ví dụ'), dong, h('div', 'st-tp-cau-py', d.example.pinyin), h('div', 'st-tp-cau-nghia', d.example.meaning));
    const noi = h('div', 'st-tp-noi');
    for (const line of [d.noi, d.bai, d.nhat]) if (line) noi.append(h('span', '', line));
    this.tpPhai.replaceChildren(cau, h('div', 'st-tp-nhan', 'Nói theo'), this.noiTheo.el, noi);
  }

  private turn(b: HTMLButtonElement, text: string, label: string, step: number): void {
    b.type = 'button';
    b.textContent = text;
    b.setAttribute('aria-label', label);
    ganPhim(b, step < 0 ? 'trangTruoc' : 'trangSau', step < 0 ? 'tl' : 'tp');
    b.addEventListener('click', () => this.view && this.hooks.pickPage(this.view.page + step));
  }

  private tab(name: string, on: boolean, i: number, cap: number): HTMLButtonElement {
    const b = h('button', `bg-tab st-tab cap-${cap}${on ? ' on' : ''}`, name);
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(on));
    b.addEventListener('click', () => this.hooks.pickTab(i));
    return b;
  }

  private page(cells: readonly OTu[], n: number): HTMLElement[] {
    const out: HTMLElement[] = cells.map((c) => this.cell(c));
    while (out.length < n) out.push(h('span', 'bg-cell empty'));
    return out;
  }

  /** Chạm ô: đã nhặt → trang từ; chưa nhặt → dòng gợi ý (R-VAT-6). */
  private cham(c: OTu): void {
    const i = this.view?.cells.indexOf(c) ?? -1;
    if (i >= 0) this.oPhim = i;
    this.nav = chamO(this.nav, c);
    if (this.view) this.render(this.view, this.anh);
  }

  private cell(c: OTu): HTMLElement {
    const t = tuTheoMa(c.word);
    const url = this.anh(c.word);
    if (!c.got || !t) {
      const o = h('button', `bg-cell st-o chua${url ? ' co-hinh' : ''}${c.word === this.nav.chon ? ' on' : ''}`, url ? '' : '?');
      o.type = 'button';
      if (url) o.append(hinhVat(url, 'st-hinh xam'));
      o.setAttribute('aria-label', `Từ chưa nhặt — ${c.goi}`);
      o.addEventListener('click', () => this.cham(c));
      return o;
    }
    const o = h('button', 'bg-cell st-o');
    o.type = 'button';
    o.setAttribute('aria-label', `Mở trang ${t.pinyin} — ${t.meaning}${c.star ? ', đã nói được' : ''}${c.place ? ` — ở ${c.place}` : ''}`);
    const han = h('span', 'han', t.han);
    han.lang = 'zh';
    o.append(nhanCap(t, 'tv-cap st-cap'));
    if (url) o.append(hinhVat(url, 'st-hinh'));
    o.append(h('b', '', t.pinyin), han);
    o.classList.toggle('co-hinh', !!url);
    if (c.star) {
      const sao = svgIcon(ICON_SAO, 28);
      sao.classList.add('st-sao');
      o.append(sao);
    }
    o.addEventListener('click', () => this.cham(c)); // trang từ, không phát âm ngay (V-168)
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
