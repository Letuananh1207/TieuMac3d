import { describe, expect, it } from 'vitest';
import { balanceChange, deltaText, lyDoTien, formatCoins } from './wallet';

describe('ví (R-TIEN-1)', () => {
  it('R-TIEN-1: số ngăn nghìn bằng dấu cách; âm / lạ → 0', () => {
    expect(formatCoins(0)).toBe('0');
    expect(formatCoins(160)).toBe('160');
    expect(formatCoins(1280)).toBe('1 280');
    expect(formatCoins(99999)).toBe('99 999');
    expect(formatCoins(1234567)).toBe('1 234 567');
    expect(formatCoins(-5)).toBe('0');
    expect(formatCoins(Number.NaN)).toBe('0');
  });

  it('R-TIEN-4: về từ Tạp hoá, số dư giảm 160 → ví "−160"; tăng → "+n"; không đổi → không chạy', () => {
    const down = balanceChange(1300, 1140);
    expect(down).toEqual({ kind: 'down', amount: 160 });
    expect(deltaText(down)).toBe('−160');
    expect(deltaText(balanceChange(1280, 1300))).toBe('+20');
    expect(balanceChange(40, 40)).toEqual({ kind: 'same' });
    expect(balanceChange(null, 40)).toEqual({ kind: 'same' });
  });
});

describe('hiệu ứng nhận tiền (R-TIEN-5)', () => {
  it('R-TIEN-5: xu to "+n Văn tiền" + dòng lý do; khoản trừ "−n Văn tiền · {lý do}" (V-201)', () => {
    expect(lyDoTien('+10 · Học bài Chào hỏi')).toBe('Học bài Chào hỏi');
    expect(lyDoTien('+1 280 · Bán nông sản')).toBe('Bán nông sản');
    expect(lyDoTien('−5 · Cho Tiểu Líu Lo')).toBe('Cho Tiểu Líu Lo');
    expect(lyDoTien('Hôm nay trò chơi đã đủ thưởng')).toBe('Hôm nay trò chơi đã đủ thưởng');
  });
});
