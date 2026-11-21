/**
 * Dữ liệu HUD trò chơi Kỳ Văn Uyển (thiết kế 2026-11-13.27): `gamePlay.ts` dựng, `ui/gameHud.ts` vẽ. Thuần — không DOM.
 */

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
  /** dòng nhỏ "+8 Văn tiền" khi Flutter đã ghi thưởng ván (R-TIEN-3, quyết định 4); chưa / không thưởng → không có */
  reward?: string;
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
