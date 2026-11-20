/**
 * Bảng "Cửa hàng gia viên" (R-VUON-14, thiết kế 2026-11-19.2 — mẫu "Quầy chợ mái ngói" `design/concept/cua-hang-gia-vien/ban-2.png`,
 * chất liệu túi đồ "Giấy + son"): quầy gỗ mái ngói đỏ, dải tên giấy, nút đóng tròn son; 3 tab chính (Hạt giống · Đạo cụ · Bán),
 * tab phụ thời gian lớn (Mau lớn · Thường · Lâu lớn); lưới thẻ giấy treo dây 4 × 2 (màn dọc 2 × 3), lật "‹ 1/2 ›". Mua: hộp xác
 * nhận × 1 · × 5 · × 10 (`shopView.confirmView`); bán: chạm thẻ = 1 cái, "Bán hết". Cả bảng co theo màn (`--k`). Không giữ
 * luật — chữ + số ở `zones/cuaHang.ts`, thao tác qua [CuaHangHost] (`homeGarden.ts`). DOM dựng bằng `createElement`.
 */
import { buyCards, CUA_HANG_TITLE, CUA_TABS, farmBoughtView, farmConfirmView, pageOf, pageText, perItemText, SEED_SPEEDS, SELL_CAPPED, sellCards, sellFoot, type BuyCard, type CuaTab, type FarmRow, type FarmStock, type SeedSpeed, type SellCard } from '../zones/cuaHang';
import type { FarmGood } from '../zones/nong';
import { bagKey, boughtView, confirmView, SEED_QTY, type GardenBag, type ShopEntry } from '../zones/shopView';
import type { Garden } from '../zones/vuon';
import { formatCoins } from '../zones/wallet';
import { cropPicture, SEED_PACK } from './cropArt';
import { COIN, STROKE, svgIcon, type SvgNode } from './decorIcons';
import { itemPicture } from './nongArt';
import { FERT_BAG } from './vuonIcons';
import { coinIcon } from './wallet';
import './cuaHang.css';

/** Tấm "Đã mua" hiện 2,5 s. */
const BOUGHT_MS = 2500;

const ICON_X: readonly SvgNode[] = [['path', { d: 'M7 7l10 10M17 7L7 17' }]];
const CLOCK: readonly SvgNode[] = [['circle', { cx: '12', cy: '12', r: '8.5' }], ['path', { d: 'M12 7.5V12l3 2' }]];
const BASKET: readonly SvgNode[] = [
  ['path', { d: 'M7 10a5 5 0 0 1 10 0', fill: 'none', stroke: '#8A5A34', 'stroke-width': '1.8' }],
  ['circle', { cx: '9', cy: '10.5', r: '2.6', fill: '#D9573B' }],
  ['circle', { cx: '14.5', cy: '10', r: '2.6', fill: '#7DB54E' }],
  ['path', { d: 'M3.5 11.5h17l-2 8.5H5.5z', fill: '#C8955B', stroke: '#8A5A34', 'stroke-width': '1.2' }],
  ['path', { d: 'M5 15h14', stroke: '#8A5A34', 'stroke-width': '1' }],
];

function h<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

function button(cls: string, ...kids: (Node | string)[]): HTMLButtonElement {
  const b = h('button', cls);
  b.type = 'button';
  b.append(...kids);
  return b;
}

const coin = (size: number): SVGElement => svgIcon(COIN, size, '0 0 100 100');
const line = (icon: SVGElement, text: string): HTMLElement => {
  const r = h('span', 'ch-row');
  r.append(icon, h('span', '', text));
  return r;
};

/** Hình thẻ mua: cây chín + gói hạt góc / bao phân / cá giống, thức ăn cá (hình nông trại). */
function buyArt(c: BuyCard, size: number): Node[] {
  if (c.farm) return [itemPicture(c.farm, size)];
  if (!c.crop) return [svgIcon(FERT_BAG, size, '4 6 40 40')];
  const pack = svgIcon(SEED_PACK, Math.round(size * 0.42), '0 0 26 26');
  pack.classList.add('pack');
  return [cropPicture(c.crop, size), pack];
}

export interface CuaHangHost {
  balance(): number;
  /** túi hạt + `phan` */
  bag(): GardenBag;
  garden(): Garden;
  farm(): FarmRow[];
  today(): number;
  /** mua [count] (hạt / phân) — `true` = đã mua */
  buy(entry: ShopEntry, count: number): Promise<boolean>;
  /** ao + kho nông trại (thẻ cá giống / thức ăn cá — R-NONG-11); không có nông trại → `null` */
  farmStock(): FarmStock | null;
  /** mua [count] món nông trại (`nongAct buy`) — `true` = đã mua */
  buyFarm(item: FarmGood, count: number): Promise<boolean>;
  /** bán 1 cái của [card]; `null` = "Bán hết"; [from] = điểm màn xu bay ra */
  sell(card: SellCard | null, from: { x: number; y: number } | null): Promise<boolean>;
  closed(): void;
}

export class CuaHangPanel {
  private readonly root = h('section');
  private readonly dim = h('div');
  private readonly fit = h('div', 'ch-fit');
  private readonly tabs = h('div', 'ch-tabs');
  private readonly sub = h('div', 'ch-sub');
  private readonly money = h('span', 'ch-money');
  private readonly grid = h('ul', 'ch-grid');
  private readonly foot = h('div', 'ch-foot');
  private readonly confirm = h('div', 'ch-confirm');
  private readonly toast = h('div', 'ch-toast');
  private tab: CuaTab = 'hat';
  private speed: SeedSpeed = 'mau';
  private page = 0;
  private picked: BuyCard | null = null;
  private qty = 1;
  private busy = false;
  private toastTimer = 0;

  constructor(private readonly host: CuaHangHost) {
    this.root.id = 'cuaHang';
    this.root.hidden = true;
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', CUA_HANG_TITLE);
    this.dim.id = 'cuaHangDim';
    this.dim.hidden = true;
    this.dim.addEventListener('click', () => this.close());
    this.fit.append(this.build());
    this.root.append(this.fit);
    document.body.append(this.dim, this.root);
    window.addEventListener('resize', () => this.isOpen && this.scale());
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  /** Mở ở tab Hạt giống · Mau lớn, trang 1. */
  open(): void {
    this.tab = 'hat';
    this.speed = 'mau';
    this.page = 0;
    this.picked = null;
    this.toast.hidden = true;
    this.root.hidden = false;
    this.dim.hidden = false;
    document.body.classList.add('cua-hang');
    this.render();
    this.scale();
  }

  close(): void {
    if (this.root.hidden) return;
    if (this.picked) return this.pick(null);
    this.root.hidden = true;
    this.dim.hidden = true;
    window.clearTimeout(this.toastTimer);
    document.body.classList.remove('cua-hang');
    this.host.closed();
  }

  /** Quầy chợ: mái ngói + dải tên + nút đóng, cột gỗ hai bên, hàng tab, bảng giấy (tab phụ, lưới, chân). */
  private build(): HTMLElement {
    const stall = h('div', 'ch-stall');
    const roof = h('div', 'ch-roof');
    roof.setAttribute('aria-hidden', 'true');
    const title = h('div', 'ch-title');
    title.append(h('h2', '', CUA_HANG_TITLE));
    const close = button('ch-close', svgIcon(ICON_X, 26, undefined, { ...STROKE, 'stroke-width': '3.4' }));
    close.setAttribute('aria-label', 'Đóng');
    close.addEventListener('click', () => this.close());
    this.tabs.setAttribute('role', 'tablist');
    const board = h('div', 'ch-board');
    const head = h('div', 'ch-head');
    head.append(this.sub);
    board.append(head, this.grid, this.foot);
    const frame = h('div', 'ch-frame');
    frame.append(this.tabs, board);
    this.confirm.hidden = true;
    this.confirm.setAttribute('role', 'dialog');
    this.toast.hidden = true;
    this.toast.setAttribute('role', 'status');
    stall.append(roof, title, close, frame, this.confirm, this.toast);
    return stall;
  }

  /** Co cả quầy vừa màn (trừ safe area + lề 12). */
  private scale(): void {
    const css = getComputedStyle(document.documentElement);
    const px = (v: string): number => parseFloat(css.getPropertyValue(v)) || 0;
    const w = window.innerWidth - px('--sa-left') - px('--sa-right') - 24;
    const hh = window.innerHeight - px('--sa-top') - px('--sa-bottom') - 24;
    const k = Math.min(1, w / this.fit.offsetWidth, hh / this.fit.offsetHeight);
    this.fit.style.setProperty('--k', String(Math.max(0.4, k)));
  }

  private get perPage(): number {
    return window.innerHeight > window.innerWidth ? 6 : 8;
  }

  private render(): void {
    this.money.replaceChildren(coin(20), h('b', '', formatCoins(this.host.balance())));
    this.money.setAttribute('aria-label', `Văn tiền: ${formatCoins(this.host.balance())}`);
    this.tabs.replaceChildren(
      ...CUA_TABS.map((t) => {
        const icon = t.id === 'hat' ? svgIcon(SEED_PACK, 22, '0 0 26 26') : t.id === 'dao-cu' ? svgIcon(FERT_BAG, 24, '4 6 40 40') : coin(20);
        const b = button(t.id === this.tab ? 'ch-tab on' : 'ch-tab', icon, h('span', '', t.label));
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', String(t.id === this.tab));
        b.addEventListener('click', () => this.go(t.id, this.speed));
        return b;
      }),
    );
    if (this.tab === 'ban') this.renderSell();
    else this.renderBuy();
    this.renderConfirm();
  }

  private go(tab: CuaTab, speed: SeedSpeed): void {
    this.tab = tab;
    this.speed = speed;
    this.page = 0;
    this.picked = null;
    this.render();
  }

  private renderBuy(): void {
    if (this.tab === 'hat') {
      this.sub.className = 'ch-sub folders';
      this.sub.replaceChildren(
        ...SEED_SPEEDS.map((s) => {
          const b = button(s.id === this.speed ? 'ch-folder on' : 'ch-folder', s.label);
          b.setAttribute('aria-pressed', String(s.id === this.speed));
          b.addEventListener('click', () => this.go('hat', s.id));
          return b;
        }),
      );
    } else {
      this.sub.className = 'ch-sub note';
      this.sub.replaceChildren(h('span', '', 'Phân bón: cây chưa chín mau lớn gấp đôi · cá giống thả thẳng vào ao'));
    }
    const all = buyCards(this.tab as 'hat' | 'dao-cu', this.speed, this.host.bag(), this.host.farmStock());
    const p = pageOf(all, this.page, this.perPage);
    this.page = p.page;
    this.grid.replaceChildren(...p.cards.map((c) => this.buyCard(c)), ...this.blanks(p.cards.length));
    this.foot.replaceChildren(this.money, this.pager(p));
  }

  /** Thẻ giấy treo dây: dải tên, ô hình (+ số trong túi), giá · thời gian · thu hoạch. */
  private buyCard(c: BuyCard): HTMLLIElement {
    const li = h('li', 'ch-card');
    const b = button('ch-tag');
    b.setAttribute('aria-label', `Mua ${c.entry.name} · ${c.price} Văn tiền`);
    const art = h('span', 'ch-art');
    art.append(...buyArt(c, 56));
    if (c.inBag > 0) art.append(h('span', 'ch-have', `${c.inBag}`));
    const rows = h('span', 'ch-rows');
    rows.append(line(coin(15), formatCoins(c.price)));
    if (c.time) rows.append(line(svgIcon(CLOCK, 15, undefined, { ...STROKE, 'stroke-width': '2' }), c.time));
    if (c.yieldText) rows.append(line(svgIcon(BASKET, 16), c.yieldText));
    if (c.note) rows.append(h('span', 'ch-row note', c.note));
    b.append(h('span', 'ch-name', c.name), art, rows);
    b.addEventListener('click', () => this.pick(c));
    li.append(b);
    return li;
  }

  private renderSell(): void {
    const g = this.host.garden();
    const farm = this.host.farm();
    const today = this.host.today();
    const f = sellFoot(g, farm, today);
    this.sub.className = 'ch-sub sold';
    const bar = h('span', `ch-bar${f.frac >= 1 ? ' full' : ''}`);
    const fill = h('i');
    fill.style.width = `${Math.round(f.frac * 100)}%`;
    bar.append(fill);
    const note = f.capped ? h('span', 'ch-capped', SELL_CAPPED) : f.capLeft ? h('span', 'ch-capLeft', f.capLeft) : null;
    this.sub.replaceChildren(h('span', '', f.soldText), bar, ...(note ? [note] : []));
    const all = sellCards(g, farm, today);
    const p = pageOf(all, this.page, this.perPage);
    this.page = p.page;
    if (f.empty) {
      const li = h('li', 'ch-empty');
      li.append(h('b', '', f.empty), h('span', '', 'Luống chín có lấp lánh · trứng, cá, sữa, bầu, dưa cũng bán ở đây.'));
      this.grid.replaceChildren(li);
    } else this.grid.replaceChildren(...p.cards.map((c) => this.sellCard(c)), ...this.blanks(p.cards.length));
    const foot: HTMLElement[] = [this.money, this.pager(p)];
    if (f.allText) {
      const allBtn = button('ch-sellAll', coinIcon(20), f.allText);
      allBtn.addEventListener('click', () => void this.sellNow(null, allBtn));
      foot.push(allBtn);
    }
    this.foot.replaceChildren(...foot);
  }

  private sellCard(c: SellCard): HTMLLIElement {
    const li = h('li', 'ch-card');
    const b = button(c.canSell ? 'ch-tag' : 'ch-tag off');
    b.setAttribute('aria-label', `Bán 1 ${c.name} · ${c.price} Văn tiền`);
    const art = h('span', 'ch-art');
    art.append(itemPicture(c.id, 56), h('span', 'ch-have', `× ${c.count}`));
    const rows = h('span', 'ch-rows');
    rows.append(line(coin(15), perItemText(c.price)), h('span', 'ch-row note', c.canSell ? 'Chạm để bán 1' : 'Đủ trần hôm nay'));
    b.append(h('span', 'ch-name', c.name), art, rows);
    if (c.canSell) b.addEventListener('click', () => void this.sellNow(c, b));
    else b.setAttribute('aria-disabled', 'true');
    li.append(b);
    return li;
  }

  private async sellNow(c: SellCard | null, from: HTMLElement): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    const r = from.getBoundingClientRect();
    await this.host.sell(c, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
    this.busy = false;
    if (this.isOpen) this.render();
  }

  /** Móc trống cho đủ trang (như quầy còn chỗ treo) — chỉ trang trí. */
  private blanks(n: number): HTMLLIElement[] {
    return Array.from({ length: Math.max(0, this.perPage - n) }, () => {
      const li = h('li', 'ch-card blank');
      li.setAttribute('aria-hidden', 'true');
      li.append(h('span', 'ch-blank'));
      return li;
    });
  }

  /** "‹ 1/2 ›" trên bảng gỗ nhỏ. */
  private pager(p: { page: number; pages: number }): HTMLElement {
    const wrap = h('div', 'ch-pager');
    const prev = button('ch-turn', '‹');
    const next = button('ch-turn', '›');
    prev.setAttribute('aria-label', 'Trang trước');
    next.setAttribute('aria-label', 'Trang sau');
    prev.disabled = p.page <= 0;
    next.disabled = p.page >= p.pages - 1;
    prev.addEventListener('click', () => this.turn(-1));
    next.addEventListener('click', () => this.turn(1));
    wrap.append(prev, h('span', 'ch-pageNo', pageText(p)), next);
    return wrap;
  }

  private turn(d: number): void {
    this.page += d;
    this.render();
  }

  private pick(c: BuyCard | null): void {
    this.picked = c;
    this.qty = 1;
    this.renderConfirm();
  }

  /** Hộp xác nhận mua (R-VUON-9): hình + câu hỏi + dòng phụ, × 1 · × 5 · × 10, Đang có / Giá / Còn lại, "Thôi" + "Mua · n". */
  private renderConfirm(): void {
    const c = this.picked;
    this.confirm.hidden = !c;
    if (!c) return void this.confirm.replaceChildren();
    const item = c.entry;
    const stock = this.host.farmStock();
    const v = c.farm && stock ? farmConfirmView(c.farm, this.host.balance(), this.qty, stock) : { ...confirmView(item, this.host.balance(), { count: this.qty, inBag: this.host.bag()[bagKey(item)!] ?? 0 }), full: false };
    const top = h('div', 'ch-cTop');
    const art = h('span', 'ch-art');
    art.append(...buyArt(c, 60));
    const txt = h('div', 'ch-cTxt');
    txt.append(h('b', '', `${v.before} ${v.after}`), h('span', '', v.sub));
    top.append(art, txt);
    const qty = h('div', 'ch-qty');
    qty.setAttribute('role', 'radiogroup');
    qty.setAttribute('aria-label', c.crop ? 'Số hạt' : c.farm ? 'Số con / gói' : 'Số bao');
    for (const k of SEED_QTY) {
      const b = button(k === this.qty ? 'on' : '', `× ${k}`);
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(k === this.qty));
      b.addEventListener('click', () => {
        this.qty = k;
        this.renderConfirm();
      });
      qty.append(b);
    }
    const dl = h('dl');
    for (const [k, val] of v.rows) dl.append(h('dt', '', k), h('dd', '', val));
    const cancel = button('ch-cancel', 'Thôi');
    cancel.addEventListener('click', () => this.pick(null));
    const no = v.short > 0 || v.full;
    const buy = no ? button('ch-buy short', v.buy) : button('ch-buy', coinIcon(20), v.buy);
    if (no) buy.setAttribute('aria-disabled', 'true');
    else buy.addEventListener('click', () => void this.buy(c));
    const row = h('div', 'ch-cRow');
    row.append(cancel, buy);
    this.confirm.replaceChildren(top, qty, dl, row);
  }

  private async buy(c: BuyCard): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    const ok = c.farm ? await this.host.buyFarm(c.farm, this.qty) : await this.host.buy(c.entry, this.qty);
    this.busy = false;
    this.picked = null;
    if (ok) {
      const v = c.farm ? farmBoughtView(c.farm) : boughtView(c.entry);
      const txt = h('div', 'ch-cTxt');
      txt.append(h('b', '', v.title), h('span', '', v.sub));
      this.toast.replaceChildren(txt);
      this.toast.hidden = false;
      window.clearTimeout(this.toastTimer);
      this.toastTimer = window.setTimeout(() => (this.toast.hidden = true), BOUGHT_MS);
    }
    if (this.isOpen) this.render();
  }
}
