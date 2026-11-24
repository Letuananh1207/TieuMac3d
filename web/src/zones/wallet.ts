/**
 * Văn tiền 文錢 phía trang (R-TIEN-1, R-TIEN-5): định dạng số, nhãn lý do (xu to "+n Văn tiền" — V-201), so số dư trước / sau.
 * Thuần — không DOM. **Luật tiền (thưởng học, mua) ở Dart `app/lib/journey/wallet.dart`**; trang chỉ hiện câu trả lời của Flutter
 * (`getProgress` — docs/bridge.md). Trò chơi không cho Văn tiền — điểm của trò ở `diemTro.ts` (R-DIEM-1).
 */

/** Trò gửi `earnGame` (điểm của trò — R-DIEM-2): bàn cờ Kỳ Văn Uyển, Đàn cầm theo bài (Trúc Lâm). */
export type GameKind = 'co' | 'dan-cam';
export type GameOutcome = 'thang' | 'hoa' | 'thua';

/** Số ngăn nghìn bằng dấu cách: 1280 → "1 280" (R-TIEN-1). Âm / lạ → "0". */
export function formatCoins(n: number): string {
  const v = Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/** Lý do trong nhãn ví (R-TIEN-5, V-201): "+8 · Thắng Cờ caro" → "Thắng Cờ caro"; "−5 · Cho Tiểu Líu Lo" → "Cho Tiểu Líu Lo"; không có số → giữ nguyên. */
export function lyDoTien(label: string): string {
  return label.replace(/^[+−-]\s*[\d\s]+·\s*/u, '');
}

/** Số dư đổi giữa hai lần hỏi `getProgress`: "vừa cộng" / "vừa trừ" (ví HUD chạy "+n" / "−n") hay không đổi. */
export type BalanceChange = { kind: 'up' | 'down'; amount: number } | { kind: 'same' };

export function balanceChange(before: number | null, after: number | null): BalanceChange {
  if (before === null || after === null || before === after) return { kind: 'same' };
  return after > before ? { kind: 'up', amount: after - before } : { kind: 'down', amount: before - after };
}

/** Chữ trên viên "+n" / "−n" dưới ví (dấu trừ U+2212 như thiết kế). */
export function deltaText(change: BalanceChange): string {
  if (change.kind === 'same') return '';
  return `${change.kind === 'up' ? '+' : '−'}${formatCoins(change.amount)}`;
}
