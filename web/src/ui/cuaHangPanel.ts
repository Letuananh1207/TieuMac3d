/**
 * Bảng "Cửa hàng gia viên" (R-VUON-14, thiết kế 2026-11-19.2 — mẫu "Quầy chợ mái ngói" `design/concept/cua-hang-gia-vien/ban-2.png`,
 * chất liệu túi đồ "Giấy + son"): quầy gỗ mái ngói đỏ, dải tên giấy, nút đóng tròn son; 3 tab chính (Hạt giống · Đạo cụ · Bán),
 * tab phụ thời gian lớn (Mau lớn · Thường · Lâu lớn); lưới thẻ giấy treo dây 4 × 2 (màn dọc 2 × 3), lật "‹ 1/2 ›". Mua: hộp xác
 * nhận × 1 · × 5 · × 10 (`shopView.confirmView`); bán: chạm thẻ = 1 cái, "Bán hết". Cả bảng co vừa khung bảng chung (`--k`, R-HUD-5). Không giữ
 * luật — chữ + số ở `zones/cuaHang.ts`, thao tác qua [CuaHangHost] (`homeGarden.ts`). DOM dựng bằng `createElement`.
 */
import { buyCards, CUA_HANG_TITLE, CUA_TABS, pageOf, pageText, perItemText, SEED_SPEEDS, SELL_CAPPED, sellCards, sellFoot, type BuyCard, type CuaTab, type FarmRow, type SeedSpeed, type SellCard } from '../zones/cuaHang';
import { bagKey, boughtView, confirmView, SEED_QTY, type GardenBag, type ShopEntry } from '../zones/shopView';
import type { Garden } from '../zones/vuon';
import { formatCoins } from '../zones/wallet';
import { cropPicture, SEED_PACK } from './cropArt';
import { svgIcon } from './decorIcons';
import { itemPicture } from './nongArt';
import { FERT_BAG } from './vuonIcons';
import { coinIcon } from './wallet';
import { basketIcon, blanks, buildStall, button, clockIcon, coin, confirmNodes, h, line, moneyChip, pager, showToast, tabButton } from './cuaHangKhung';
import { bangFit } from './bang';
import { ganLatTrang } from './latTrang';

/** Tấm "Đã mua" hiện 2,5 s. */
const BOUGHT_MS = 2500;

/** Hình thẻ mua: cây chín + gói hạt góc / bao phân. */
function buyArt(c: BuyCard, size: number): Node[] {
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
  /** bán 1 cái của [card]; `null` = "Bán hết"; [from] = điểm màn xu bay ra */
  sell(card: SellCard | null, from: { x: number; y: number } | null): Promise<boolean>;
  closed(): void;
}

export class CuaHangPanel {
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
    const k = buildStall(CUA_HANG_TITLE, () => this.close());
    ({ tabs: this.tabs, sub: this.sub, grid: this.grid, foot: this.foot, confirm: this.confirm, toast: this.toast } = k);
    this.fit.append(k.stall);
    this.root.append(this.fit);
    document.body.append(this.dim, this.root);
    window.addEventListener('resize', () => this.isOpen && this.scale());
    ganLatTrang(this.grid, () => this.isOpen, (d) => !this.picked && (this.turn(d), true)); // hộp xác nhận mở: nuốt phím, không lật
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

  /** Co cả quầy vừa khung bảng chung (R-HUD-5 — `bang.css`). */
  private scale(): void {
    bangFit(this.fit);
  }

  private get perPage(): number {
    return window.innerHeight > window.innerWidth ? 6 : 8;
  }

  private render(): void {
    moneyChip(this.money, formatCoins(this.host.balance()));
    this.tabs.replaceChildren(
      ...CUA_TABS.map((t) => {
        const icon = t.id === 'hat' ? svgIcon(SEED_PACK, 22, '0 0 26 26') : t.id === 'dao-cu' ? svgIcon(FERT_BAG, 24, '4 6 40 40') : coin(20);
        return tabButton(icon, t.label, t.id === this.tab, () => this.go(t.id, this.speed));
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
      this.sub.replaceChildren(h('span', '', 'Phân bón: cây chưa chín mau lớn gấp đôi'));
    }
    const all = buyCards(this.tab as 'hat' | 'dao-cu', this.speed, this.host.bag());
    const p = pageOf(all, this.page, this.perPage);
    this.page = p.page;
    this.grid.replaceChildren(...p.cards.map((c) => this.buyCard(c)), ...blanks(this.perPage - p.cards.length));
    this.foot.replaceChildren(this.money, pager(p, pageText(p), (d) => this.turn(d)));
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
    if (c.time) rows.append(line(clockIcon(), c.time));
    if (c.yieldText) rows.append(line(basketIcon(), c.yieldText));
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
    } else this.grid.replaceChildren(...p.cards.map((c) => this.sellCard(c)), ...blanks(this.perPage - p.cards.length));
    const foot: HTMLElement[] = [this.money, pager(p, pageText(p), (d) => this.turn(d))];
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
    const v = { ...confirmView(item, this.host.balance(), { count: this.qty, inBag: this.host.bag()[bagKey(item)!] ?? 0 }), full: false };
    this.confirm.replaceChildren(
      ...confirmNodes({
        art: buyArt(c, 60),
        title: `${v.before} ${v.after}`,
        sub: v.sub,
        qtyLabel: c.crop ? 'Số hạt' : 'Số bao',
        qtys: SEED_QTY,
        qty: this.qty,
        rows: v.rows,
        buyText: v.buy,
        blocked: v.short > 0 || v.full,
        onQty: (k) => {
          this.qty = k;
          this.renderConfirm();
        },
        onCancel: () => this.pick(null),
        onBuy: () => void this.buy(c),
      }),
    );
  }

  private async buy(c: BuyCard): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    const ok = await this.host.buy(c.entry, this.qty);
    this.busy = false;
    this.picked = null;
    if (ok) {
      const v = boughtView(c.entry);
      this.toastTimer = showToast(this.toast, v.title, v.sub, BOUGHT_MS, this.toastTimer);
    }
    if (this.isOpen) this.render();
  }
}
