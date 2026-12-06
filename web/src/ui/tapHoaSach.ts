/**
 * Tạp hoá dạng sách (R-TIEN-4, R-TIEN-6 — V-343, người dùng 2026-12-06): cùng cuốn sách với Sách mẫu trang phục (khung `ui/sachKhung.ts`,
 * mảnh chung `ui/sachPhan.ts`, CSS `sachMau.css`) — **bìa giấy nâu** "Tạp hoá" → trang hàng theo nhóm (băng son tên nhóm, lưới thẻ món: ô
 * hình · tên · "Trong túi n / Đang đặt m" · giá · Mua / Thiếu n Văn), **dải đánh dấu trang** Ngoài trời / Trong nhà ở mép sách, hộp xác
 * nhận. Chỗ đặt theo lưới của artboard `SachMau-trang-*` (cỡ gốc khung bảng R-HUD-5). Luật trang `zones/tapHoaSach.ts`; mua thật ở
 * `walletRoom.ts` (cầu nối `shopAct` / ví thử). DOM bằng createElement.
 */
import { DECOR_PICTURES, svgIcon } from './decorIcons';
import { h } from './chatText';
import { phimNho } from './phimNho';
import { SachKhung, type NoiDungSach } from './sachKhung';
import { at, chanTrang, gia, moSachVaSoTrang, voBia } from './sachPhan';
import { SHOP_ITEMS, type DecorItem } from '../zones/decor';
import { shortText, SACH_CHUNG, type BookMode } from '../zones/sach';
import { biaHint, chiaTrai, danhDauNhom, hopMua, khoDong, NHOM_TEN, nhomDem, nutMon, phimMua, TAP_HOA_TEXT, traiCua, type KhoDo, type TrangHang } from '../zones/tapHoaSach';

/** Số dư + số cái từng vật (thẻ "Trong túi n · Đang đặt m"). */
export interface TapHoaData {
  balance: number;
  kho: KhoDo;
}

export interface TapHoaDeps {
  close(): void;
  /** "Mua · n": mua thật 1 cái (R-TIEN-4), báo, rồi gọi `render` với số mới */
  buy(item: DecorItem): Promise<void>;
}

/** Hình phẳng của vật (khung 64) cỡ [size]. */
export const hinhVat = (id: string, size: number): SVGElement => svgIcon(DECOR_PICTURES[id] ?? [], size, '0 0 64 64', { fill: 'none' });

type MuaFn = (it: DecorItem) => void;

export class TapHoaSach {
  private data: TapHoaData = { balance: 0, kho: { owned: {}, placed: {} } };
  private readonly khung: SachKhung<DecorItem>;
  private readonly items: readonly DecorItem[];

  constructor(deps: TapHoaDeps, items: readonly DecorItem[] = SHOP_ITEMS) {
    this.items = items;
    const spreads = (mode: BookMode) => chiaTrai(mode, this.items);
    const nd: NoiDungSach<DecorItem> = {
      ten: TAP_HOA_TEXT.title,
      loai: 'tap-hoa',
      soTrai: (mode) => spreads(mode).length,
      bia: (mode, total, mo) => this.bia(mode, total, mo),
      trai: (mode, i, chon) => this.trai(mode, spreads(mode)[i] ?? [], chon),
      chanTrang: (mode, pager) => chanTrang(mode, this.data.balance, pager),
      phim: (mode, i) => {
        const out = new Map<number, DecorItem>();
        const sp = spreads(mode)[i] ?? [];
        for (const [id, k] of phimMua(sp, this.data.balance)) out.set(k, sp.flatMap((p) => p.mon).find((m) => m.id === id)!);
        return out;
      },
      hop: (it) => ({ ...hopMua(it, this.data.balance, this.data.kho), hinh: (size) => hinhVat(it.id, size) }),
      moc: (mode, i) => spreads(mode)[i]?.[0]?.mon[0]?.id,
      timMoc: (mode, moc) => traiCua(mode, moc, this.items),
      danhDau: (mode) => danhDauNhom(mode, this.items),
    };
    this.khung = new SachKhung('tapHoaSach', nd, deps);
  }

  get isOpen(): boolean {
    return this.khung.isOpen;
  }

  show(on: boolean): void {
    this.khung.show(on);
  }

  render(d: TapHoaData): void {
    this.data = d;
    this.khung.ve();
  }

  /** Lật tới trang [p] (0 = bìa) — kịch bản chụp. */
  goTo(p: number): void {
    this.khung.goTo(p);
  }

  /** Mở hộp mua vật [id] (kịch bản chụp; vật phải đang "Mua"). */
  askBuy(id: string): void {
    const it = this.items.find((i) => i.id === id);
    if (it && nutMon(it, this.data.balance).k === 'buy') this.khung.hoi(it);
  }

  key(key: string): boolean {
    return this.khung.key(key);
  }

  back(): boolean {
    return this.khung.back();
  }

  /** Bìa giấy nâu: nhãn "Tạp hoá" + "Phúc đại thúc · Khởi Nguyên Trấn", ấn "Đồ trang trí", ô vòm bày 4 món, dòng "n món…", "Mở sách", "1/n". */
  private bia(mode: BookMode, total: number, moSach: () => void): HTMLElement {
    const doc = mode === 'doc';
    const [cover, cloth] = voBia();
    const label = doc ? at(h('div', 'sm-label'), 72, 58, 290, 150) : at(h('div', 'sm-label'), 56, 150, 300, 190);
    label.append(h('div', 'sm-t1', TAP_HOA_TEXT.title), h('div', 'sm-t2', TAP_HOA_TEXT.shop));
    const seal = doc ? at(h('div', 'sm-seal'), 330, 36) : at(h('div', 'sm-seal'), 300, 110);
    seal.append(TAP_HOA_TEXT.seal[0], h('br'), TAP_HOA_TEXT.seal[1]);
    const win = doc ? at(h('div', 'sm-window hang'), 62, 252, 320, 430) : at(h('div', 'sm-window hang'), 404, 58, 330, 470);
    // bày 4 món tiêu biểu: hai cây lớn dưới cỏ, hai đồ nhỏ trên kệ
    const bay: [string, number, number, number][] = doc
      ? [['ke-sach', 40, 70, 110], ['den-long', 176, 80, 100], ['mai', 24, 220, 140], ['ao-sen', 160, 250, 130]]
      : [['ke-sach', 44, 80, 118], ['den-long', 182, 90, 104], ['mai', 26, 250, 150], ['ao-sen', 170, 280, 138]];
    for (const [id, x, y, s] of bay) {
      if (!this.items.some((i) => i.id === id)) continue;
      const b = at(h('div', 'sm-bay'), x, y);
      b.append(hinhVat(id, s));
      win.append(b);
    }
    const hint = h('div', 'sm-hint', biaHint(this.items.length));
    if (doc) at(hint, 0, 700, 432).style.justifyContent = 'center';
    else at(hint, 56, 392, 330).style.fontSize = '15px';
    cloth.append(label, seal, win, hint, ...moSachVaSoTrang(mode, total, moSach));
    return cover;
  }

  /** Phần trong giấy của một trải: mỗi trang giấy một nhóm (băng son + dòng đếm + lưới thẻ); trang trống → dòng "hàng mới". */
  private trai(mode: BookMode, spread: readonly TrangHang[], chon: MuaFn): HTMLElement[] {
    const keys = phimMua(spread, this.data.balance);
    const out: HTMLElement[] = [];
    const n = mode === 'doc' ? 1 : 2;
    for (let i = 0; i < n; i++) {
      const p = spread[i];
      const ox = i * 388;
      if (!p) {
        out.push(at(h('div', 'sm-sub sm-more', 'Hàng mới sẽ về — ghé Phúc đại thúc nhé'), ox + 24, 280, 340));
        continue;
      }
      const dem = nhomDem(this.items.filter((it) => it.where === p.nhom).length);
      out.push(...this.dau(mode, NHOM_TEN[p.nhom], dem, ox));
      p.mon.forEach((it, j) => out.push(this.the(mode, it, j, ox, keys.get(it.id), chon)));
    }
    return out;
  }

  /** Băng son tên nhóm + dòng đếm (cỡ như băng tên bộ của sách trang phục). */
  private dau(mode: BookMode, ten: string, dem: string, ox: number): HTMLElement[] {
    const [rx, ry, rw, rh, fs, sy, sfs] = mode === 'doc' ? [154, 14, 140, 36, 18, 56, 12] : mode === 'may' ? [ox + 104, 16, 180, 40, 20, 62, 12] : [ox + 84, 16, 220, 50, 26, 74, 17];
    const r = at(h('div', 'sm-ribbon', ten), rx, ry, rw, rh);
    r.style.fontSize = `${fs}px`;
    const s = mode === 'doc' ? at(h('div', 'sm-sub', dem), 0, sy, 448) : at(h('div', 'sm-sub', dem), ox, sy, 388);
    s.style.fontSize = `${sfs}px`;
    return [r, s];
  }

  /** Thẻ món thứ [j] của trang: máy tính lưới 3 cột (rộng 112, ô 80) · dọc 3 cột (132, ô 70) · ngang điện thoại thẻ nằm ngang. */
  private the(mode: BookMode, it: DecorItem, j: number, ox: number, phim: number | undefined, mua: MuaFn): HTMLElement {
    const short = nutMon(it, this.data.balance).k === 'short';
    const slot = (size: number): HTMLElement => {
      const s = h('div', short ? 'sm-slot mo' : 'sm-slot');
      s.style.width = s.style.height = `${size}px`;
      s.append(hinhVat(it.id, Math.round(size * 0.7)));
      return s;
    };
    const kho = khoDong(it, this.data.kho);
    if (mode === 'ngang') {
      const r = at(h('div', 'sm-row th-row'), ox + 18, 106 + j * 136);
      const tx = h('div', 'sm-tx');
      tx.append(h('div', 'sm-nm', it.name), h('div', 'sm-kho', kho.dong.join(' · ')), gia(it.price, 24), this.nut(it, phim, mua));
      r.append(slot(110), tx);
      return r;
    }
    const [x0, dx, y0, dy, w, s] = mode === 'doc' ? [14, 146, 84, 222, 132, 70] : [ox + 14, 124, 92, 222, 112, 80];
    const c = at(h('div', 'sm-card'), x0 + (j % 3) * dx, y0 + Math.floor(j / 3) * dy, w);
    const kd = h('div', 'sm-kho');
    kho.dong.forEach((d, k) => kd.append(...(k ? [h('br'), d] : [d])));
    c.append(slot(s), h('div', 'sm-nm', it.name), kd, gia(it.price, 18), this.nut(it, phim, mua));
    return c;
  }

  /** Nút: Mua (jade, phím số máy tính) · Thiếu n Văn (mờ). */
  private nut(it: DecorItem, phim: number | undefined, mua: MuaFn): HTMLButtonElement {
    const st = nutMon(it, this.data.balance);
    const b = h('button', `sm-btn ${st.k === 'buy' ? 'sm-mua' : 'sm-thieu'}`);
    b.type = 'button';
    if (st.k === 'buy') {
      b.textContent = SACH_CHUNG.buy;
      b.setAttribute('aria-label', `${SACH_CHUNG.buy} ${it.name} — ${it.price} Văn`);
      if (phim) b.append(phimNho(String(phim)));
      b.addEventListener('click', () => mua(it));
    } else {
      b.disabled = true;
      b.textContent = shortText(st.n);
    }
    return b;
  }
}
