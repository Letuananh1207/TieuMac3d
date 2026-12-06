/**
 * Khung **cuốn sách bày hàng** dùng chung (thiết kế Sách mẫu trang phục 2026-11-22.28 — R-TP-1; Tạp hoá dạng sách V-343 — R-TIEN-4): khung
 * bảng chung giữa màn (R-HUD-5, co bằng `bangFit`), bìa → các trải (kiểu trải `zones/sach.ts` `bookMode`), lật ‹ › · mép gấp · vuốt · ← / →,
 * phím số trên nút Mua (máy tính), **hộp xác nhận** (Đang có · Giá · Còn lại · Thôi / Mua · n — Enter / Esc), đóng bằng nút son / chạm ngoài
 * sổ / Esc / nút quay lại, và (tuỳ chọn) **dải đánh dấu trang** ở mép sách nhảy tới trang đầu một nhóm. Nội dung (bìa, trang, phím, hộp) do
 * [NoiDungSach] của từng cuốn dựng — `ui/sachMau.ts` (trang phục), `ui/tapHoaSach.ts` (Tạp hoá). DOM bằng createElement.
 */
import './sachMau.css';
import { bangFit } from './bang';
import { h } from './chatText';
import { STROKE, svgIcon } from './decorIcons';
import { ganLatTrang } from './latTrang';
import { ganPhim } from './phimNho';
import { ICON_CLOSE } from './toolbarIcons';
import { coinIcon } from './wallet';
import { bookMode, buyFor, SACH_CHUNG, type BookMode } from '../zones/sach';
import { formatCoins } from '../zones/wallet';

/** Số của hộp xác nhận mua + hình món. */
export interface HopView {
  title: string;
  sub: string;
  have: number;
  price: number;
  left: number;
  hinh(size: number): Element;
}

/** Một dải đánh dấu trang: tên nhóm + trải đầu nhóm (0 = trải đầu sau bìa). */
export interface DanhDau {
  ten: string;
  trai: number;
}

/** Nội dung một cuốn sách; [T] = món bày bán. */
export interface NoiDungSach<T> {
  /** nhãn của sổ (đọc màn hình) */
  readonly ten: string;
  /** lớp thêm trên khung (`tap-hoa` …) — đổi chất bìa / màu riêng */
  readonly loai?: string;
  /** số lần lật sau bìa */
  soTrai(mode: BookMode): number;
  bia(mode: BookMode, total: number, moSach: () => void): HTMLElement;
  /** phần trong giấy của trải [i] (0-based); [chon] = bấm "Mua" một món */
  trai(mode: BookMode, i: number, chon: (it: T) => void): HTMLElement[];
  chanTrang(mode: BookMode, pager: HTMLElement): HTMLElement[];
  /** phím số (máy tính) → món đang "Mua" trên trải [i] */
  phim(mode: BookMode, i: number): Map<number, T>;
  hop(it: T): HopView;
  /** mốc giữ chỗ khi đổi kiểu trải (xoay máy): mã món / nhóm đầu trải [i]; [timMoc] → trải chứa mốc (−1 = không thấy) */
  moc(mode: BookMode, i: number): string | undefined;
  timMoc(mode: BookMode, moc: string): number;
  /** dải đánh dấu trang (không có = không dải — sách trang phục) */
  danhDau?(mode: BookMode): readonly DanhDau[];
}

export interface SachKhungDeps<T> {
  close(): void;
  /** "Mua · n" trong hộp: mua thật, báo, rồi người gọi vẽ lại với số mới */
  buy(it: T): Promise<void>;
}

export class SachKhung<T> {
  private readonly dim = h('div', 'sm-mo');
  private readonly root = h('section', 'sm-khung');
  private readonly body = h('div');
  private open = false;
  private page = 0;
  private mode: BookMode = 'may';
  private hop: T | null = null;
  private dangMua = false;
  /** hướng lật vừa rồi (hiệu ứng trượt) */
  private lat: -1 | 0 | 1 = 0;

  constructor(
    id: string,
    private readonly nd: NoiDungSach<T>,
    private readonly deps: SachKhungDeps<T>,
  ) {
    this.dim.id = `${id}Dim`;
    this.dim.hidden = true;
    this.dim.addEventListener('pointerdown', () => this.deps.close()); // chạm ngoài sổ → đóng
    this.root.id = id;
    if (nd.loai) this.root.classList.add(nd.loai);
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', nd.ten);
    this.root.hidden = true;
    this.body.style.cssText = 'position:absolute;inset:0';
    const shut = h('button', 'sm-close');
    shut.type = 'button';
    shut.setAttribute('aria-label', SACH_CHUNG.close);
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

  /** Vẽ lại (dữ liệu của nội dung vừa đổi). */
  ve(): void {
    this.draw();
  }

  /** Lật tới trang [p] (0 = bìa). */
  goTo(p: number): void {
    this.page = p;
    this.lat = 0;
    this.draw();
  }

  /** Mở hộp xác nhận mua [it] (người gọi kiểm món đang "Mua"). */
  hoi(it: T): void {
    this.hop = it;
    this.draw();
  }

  /** Phím máy tính khi sách mở: Esc (đóng / Thôi), Enter (Mua trong hộp), 1…9 (nút Mua trên trải). `true` = đã dùng. */
  key(key: string): boolean {
    if (!this.open) return false;
    if (key === 'Escape') return this.back();
    if (key === 'Enter') {
      if (this.hop) void this.mua();
      return true;
    }
    const n = /^[1-9]$/.test(key) ? Number(key) : 0;
    if (!n || this.hop || this.page === 0) return false;
    const it = this.nd.phim(this.mode, this.page - 1).get(n);
    if (it !== undefined) this.hoi(it);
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
    return this.nd.soTrai(this.mode) + 1;
  }

  private fit(): void {
    const k = bangFit(this.root); // khung bảng chung (R-HUD-5)
    const portrait = typeof matchMedia === 'function' && matchMedia('(orientation: portrait)').matches;
    const mode = bookMode(portrait, k);
    if (mode !== this.mode) {
      // đổi kiểu trải (xoay máy): giữ món / nhóm đầu của trải đang xem
      const moc = this.page > 0 ? this.nd.moc(this.mode, this.page - 1) : undefined;
      this.mode = mode;
      if (moc) this.page = this.nd.timMoc(mode, moc) + 1;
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
    if (this.page === 0) kids.push(this.nd.bia(this.mode, this.total, () => this.turn(1)));
    else {
      const book = h('div', 'sm-book');
      const paper = h('div', this.mode === 'doc' ? 'sm-paper' : 'sm-paper gay');
      paper.append(...this.nd.trai(this.mode, this.page - 1, (it) => this.hoi(it)), ...this.nd.chanTrang(this.mode, this.pager()), this.curl(-1), this.curl(1));
      book.append(paper);
      kids.push(book);
    }
    const dd = this.danhDau();
    if (dd) kids.push(dd);
    if (this.hop !== null) kids.push(h('div', 'sm-veil'), this.dialog(this.hop));
    this.body.className = this.lat > 0 ? 'sm-lat-s' : this.lat < 0 ? 'sm-lat-t' : '';
    this.lat = 0;
    this.body.replaceChildren(...kids);
  }

  /** Dải đánh dấu trang (ngang: mép phải, dọc: mép trên); dải của nhóm đang xem nhô ra hơn. */
  private danhDau(): HTMLElement | null {
    const list = this.nd.danhDau?.(this.mode);
    if (!list?.length) return null;
    const box = h('nav', this.mode === 'doc' ? 'sm-dd tren' : 'sm-dd');
    box.setAttribute('aria-label', 'Đánh dấu trang');
    const dang = this.page === 0 ? -1 : this.page - 1;
    const cua = list.reduce((acc, d, i) => (d.trai <= dang ? i : acc), -1); // nhóm của trải đang xem
    list.forEach((d, i) => {
      const b = h('button', i === cua ? 'sm-dd-b on' : 'sm-dd-b');
      b.type = 'button';
      b.dataset.i = String(i);
      b.append(h('span', '', d.ten));
      b.addEventListener('click', () => {
        if (this.hop) return;
        const p = d.trai + 1;
        if (p === this.page) return;
        this.lat = p > this.page ? 1 : -1;
        this.page = p;
        this.draw();
      });
      box.append(b);
    });
    return box;
  }

  /** "‹ n/N ›" (mũi tắt mờ ở trang đầu / cuối). */
  private pager(): HTMLElement {
    const p = h('div', 'sm-pager');
    const nut = (d: -1 | 1): HTMLButtonElement => {
      const b = h('button', 'sm-turn', d < 0 ? '‹' : '›');
      b.type = 'button';
      b.setAttribute('aria-label', d < 0 ? SACH_CHUNG.prev : SACH_CHUNG.next);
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

  /** Hộp xác nhận (artboard `SachMau-xac-nhan-*`): ô hình 76 + "Mua {món}?" · Đang có · Giá −n · Còn lại · Thôi / Mua · n. */
  private dialog(it: T): HTMLElement {
    const v = this.nd.hop(it);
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
    slot.append(v.hinh(56));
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
    const thoi = h('button', 'sm-bt sm-thoi', SACH_CHUNG.confirmCancel);
    thoi.type = 'button';
    ganPhim(thoi, 'huy');
    thoi.addEventListener('click', () => this.back());
    const mua = h('button', 'sm-bt sm-buy');
    mua.type = 'button';
    mua.append(coinIcon(22), buyFor(v.price));
    ganPhim(mua, 'xacNhan');
    mua.addEventListener('click', () => void this.mua());
    bts.append(thoi, mua);
    inner.append(hd, h('div', 'sm-line'), row(SACH_CHUNG.confirmHave, formatCoins(v.have), true), row(SACH_CHUNG.confirmPrice, `−${v.price}`, false, true), row(SACH_CHUNG.confirmLeft, formatCoins(v.left), true), bts);
    dlg.append(inner);
    return dlg;
  }

  private async mua(): Promise<void> {
    const it = this.hop;
    if (it === null || this.dangMua) return;
    this.dangMua = true;
    try {
      this.hop = null;
      await this.deps.buy(it); // người gọi vẽ lại với số mới
    } finally {
      this.dangMua = false;
      this.draw();
    }
  }
}
