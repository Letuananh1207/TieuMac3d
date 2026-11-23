import { readdirSync, statSync } from 'node:fs';
import { expect, test } from 'vitest';
import { VI_TRI } from './troArt';

// Ngân sách hình màn trò 2D (kế hoạch docs/tasks/2026-11-24-tro-cung-ngoc.md K3): không qua `hinh-kiem` (chỉ cho hình vuông
// 160 / 256) — nền chữ nhật lớn đi đường `ui/ao/` như bảng ao cá. Mỗi nền ≤ 180 KB, mỗi hình ≤ 32 KB, tổng ≤ 700 KB.
const DIR = new URL('./', import.meta.url);

test('R-TRO-1: hình màn trò trong ngân sách, mỗi hình có chỗ đặt theo ảnh mẫu', () => {
  const files = readdirSync(DIR).filter((f) => f.endsWith('.webp'));
  let tong = 0;
  for (const f of files) {
    const kb = statSync(new URL(f, DIR)).size / 1024;
    tong += kb;
    expect(kb, f).toBeLessThanOrEqual(f.startsWith('nen') ? 180 : 32);
    if (!f.startsWith('nen')) expect(VI_TRI[f.replace('.webp', '') as keyof typeof VI_TRI], f).toHaveLength(4);
  }
  expect(files).toContain('nen.webp');
  expect(tong).toBeLessThanOrEqual(700);
});
