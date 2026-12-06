/**
 * Sách mẫu trang phục (R-TP-1 — thiết kế 2026-11-22.28, `design/docs/screen_specs.md` mục "Sách mẫu trang phục"): nội dung trên khung sách
 * chung `ui/sachKhung.ts` — **bìa vải chàm** → các trang hàng (máy tính 2 bộ / trải, dọc 2 bộ / trang, ngang điện thoại 1 bộ / lần lật —
 * `zones/sachMau.ts` `bookSpreads`). Thẻ món Mua / Đã có / Thiếu n Văn; hộp xác nhận "Bộ {bộ} · mặc ở {vị trí} · vào Túi đồ". Không dải
 * đánh dấu trang. Mua thật do `sachMauGhep.ts` (cầu nối `outfitAct` / ví thử). Dựng trang: `ui/sachMauTrang.ts`.
 */
import { SachKhung, type NoiDungSach } from './sachKhung';
import { bia, chanTrang, trangHang, type TrangData } from './sachMauTrang';
import { monHinh } from './trangPhucArt';
import { bookSpreads, buyKeys, buyState, confirmView, saleSets, SACH_TEXT, type BookMode } from '../zones/sachMau';
import { freshOutfit, outfitItem, type OutfitItem } from '../zones/trangPhuc';

export interface SachMauDeps {
  /** đóng sách → về cảnh */
  close(): void;
  /** "Mua · n" trong hộp xác nhận: mua thật (R-TP-2), báo, rồi gọi `render` với số mới */
  buy(item: OutfitItem): Promise<void>;
}

export class SachMauPanel {
  private data: TrangData = { outfit: freshOutfit(), balance: 0 };
  private readonly khung: SachKhung<OutfitItem>;

  constructor(deps: SachMauDeps) {
    const spreads = (mode: BookMode) => bookSpreads(mode, this.data.sets);
    const nd: NoiDungSach<OutfitItem> = {
      ten: SACH_TEXT.outfitBookTitle,
      soTrai: (mode) => spreads(mode).length,
      bia: (mode, total, mo) => bia(mode, total, mo, saleSets(this.data.sets), this.data.gioi),
      trai: (mode, i, chon) => trangHang(mode, spreads(mode)[i] ?? [], this.data, chon),
      chanTrang: (mode, pager) => chanTrang(mode, this.data.balance, pager),
      phim: (mode, i) => {
        const out = new Map<number, OutfitItem>();
        for (const [id, k] of buyKeys(spreads(mode)[i] ?? [], this.data.outfit, this.data.balance)) out.set(k, outfitItem(id)!);
        return out;
      },
      hop: (it) => ({ ...confirmView(it, this.data.balance), hinh: (size) => monHinh(it.id, size) }),
      moc: (mode, i) => spreads(mode)[i]?.[0]?.id,
      timMoc: (mode, moc) => spreads(mode).findIndex((sp) => sp.some((s) => s.id === moc)),
    };
    this.khung = new SachKhung('sachMauPanel', nd, deps);
  }

  get isOpen(): boolean {
    return this.khung.isOpen;
  }

  /** Mở (ở bìa) / đóng. */
  show(on: boolean): void {
    this.khung.show(on);
  }

  /** Vẽ lại theo đồ đã có + số dư (mở sách, vừa mua, ví đổi). */
  render(d: TrangData): void {
    this.data = d;
    this.khung.ve();
  }

  /** Lật tới trang [p] (0 = bìa) — Canvas 3D / kịch bản chụp. */
  goTo(p: number): void {
    this.khung.goTo(p);
  }

  /** Mở hộp xác nhận mua món [id] (kịch bản chụp; món phải đang "Mua"). */
  askBuy(id: string): void {
    const it = outfitItem(id);
    if (it && buyState(it, this.data.outfit, this.data.balance).k === 'buy') this.khung.hoi(it);
  }

  /** Phím máy tính khi sách mở: Esc, Enter, 1…7. `true` = đã dùng. */
  key(key: string): boolean {
    return this.khung.key(key);
  }

  /** Esc / nút quay lại: hộp mở → Thôi; không thì đóng sách. */
  back(): boolean {
    return this.khung.back();
  }
}
