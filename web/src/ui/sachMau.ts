/**
 * Sách mẫu trang phục (R-TP-1 — thiết kế 2026-11-22.28, `design/docs/screen_specs.md` mục "Sách mẫu trang phục"): khung bảng chung giữa
 * màn (R-HUD-5, co bằng `bangFit`), **bìa vải chàm** → các trang hàng (máy tính 2 bộ / trải, dọc 2 bộ / trang, ngang điện thoại 1 bộ / lần
 * lật — `zones/sachMau.ts` `bookMode`). Thẻ món Mua / Đã có / Thiếu n Văn; bấm Mua → **hộp xác nhận** (Đang có · Giá · Còn lại · Thôi /
 * Mua · n). Lật: ‹ › · mép gấp · vuốt · ← / →; máy tính: phím 1…7 trên nút Mua, Enter / Esc trong hộp. Đóng: nút đóng son, chạm ngoài
 * sổ, Esc / nút quay lại. Mua thật do `sachMauGhep.ts` (cầu nối `outfitAct` / ví thử). Dựng trang: `ui/sachMauTrang.ts`.
 */
import './sachMau.css';
import { bangFit } from './bang';
import { h } from './chatText';
import { STROKE, svgIcon } from './decorIcons';
import { ganLatTrang } from './latTrang';
import { ganPhim } from './phimNho';
import { ICON_CLOSE } from './toolbarIcons';
import { bia, chanTrang, trangHang, type TrangData } from './sachMauTrang';
import { monHinh } from './trangPhucArt';
import { coinIcon } from './wallet';
import { bookMode, bookSpreads, buyFor, buyKeys, buyState, confirmView, saleSets, SACH_TEXT, type BookMode } from '../zones/sachMau';
import { freshOutfit, outfitItem, type OutfitItem } from '../zones/trangPhuc';
import { formatCoins } from '../zones/wallet';

export interface SachMauDeps {
  /** đóng sách → về cảnh */
  close(): void;
  /** "Mua · n" trong hộp xác nhận: mua thật (R-TP-2), báo, rồi gọi `render` với số mới */
  buy(item: OutfitItem): Promise<void>;
}

export class SachMauPanel {
  private readonly dim = h('div');
  private readonly root = h('section');
  private readonly body = h('div');
  private open = false;
  private page = 0;
  private mode: BookMode = 'may';
  private data: TrangData = { outfit: freshOutfit(), balance: 0 };
  private hop: OutfitItem | null = null;
  private dangMua = false;
  /** hướng lật vừa rồi (hiệu ứng trượt) */
  private lat: -1 | 0 | 1 = 0;

  constructor(private readonly deps: SachMauDeps) {
    this.dim.id = 'sachMauDim';
    this.dim.hidden = true;
    this.dim.addEventListener('pointerdown', () => this.deps.close()); // chạm ngoài sổ → đóng
    this.root.id = 'sachMauPanel';
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', SACH_TEXT.outfitBookTitle);
    this.root.hidden = true;
    this.body.style.cssText = 'position:absolute;inset:0';
    const shut = h('button', 'sm-close');
    shut.type = 'button';
    shut.setAttribute('aria-label', SACH_TEXT.close);
    shut.append(svgIcon(ICON_CLOSE, 22, undefined, { ...STROKE, 'stroke-width': '3.4' }));
    ganPhim(shut, 'dong');
    shut.addEventListener('click', () => this.deps.close());
    this.root.append(this.body, shut);
    ganLatTrang(this.root, () => this.open && !this.hop, (d) => this.turn(d));
    document.body.append(this.dim, this.root);
    window.addEventListener('resize', () => this.open && this.fit());
  }

  get isOpen(): boolean {
    return this.open;
  }

  /** Mở (ở bìa) / đóng. */
  show(on: boolean): void {
    this.open = on;
    this.root.hidden = !on;
    this.dim.hidden = !on;
    this.hop = null;
    this.page = 0;
    this.lat = 0;
    document.body.classList.toggle('sach-mau-open', on);
    if (on) this.fit();
  }

  /** Vẽ lại theo đồ đã có + số dư (mở sách, vừa mua, ví đổi). */
  render(d: TrangData): void {
    this.data = d;
    this.draw();
  }

  /** Lật tới trang [p] (0 = bìa) — Canvas 3D / kịch bản chụp. */
  goTo(p: number): void {
    this.page = p;
    this.lat = 0;
    this.draw();
  }

  /** Mở hộp xác nhận mua món [id] (kịch bản chụp; món phải đang "Mua"). */
  askBuy(id: string): void {
    const it = outfitItem(id);
    if (it && buyState(it, this.data.outfit, this.data.balance).k === 'buy') this.confirm(it);
  }

  /** Phím máy tính khi sách mở: Esc (đóng / Thôi), Enter (Mua trong hộp), 1…7 (nút Mua trên trải). `true` = đã dùng. */
  key(key: string): boolean {
    if (!this.open) return false;
    if (key === 'Escape') return this.back();
    if (key === 'Enter') {
      if (this.hop) void this.mua();
      return true;
    }
    const n = /^[1-9]$/.test(key) ? Number(key) : 0;
    if (!n || this.hop || this.page === 0) return false;
    const spread = bookSpreads(this.mode, this.data.sets)[this.page - 1] ?? [];
    for (const [id, k] of buyKeys(spread, this.data.outfit, this.data.balance)) if (k === n) this.confirm(outfitItem(id)!);
    return true;
  }

  /** Esc / nút quay lại: hộp mở → Thôi; không thì đóng sách. */
  back(): boolean {
    if (!this.open) return false;
    if (this.hop) {
      this.hop = null;
      this.draw();
    } else this.deps.close();
    return true;
  }

  private get total(): number {
    return bookSpreads(this.mode, this.data.sets).length + 1;
  }

  private fit(): void {
    const k = bangFit(this.root); // khung bảng chung (R-HUD-5)
    const portrait = typeof matchMedia === 'function' && matchMedia('(orientation: portrait)').matches;
    const mode = bookMode(portrait, k);
    if (mode !== this.mode) {
      // đổi kiểu trải (xoay máy): giữ bộ đầu của trải đang xem
      const first = bookSpreads(this.mode, this.data.sets)[this.page - 1]?.[0]?.id;
      this.mode = mode;
      if (first) this.page = bookSpreads(mode, this.data.sets).findIndex((sp) => sp.some((s) => s.id === first)) + 1;
    }
    this.draw();
  }

  private turn(d: -1 | 1): boolean {
    const p = Math.min(this.total - 1, Math.max(0, this.page + d));
    if (p === this.page || this.hop) return false;
    this.page = p;
    this.lat = d;
    this.draw();
    return true;
  }

  private draw(): void {
    if (!this.open) return;
    this.page = Math.min(this.total - 1, Math.max(0, this.page));
    const kids: HTMLElement[] = [];
    if (this.page === 0) kids.push(bia(this.mode, this.total, () => this.turn(1), saleSets(this.data.sets)));
    else {
      const book = h('div', 'sm-book');
      const paper = h('div', this.mode === 'doc' ? 'sm-paper' : 'sm-paper gay');
      const spread = bookSpreads(this.mode, this.data.sets)[this.page - 1] ?? [];
      paper.append(...trangHang(this.mode, spread, this.data, (it) => this.confirm(it)), ...chanTrang(this.mode, this.data.balance, this.pager()), this.curl(-1), this.curl(1));
      book.append(paper);
      kids.push(book);
    }
    if (this.hop) kids.push(h('div', 'sm-veil'), this.dialog(this.hop));
    this.body.className = this.lat > 0 ? 'sm-lat-s' : this.lat < 0 ? 'sm-lat-t' : '';
    this.lat = 0;
    this.body.replaceChildren(...kids);
  }

  /** "‹ n/N ›" (mũi tắt mờ ở trang đầu / cuối). */
  private pager(): HTMLElement {
    const p = h('div', 'sm-pager');
    const nut = (d: -1 | 1): HTMLButtonElement => {
      const b = h('button', 'sm-turn', d < 0 ? '‹' : '›');
      b.type = 'button';
      b.setAttribute('aria-label', d < 0 ? SACH_TEXT.prev : SACH_TEXT.next);
      b.disabled = d > 0 && this.page >= this.total - 1;
      ganPhim(b, d < 0 ? 'trangTruoc' : 'trangSau', d < 0 ? 'tl' : 'tp');
      b.addEventListener('click', () => this.turn(d));
      return b;
    };
    p.append(nut(-1), h('span', '', `${this.page + 1}/${this.total}`), nut(1));
    return p;
  }

  /** Mép trang gấp 46 × 46 ở góc dưới = chạm để lật lui / tới. */
  private curl(d: -1 | 1): HTMLButtonElement {
    const b = h('button', d < 0 ? 'sm-curl trai' : 'sm-curl');
    b.type = 'button';
    b.tabIndex = -1;
    b.setAttribute('aria-hidden', 'true');
    b.disabled = d > 0 && this.page >= this.total - 1;
    b.addEventListener('click', () => this.turn(d));
    return b;
  }

  private confirm(it: OutfitItem): void {
    this.hop = it;
    this.draw();
  }

  /** Hộp xác nhận (artboard `SachMau-xac-nhan-*`): ô hình 76 + "Mua {món}?" · Đang có · Giá −n · Còn lại · Thôi / Mua · n. */
  private dialog(it: OutfitItem): HTMLElement {
    const v = confirmView(it, this.data.balance);
    const doc = this.mode === 'doc';
    const w = doc ? 404 : 440;
    const dlg = h('div', 'sm-dlg');
    dlg.setAttribute('role', 'alertdialog');
    dlg.setAttribute('aria-label', v.title);
    dlg.style.width = `${w}px`;
    dlg.style.left = `${((doc ? 464 : 792) - w) / 2}px`;
    dlg.style.top = `${doc ? 250 : this.mode === 'ngang' ? 60 : 150}px`;
    if (this.mode === 'ngang') dlg.style.transform = 'scale(1.35)'; // ngang điện thoại phóng 1,35×
    const inner = h('div', 'sm-in');
    const hd = h('div', 'sm-hd');
    const slot = h('div', 'sm-slot');
    slot.style.width = slot.style.height = '76px';
    slot.append(monHinh(it.id, 56));
    const tx = h('div');
    tx.append(h('div', 'sm-ti', v.title), h('div', 'sm-st', v.sub));
    hd.append(slot, tx);
    const row = (label: string, val: string, coin: boolean, am = false): HTMLElement => {
      const r = h('div', 'sm-r', label);
      const b = h('b', am ? 'am' : '');
      if (coin) b.append(coinIcon(22));
      b.append(val);
      r.append(b);
      return r;
    };
    const bts = h('div', 'sm-bts');
    const thoi = h('button', 'sm-bt sm-thoi', SACH_TEXT.outfitConfirmCancel);
    thoi.type = 'button';
    ganPhim(thoi, 'huy');
    thoi.addEventListener('click', () => this.back());
    const mua = h('button', 'sm-bt sm-buy');
    mua.type = 'button';
    mua.append(coinIcon(22), buyFor(v.price));
    ganPhim(mua, 'xacNhan');
    mua.addEventListener('click', () => void this.mua());
    bts.append(thoi, mua);
    inner.append(hd, h('div', 'sm-line'), row(SACH_TEXT.outfitConfirmHave, formatCoins(v.have), true), row(SACH_TEXT.outfitConfirmPrice, `−${v.price}`, false, true), row(SACH_TEXT.outfitConfirmLeft, formatCoins(v.left), true), bts);
    dlg.append(inner);
    return dlg;
  }

  private async mua(): Promise<void> {
    const it = this.hop;
    if (!it || this.dangMua) return;
    this.dangMua = true;
    try {
      this.hop = null;
      await this.deps.buy(it); // ghép gọi lại `render` với số mới (thẻ thành Đã có, số dư giảm)
    } finally {
      this.dangMua = false;
      this.draw();
    }
  }
}
