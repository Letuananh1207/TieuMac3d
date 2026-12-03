/**
 * Dữ liệu HUD trò chơi Kỳ Văn Uyển (thiết kế 2026-11-13.27): `gamePlay.ts` dựng, `ui/gameHud.ts` vẽ. Thuần — không DOM.
 */
import type { DiemDong } from '../zones/diemTro';

/** NPC của bàn (chân dung theo `id`). */
export interface GameNpc {
  id: string;
  name: string;
  han?: string;
}

/** Thẻ kết quả ván (R-CO-3): thắng / thua / hoà theo phía người chơi, tỉ số người : NPC, lời NPC. */
export interface GameResult {
  outcome: 'thang' | 'thua' | 'hoa';
  you: number;
  npc: number;
  line: string;
  /** dòng nhỏ điểm của trò "+3 Quân cờ" (đủ trần: "Hôm nay đã đủ 30 Quân cờ", `off`) khi đã ghi (R-DIEM-7); chưa / 0 → không có */
  /** dòng điểm "+3 Quân cờ" (R-DIEM-7) */
  reward?: DiemDong;
}

/** Ngũ Tử Kỳ (R-CO-1..3). */
export interface GomokuView {
  kind: 'co';
  npc: GameNpc;
  /** tỉ số phiên: số ván thắng từ lúc ngồi */
  you: number;
  npcWins: number;
  /** `you` = lượt người · `npc` = NPC đang nghĩ · `het` = hết ván (thẻ kết quả) */
  turn: 'you' | 'npc' | 'het';
  result: GameResult | null;
}

export type GameView = GomokuView;
