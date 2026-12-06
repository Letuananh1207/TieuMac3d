/**
 * Túi đồ (R-TUI-1 — thiết kế 2026-11-18.13 kiểu 摩尔 "Giấy + son", ảnh mẫu `design/concept/tui-do-kieu-moly/giay-son.png`):
 * **cuốn sổ mở** giữa màn, giấy kem viền gỗ. Trang trái = thẻ nhân vật: dải tên, khung nhân vật 3D xoay được (`bagPortrait.ts`,
 * chỉ vẽ khi túi mở), huy hiệu ngọc góc, dòng tiền đồng + số Văn tiền. Trang phải = lưới ô giấy 3×4 (hình món + số góc dưới
 * phải; chạm → ô viền son + dòng chi tiết dưới lưới), lật trang "‹ 1/1 ›" (`bagPages.ts`). Cột tab chỉ hình dọc mép phải (tab
 * chọn nền son) — 4 ngăn `bagTabs` phân loại kiểu 摩尔 (V-164; Trang phục chỉ hiện khi đã có hình `trang-phuc`). Nút đóng tròn son góc trên phải. Màn dọc: thẻ nhân vật thu gọn một hàng trên lưới (CSS).
 * Tab Trang phục (R-TP-3, thiết kế 2026-11-22.28): lọc vị trí + Mặc — `ui/bagOutfit.ts`; cởi = chạm món trên người ở thẻ nhân vật (V-254); ngăn khác **chỉ xem**. Đóng: nút đóng, chạm cảnh, nút quay lại. Dữ liệu dựng sẵn ở `zones/tuiDo.ts`. DOM dựng bằng createElement.
 */
import './bag.css';
import { bangFit } from './bang';
import { MANG_PRICES } from '../zones/mang';
import { BAG_TEXT, bagTabs, chamTrenNguoi, slotEmpty, type BagTab, type BagView, type OutfitFilter } from '../zones/tuiDo';
import type { OutfitAct, OutfitState } from '../zones/trangPhuc';
import { NhanMon, OutfitFilterBar, ganEnter, outfitSlots } from './bagOutfit';
import { cropOf, type CropId } from '../zones/vuon';
import { growText } from '../zones/vuonHud';
import { formatCoins } from '../zones/wallet';
import { bagPage } from './bagPages';
import { BagPortrait, type PortraitModel } from './bagPortrait';
import { h } from './chatText';
import { cropPicture } from './cropArt';
import { itemPicture } from './nongArt';
import { phatTu } from './amTu';
import { TU_VUNG } from '../zones/tuVung/tu';
import { COIN, STROKE, svgIcon, type SvgNode } from './decorIcons';
import { hinhImg, isHinh, type HinhId } from './hinh';
import { shootIcon } from './trucLamIcons';
import { ICON_CLOSE } from './toolbarIcons';
import { FERT_BAG } from './vuonIcons';
import { coinIcon } from './wallet';
import { ganLatTrang } from './latTrang';
import { ganPhim } from './phimNho';
import { chipCap, chungChiMini } from './lopHocTrang';
import { SoTienDoTui } from './bagSoTienDo';

/** Chữ riêng của khung sổ (chỉ tiếng Việt — R-HUD-4). Chưa có tên người chơi → dải tên ghi "Đệ tử". */
const UI_TEXT = { name: 'Đệ tử', prev: 'Trang trước', next: 'Trang sau' } as const;
/** Cỡ hình gốc trong ô (px) — CSS co theo cỡ ô. */
const ART = 52;

/** Ô chứng chỉ (R-TUI-1): giấy mini + nhãn cấp góc trên trái (thiết kế 2026-11-22.19 `LopHoc-tui-do-doc`). */
function certArt(cap: number): HTMLElement {
  const box = h('span', 'bg-cert');
  box.append(chungChiMini('bg-cert-mini'), chipCap(cap, 'bg-cert-cap'));
  return box;
}

/** Hình tab (V-164): Đồ dùng = bình tưới, Nông sản = giỏ thu hoạch (hình đợt 2); Sách = cuốn sách nét bên dưới. */
const TAB_HINH: Readonly<Record<'dung' | 'nong', HinhId>> = { dung: 'tuoi', nong: 'thu' };
/** Hình tab Trang phục (phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tab-trang-phuc.md`) — chưa có trong `hinh.g.ts` → ẩn tab. */
const OUTFIT_ID: string = 'trang-phuc';
const OUTFIT: HinhId | null = isHinh(OUTFIT_ID) ? OUTFIT_ID : null;
const TABS = bagTabs(OUTFIT !== null);

/** Cuốn sách bìa nâu, dải ngọc (hình tạm — chưa có hình minh hoạ cuốn sách; tab Sách + ô sách). */
const BOOK: readonly SvgNode[] = [
  ['path', { d: 'M9 8.5c0-2 1.6-3.5 3.5-3.5H38v34H13c-2.2 0-4 1.8-4 4z', fill: '#B9773F', stroke: '#7E4F31', 'stroke-width': '2', 'stroke-linejoin': 'round' }],
  ['path', { d: 'M9 43c0-2.2 1.8-4 4-4h25v4.5H13', fill: '#FBF5EA', stroke: '#7E4F31', 'stroke-width': '2', 'stroke-linejoin': 'round' }],
  ['rect', { x: '17', y: '12', width: '15', height: '9', rx: '1.5', fill: '#F3D9A4', stroke: '#7E4F31', 'stroke-width': '1.6' }],
  ['path', { d: 'M30 39v8l3-2.2 3 2.2v-8z', fill: '#4FA383', stroke: '#2F6E55', 'stroke-width': '1.4', 'stroke-linejoin': 'round' }],
];
const bookIcon = (size: number): SVGElement => svgIcon(BOOK, size, '0 0 48 48');
/** Ngôi sao ngọc ở góc khung ảnh. */
const STAR: readonly SvgNode[] = [
  ['path', { d: 'M24 3l6.2 13 14.3 1.9-10.4 10 2.6 14.1L24 35.2 11.3 42l2.6-14.1L3.5 17.9 17.8 16z', fill: '#7CC7A6', stroke: '#3E8C6E', 'stroke-width': '2.4', 'stroke-linejoin': 'round' }],
  ['path', { d: 'M24 13c-4 4-4 9 0 12 3 2 2 6-2 7', fill: 'none', stroke: '#2F6E55', 'stroke-width': '2.4', 'stroke-linecap': 'round' }],
];

/** Dòng từ đã học trong thẻ chi tiết sản phẩm nông trại (R-NONG-8); chưa học / không có từ → không gì. */
function farmWord(word: string | null): HTMLElement[] {
  const tu = word ? TU_VUNG.find((t) => t.id === word) : undefined;
  if (!tu) return [];
  const w = h('button', 'bg-word');
  w.type = 'button';
  w.setAttribute('aria-label', `Nghe ${tu.pinyin}`);
  w.append(h('span', 'han', tu.han), ` ${tu.pinyin} · ${tu.meaning}`);
  w.addEventListener('click', () => phatTu(tu));
  return [w];
}

/** Một ô của lưới: hình, số (null = không số), dòng chi tiết khi chạm. */
interface Slot {
  key: string;
  label: string;
  art: () => Element;
  n: number | null;
  info: () => (string | Node)[];
  /** tab Trang phục: ô mờ, "có/tổng" (R-TP-3) */
  dim?: boolean;
  corner?: string;
}

/** "bán (đồng) n / cái" (gardenSellPrice). */
function sellLine(crop: CropId): HTMLElement {
  const sell = h('span', 'bg-sell');
  sell.append('bán ', svgIcon(COIN, 13, '0 0 100 100'), ` ${cropOf(crop)?.sell ?? 0} / cái`);
  return sell;
}

export class BagPanel {
  private readonly dim = h('div');
  private readonly root = h('section');
  private readonly coins = h('div', 'bg-coins');
  private readonly frame = h('div', 'bg-frame');
  private readonly grid = h('div', 'bg-grid');
  private readonly info = h('div', 'bg-info');
  private readonly pageNo = h('span', 'bg-pageNo');
  private readonly prev = h('button', 'bg-turn');
  private readonly next = h('button', 'bg-turn');
  private readonly tabs = h('div', 'bg-tabs');
  private readonly tienDo = new SoTienDoTui(); // Sổ tiến độ HSK đầu ngăn Sách (R-VONG-4)
  private readonly portrait: BagPortrait | null;
  /** nhãn tên món vừa chạm trên người (R-TP-3, V-254) */
  private readonly tag = new NhanMon();
  private open = false;
  private tab: BagTab = TABS[0]!.tab;
  private view: BagView | null = null;
  /** ô đang chọn (dòng chi tiết) */
  private picked: string | null = null;
  private page = 0;
  /** lọc vị trí tab Trang phục (R-TP-3) — mở túi → Tất cả */
  private filter: OutfitFilter = 'all';
  private readonly loc = new OutfitFilterBar((f) => {
    this.filter = f;
    this.picked = null;
    this.page = 0;
    this.draw();
  });

  constructor(
    private readonly close: () => void,
    /** dựng bản nhân vật cho thẻ (thiếu → khung chỉ có nền) */
    model?: () => Promise<PortraitModel>,
    /** "Mở" ở ô Sổ từ (R-VAT-6) */
    private readonly openSoTu: () => void = () => {},
    /** "Xem" ở ô chứng chỉ → giấy chứng nhận (R-LOP-5) */
    private readonly openCert: (cap: number) => void = () => {},
    /** Mặc / Cởi / Mặc cả bộ (R-TP-3 — `outfitAct`): đồ mới, `null` = không được */
    private readonly wear: (a: OutfitAct) => Promise<OutfitState | null> = async () => null,
  ) {
    this.dim.id = 'bagDim';
    this.dim.hidden = true;
    this.dim.addEventListener('pointerdown', () => this.close()); // chạm cảnh → đóng
    this.root.id = 'bagPanel';
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', BAG_TEXT.bagTitle);
    this.root.hidden = true;
    ganLatTrang(this.grid, () => this.open, (d) => {
      const b = d < 0 ? this.prev : this.next;
      if (b.disabled) return false;
      b.click();
      return true;
    }); // ← / → + vuốt lưới = lật trang (chân dung 3D còn dùng vuốt)

    // trang trái: thẻ nhân vật
    const left = h('div', 'bg-page bg-left');
    const badge = svgIcon(STAR, 40, '0 0 48 48');
    badge.classList.add('bg-badge');
    this.portrait = model ? new BagPortrait(model, (slot) => void this.tapWorn(slot)) : null;
    if (this.portrait) this.frame.append(this.portrait.host);
    this.frame.append(badge, this.tag.el);
    const side = h('div', 'bg-side');
    side.append(h('div', 'bg-name', UI_TEXT.name), this.coins);
    left.append(this.frame, side);

    // trang phải: lưới + chi tiết + lật trang
    const right = h('div', 'bg-page bg-right');
    const pager = h('div', 'bg-pager');
    this.turnButton(this.prev, '‹', UI_TEXT.prev, -1);
    this.turnButton(this.next, '›', UI_TEXT.next, 1);
    pager.append(this.prev, this.pageNo, this.next);
    right.append(this.loc.el, this.tienDo.el, this.grid, this.info, pager);
    ganEnter(this.info, () => this.open); // máy: Enter = nút dòng chi tiết

    const book = h('div', 'bg-book');
    const paper = h('div', 'bg-paper');
    paper.append(left, right);
    const shut = h('button', 'bg-close');
    shut.type = 'button';
    shut.setAttribute('aria-label', BAG_TEXT.bagClose);
    shut.append(svgIcon(ICON_CLOSE, 22, undefined, { ...STROKE, 'stroke-width': '3.4' }));
    shut.addEventListener('click', () => this.close());
    book.append(paper, shut);
    this.tabs.setAttribute('role', 'tablist');
    this.root.append(book, this.tabs);
    document.body.append(this.dim, this.root);
    window.addEventListener('resize', () => this.open && bangFit(this.root));
  }

  get isOpen(): boolean {
    return this.open;
  }

  show(on: boolean): void {
    this.open = on;
    this.root.hidden = !on;
    this.dim.hidden = !on;
    this.picked = null;
    this.page = 0;
    this.filter = 'all';
    this.loc.toggle(false);
    this.tag.show(null);
    if (on) this.tab = TABS[0]!.tab; // mở túi → tab đầu (R-TUI-1)
    document.body.classList.toggle('bag-open', on);
    if (on) this.portrait?.start();
    else this.portrait?.stop();
    this.draw();
    if (on) bangFit(this.root); // khung bảng chung (R-HUD-5)
  }

  /** Mở sẵn tab [tab] (và ô [picked]) — Canvas 3D chụp so thiết kế. */
  showTab(tab: BagTab, picked: string | null = null): void {
    this.tab = tab;
    this.picked = picked;
    this.page = 0;
    this.draw();
  }

  /** Vẽ lại theo số đã lưu. */
  render(v: BagView): void {
    this.view = v;
    this.coins.hidden = v.coins === null;
    this.coins.replaceChildren(coinIcon(34), h('span', '', formatCoins(v.coins ?? 0)));
    this.coins.setAttribute('aria-label', `Văn tiền: ${v.coins ?? 0}`);
    this.draw();
  }

  private turnButton(b: HTMLButtonElement, text: string, label: string, step: number): void {
    b.type = 'button';
    b.textContent = text;
    b.setAttribute('aria-label', label);
    ganPhim(b, step < 0 ? 'trangTruoc' : 'trangSau', step < 0 ? 'tl' : 'tp');
    b.addEventListener('click', () => {
      this.page += step;
      this.picked = null;
      this.draw();
    });
  }

  private draw(): void {
    const v = this.view;
    if (!v || !this.open) return;
    this.tabs.replaceChildren(...TABS.map(({ tab, label }) => this.tabButton(tab, label)));
    this.loc.el.hidden = this.tab !== 'phuc';
    if (this.tab === 'phuc') this.loc.render(v.outfit, this.filter, v.outfitSets);
    this.tienDo.ve(v.book.tienDo, this.tab === 'sach', v.book.certs.length > 0);
    this.root.classList.toggle('co-tien-do', this.tab === 'sach' && v.book.tienDo.length > 0);
    const all = this.slots(v);
    const pg = bagPage(all, this.page);
    this.page = pg.page;
    const cells: HTMLElement[] = pg.items.map((s) => this.cell(s));
    const so = this.tab === 'sach' && v.book.tienDo.length ? Math.max(3, Math.ceil(cells.length / 3) * 3) : 12; // Sách có Sổ tiến độ: chỉ đủ hàng
    while (cells.length < so) cells.push(h('span', 'bg-cell empty'));
    this.grid.replaceChildren(...cells);
    this.pageNo.textContent = pg.label;
    this.prev.disabled = pg.page === 0;
    this.next.disabled = pg.page >= pg.pages - 1;
    const pick = all.find((s) => s.key === this.picked);
    this.info.className = pick ? 'bg-info on' : 'bg-info';
    this.info.replaceChildren(...(pick ? pick.info() : this.hint(v, all.length === 0)));
  }

  private tabButton(tab: BagTab, label: string): HTMLButtonElement {
    const b = h('button', tab === this.tab ? 'bg-tab on' : 'bg-tab');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-label', label);
    b.setAttribute('aria-selected', String(tab === this.tab));
    b.title = label;
    b.append(tab === 'sach' ? bookIcon(40) : hinhImg(tab === 'phuc' ? OUTFIT! : TAB_HINH[tab], 40));
    b.addEventListener('click', () => {
      this.tab = tab;
      this.picked = null;
      this.page = 0;
      this.loc.toggle(false);
      this.draw();
    });
    return b;
  }

  private cell(s: Slot): HTMLButtonElement {
    const on = s.key === this.picked;
    const b = h('button', on ? 'bg-cell on' : 'bg-cell');
    b.type = 'button';
    b.setAttribute('aria-label', s.label);
    b.setAttribute('aria-pressed', String(on));
    b.append(s.art());
    if (s.dim) b.classList.add('mo');
    if (s.corner) b.append(h('span', 'bo-corner', s.corner));
    if (s.n !== null) b.append(h('span', s.n > 0 ? 'bg-num' : 'bg-num zero', String(s.n)));
    b.addEventListener('click', () => {
      this.picked = on ? null : s.key;
      this.draw();
    });
    return b;
  }

  /** Dòng dưới lưới khi chưa chạm ô: ngăn trống → chỗ lấy; còn lại → "Chỉ xem…" của ngăn. */
  private hint(v: BagView, empty: boolean): HTMLElement[] {
    const text = {
      phuc: empty ? slotEmpty(this.filter) : '',
      dung: empty ? BAG_TEXT.bagUseEmpty : BAG_TEXT.bagUseHint,
      nong: empty ? BAG_TEXT.bagCropsEmpty : BAG_TEXT.bagCropsHint,
      sach: v.book.certs.length ? BAG_TEXT.bagReadOnly : v.book.empty,
    }[this.tab];
    return [h('span', '', text)];
  }

  /** Các ô của ngăn đang mở, theo thứ tự dữ liệu `BagView` (R-TUI-1, V-164). */
  private slots(v: BagView): Slot[] {
    switch (this.tab) {
      case 'phuc':
        return outfitSlots(v.outfit, this.filter, (a) => void this.doWear(a), v.outfitSets);
      case 'dung':
        return [
          ...v.seeds.items.map((c) => ({
            key: `hat-${c.crop}`,
            label: `${c.name} × ${c.n}`,
            art: () => cropPicture(c.crop, ART),
            n: c.n,
            info: () => [h('b', '', c.name), h('span', '', `Lớn trong ${growText(cropOf(c.crop)!)}`), sellLine(c.crop)], // gardenSeedGrown
          })),
          // vật tư: Phân bón (R-VUON-12), Cỏ khô · Thức ăn cá (R-NONG-8)
          ...(v.fert > 0
            ? [{ key: 'phan-bon', label: `${BAG_TEXT.bagFert} × ${v.fert}`, art: () => svgIcon(FERT_BAG, ART, '0 0 48 48'), n: v.fert, info: () => [h('b', '', `${BAG_TEXT.bagFert} × ${v.fert}`), h('span', '', BAG_TEXT.bagSuppliesSection)] }]
            : []),
          ...v.feed.map((c) => ({ key: c.item, label: `${c.name} × ${c.n}`, art: () => itemPicture(c.item, ART), n: c.n, info: () => [h('b', '', `${c.name} × ${c.n}`), h('span', '', c.price)] })),
        ];
      case 'nong':
        return [
          ...v.crops.items.map((c) => ({ key: c.crop, label: `${c.name} × ${c.n}`, art: () => cropPicture(c.crop, ART), n: c.n, info: () => [h('b', '', c.name), sellLine(c.crop)] })),
          // sản phẩm nông trại (R-NONG-8): hình `nongArt.ts`; từ HSK đã học → dòng chữ + pinyin, chạm nghe (R-AM-5)
          ...v.farm.map((c) => ({
            key: c.item,
            label: `${c.name} × ${c.n}`,
            art: () => itemPicture(c.item, ART),
            n: c.n,
            info: () => [h('b', '', `${c.name} × ${c.n}`), h('span', '', c.price), ...farmWord(c.word)],
          })),
          // lâm sản Thung Trúc (R-MANG-3/5)
          ...v.forest.items.map((c) => ({
            key: c.kind,
            label: `${c.name} × ${c.n}`,
            art: () => shootIcon(ART, c.kind === 'mang-to'),
            n: c.n,
            info: () => [h('b', '', `${c.name} × ${c.n}`), h('span', '', `${BAG_TEXT.bagForestWhere} ${MANG_PRICES[c.kind]} Văn / cái`)],
          })),
        ];
      case 'sach': {
        const soTu = v.book.soTu;
        return [
          // chứng chỉ lớp học (R-LOP-5, thiết kế 2026-11-22.19 `LopHoc-tui-do-doc`): giấy mini + nhãn cấp, "Xem" → giấy chứng nhận
          ...v.book.certs.map((c) => ({
            key: `chung-chi-${c.cap}`,
            label: c.name,
            art: () => certArt(c.cap),
            n: null,
            info: () => [h('b', '', c.name), h('span', '', c.detail), this.certButton(c.cap)],
          })),
          // Sổ từ (R-VAT-6, R-TUI-1): bộ sưu tập từ nhặt ở vật — nút "Mở"
          ...(soTu !== null
            ? [{ key: 'so-tu', label: `${BAG_TEXT.bagSoTu} ${soTu}`, art: () => bookIcon(ART), n: null, info: () => [h('b', '', BAG_TEXT.bagSoTu), h('span', '', `${soTu} ${BAG_TEXT.bagSoTuNote}`), this.soTuButton()] }]
            : []),
        ];
      }
    }
  }

  /** Chạm món trên người ở thẻ nhân vật (R-TP-3, V-254): nhãn tên; món thường → cởi (về lưới), đồ nhập môn → chỉ tên. Mọi tab. */
  private async tapWorn(slot: string): Promise<void> {
    const v = this.view;
    const c = v && chamTrenNguoi(v.outfit, slot);
    if (!c) return;
    this.tag.show(c.ten);
    if (c.coi) await this.doWear(c.coi);
  }

  /** Mặc / Cởi / Mặc cả bộ → vẽ lại với đồ mới (món mặc rời lưới, món cởi về lưới). */
  private async doWear(a: OutfitAct): Promise<void> {
    const s = await this.wear(a);
    if (s && this.view) this.view = { ...this.view, outfit: s };
    this.draw();
  }

  private certButton(cap: number): HTMLButtonElement {
    const btn = h('button', 'bg-read', BAG_TEXT.bagCertView);
    btn.type = 'button';
    btn.setAttribute('aria-label', `${BAG_TEXT.bagCertView} chứng chỉ HSK ${cap}`);
    btn.addEventListener('click', () => this.openCert(cap));
    return btn;
  }

  private soTuButton(): HTMLButtonElement {
    const btn = h('button', 'bg-read', BAG_TEXT.bagSoTuOpen);
    btn.type = 'button';
    btn.setAttribute('aria-label', `${BAG_TEXT.bagSoTuOpen} ${BAG_TEXT.bagSoTu}`);
    btn.addEventListener('click', () => this.openSoTu());
    return btn;
  }
}
