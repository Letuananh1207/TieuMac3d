/**
 * Ghép Văn tiền 文錢 trên cảnh (R-TIEN-1…7; thiết kế 2026-11-14.12): ví HUD theo `getProgress`; hết ván cờ / bài Đàn cầm → **điểm của
 * trò** (`earnGame` → dòng "+n Quân cờ" / "+n Nốt nhạc" trên thẻ kết quả — R-DIEM-2/7, không Văn tiền, không xu bay), "Cho xem hàng" của chưởng quỹ Phúc đại thúc
 * (thoại `tap-hoa` — R-TIEN-6, V-253; nút nổi "Vào tiệm" đã bỏ) → `openShop`. Tách khỏi main.ts như chatRoom.ts. Có Flutter: luật tiền ở Flutter (`journey/wallet.dart`), trang chỉ hiện.
 * **Không có Flutter → chế độ thử** (R-TIEN-7): ví thử `bridge/browserStore.ts`, luật `zones/walletRules.ts`, Tạp hoá bản web
 * `ui/shopPanel.ts`, +10 khi lần đầu mở bài từ trên bảng HTML.
 */
import type { TrialStore } from './bridge/browserStore';
import type { FlutterBridge, JourneyProgress } from './bridge/flutterBridge';
import type { GameResult } from './ui/gameView';
import type { DialogChoice } from './zones/dialogs';
import { ShopPanel } from './ui/shopPanel';
import { WalletHud } from './ui/wallet';
import { DECOR_ITEMS, placedCount, SHOP_ITEMS } from './zones/decor';
import { DECOR_ENTRIES } from './zones/shopView';
import type { GameKind, GameOutcome } from './zones/wallet';
import { diemLine, type DiemCong } from './zones/diemTro';
import { buyTrial, earnTrialDiem, type BuyResult } from './zones/walletRules';

export interface WalletRoomHost {
  bridge: Pick<FlutterBridge, 'earnGame' | 'openShop'>;
  /** kho ví thử khi không có Flutter (R-TIEN-7); `null` = có Flutter → mọi thứ như cũ */
  trial: TrialStore | null;
  /** Tạp hoá đang che cảnh (Flutter hoặc bản web): nhân vật đứng yên, ngừng vẽ (R-TIEN-4) */
  cover(): void;
  /** Tạp hoá bản web vừa đóng → cảnh chạy tiếp (như `resume`) */
  uncover(): void;
  /** gắn dòng "+n Quân cờ" lên thẻ kết quả ván (`GamePlay.setReward`) — R-DIEM-7 */
  setReward(result: GameResult, line: { text: string; off: boolean } | null): void;
}

export interface WalletFrame {
  /** ví ẩn: bài / thẻ học / màn ôn / bản đồ / thoại / bàn chơi / màn Flutter / màn tải (R-TIEN-1) */
  busy: boolean;
}

export class WalletRoom {
  private readonly wallet = new WalletHud();
  /** Tạp hoá bản web — chỉ dựng ở chế độ thử */
  private readonly panel: ShopPanel | null;
  private opening = false;

  constructor(private readonly host: WalletRoomHost) {
    const trial = host.trial;
    this.panel = trial
      ? new ShopPanel(DECOR_ENTRIES, {
          bag: () => ({}),
          // V-121: Tạp hoá chỉ bán đồ trang trí — hạt giống + phân bón ở cửa hàng gia viên (Nhà của ta, R-VUON-14)
          buy: (item): BuyResult => {
            const r = buyTrial(trial.wallet, item.id);
            trial.update(() => r.wallet);
            return r.result;
          },
          closed: () => {
            host.uncover();
            this.syncTrial(); // ví HUD "−n" nếu vừa mua (R-TIEN-4)
          },
        })
      : null;
  }

  /**
   * Số dư mới nhất (`getProgress` lúc vào cảnh / sau `resume`): ví hiện số; giảm (vừa mua) → "−n". Chế độ thử → số dư
   * ví thử (không có `getProgress`).
   */
  sync(p: JourneyProgress | null): void {
    if (this.host.trial) this.syncTrial();
    else this.wallet.sync(p?.coins ?? null, 0);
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

  /** Tạp hoá bản web đang mở (Esc do `ShopPanel` tự bắt). */
  get shopOpen(): boolean {
    return !!this.panel?.isOpen;
  }

  update(f: WalletFrame): void {
    this.wallet.update(f.busy || this.shopOpen);
  }

  /** "Cho xem hàng" của chưởng quỹ Phúc đại thúc (R-TIEN-6). */
  handles(c: DialogChoice | undefined): boolean {
    return c?.action === 'tap-hoa';
  }

  act(_c: DialogChoice): void {
    this.openShop();
  }

  private syncTrial(): void {
    const w = this.host.trial?.wallet;
    if (w) this.wallet.sync(w.coins, 0);
  }

  private openShop(): void {
    if (this.opening || this.shopOpen) return;
    const trial = this.host.trial;
    if (trial && this.panel) {
      // không có Flutter → Tạp hoá bản web (R-TIEN-6, R-TIEN-7)
      this.host.cover();
      const w = trial.wallet;
      const placed = Object.fromEntries(DECOR_ITEMS.map((i) => [i.id, placedCount(w.items, i.id)]));
      this.panel.open(w.coins, { owned: w.owned, placed });
      return;
    }
    this.opening = true;
    void this.host.bridge.openShop(SHOP_ITEMS).then((native) => {
      this.opening = false;
      if (native) this.host.cover(); // "Đóng" → resume → main hỏi lại getProgress → sync → "−n"
    });
  }
}
