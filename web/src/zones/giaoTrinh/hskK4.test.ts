import { describe, expect, test } from 'vitest';
import { HSK30_1 } from '../sach/hsk30-1';
import { HSK30_2 } from '../sach/hsk30-2';
import { HSK30_3 } from '../sach/hsk30-3';
import { HSK30_4 } from '../sach/hsk30-4';
import { NAP_SAN } from '../sach/napSan';
import { QUANH_TA } from '../tuVung/tuNgoai';
import type { WordRow } from '../sach/word';
import { GIAO_TRINH_HSK4, THIEU, VUOT_CUONG } from './hskK4';
import { HSK_K4_THEM } from './hskK4Them';

const HANG_SO: readonly WordRow[] = [
  ...[HSK30_1, HSK30_2, HSK30_3, HSK30_4, QUANH_TA].flat(),
  ...NAP_SAN.map(([, ...r]) => r),
];
const SO = new Set(HANG_SO.map((r) => r[0]));

describe('V-320: danh mục từ giáo trình 新HSK教程4 theo bài', () => {
  test('đủ 20 bài, 4A = 1–10, 4B = 11–20, có tên tiếng Việt, mỗi bài có từ', () => {
    expect(GIAO_TRINH_HSK4.map((b) => b.bai)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(GIAO_TRINH_HSK4.every((b) => b.quyen === (b.bai <= 10 ? '4A' : '4B'))).toBe(true);
    expect(GIAO_TRINH_HSK4.every((b) => b.ten.length > 0 && !/[一-鿿]/.test(b.ten))).toBe(true);
    expect(GIAO_TRINH_HSK4.every((b) => b.tu.length >= 30)).toBe(true);
  });

  test('không trùng từ trong một bài; tổng 799 mục từ + 38 tên riêng như 词语表', () => {
    for (const b of GIAO_TRINH_HSK4) expect(new Set(b.tu).size, `bài ${b.bai}`).toBe(b.tu.length);
    expect(GIAO_TRINH_HSK4.reduce((n, b) => n + b.tu.length, 0)).toBe(799);
    expect(GIAO_TRINH_HSK4.reduce((n, b) => n + b.rieng.length, 0)).toBe(38);
  });

  test('mọi từ hoặc có trong sổ HSK 3.0, hoặc nằm trong THIEU (không cả hai); THIEU đều được dùng', () => {
    const dung = new Set(GIAO_TRINH_HSK4.flatMap((b) => b.tu));
    for (const id of dung) expect(SO.has(id) !== id in THIEU, id).toBe(true);
    expect(Object.keys(THIEU).every((id) => dung.has(id))).toBe(true);
    expect(Object.values(THIEU).every((t) => t.pinyin.length > 0 && t.nghia.length > 0)).toBe(true);
    expect(VUOT_CUONG.every((id) => dung.has(id))).toBe(true);
  });

  test('V-321: mọi từ giáo trình tra được nghĩa + câu ví dụ (sổ HSK hoặc sổ mở rộng hskK4Them), sổ mở rộng không trùng sổ', () => {
    const them = HSK_K4_THEM.map(([, ...r]) => r);
    expect(them.length).toBe(187);
    expect(them.filter((r) => SO.has(r[0]))).toEqual([]);
    expect(new Set(them.map((r) => r[0])).size).toBe(them.length);
    const hang = new Map([...HANG_SO, ...them].map((r) => [r[0], r]));
    for (const id of new Set(GIAO_TRINH_HSK4.flatMap((b) => b.tu))) {
      const r = hang.get(id);
      expect(r, id).toBeDefined();
      expect(r!.every((o) => o.length > 0), id).toBe(true);
    }
    for (const r of them) expect(r[3].includes(r[0].split('#')[0]), `${r[0]}: câu có từ`).toBe(true);
  });
});
