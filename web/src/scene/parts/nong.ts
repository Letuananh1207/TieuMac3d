/** Nông trại Nhà của ta (V-114 — `nongSpec.ts`): chuồng gà, ao cá, chuồng bò, giàn bầu bí — tắt = không có (như cũ). */
import { checkFarm, DEFAULT_FARM, type FarmSpec } from '../nongSpec';
import { definePart } from '../sceneParts';

export const farmPart = definePart({
  key: 'farm',
  defaults: { farm: DEFAULT_FARM as FarmSpec }, // cảnh cũ không có nông trại (V-114)
  lists: (t) => ({ 'farm.pond.seats': t.item({ angle: 0 }) }), // chỗ ngồi câu (V-123)
  nullable: (t) => ({
    'farm.pond.sign': t.item({ angle: 0, dist: 0, text: '' }), // biển gỗ "Ao cá" (V-123)
    'farm.coop.model': t.item({ fit: 0, rotY: 0, y: 0, sy: 0, nest: [0, 0, 0], hut: [0, 0, 0, 0] }, { fitZ: 0, cut: 0, syTop: 0 }),
    'farm.cowPen.model': t.item({ fit: 0, rotY: 0, y: 0, sy: 0, cow: [0, 0], trough: [0, 0, 0], milk: [0, 0], jug: [0, 0] }, { fitZ: 0, cut: 0, syTop: 0 }), // V-20261119-118
  }),
  check: (s): string[] => checkFarm(s.farm),
});
