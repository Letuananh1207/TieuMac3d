/**
 * Bảng "Chợ quê" Thôn Hạnh Hoa (R-LANG-5, thiết kế 2026-12-12.6 — artboard `ChoQue-*`): **một màn ba sạp** thay Cửa hàng gia viên +
 * Cửa hàng nông trại khi nói với NPC sạp. Dùng nguyên quầy chợ mái ngói (`cuaHangKhung.ts` + `cuaHang.css`, hình hàng có sẵn); mới:
 * dải tên "Chợ quê", tab lớn = sạp (Sạp hạt giống · Sạp con giống · Quầy thu mua), dòng sạp (NPC + bán gì; màn dọc kèm ô xu), tai hồ
 * sơ theo sạp (Phân bón là tai của Sạp hạt giống), chân Quầy thu mua có dải "đã bán / 60". Giá, trần giữ luật cũ (một nguồn giá):
 * chữ + số ở `zones/cuaHang.ts`, `zones/khoNong.ts`, `zones/choQue.ts`; mua / bán qua [ChoQueHost] (`homeGarden.ts`). DOM `createElement`.
 */
import { buyCards, pageOf, pageText, perItemText, SELL_CAPPED, SELL_EMPTY, sellCards, sellFoot, type BuyCard, type SellCard } from '../zones/cuaHang';
import { CHO_QUE_TITLE, choOText, coText, daBanText, KHO_TRONG_SUB, MAI_BAN, SAP_CHO, TAI_CHO, theThuMua, type SapId, type TaiCho } from '../zones/choQue';
import { nongConfirmView, shopCards, type NongShopTab, type ShopCard } from '../zones/khoNong';
import type { FarmGood, NongState } from '../zones/nong';
import { bagKey, boughtView, confirmView, SEED_QTY } from '../zones/shopView';
import { formatCoins } from '../zones/wallet';
import { bangFit } from './bang';
import { cropPicture, SEED_PACK } from './cropArt';
import type { CuaHangHost } from './cuaHangPanel';
import { basketIcon, blanks, buildStall, button, clockIcon, coin, confirmNodes, h, line, moneyChip, pager, tabButton } from './cuaHangKhung';
import { svgIcon } from './decorIcons';
import { goodImg } from './khoNongArt';
import { ganLatTrang } from './latTrang';
import { itemPicture } from './nongArt';
import { baoNhan } from './thongBao';
import { FERT_BAG } from './vuonIcons';
import { coinIcon } from './wallet';

export interface ChoQueHost extends CuaHangHost {
  /** nông trại (vật nuôi trong kho, chỗ ở) */
  nong(): NongState;
  /** mua [count] vật nuôi / cá giống / thức ăn cá — `true` = đã mua (báo do nông trại) */
  buyGood(item: FarmGood, count: number): Promise<boolean>;
}

type Picked = { k: 'hat'; c: BuyCard } | { k: 'con'; c: ShopCard };

/** Hình thẻ hạt: cây chín + gói hạt góc / bao phân (như cửa hàng gia viên). */
function hatArt(c: BuyCard, size: number): Node[] {
  if (!c.crop) return [svgIcon(FERT_BAG, size, '4 6 40 40')];
  const pack = svgIcon(SEED_PACK, Math.round(size * 0.42), '0 0 26 26');
  pack.classList.add('pack');
  return [cropPicture(c.crop, size), pack];
}

const goodArt = (item: FarmGood, name: string, cls = 'ch-img'): HTMLImageElement => {
  const img = goodImg(item, name);
  img.classList.add(cls);
  return img;
};

/** Hình trên tab sạp: gói hạt · gà trắng · giỏ. */
function sapIcon(id: SapId): Node {
  if (id === 'sap-hat') return svgIcon(SEED_PACK, 26, '0 0 26 26');
  if (id === 'sap-con-giong') return goodArt('ga-trang', '', 'ti');
  return basketIcon(26);
}

export class ChoQuePanel {
  private readonly root = h('section');
  private readonly dim = h('div');
  private readonly fit = h('div', 'ch-fit');
  /** ô xu: ngang ở hàng tai hồ sơ, dọc ở dòng sạp (CSS ẩn một) */
  private readonly money = h('span', 'ch-money');
  private readonly moneyDoc = h('span', 'ch-money');
  private readonly sapLine = h('div', 'ch-sapline');
  private readonly tabs: HTMLElement;
  private readonly sub: HTMLElement;
  private readonly grid: HTMLUListElement;
  private readonly foot: HTMLElement;
  private readonly confirm: HTMLElement;
  private sap: SapId = 'sap-hat';
  private tai: TaiCho = 'mau';
  private page = 0;
  private picked: Picked | null = null;
  private qty = 1;
  private busy = false;

  constructor(private readonly host: ChoQueHost) {
    this.root.id = 'choQue';
    this.root.hidden = true;
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', CHO_QUE_TITLE);
    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.dim.id = 'choQueDim';
    this.dim.hidden = true;
    this.dim.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.dim.addEventListener('click', () => this.close());
    const k = buildStall(CHO_QUE_TITLE, () => this.close());
    ({ tabs: this.tabs, sub: this.sub, grid: this.grid, foot: this.foot, confirm: this.confirm } = k);
    const head = this.sub.parentElement!;
    head.append(this.money);
    head.parentElement!.before(this.sapLine); // dòng sạp giữa hàng tab và bảng giấy
    this.fit.append(k.stall);
    this.root.append(this.fit);
    document.body.append(this.dim, this.root);
    window.addEventListener('resize', () => this.isOpen && bangFit(this.fit));
    ganLatTrang(this.grid, () => this.isOpen, (d) => !this.picked && (this.turn(d), true)); // hộp xác nhận mở: nuốt phím, không lật
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  /** Mở ở tab sạp [sap] (NPC vừa nói), tai đầu, trang 1. */
  open(sap: SapId): void {
    this.go(sap, TAI_CHO[sap][0].id);
    this.root.hidden = false;
    this.dim.hidden = false;
    document.body.classList.add('cua-hang');
    this.render();
    bangFit(this.fit);
  }

  /** Đóng hộp xác nhận nếu đang mở, không thì đóng bảng. */
  close(): void {
    if (this.root.hidden) return;
    if (this.picked) return this.pick(null);
    this.root.hidden = true;
    this.dim.hidden = true;
    document.body.classList.remove('cua-hang');
    this.host.closed();
  }

  private get perPage(): number {
    return window.innerHeight > window.innerWidth ? 6 : 8;
  }

  private go(sap: SapId, tai: TaiCho): void {
    this.sap = sap;
    this.tai = tai;
    this.page = 0;
    this.picked = null;
  }

  private turn(d: number): void {
    this.page += d;
    this.render();
  }

  private render(): void {
    const bal = formatCoins(this.host.balance());
    moneyChip(this.money, bal);
    moneyChip(this.moneyDoc, bal);
    this.tabs.replaceChildren(
      ...SAP_CHO.map((s) =>
        tabButton(sapIcon(s.id), s.ten, s.id === this.sap, () => {
          this.go(s.id, TAI_CHO[s.id][0].id);
          this.render();
        }),
      ),
    );
    const s = SAP_CHO.find((x) => x.id === this.sap)!;
    this.sapLine.replaceChildren(h('b', '', s.nguoi), h('span', '', `· ${s.ban}`), this.moneyDoc);
    this.sub.className = 'ch-sub folders';
    this.sub.replaceChildren(
      ...TAI_CHO[this.sap].map((t) => {
        const b = button(t.id === this.tai ? 'ch-folder on' : 'ch-folder', t.label);
        b.setAttribute('aria-pressed', String(t.id === this.tai));
        b.addEventListener('click', () => {
          this.go(this.sap, t.id);
          this.render();
        });
        return b;
      }),
    );
    if (this.sap === 'quay-thu-mua') this.renderSell();
    else this.renderBuy();
    this.renderConfirm();
  }

  private renderBuy(): void {
    const cards: HTMLLIElement[] = [];
    let n: number;
    if (this.sap === 'sap-hat') {
      const all = this.tai === 'phan' ? buyCards('dao-cu', 'mau', this.host.bag()) : buyCards('hat', this.tai as 'mau' | 'thuong' | 'lau', this.host.bag());
      const p = pageOf(all, this.page, this.perPage);
      this.page = p.page;
      cards.push(...p.cards.map((c) => this.hatCard(c)));
      n = p.pages;
    } else {
      const s = this.host.nong();
      const p = pageOf(shopCards(s, this.tai as NongShopTab), this.page, this.perPage);
      this.page = p.page;
      cards.push(...p.cards.map((c) => this.conCard(c, s)));
      n = p.pages;
    }
    this.grid.replaceChildren(...cards, ...blanks(this.perPage - cards.length));
    this.foot.replaceChildren(pager({ page: this.page, pages: n }, pageText({ page: this.page, pages: n }), (d) => this.turn(d)));
  }

  /** Thẻ giấy treo dây: dải tên, ô hình (+ chấm son = số đang có), các dòng nhỏ. */
  private tag(name: string, art: Node[], have: number, rows: HTMLElement[], label: string, off = false): { li: HTMLLIElement; b: HTMLButtonElement } {
    const li = h('li', 'ch-card');
    const b = button(off ? 'ch-tag off' : 'ch-tag');
    b.setAttribute('aria-label', label);
    const box = h('span', 'ch-art');
    box.append(...art);
    if (have > 0) box.append(h('span', 'ch-have', `${have}`));
    const r = h('span', 'ch-rows');
    r.append(...rows);
    b.append(h('span', 'ch-name', name), box, r);
    if (off) b.setAttribute('aria-disabled', 'true');
    li.append(b);
    return { li, b };
  }

  private hatCard(c: BuyCard): HTMLLIElement {
    const name = c.crop ? c.entry.name : c.name; // "Hạt Cải ngọt" · "Phân bón"
    const rows = [line(coin(15), formatCoins(c.price))];
    if (c.time) rows.push(line(clockIcon(), c.time));
    if (c.yieldText) rows.push(line(basketIcon(), c.yieldText));
    if (c.note) rows.push(h('span', 'ch-row note', c.note));
    const t = this.tag(name, hatArt(c, 56), c.inBag, rows, `Mua ${c.entry.name} · ${c.price} Văn tiền`);
    t.b.addEventListener('click', () => this.pick({ k: 'hat', c }));
    return t.li;
  }

  /** Thẻ con giống: vật nuôi ghi chỗ ở ("Sân gà n / 8", "Trong kho n", đầy → "Sân gà đầy"); cá giống / thức ăn giữ dòng thời gian. */
  private conCard(c: ShopCard, s: NongState): HTMLLIElement {
    const rows = [line(coin(15), formatCoins(c.price))];
    const o = choOText(s, c.item);
    if (o) {
      const r = o.day ? h('span', 'ch-row note', o.text) : line(basketIcon(), o.text);
      r.classList.add('cho-o'); // "Chuồng bò 1 / 2" dài — chữ nhỏ hơn cho vừa thẻ
      rows.push(r);
    }
    else {
      rows.push(line(clockIcon(), c.time));
      if (c.yieldText) rows.push(line(basketIcon(), c.yieldText));
      if (c.note) rows.push(h('span', 'ch-row note', c.note));
    }
    // chỗ ở đầy vẫn mua được (vào Kho nông trại — R-NONG-11/13); thiết kế vẽ thẻ mờ không mua — chờ quyết định
    const t = this.tag(c.name, [goodArt(c.item, c.name)], c.have, rows, `Mua ${c.name} · ${c.price} Văn tiền`);
    t.b.addEventListener('click', () => this.pick({ k: 'con', c }));
    return t.li;
  }

  private renderSell(): void {
    const g = this.host.garden();
    const farm = this.host.farm();
    const today = this.host.today();
    const f = sellFoot(g, farm, today);
    if (f.empty) {
      const li = h('li', 'ch-empty');
      li.append(basketIcon(44), h('b', '', SELL_EMPTY), h('span', '', KHO_TRONG_SUB));
      this.grid.replaceChildren(li);
      this.foot.replaceChildren();
      return;
    }
    const p = pageOf(theThuMua(sellCards(g, farm, today), this.tai), this.page, this.perPage);
    this.page = p.page;
    this.grid.replaceChildren(...p.cards.map((c) => this.sellCard(c)), ...blanks(this.perPage - p.cards.length));
    const foot: HTMLElement[] = [];
    if (f.capped) foot.push(h('span', 'ch-capped', SELL_CAPPED));
    else {
      const sold = h('div', 'ch-sold');
      const bar = h('span', `ch-bar${f.frac >= 1 ? ' full' : ''}`);
      const fill = h('i');
      fill.style.width = `${Math.round(f.frac * 100)}%`;
      bar.append(fill);
      sold.append(h('span', '', daBanText(f.soldText)), bar);
      if (f.capLeft) sold.append(h('span', 'ch-capLeft', f.capLeft));
      foot.push(sold);
    }
    foot.push(pager(p, pageText(p), (d) => this.turn(d)));
    if (f.allText) {
      const all = button('ch-sellAll', coinIcon(20), f.allText);
      all.addEventListener('click', () => void this.sellNow(null));
      foot.push(all);
    }
    this.foot.replaceChildren(...foot);
  }

  /** Thẻ thu mua: hình, "n / cái", "Có n" (chấm son = số có); đủ trần → mờ + "mai bán tiếp". Chạm = bán 1 cái. */
  private sellCard(c: SellCard): HTMLLIElement {
    const rows = [line(coin(15), perItemText(c.price)), c.canSell ? line(basketIcon(), coText(c.count)) : h('span', 'ch-row note', MAI_BAN)];
    const t = this.tag(c.name, [itemPicture(c.id, 56)], c.count, rows, `Bán 1 ${c.name} · ${c.price} Văn tiền`, !c.canSell);
    if (c.canSell) t.b.addEventListener('click', () => void this.sellNow(c));
    return t.li;
  }

  private async sellNow(c: SellCard | null): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    await this.host.sell(c);
    this.busy = false;
    if (this.isOpen) this.render();
  }

  private pick(p: Picked | null): void {
    this.picked = p;
    this.qty = 1;
    this.renderConfirm();
  }

  /** Hộp xác nhận mua như cũ: × 1 · × 5 · × 10, Đang có / Giá / Còn lại, "Thôi" + "Mua · n"; thiếu tiền → "Còn thiếu n" nét đứt. */
  private renderConfirm(): void {
    const p = this.picked;
    this.confirm.hidden = !p;
    if (!p) return void this.confirm.replaceChildren();
    const bal = this.host.balance();
    const common = {
      qtys: SEED_QTY,
      qty: this.qty,
      onQty: (k: number) => {
        this.qty = k;
        this.renderConfirm();
      },
      onCancel: () => this.pick(null),
      onBuy: () => void this.buy(p),
    };
    if (p.k === 'hat') {
      const item = p.c.entry;
      const v = confirmView(item, bal, { count: this.qty, inBag: this.host.bag()[bagKey(item)!] ?? 0 });
      this.confirm.replaceChildren(
        ...confirmNodes({ ...common, art: hatArt(p.c, 60), title: `${v.before} ${v.after}`, sub: v.sub, qtyLabel: p.c.crop ? 'Số hạt' : 'Số bao', rows: v.rows, buyText: v.buy, blocked: v.short > 0 }),
      );
    } else {
      const v = nongConfirmView(p.c, bal, this.qty);
      const food = p.c.item === 'thuc-an-ca';
      this.confirm.replaceChildren(
        ...confirmNodes({ ...common, art: [goodArt(p.c.item, p.c.name)], title: v.title, sub: v.sub, qtyLabel: food ? 'Số gói' : 'Số con', rows: v.rows, buyText: v.buy, blocked: v.short > 0 }),
      );
    }
  }

  private async buy(p: Picked): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    const n = this.qty;
    const ok = p.k === 'hat' ? await this.host.buy(p.c.entry, n) : await this.host.buyGood(p.c.item, n);
    this.busy = false;
    this.picked = null;
    if (ok && p.k === 'hat') {
      const c = p.c;
      // đã mua: báo nhận món trên quầy, không bay (V-201); vật nuôi do nông trại tự báo
      baoNhan({ id: c.entry.id, ten: c.entry.name, n, ve: (s) => hatArt(c, s)[0] as Element, lyDo: boughtView(c.entry).sub, taiCho: true });
    }
    if (this.isOpen) this.render();
  }
}
