import { existsSync, readFileSync } from 'node:fs';
import subsetFont from 'subset-font';
import { describe, expect, test } from 'vitest';
import { PINYIN_THIEU } from './pinyinFont';

const SRC = new URL('../../', import.meta.url);
/** `node_modules/@fontsource/lora/files/` gần nhất đi lên (worktree dùng chung gói npm ở thư mục cha). */
const LORA = (() => {
  for (let u = new URL('./', import.meta.url); ; u = new URL('../', u)) {
    const p = new URL('node_modules/@fontsource/lora/files/', u);
    if (existsSync(p)) return p;
    if (new URL('../', u).href === u.href) throw new Error('không thấy @fontsource/lora');
  }
})();

/** Bảng mã → glyph (cmap định dạng 4 / 12) của font sfnt. */
function cmap(bytes: Uint8Array): Set<number> {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const buf = {
    readUInt16BE: (o: number) => v.getUint16(o),
    readUInt32BE: (o: number) => v.getUint32(o),
    tag: (o: number) => String.fromCharCode(...bytes.subarray(o, o + 4)),
  };
  const n = buf.readUInt16BE(4);
  let off = -1;
  for (let i = 0; i < n; i++) if (buf.tag(12 + i * 16) === 'cmap') off = buf.readUInt32BE(20 + i * 16);
  const out = new Set<number>();
  for (let i = 0; i < buf.readUInt16BE(off + 2); i++) {
    const t = off + buf.readUInt32BE(off + 8 + i * 8);
    const fmt = buf.readUInt16BE(t);
    if (fmt === 4) {
      const seg = buf.readUInt16BE(t + 6) / 2;
      for (let s = 0; s < seg; s++) {
        const end = buf.readUInt16BE(t + 14 + s * 2);
        const start = buf.readUInt16BE(t + 16 + seg * 2 + s * 2);
        for (let c = start; c <= end && c !== 0xffff; c++) out.add(c);
      }
    } else if (fmt === 12) {
      for (let g = 0; g < buf.readUInt32BE(t + 12); g++) {
        const p = t + 16 + g * 12;
        for (let c = buf.readUInt32BE(p); c <= buf.readUInt32BE(p + 4); c++) out.add(c);
      }
    }
  }
  return out;
}

/** Chữ trong `chu` KHÔNG có hình trong (bất kỳ) file woff2 nào. */
async function thieu(files: URL[], chu: string): Promise<string[]> {
  const co = new Set<number>();
  for (const f of files) for (const c of cmap(await subsetFont(readFileSync(f), chu, { targetFormat: 'sfnt' }))) co.add(c);
  return [...chu].filter((c) => !co.has(c.codePointAt(0)!));
}

const PINYIN = 'ǍǎǏǐǑǒǓǔǕǖǗǘǙǚǛǜ';
const VIET =
  'aàảãáạăằẳẵắặâầẩẫấậeèẻẽéẹêềểễếệiìỉĩíịoòỏõóọôồổỗốộơờởỡớợuùủũúụưừửữứựyỳỷỹýỵđ' +
  'AÀẢÃÁẠĂẰẲẴẮẶÂẦẨẪẤẬEÈẺẼÉẸÊỀỂỄẾỆIÌỈĨÍỊOÒỎÕÓỌÔỒỔỖỐỘƠỜỞỠỚỢUÙỦŨÚỤƯỪỬỮỨỰYỲỶỸÝỴĐ';
/** Độ đậm / kiểu Lora app dùng (style.css: 700, 500 nghiêng; ui/buoiGiang.css: 600 thường + nghiêng). */
const MAT = ['700-normal', '500-italic', '600-normal', '600-italic'];

describe('L-51: Lora đủ hình cho pinyin + chữ Việt, thường lẫn nghiêng', () => {
  const css = readFileSync(new URL('fonts-pinyin/lora-pinyin.css', SRC), 'utf8');
  const mat = [...css.matchAll(/font-style:(\w+);font-weight:(\d+);[^}]*url\(\.\/([^)]+)\)[^}]*unicode-range:([^}]+)\}/g)];

  test('(L-51): mặt bù pinyin có đủ ǎ ǐ ǒ ǔ ǖ ǘ ǚ ǜ (+ hoa) cho mọi độ đậm Lora app dùng', async () => {
    expect(mat.map(([, s, w]) => `${w}-${s}`).sort()).toEqual([...MAT].sort());
    for (const [, s, w, file, range] of mat) {
      expect([w, s, range.trim()]).toEqual([w, s, PINYIN_THIEU]);
      const p = new URL(`fonts-pinyin/${file}`, SRC);
      expect([file, existsSync(p)]).toEqual([file, true]);
      expect([file, await thieu([p], PINYIN)]).toEqual([file, []]);
    }
  });

  test('(L-51): các phần Lora đóng gói có đủ chữ Việt có dấu ở mọi độ đậm / kiểu dùng', async () => {
    for (const m of MAT) {
      const files = ['latin', 'latin-ext', 'vietnamese'].map((p) => new URL(`lora-${p}-${m}.woff2`, LORA));
      expect([m, await thieu(files, VIET)]).toEqual([m, []]);
    }
  });

  test('(L-51): mặt bù nạp SAU mọi @import Lora; không còn FontFace bù lúc chạy (làm vỡ "lần" nghiêng)', () => {
    for (const [f, bu] of [
      ['style.css', './fonts-pinyin/lora-pinyin.css'],
      ['ui/buoiGiang.css', '../fonts-pinyin/lora-pinyin.css'],
    ]) {
      const s = readFileSync(new URL(f, SRC), 'utf8');
      const iBu = s.indexOf(`@import '${bu}'`);
      expect([f, iBu > 0]).toEqual([f, true]);
      expect([f, s.lastIndexOf("@import '@fontsource/lora/") < iBu]).toEqual([f, true]);
    }
    const py = readFileSync(new URL('ui/tro/pinyinFont.ts', SRC), 'utf8');
    expect(py).not.toMatch(/new FontFace\(/);
  });
});
