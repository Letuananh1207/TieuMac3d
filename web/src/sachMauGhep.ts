/**
 * Ghép Sách mẫu trang phục + Mặc / Cởi ở Túi đồ (V-240 phần C — R-TP-1/2/3, R-TP-7; thiết kế 2026-11-22.28): giữ đồ đã có / đang mặc
 * + số dư (Flutter `getOutfit` / `outfitAct` — docs/bridge.md; không có Flutter → ví thử `outfitTrialAct`, R-TIEN-7), mở sách ở Tiệm May
 * (lựa chọn thoại Tô đại nương `action: 'sach-mau'`), mua (hộp xác nhận → `buy`, báo "Đã mua {món}" + "Mặc ở Túi đồ"), mặc / cởi từ túi
 * đồ (`act`). Đồ đang mặc đổi → báo người nghe `onOutfitChange` (phần A áp lên nhân vật — `trangPhuc.ts`). `main.ts` chỉ gọi `load`,
 * `handles` / `act`, `key`, `back`, `frozen`, `outfit`, `thaoTac`, `onOutfitChange`.
 */
import type { TrialStore } from './bridge/browserStore';
import { getOutfit, outfitAct } from './bridge/outfitBridge';
import type { DialogChoice } from './zones/dialogs';
import { boughtText, refusalText, SACH_TEXT } from './zones/sachMau';
import { freshOutfit, outfitItem, setsForGender, type OutfitAct, type OutfitItem, type OutfitResult, type OutfitSlot, type OutfitState } from './zones/trangPhuc';
import { outfitTrialAct } from './zones/walletRules';
import type { Gender } from './zones/gioiTinh';
import { SachMauPanel } from './ui/sachMau';
import type { TrangData } from './ui/sachMauTrang';
import { baoLoi, baoNhan } from './ui/thongBao';
import { monHinh } from './ui/trangPhucArt';

export interface SachMauHost {
  trial: TrialStore | null;
  /** nhân vật đứng yên (mở sách) */
  halt(): void;
  /** số dư đang biết (Flutter: tiến độ đã đọc) — khi cầu nối không trả số dư */
  balance(): number;
  /** Văn tiền vừa đổi → ví HUD (R-TIEN-5) */
  coins(amount: number, label: string, balance: number): void;
  /** giới tính nhân vật chính — sách chỉ hiện món hợp giới (R-TP-1, R-NV-4); không có → Nam */
  gioi?: Gender;
}

/** Đồ đang mặc (vị trí → mã) — đối số của người nghe `onOutfitChange`. */
export type DangMac = Readonly<Partial<Record<OutfitSlot, string>>>;

const sameWorn = (a: DangMac, b: DangMac): boolean => JSON.stringify(a) === JSON.stringify(b);

export class SachMauGhep {
  private state: OutfitState = freshOutfit();
  private bal = 0;
  private panel: SachMauPanel | null = null;
  private readonly nghe = new Set<(mac: DangMac, s: OutfitState) => void>();

  constructor(private readonly host: SachMauHost) {}

  /** Nạp đồ đã có / đang mặc (vào cảnh, sau `resume` — R-TP-6). */
  async load(): Promise<void> {
    const t = this.host.trial;
    if (t) return this.set(t.wallet.outfit, t.wallet.coins);
    const s = await getOutfit();
    if (s) this.set(s.outfit, s.balance);
  }

  /** Đồ đã có + đang mặc hiện tại (túi đồ — R-TP-3). */
  get outfit(): OutfitState {
    return this.state;
  }

  /** Nghe đồ đang mặc đổi (mặc / cởi / nạp lại); gọi ngay một lần với đồ hiện tại. Trả hàm gỡ. */
  onOutfitChange(f: (mac: DangMac, s: OutfitState) => void): () => void {
    this.nghe.add(f);
    f(this.state.mac, this.state);
    return () => this.nghe.delete(f);
  }

  get isOpen(): boolean {
    return !!this.panel?.isOpen;
  }

  /** Nhân vật đứng yên khi sách mở. */
  get frozen(): boolean {
    return this.isOpen;
  }

  /** "Cho cháu xem sách mẫu" của Tô đại nương (R-TP-7). */
  handles(c: DialogChoice | undefined): boolean {
    return c?.action === 'sach-mau';
  }

  act(_c: DialogChoice): void {
    this.open();
  }

  /** Mở sách ở bìa (R-TP-1). */
  open(): void {
    this.host.halt();
    this.panel ??= new SachMauPanel({ close: () => this.close(), buy: (it) => this.buy(it) });
    this.panel.show(true);
    this.panel.render(this.trang);
  }

  close(): void {
    this.panel?.show(false);
  }

  /** Sách đang mở (kịch bản chụp / `?debug`). */
  get sach(): SachMauPanel | null {
    return this.panel;
  }

  /** `?debug&sach=<trang>[&mua=<mã>]` — mở sẵn sách ở trang (0 = bìa) + hộp mua để chụp so thiết kế. */
  moThu(q: URLSearchParams): void {
    if (!q.has('sach')) return;
    this.open();
    this.panel?.goTo(Number(q.get('sach')) || 0);
    const mua = q.get('mua');
    if (mua) this.panel?.askBuy(mua);
  }

  key(key: string): boolean {
    return !!this.panel?.key(key);
  }

  back(): boolean {
    return !!this.panel?.back();
  }

  /**
   * Một thao tác trang phục (mua ở sách, mặc / cởi / cả bộ ở túi đồ — R-TP-2/3): Flutter tính + ghi; chế độ thử → ví thử. Được → cập nhật
   * đồ + số dư, ví HUD khi tiền đổi, báo người nghe khi đồ đang mặc đổi. `null` = không gọi được (bản cũ / lỗi).
   */
  async thaoTac(a: OutfitAct): Promise<OutfitResult | null> {
    const t = this.host.trial;
    let r: OutfitResult;
    let balance: number;
    if (t) {
      let res: OutfitResult = { ok: false, reason: 'bad' };
      const w = t.update((w0) => {
        const x = outfitTrialAct(w0, a);
        res = x.result;
        return x.wallet;
      });
      r = res;
      balance = w.coins;
    } else {
      const rep = await outfitAct(a);
      if (!rep) return null;
      r = rep.result;
      balance = rep.balance;
    }
    if (r.ok) {
      const label = a.act === 'buy' ? (outfitItem(a.item)?.ten ?? '') : '';
      if (r.amount !== 0) this.host.coins(r.amount, label, balance);
      this.set(r.outfit, balance);
    } else this.bal = balance;
    return r;
  }

  /** Dữ liệu trang sách: đồ + số dư + bộ hợp giới (R-TP-1). */
  private get trang(): TrangData {
    return { outfit: this.state, balance: this.balance, sets: setsForGender(this.host.gioi ?? 'nam'), gioi: this.host.gioi ?? 'nam' };
  }

  private get balance(): number {
    return this.host.trial ? this.host.trial.wallet.coins : this.bal || this.host.balance();
  }

  private set(s: OutfitState, balance: number): void {
    const doi = !sameWorn(s.mac, this.state.mac);
    this.state = s;
    this.bal = balance;
    this.panel?.render(this.trang);
    if (doi) for (const f of this.nghe) f(s.mac, s);
  }

  /** "Mua · n" (R-TP-2): được → "Đã mua {món}" + "Mặc ở Túi đồ" trên bảng (không bay); bị từ chối → dòng lỗi "Thiếu n Văn" / "Đã có {món}". */
  private async buy(it: OutfitItem): Promise<void> {
    const r = await this.thaoTac({ act: 'buy', item: it.id });
    const ve = (size: number): Element => monHinh(it.id, size);
    if (r?.ok) baoNhan({ id: `mua-${it.id}`, ten: it.ten, chu: boughtText(it.ten), lyDo: SACH_TEXT.outfitBoughtHint, ve, taiCho: true });
    else baoLoi(r ? refusalText(r.reason, it, r.short) : refusalText('bad', it), null, ve);
    this.panel?.render(this.trang);
  }
}
