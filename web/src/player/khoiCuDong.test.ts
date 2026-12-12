import { describe, expect, it } from 'vitest';
import { CU_CHI } from './cuChi';
import { gocKhoi, KHOI_MAX, KHOI_NEN, RANH_KHOI, RANH_KHOI_MAC_DINH, ranhKhoi } from './khoiCuDong';

const nghi = { ten: null, k: 0, ben: 1 };

describe('R-NPC-15: cử động NPC thế khối (khoiCuDong.ts)', () => {
  it('R-NPC-15: nền lắc lư / gật gù nhẹ (≤ KHOI_NEN), có động theo thời gian', () => {
    const g = Array.from({ length: 200 }, (_, i) => gocKhoi(i * 0.05, nghi, 0, 0));
    expect(g.every((v) => Math.abs(v.x) <= KHOI_NEN && Math.abs(v.z) <= KHOI_NEN)).toBe(true);
    expect(Math.max(...g.map((v) => v.z)) - Math.min(...g.map((v) => v.z))).toBeGreaterThan(0.03);
  });

  it('R-NPC-15: NPC thế khối (trưởng làng…) có 2 động tác rảnh khối; mỗi kiểu ở độ 1 đổi dáng rõ, kẹp ≤ KHOI_MAX', () => {
    expect(CU_CHI['truong-lang'].ranh.map((k) => k.ten).sort()).toEqual(Object.keys(RANH_KHOI).sort());
    for (const ten of Object.keys(RANH_KHOI))
      for (const ben of [-1, 1]) {
        const a = gocKhoi(1, { ten, k: 1, ben }, 0, 1);
        const b = gocKhoi(1, nghi, 0, 0);
        expect(Math.abs(a.x) <= KHOI_MAX && Math.abs(a.z) <= KHOI_MAX, ten).toBe(true);
        expect(Math.abs(a.x - b.x) + Math.abs(a.z - b.z), ten).toBeGreaterThan(0.05);
      }
  });

  it('R-NPC-15: đang nói thì động tác rảnh lặng hẳn; NPC trang trí không rảnh, lắc nửa biên độ', () => {
    const t = 2.3;
    expect(gocKhoi(t, { ten: 'nghieng-than', k: 1, ben: 1 }, 1, 0)).toEqual(gocKhoi(t, nghi, 1, 0));
    expect(gocKhoi(t, { ten: 'nghieng-than', k: 1, ben: 1 }, 0, 0, true)).toEqual(gocKhoi(t, nghi, 0, 0, true));
    expect(Math.abs(gocKhoi(t, nghi, 0, 0, true).z)).toBeCloseTo(Math.abs(gocKhoi(t, nghi, 0, 0).z) / 2);
  });

  it('R-NPC-15: khối dự phòng Long Cung (động tác của model không dùng được cho khối) → bộ khối mặc định', () => {
    expect(ranhKhoi(CU_CHI['cua-tuong'].ranh)).toBe(RANH_KHOI_MAC_DINH);
    expect(ranhKhoi(CU_CHI['truong-lang'].ranh)).toEqual(CU_CHI['truong-lang'].ranh);
  });
});
