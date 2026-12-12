/**
 * Ghép Văn tiền 文錢 trên cảnh (R-TIEN-1…7; thiết kế 2026-11-14.12): ví HUD theo `getProgress`; hết ván cờ / bài Đàn cầm → **điểm của
 * trò** (`earnGame` → dòng "+n Quân cờ" / "+n Nốt nhạc" trên thẻ kết quả — R-DIEM-2/7, không Văn tiền, không xu bay), "Cho xem hàng" của chưởng quỹ Phúc đại thúc
 * (thoại `tap-hoa` — R-TIEN-6, V-253; nút nổi "Vào tiệm" đã bỏ) → **sách Tạp hoá** (`ui/tapHoaSach.ts`, V-343 — cả app lẫn trình duyệt). Tách khỏi main.ts như chatRoom.ts. Có Flutter: luật tiền ở Flutter (`journey/wallet.dart`), trang chỉ hiện.
 * Mua ở sách: có Flutter → cầu nối `shopAct` (Flutter ghi ví + số cái); **không có Flutter → chế độ thử** (R-TIEN-7): ví thử
 * `bridge/browserStore.ts`, luật `zones/walletRules.ts` `buyTrial`.
 */
import type { TrialStore } from './bridge/browserStore';
import { getHome, type FlutterBridge, type JourneyProgress } from './bridge/flutterBridge';
import type { GameResult } from './ui/gameView';
import type { DialogChoice } from './zones/dialogs';
import { hinhVat, TapHoaSach } from './ui/tapHoaSach';
import { baoLoi, baoNhan } from './ui/thongBao';
import { WalletHud } from './ui/wallet';
import { cleanHome, DECOR_ITEMS, placedCount, type DecorCounts, type DecorItem, type PlacedDecor } from './zones/decor';
import { daMua, khoDong, tuChoi, type KhoDo } from './zones/tapHoaSach';
import type { GameKind, GameOutcome } from './zones/wallet';
import { diemLine, type DiemCong, type DiemDong } from './zones/diemTro';
import { buyTrial, earnTrialDiem, mangTrialAct } from './zones/walletRules';


export interface WalletRoomHost {
  bridge: Pick<FlutterBridge, 'earnGame' | 'shopAct' | 'mangAct'>;
  /** kho ví thử khi không có Flutter (R-TIEN-7); `null` = có Flutter → mọi thứ như cũ */
  trial: TrialStore | null;
  /** sách Tạp hoá mở: nhân vật đứng yên, ngừng vẽ (R-TIEN-4) */
  cover(): void;
  /** sách Tạp hoá vừa đóng → cảnh chạy tiếp (như `resume`) */
  uncover(): void;
  /** gắn dòng "+n Quân cờ" lên thẻ kết quả ván (`GamePlay.setReward`) — R-DIEM-7 */
  setReward(result: GameResult, line: DiemDong | null): void;
}

export interface WalletFrame {
  /** ví ẩn: bài / thẻ học / màn ôn / bản đồ / thoại / bàn chơi / màn Flutter / màn tải (R-TIEN-1) */
  busy: boolean;
}

export class WalletRoom {
  private readonly wallet = new WalletHud();
  /** sách Tạp hoá — dựng lần đầu mở */
  private sach: TapHoaSach | null = null;
  private opening = false;
  /** số dư đã biết (Flutter: `getProgress` / `shopAct`) + số cái từng vật lúc mở sách */
  private bal = 0;
  private kho: KhoDo = { owned: {}, placed: {} };

  constructor(private readonly host: WalletRoomHost) {
    // Esc / Enter / phím số khi sách mở: bắt trước phím của cảnh (input/keyboard.ts)
    window.addEventListener(
      'keydown',
      (e) => {
        if (!this.sach?.isOpen || !this.sach.key(e.key)) return;
        e.preventDefault();
        e.stopImmediatePropagation();
      },
      true,
    );
  }

  /**
   * Số dư mới nhất (`getProgress` lúc vào cảnh / sau `resume`): ví hiện số; giảm (vừa mua) → "−n". Chế độ thử → số dư
   * ví thử (không có `getProgress`).
   */
  sync(p: JourneyProgress | null): void {
    if (this.host.trial) this.syncTrial();
    else {
      if (p?.coins != null) this.bal = p.coins;
      this.wallet.sync(p?.coins ?? null, 0);
    }
  }

  /** Hết một ván cờ (R-DIEM-2): ghi điểm của trò ngay; thẻ kết quả thêm "+n Quân cờ" (R-DIEM-7). Không Văn tiền. */
  gameEnded(game: GameKind, outcome: GameOutcome, result: GameResult): void {
    void this.earn(game, outcome).then((c) => {
      const line = diemLine(c);
      if (line) this.host.setReward(result, line); // Flutter lỗi / bản cũ → không dòng
    });
  }

  /** Hết một bài Đàn cầm (R-CAM-4, R-DIEM-2): ghi điểm của trò (ví thử hoặc Flutter `earnGame`); trả câu trả lời để thẻ kết quả ghi. */
  miniEarn(game: GameKind, outcome: GameOutcome, song?: string): Promise<DiemCong | null> {
    return this.earn(game, outcome, song);
  }

  private async earn(game: GameKind, outcome: GameOutcome, song?: string): Promise<DiemCong | null> {
    const trial = this.host.trial;
    if (!trial) return this.host.bridge.earnGame(game, outcome, song);
    const r = earnTrialDiem(trial.wallet, game, outcome, Date.now());
    trial.update(() => r.wallet);
    return r.cong;
  }

  /** Vừa trừ tiền ngoài Tạp hoá (cho Tiểu Líu Lo — R-TIEN-8): ví HUD "−n" + nhãn khi ví hiện lại; [balance] = số dư mới. */
  spent(amount: number, label: string, balance: number): void {
    this.wallet.push({ amount: -amount, label }, balance, 0);
  }

  /** Tiền đổi ở vườn rau / nông trại (R-VUON-7/8/9, R-TIEN-5): bán → xu to "+n Văn tiền" / "Bán nông sản"; mở ô / hạt → dòng "−n Văn tiền · …". */
  gardenCoins(amount: number, label: string, balance: number): void {
    this.wallet.push({ amount, label }, balance, 0);
  }

  /** sách Tạp hoá đang mở (Esc / Enter / phím số do `WalletRoom` tự bắt). */
  get shopOpen(): boolean {
    return !!this.sach?.isOpen;
  }

  /** Nút quay lại của máy: hộp mua → Thôi, rồi đóng sách. */
  back(): boolean {
    return !!this.sach?.back();
  }

  update(f: WalletFrame): void {
    this.wallet.update(f.busy || this.shopOpen);
  }

  /** "Cho xem hàng" của chưởng quỹ Phúc đại thúc (R-TIEN-6). */
  handles(c: DialogChoice | undefined): boolean {
    return c?.action === 'tap-hoa' || c?.action === 'ban-mang';
  }

  act(c: DialogChoice): void {
    if (c.action === 'ban-mang') void this.banMang();
    else this.openShop();
  }

  /**
   * "Bán măng" (R-TIEN-9, V-362): Phúc đại thúc thu hết măng trong túi theo giá cũ (măng 3 / măng to 8 Văn) — luật `sellMang`
   * (Flutter `mangAct` sell hết; không có Flutter: ví thử). Có tiền → ví hiện "+n · Bán măng" + xu; túi không có măng → báo lỗi.
   */
  private async banMang(): Promise<void> {
    const t = this.host.trial;
    let r: { ok: boolean; amount?: number; balance?: number } | null;
    if (t) {
      const x = mangTrialAct(t.wallet, { act: 'sell', kind: null }, Date.now());
      t.update(() => x.wallet);
      r = x.result.ok ? { ok: true, amount: x.result.amount, balance: x.wallet.coins } : { ok: false };
    } else r = await this.host.bridge.mangAct({ act: 'sell', kind: null });
    if (r?.ok && typeof r.amount === 'number') {
      const balance = r.balance ?? this.bal + r.amount;
      this.bal = balance;
      this.wallet.push({ amount: r.amount, label: 'Bán măng' }, balance, 0);
    } else baoLoi('Túi chưa có măng để bán');
  }

  private syncTrial(): void {
    const w = this.host.trial?.wallet;
    if (w) this.wallet.sync(w.coins, 0);
  }

  /** "Cho xem hàng" (R-TIEN-6): mở sách Tạp hoá ở bìa với số dư + số cái hiện tại (Flutter: `getHome`; chế độ thử: ví thử). */
  private openShop(): void {
    if (this.opening || this.shopOpen) return;
    this.opening = true;
    void this.loadKho().then(() => {
      this.opening = false;
      this.host.cover();
      this.sach ??= new TapHoaSach({ close: () => this.closeShop(), buy: (it) => this.buy(it) });
      this.sach.show(true);
      this.sach.render({ balance: this.balance, kho: this.kho });
    });
  }

  private closeShop(): void {
    if (!this.sach?.isOpen) return;
    this.sach.show(false);
    this.host.uncover();
    if (this.host.trial) this.syncTrial();
    else this.wallet.sync(this.bal, 0); // ví HUD "−n" nếu vừa mua (R-TIEN-4)
  }

  private get balance(): number {
    return this.host.trial ? this.host.trial.wallet.coins : this.bal;
  }

  private async loadKho(): Promise<void> {
    const t = this.host.trial;
    const home = t ? { items: t.wallet.items, owned: t.wallet.owned } : cleanHome(await getHome());
    this.kho = { owned: { ...home.owned }, placed: placedOf(home.items) };
  }

  /** "Mua · n" (R-TIEN-4): 1 cái vào túi, trừ đúng giá — báo "Đã mua {vật}" + "Trong túi k · về nhà để đặt" trên sách (không bay); bị từ chối → báo lỗi. */
  private async buy(it: DecorItem): Promise<void> {
    const t = this.host.trial;
    let r: { ok: true; balance: number; owned: DecorCounts } | { ok: false; reason: string; short?: number; balance?: number } | null;
    if (t) {
      const x = buyTrial(t.wallet, it.id);
      t.update(() => x.wallet);
      r = x.result;
    } else r = await this.host.bridge.shopAct(it);
    const ve = (size: number): Element => hinhVat(it.id, size);
    if (r?.ok) {
      this.bal = r.balance;
      this.kho = { ...this.kho, owned: { ...r.owned } };
      const v = daMua(it, khoDong(it, this.kho).inBag);
      baoNhan({ id: it.id, ten: it.name, ve, chu: v.title, lyDo: v.sub, taiCho: true });
    } else {
      if (r && typeof r.balance === 'number') this.bal = r.balance;
      baoLoi(tuChoi(r?.reason ?? 'bad', r?.short), null, ve);
    }
    this.sach?.render({ balance: this.balance, kho: this.kho });
  }
}

/** Số món đang đặt của từng vật. */
function placedOf(items: readonly PlacedDecor[]): Record<string, number> {
  return Object.fromEntries(DECOR_ITEMS.map((i) => [i.id, placedCount(items, i.id)]));
}
