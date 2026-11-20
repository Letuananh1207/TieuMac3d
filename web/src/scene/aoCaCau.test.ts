import { describe, expect, it } from 'vitest';
import { rigShown } from './aoCaCau';

describe('đồ câu hiện theo trạng thái câu (V-125, R-NONG-3)', () => {
  it('seatGearOnCast: nghỉ → không chỗ nào hiện; đang câu → chỉ đúng đệm đó', () => {
    for (const i of [0, 1, 2, 3]) expect(rigShown('off', 1, i, false, true)).toBe(false);
    for (const st of ['float', 'bite'] as const) expect([0, 1, 2, 3].map((i) => rigShown(st, 2, i, false, true))).toEqual([false, false, true, false]);
  });
  it('thu cần (off) → ẩn lại', () => {
    expect(rigShown('float', 1, 1, false, true)).toBe(true);
    expect(rigShown('off', 1, 1, false, true)).toBe(false);
  });
  it('cảnh cũ (cắm sẵn): idle hiện mọi chỗ', () => {
    expect(rigShown('off', 0, 3, true, false)).toBe(true);
  });
});
