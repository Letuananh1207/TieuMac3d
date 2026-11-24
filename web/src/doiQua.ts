/**
 * Ghép "Đổi quà" ở NPC chủ trò (R-DIEM-5/6, V-265): chọn "Đổi quà" trong khung thoại → hỏi quỹ điểm của trò (Flutter `getDiem` / ví
 * thử) → **bảng quà chờ thiết kế** (phiếu `docs/phieu_thiet_ke/2026-11-24-doi-qua-diem-tro.md`): tới khi có, chủ trò nói số đang có
 * (`loiDoiQua`). Đổi thử qua Console `__hocXaDiem` (`xem()`, `doi('cau-ca', 'ca-vang-giong')`). Tách khỏi main.ts như walletRoom.ts.
 */
import type { TrialStore } from './bridge/browserStore';
import { doiQuaFlutter, getDiem, type DoiQuaReply } from './bridge/diemBridge';
import type { DialogChoice } from './zones/dialogs';
import { diemXem, laDiemMa, loiDoiQua, type DiemMa, type DiemXem } from './zones/diemTro';
import { maNgayVN } from './zones/gioVN';
import { doiQuaTrial } from './zones/walletRules';

/** Cách chủ trò gọi người chơi trong câu "Đổi quà" (R-NPC-11): già gọi "cháu", thanh niên "em", bé theo giới (`{Goi}`). */
const GOI: Readonly<Record<string, string>> = {
  'quy-thua-tuong': 'Cháu',
  'cua-tuong': 'Cháu',
  'long-nu': 'Em',
  'tom-binh': '{Goi}',
  'quan-su': 'Em',
  'cam-nu': 'Em',
};

export interface DoiQuaHost {
  /** kho ví thử khi không có Flutter (R-TIEN-7); `null` = có Flutter */
  trial: TrialStore | null;
  /** chủ trò nói một câu qua khung thoại có sẵn */
  say(npc: string, text: string): void;
}

export class DoiQua {
  constructor(private readonly host: DoiQuaHost) {
    (window as unknown as Record<string, unknown>).__hocXaDiem = {
      xem: () => this.xem(),
      doi: (game: string, qua: string) => this.doi(game, qua),
    };
  }

  /** Lựa chọn "Đổi quà" của chủ trò. */
  handles(c: DialogChoice | undefined): boolean {
    return c?.action === 'doi-qua' && laDiemMa(c.qua);
  }

  /** Chủ trò [npc] trả lời "Đổi quà" — số điểm của trò hiện có (bảng quà chờ thiết kế). */
  async act(c: DialogChoice, npc: string): Promise<void> {
    if (!laDiemMa(c.qua)) return;
    const ma: DiemMa = c.qua;
    const quy = await this.xem();
    this.host.say(npc, loiDoiQua(ma, quy ? (quy[ma]?.tong ?? 0) : null, GOI[npc] ?? '{Goi}'));
  }

  /** Quỹ điểm từng trò (ví thử hoặc Flutter); `null` = chưa biết (Flutter bản cũ / lỗi). */
  xem(): Promise<DiemXem | null> {
    const w = this.host.trial?.wallet;
    return w ? Promise.resolve(diemXem(w.diem, maNgayVN(Date.now()))) : getDiem();
  }

  /** Đổi quà (R-DIEM-6) — đợt 1 chỉ qua Console. */
  async doi(game: string, qua: string): Promise<DoiQuaReply | null> {
    const trial = this.host.trial;
    if (!trial) return doiQuaFlutter(game, qua);
    const r = doiQuaTrial(trial.wallet, game, qua);
    trial.update(() => r.wallet);
    return r.result.ok ? { ok: true, tong: r.result.tong } : { ok: false, reason: r.result.reason, thieu: r.result.thieu, tong: r.result.tong };
  }
}
