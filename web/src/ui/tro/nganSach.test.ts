import { readdirSync, statSync } from 'node:fs';
import { expect, test } from 'vitest';
import { DIEM_HINH, TEN_HINH, TU_THE_HINH, VI_TRI, type HinhTro } from './troArt';

// Ngân sách hình màn trò 2D (kế hoạch docs/tasks/2026-11-24-tro-cung-ngoc.md K3): không qua `hinh-kiem` (chỉ cho hình vuông
// 160 / 256) — nền chữ nhật lớn đi đường `ui/ao/` như bảng ao cá. Mỗi nền ≤ 180 KB, mỗi hình ≤ 32 KB, tổng ≤ 1 350 KB
// (V-268: 306 KB / 34 hình → ~632 KB / 66 hình — 4 nền v2 + HUD riêng từng trò + 16 tư thế Tiểu Mặc; V-325 Dây ngọc 2026-12-05.1:
// +16 hình `dn-*` ~173 KB; bộ Long Cung `cg-` `cv-` `lt-` 2026-12-04.1:
// +49 hình ~432 KB → ~1,25 MB / 131 hình, trần 1 350 KB).
const DIR = new URL('./', import.meta.url);
const laNen = (f: string) => f === 'nen.webp' || f.endsWith('-nen.webp');

test('R-TRO-1: hình màn trò trong ngân sách, mỗi hình có chỗ đặt theo ảnh mẫu', () => {
  const files = readdirSync(DIR).filter((f) => f.endsWith('.webp'));
  let tong = 0;
  for (const f of files) {
    const kb = statSync(new URL(f, DIR)).size / 1024;
    tong += kb;
    expect(kb, f).toBeLessThanOrEqual(laNen(f) ? 180 : 32);
    if (!laNen(f)) expect(VI_TRI[f.replace('.webp', '') as keyof typeof VI_TRI], f).toHaveLength(4);
  }
  expect([...files].sort()).toEqual(TEN_HINH.map((t) => `${t}.webp`).sort());
  expect(tong).toBeLessThanOrEqual(1350);
});

test('R-TRO-17: mỗi trò đủ 4 tư thế Tiểu Mặc có điểm neo; câu cá có đầu cần', () => {
  for (const g of ['cc', 'dc', 'xn', 'mn'] as const)
    for (const m of ['cho', 'dung', 'sai', 'lam'] as const) {
      const h = TU_THE_HINH[`tm-${g}-${m}`];
      expect(h.neo).toHaveLength(2);
      if (g === 'cc') expect(h.can).toHaveLength(2);
    }
});

test('R-TRO-17: bộ hình Long Cung có điểm neo (Quy Thừa Tướng, cua, vỏ, Cua Tướng, bong bóng, sứa, Tôm Binh, Tiểu Mặc lặn, cá cắn)', () => {
  const can: [string, string][] = [
    ['cg-quy-', 'day'],
    ['cv-cua-', 'day'],
    ['cv-cua-', 'que'],
    ['cv-vo-', 'tam'],
    ['cv-tuong-', 'day'],
    ['lt-bong', 'tam'],
    ['lt-sua', 'tam'],
    ['lt-tom-', 'tam'],
    ['lt-tm-', 'toc'],
  ];
  for (const [dau, diem] of can) {
    const ten = TEN_HINH.filter((t) => t.startsWith(dau));
    expect(ten.length, dau).toBeGreaterThan(0);
    for (const t of ten) expect(DIEM_HINH[t as HinhTro]?.[diem], `${t}.${diem}`).toHaveLength(2);
  }
  for (const t of ['cg-ca-can', 'cg-ca-keo', 'cg-ca-roi'] as const) expect(DIEM_HINH[t]?.o, t).toHaveLength(2);
  for (const t of ['cg-ca-can', 'cg-ca-keo'] as const) expect(DIEM_HINH[t]?.luoi, t).toHaveLength(2);
});
