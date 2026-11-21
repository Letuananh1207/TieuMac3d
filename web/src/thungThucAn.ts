/**
 * Ghép bảng **Thùng thức ăn** (R-NONG-14, V-145): mở bảng với số trong thùng / trong túi (Thóc = Lúa kho vườn), Xác nhận ở hộp chọn →
 * `nongAct do` (túi −n, thùng +n; Thóc trả vườn mới), báo trong sạp, vẽ lại. File ghép nhỏ — `nongTrai.ts` tạo (chỉ cảnh có thùng).
 */
import type { HomeGarden } from './homeGarden';
import { ThungThucAnPanel } from './ui/thungThucAnPanel';
import type { NongAct, NongResult, NongState } from './zones/nong';
import { settleNong, type Feed } from './zones/nongNo';
import { droppedText, feedCards } from './zones/thungThucAn';

export interface ThungThucAnDeps {
  state(): NongState;
  garden: HomeGarden;
  balance(): number;
  act(a: NongAct): Promise<(NongResult & { balance: number }) | null>;
  /** trước khi mở: thu cần, đóng bảng khác, nhân vật đứng yên */
  beforeOpen(): void;
}

export class ThungThucAn {
  private readonly panel: ThungThucAnPanel;

  constructor(private readonly d: ThungThucAnDeps) {
    this.panel = new ThungThucAnPanel({ close: () => this.panel.close(), drop: (item, n) => void this.drop(item, n) });
  }

  get isOpen(): boolean {
    return this.panel.isOpen;
  }

  private cards() {
    return feedCards(settleNong(this.d.state(), Date.now()), this.d.garden.state);
  }

  open(): void {
    this.d.beforeOpen();
    this.panel.open(this.cards(), this.d.balance());
  }

  close(): void {
    this.panel.close();
  }

  /** Xác nhận đổ [n] món [item] vào thùng. */
  async drop(item: Feed, n: number): Promise<void> {
    const r = await this.d.act({ act: 'do', item, count: n });
    if (!r) return;
    if (r.ok) {
      if (r.garden) this.d.garden.adopt(r.garden); // Thóc: kho Lúa vườn −n
      this.panel.tell(droppedText(item, r.got));
    } else this.panel.tell('Túi chưa có món này');
    this.panel.set(this.cards(), r.balance);
  }
}
