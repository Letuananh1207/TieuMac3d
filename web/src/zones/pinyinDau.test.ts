import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';

/** Mọi file dữ liệu từ có pinyin: sổ từ HSK 3.0, giáo trình, sổ từ vựng. */
const FILE = ['sach', 'giaoTrinh', 'tuVung'].flatMap((d) => {
  const thu = new URL(`./${d}/`, import.meta.url);
  return readdirSync(thu)
    .filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'))
    .map((f) => new URL(f, thu));
});
/** Dấu thanh dạng ký tự khoảng cách (ˇ ˋ ˊ ˉ) — không được đứng thay dấu trên nguyên âm. */
const DAU_ROI = /[ˇˋˊˉ]/u;

describe('R-TRO-11: pinyin dùng nguyên âm có sẵn dấu (V-325 — "jiaˇng")', () => {
  test('dữ liệu từ không có dấu thanh tách rời, mọi chuỗi đã ở dạng NFC', () => {
    expect(FILE.length).toBeGreaterThan(5);
    for (const f of FILE) {
      const s = readFileSync(f, 'utf8');
      expect([f.pathname, DAU_ROI.test(s)]).toEqual([f.pathname, false]);
      expect([f.pathname, s === s.normalize('NFC')]).toEqual([f.pathname, true]);
    }
  });

  test('font Lora nạp cả latin-ext (ǎ ǐ ǒ ǔ ǚ U+01CE…U+01DC) cho chữ đậm màn trò + nghiêng thẻ kết quả', () => {
    const css = readFileSync(new URL('../style.css', import.meta.url), 'utf8');
    expect(css).toContain("@fontsource/lora/latin-ext-700.css");
    expect(css).toContain("@fontsource/lora/500-italic.css");
  });

  test('nguyên âm thanh 3 (ǎ ǐ ǒ ǔ ǚ…) lấy từ mặt chữ bù', () => {
    const py = readFileSync(new URL('../ui/tro/pinyinFont.ts', import.meta.url), 'utf8');
    const m = /PINYIN_THIEU = '([^']+)'/.exec(py)?.[1] ?? '';
    const khoang = m.split(',').map((r) => r.replace('U+', '').split('-').map((h) => parseInt(h, 16)));
    const co = (c: string) => khoang.some(([a, b = a]) => c.codePointAt(0)! >= a && c.codePointAt(0)! <= b);
    for (const c of 'ǎǐǒǔǖǘǚǜǍǏǑǓ') expect([c, co(c)]).toEqual([c, true]);
  });
});
