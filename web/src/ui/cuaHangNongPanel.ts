/**
 * Cửa hàng nông trại (R-NONG-11; V-171, người dùng 2026-11-21: "tham khảo của cửa hàng gia viên") — **cùng khung, CSS, luồng
 * với Cửa hàng gia viên** (`cuaHangKhung.ts` + `cuaHang.css`): quầy mái ngói, dải tên "Cửa hàng nông trại", 3 tab lớn
 * **Vật nuôi · Cá · Thức ăn** (V-195; không tab con), lưới 4 × 2 thẻ treo (màn dọc 2 × 3: dải tên, hình, giá · thời gian · sản phẩm), ô trống
 * viền nét đứt, chân: xu + "‹ 1/1 ›". Chạm thẻ → hộp xác nhận × 1 · × 5 · × 10 (số trong kho chỉ hiện ở đây). Cỡ = khung bảng
 * chung (R-HUD-5). Chữ + số ở `zones/khoNong.ts`; mua qua [CuaHangNongEvents] (`nongTrai.ts`). DOM dựng bằng `createElement`.
 */
import { pageOf, pageText } from '../zones/cuaHang';
import { CUA_HANG_NONG_TITLE, NONG_SHOP_NOTE, NONG_SHOP_TABS, nongConfirmView, shopCards, type NongShopTab, type ShopCard } from '../zones/khoNong';
import type { FarmGood, NongState } from '../zones/nong';
import { SEED_QTY } from '../zones/shopView';
import { formatCoins } from '../zones/wallet';
import { bangFit } from './bang';
import { basketIcon, blanks, buildStall, button, clockIcon, coin, confirmNodes, h, line, moneyChip, pager, showToast, tabButton } from './cuaHangKhung';
import { goodImg } from './khoNongArt';
import { ganLatTrang } from './latTrang';

/** Tấm báo hiện 2,5 s (như gia viên). */
const TOAST_MS = 2500;

export interface CuaHangNongEvents {
  close(): void;
  /** mua [count] [item] — `true` = đã mua (báo do `tell`) */
  buy(item: FarmGood, count: number): Promise<boolean>;
}

/** Hình trên tab lớn. */
const TAB_ICON: Readonly<Record<NongShopTab, FarmGood>> = { 'vat-nuoi': 'ga-trang', ca: 'ca-chep-giong', 'thuc-an': 'thuc-an-ca' };

const goodArt = (item: FarmGood, name: string): HTMLImageElement => {
  const img = goodImg(item, name);
  img.classList.add('ch-img');
  return img;
};

export class CuaHangNongPanel {
  private readonly root = h('section');
  private readonly dim = h('div');
  private readonly fit = h('div', 'ch-fit');
  private readonly money = h('span', 'ch-money');
  private readonly tabs: HTMLElement;
  private readonly sub: HTMLElement;
  private readonly grid: HTMLUListElement;
  private readonly foot: HTMLElement;
  private readonly confirm: HTMLElement;
  private readonly toast: HTMLElement;
  private s: NongState | null = null;
  private balance = 0;
  private tab: NongShopTab = 'vat-nuoi';
  private page = 0;
  private picked: ShopCard | null = null;
  private qty = 1;
  private busy = false;
  private toastTimer = 0;

  constructor(private readonly ev: CuaHangNongEvents) {
    this.root.id = 'cuaHangNong';
    this.root.hidden = true;
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', CUA_HANG_NONG_TITLE);
    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.dim.id = 'cuaHangNongDim';
    this.dim.hidden = true;
    this.dim.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.dim.addEventListener('click', () => this.back());
    const k = buildStall(CUA_HANG_NONG_TITLE, () => ev.close());
    ({ tabs: this.tabs, sub: this.sub, grid: this.grid, foot: this.foot, confirm: this.confirm, toast: this.toast } = k);
    this.fit.append(k.stall);
    this.root.append(this.fit);
    document.body.append(this.dim, this.root);
    window.addEventListener('keydown', (e) => {
      if (this.isOpen && e.key === 'Escape') this.back();
    });
    window.addEventListener('resize', () => this.isOpen && bangFit(this.fit));
    ganLatTrang(this.grid, () => this.isOpen, (d) => {
      if (this.picked) return false; // hộp xác nhận mở: nuốt phím, không lật
      this.page += d;
      this.render();
      return true;
    });
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  /** Mở ở tab Vật nuôi, trang 1. */
  open(s: NongState, balance: number): void {
    this.tab = 'vat-nuoi';
    this.page = 0;
    this.picked = null;
    this.toast.hidden = true;
    this.root.hidden = false;
    this.dim.hidden = false;
    document.body.classList.add('cua-hang-nong-open');
    this.set(s, balance);
    bangFit(this.fit);
  }

  close(): void {
    this.root.hidden = true;
    this.dim.hidden = true;
    this.picked = null;
    window.clearTimeout(this.toastTimer);
    document.body.classList.remove('cua-hang-nong-open');
  }

  /** Esc / chạm nền: hộp xác nhận đang mở → đóng hộp, không thì đóng bảng. */
  private back(): void {
    if (this.picked) this.pick(null);
    else this.ev.close();
  }

  /** Tấm báo trong quầy (đã mua / thiếu tiền). */
  tell(text: string): void {
    this.toastTimer = showToast(this.toast, text, '', TOAST_MS, this.toastTimer);
  }

  set(s: NongState, balance: number): void {
    this.s = s;
    this.balance = balance;
    if (this.isOpen) this.render();
  }

  private get perPage(): number {
    return window.innerHeight > window.innerWidth ? 6 : 8;
  }

  private render(): void {
    const s = this.s;
    if (!s) return;
    moneyChip(this.money, formatCoins(this.balance));
    this.tabs.replaceChildren(
      ...NONG_SHOP_TABS.map((t) =>
        tabButton(goodArt(TAB_ICON[t.id], ''), t.label, t.id === this.tab, () => {
          this.tab = t.id;
          this.page = 0;
          this.picked = null;
          this.render();
        }),
      ),
    );
    this.sub.className = 'ch-sub note';
    this.sub.replaceChildren(h('span', '', NONG_SHOP_NOTE[this.tab]));
    const p = pageOf(shopCards(s, this.tab), this.page, this.perPage);
    this.page = p.page;
    this.grid.replaceChildren(...p.cards.map((c) => this.card(c)), ...blanks(this.perPage - p.cards.length));
    this.foot.replaceChildren(
      this.money,
      pager(p, pageText(p), (d) => {
        this.page += d;
        this.render();
      }),
    );
    this.renderConfirm();
  }

  /** Thẻ giấy treo dây: dải tên, ô hình, giá · thời gian · sản phẩm (như thẻ hạt gia viên). */
  private card(c: ShopCard): HTMLLIElement {
    const li = h('li', 'ch-card');
    const b = button('ch-tag');
    b.setAttribute('aria-label', `Mua ${c.name} · ${c.price} Văn tiền`);
    const art = h('span', 'ch-art');
    art.append(goodArt(c.item, c.name));
    const rows = h('span', 'ch-rows');
    rows.append(line(coin(15), formatCoins(c.price)), line(clockIcon(), c.time));
    if (c.yieldText) rows.append(line(basketIcon(), c.yieldText));
    if (c.note) rows.append(h('span', 'ch-row note', c.note));
    b.append(h('span', 'ch-name', c.name), art, rows);
    b.addEventListener('click', () => this.pick(c));
    li.append(b);
    return li;
  }

  private pick(c: ShopCard | null): void {
    this.picked = c;
    this.qty = 1;
    this.renderConfirm();
  }

  private renderConfirm(): void {
    const c = this.picked;
    this.confirm.hidden = !c;
    if (!c) return void this.confirm.replaceChildren();
    const v = nongConfirmView(c, this.balance, this.qty);
    this.confirm.replaceChildren(
      ...confirmNodes({
        art: [goodArt(c.item, c.name)],
        title: v.title,
        sub: v.sub,
        qtyLabel: c.item === 'thuc-an-ca' ? 'Số gói' : 'Số con',
        qtys: SEED_QTY,
        qty: this.qty,
        rows: v.rows,
        buyText: v.buy,
        blocked: v.short > 0,
        onQty: (k) => {
          this.qty = k;
          this.renderConfirm();
        },
        onCancel: () => this.pick(null),
        onBuy: () => void this.buy(c),
      }),
    );
  }

  private async buy(c: ShopCard): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    await this.ev.buy(c.item, this.qty);
    this.busy = false;
    this.picked = null;
    if (this.isOpen) this.render();
  }
}
