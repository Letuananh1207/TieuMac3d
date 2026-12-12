import { describe, expect, it } from 'vitest';
import { HOME_SCENE, loadScene, REGION_SCENES } from './scene/loadSpec';
import { checkPortals, portalButtonText, portalVia } from './scene/portals';
import type { PortalSpec } from './scene/spec';
import { placeName } from './zones/journeyMap';

// Cổng (bấm nút — V-81) nối các nơi lân cận theo bản đồ truyền tống (R-HANH-4, V-59) — đọc đặc tả thật design/scene/*.json.
const IDS = [HOME_SCENE, ...REGION_SCENES];
const SPECS = Object.fromEntries(IDS.map((id) => [id, loadScene(id).spec]));

/** 3 cặp: Thôn Hạnh Hoa ↔ học viện (ngõ cạnh Tạp hoá — R-LANG-1), Nhà của ta ↔ Thôn Hạnh Hoa (cổng ngõ — R-LANG-2), ↔ gian trong (cửa nhà chính — V-68). V-335: bỏ cặp ↔ nông trại; V-360: bỏ 5 vùng (cặp học viện ↔ Thung Trúc và 6 cặp giữa các vùng) — Long Cung không còn cổng. */
const PAIRS: [string, string][] = [
  ['lang-que', HOME_SCENE],
  ['nha-ta', 'lang-que'],
  ['nha-ta', 'nha-ta-trong'],
];

const portalOf = (from: string, to: string): PortalSpec | undefined => SPECS[from].portals.find((p) => p.scene === to);

describe('cổng nối vùng lân cận (R-HANH-4, V-59, V-81)', () => {
  it('R-HANH-4: đúng 3 cặp cổng (V-335: bỏ cặp nhà ↔ nông trại; V-360: bỏ cổng vùng), cặp nào cũng hai chiều; ngoài các cặp đó không có cổng nào', () => {
    const all = IDS.flatMap((id) => SPECS[id].portals.map((p) => [id, p.scene].sort().join(' ↔ ')));
    const pairs = PAIRS.map((p) => [...p].sort().join(' ↔ '));
    expect([...new Set(all)].sort()).toEqual([...pairs].sort());
    for (const [a, b] of PAIRS) {
      expect(portalOf(a, b), `${a} → ${b}`).toBeDefined();
      expect(portalOf(b, a), `${b} → ${a}`).toBeDefined();
    }
    // Nhà của ta chỉ nối với làng (cổng ngõ) + gian trong (khu chuồng cùng cảnh — V-335); làng nối trấn + nhà; gian trong chỉ nối về sân nhà
    expect(SPECS['nha-ta'].portals.map((p) => p.scene)).toEqual(['lang-que', 'nha-ta-trong']);
    expect(SPECS['lang-que'].portals.map((p) => p.scene).sort()).toEqual(['nha-ta', HOME_SCENE].sort());
    expect(SPECS['nha-ta-trong'].portals.map((p) => p.scene)).toEqual(['nha-ta']);
    expect(SPECS[HOME_SCENE].portals.map((p) => p.scene)).toEqual(['lang-que']);
    expect(SPECS['bong-lai'].portals).toEqual([]);
  });

  it('R-HANH-4: nhãn vòng = tên nơi đến (một nguồn — placeName / ban-do.json), riêng cổng ngõ làng → Nhà của ta ghi "Vào nhà mình" (R-LANG-2), cửa nhà chính ↔ gian trong ghi "Vào nhà" / "Ra sân" (V-68); mọi cảnh không lỗi cổng', () => {
    const door: Record<string, string> = { 'lang-que>nha-ta': 'Vào nhà mình', 'nha-ta>nha-ta-trong': 'Vào nhà', 'nha-ta-trong>nha-ta': 'Ra sân' };
    for (const id of IDS) {
      for (const p of SPECS[id].portals) {
        const want = door[`${id}>${p.scene}`] ?? (p.scene === 'nha-ta' ? 'Về nhà' : placeName(p.scene));
        expect(p.label, `${id} → ${p.scene}`).toBe(want);
      }
      expect(checkPortals(SPECS[id]), id).toEqual([]);
    }
  });

  it('R-HANH-4 (V-81): mọi cổng đều bấm nút — không cổng nào bước vào là sang; chữ trên nút "Đi <nơi đến>" / "Về Học Viện Vũ Môn" / "Về Thôn Hạnh Hoa" / "Vào nhà mình" / "Vào nhà" / "Ra sân" (V-335: không còn "Vào Nông trại")', () => {
    const want = (id: string, p: PortalSpec): string =>
      ({ 'lang-que>nha-ta': 'Vào nhà mình', 'nha-ta>nha-ta-trong': 'Vào nhà', 'nha-ta-trong>nha-ta': 'Ra sân' } as Record<string, string>)[`${id}>${p.scene}`] ??
      (p.scene === 'nha-ta' ? 'Về nhà' : p.scene === HOME_SCENE ? 'Về Học Viện Vũ Môn' : p.scene === 'lang-que' ? 'Về Thôn Hạnh Hoa' : `Đi ${placeName(p.scene)}`);
    for (const id of IDS) {
      for (const p of SPECS[id].portals) {
        expect(portalVia(p), `${id} → ${p.scene}`).toBe('nut');
        expect(portalButtonText(p), `${id} → ${p.scene}`).toBe(want(id, p));
      }
    }
    expect(portalButtonText(portalOf(HOME_SCENE, 'lang-que')!)).toBe('Về Thôn Hạnh Hoa');
  });
});
