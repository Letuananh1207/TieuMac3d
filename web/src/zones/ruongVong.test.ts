import { describe, expect, it } from 'vitest';
import { freshGarden, type Garden, type Plot } from './vuon';
import { RICE_NO_SEED, RICE_PLANT_FIRST, RICE_RIPE, RICE_RULES, RICE_WATER_DONE, riceBadges, riceHarvestFloat, riceLabel, riceLook, riceRingView } from './ruongVong';
import { slotXY, suggestSlot } from './vuonVongHud';

const vn = (d: number, h: number, m = 0): number => Date.UTC(2026, 11, d, h - 7, m);
const t0 = vn(6, 8);
const MIN = 60000;
const plot = (plantedAt: number, more: Partial<Plot> = {}): Plot => ({ crop: 'lua', plantedAt, watered: 0, boost: 0, bug: 0, weed: 0, ...more });
const withPlot = (g: Garden, id: string, p: Plot): Garden => ({ ...g, plots: { ...g.plots, [id]: p } });
const slot = (g: Garden, id: string, at: number, s: string) => riceRingView(g, id, at).slots.find((x) => x.id === s)!;

describe('Vòng công cụ thửa ruộng (R-LANG-8, thiết kế 2026-12-06.7)', () => {
  it('R-LANG-8: ô giữa Gặt + Cấy (12 giờ) · Giữ nước (4 giờ) · Bón phân (8 giờ), cách 120°, phím 1…4', () => {
    const v = riceRingView(freshGarden(), 'r-1', t0);
    expect(v.slots.map((s) => [s.id, s.name, s.key, s.at])).toEqual([
      ['gat', 'Gặt', 1, null],
      ['cay', 'Cấy', 2, 0],
      ['nuoc', 'Giữ nước', 3, 120],
      ['phan', 'Bón phân', 4, 240],
    ]);
    expect(slotXY(120).x).toBeCloseTo(55.43, 1);
  });

  it('R-LANG-7: thửa trống có 2 hạt Lúa → chỉ Cấy sáng + nên làm, số 2; Giữ nước "0/2"', () => {
    const g = { ...freshGarden(), seeds: { lua: 2 } };
    const v = riceRingView(g, 'r-1', t0);
    expect(v.slots.filter((s) => s.lit).map((s) => s.id)).toEqual(['cay']);
    expect(suggestSlot(v)).toBe('cay');
    expect(slot(g, 'r-1', t0, 'cay').count).toBe(2);
    expect(slot(g, 'r-1', t0, 'nuoc').tag).toBe('0/2');
    expect(slot(g, 'r-1', t0, 'gat').why).toBe(RICE_PLANT_FIRST);
    expect(RICE_RULES.pick(g, 'r-1', 'cay', t0, 1)).toEqual({ kind: 'job', plot: 'r-1', act: { act: 'sow', plot: 'r-1', crop: 'lua' }, work: 'gieo' });
  });

  it('R-LANG-7: hết hạt Lúa (dù còn hạt khác) → Cấy mờ "Hết hạt Lúa — mua ở chợ", số 0', () => {
    const g = { ...freshGarden(), seeds: { cai: 3 } };
    const c = slot(g, 'r-2', t0, 'cay');
    expect(c.lit).toBe(false);
    expect(c.why).toBe(RICE_NO_SEED);
    expect(c.count).toBe(0);
  });

  it('R-LANG-7: vừa cấy → Giữ nước sáng (nên làm); giữ lượt 1 → chưa tới lượt 2 tới 90 phút; đủ 2 lượt → "Đã giữ nước đủ 2 lượt"', () => {
    let g = withPlot(freshGarden(), 'r-1', plot(t0));
    expect(suggestSlot(riceRingView(g, 'r-1', t0 + MIN))).toBe('nuoc');
    g = withPlot(g, 'r-1', plot(t0, { watered: 1 }));
    const w = slot(g, 'r-1', t0 + 10 * MIN, 'nuoc');
    expect(w.lit).toBe(false);
    expect(w.why).toBe('Chưa tới lượt giữ nước · còn 1 giờ 20 phút');
    expect(w.tag).toBe('1/2');
    expect(slot(g, 'r-1', t0 + 90 * MIN, 'nuoc').lit).toBe(true);
    g = withPlot(g, 'r-1', plot(t0, { watered: 2 }));
    expect(slot(g, 'r-1', t0 + 100 * MIN, 'nuoc').why).toBe(RICE_WATER_DONE);
    expect(slot(g, 'r-1', t0 + 100 * MIN, 'gat').why).toBe('Lúa chưa chín · còn 1 giờ 20 phút');
  });

  it('R-LANG-7: chín (180 phút) → Gặt sáng + nên làm; gặt 2 lượt → chữ nổi "+6 Lúa" · "Gặt · 2 lượt giữ nước"', () => {
    const g = withPlot(freshGarden(), 'r-3', plot(t0, { watered: 2 }));
    const v = riceRingView(g, 'r-3', t0 + 180 * MIN);
    expect(suggestSlot(v)).toBe('gat');
    expect(RICE_RULES.pick(g, 'r-3', 'gat', t0 + 180 * MIN, 1)).toMatchObject({ kind: 'job', act: { act: 'harvest' }, work: 'thu' });
    expect(riceHarvestFloat(6, 2)).toEqual({ text: '+6 Lúa', sub: 'Gặt · 2 lượt giữ nước' });
  });

  it('R-LANG-7: bón phân như luống — đang lớn, chưa bón, có bao; đã bón → "Đã bón phân"; hết bao → mua ở Tạp hoá', () => {
    let g = withPlot(freshGarden(), 'r-1', plot(t0));
    expect(slot(g, 'r-1', t0 + MIN, 'phan').lit).toBe(true);
    expect(slot(g, 'r-1', t0 + MIN, 'phan').count).toBe(3);
    g = withPlot(g, 'r-1', plot(t0, { boost: 1000 }));
    expect(slot(g, 'r-1', t0 + MIN, 'phan').why).toBe('Đã bón phân');
    g = { ...withPlot(g, 'r-1', plot(t0)), fert: 0 };
    expect(slot(g, 'r-1', t0 + MIN, 'phan').why).toBe('Hết phân bón — mua ở Tạp hoá');
  });

  it('nhãn 2 dòng + dấu thửa: giọt nước khi tới lượt, lấp lánh khi chín; thửa trống không nhãn / dấu', () => {
    const g = withPlot(freshGarden(), 'r-1', plot(t0, { watered: 1 }));
    expect(riceLabel(g, 'r-1', t0 + 115 * MIN)).toEqual({ title: 'Thửa ruộng · Lúa', line: 'Còn 1 giờ 5 phút · giữ nước được (1/2)' });
    expect(riceLabel(g, 'r-1', t0 + 10 * MIN)).toEqual({ title: 'Thửa ruộng · Lúa', line: 'Còn 2 giờ 50 phút' });
    expect(riceLabel(g, 'r-1', t0 + 180 * MIN)?.line).toBe(RICE_RIPE);
    expect(riceLabel(freshGarden(), 'r-1', t0)).toBeNull();
    expect(riceBadges(g, 'r-1', t0 + 10 * MIN)).toEqual([]);
    expect(riceBadges(g, 'r-1', t0 + 95 * MIN)).toEqual(['kho']);
    expect(riceBadges(g, 'r-1', t0 + 180 * MIN)).toEqual(['chin']);
  });

  it('R-LANG-8: dáng thửa theo luật — trống (gốc rạ) · nước · mạ · xanh · chín; nước đầy sau khi giữ, cạn khi tới lượt', () => {
    expect(riceLook(freshGarden(), 'r-1', t0)).toEqual({ dang: 'trong', wet: false });
    const g = withPlot(freshGarden(), 'r-1', plot(t0, { watered: 1 }));
    expect(riceLook(g, 'r-1', t0 + MIN)).toEqual({ dang: 'nuoc', wet: true });
    expect(riceLook(g, 'r-1', t0 + 30 * MIN)).toEqual({ dang: 'ma', wet: true });
    expect(riceLook(g, 'r-1', t0 + 100 * MIN)).toEqual({ dang: 'xanh', wet: false });
    expect(riceLook(g, 'r-1', t0 + 180 * MIN)).toEqual({ dang: 'chin', wet: false });
  });
});
