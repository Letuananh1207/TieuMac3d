/** Nông trại Nhà của ta (V-114 — `nongSpec.ts`): chuồng gà, ao cá, chuồng bò, giàn bầu bí — tắt = không có (như cũ). */
import { checkFarm, DEFAULT_FARM, type FarmSpec } from '../nongSpec';
import { definePart } from '../sceneParts';

export const farmPart = definePart({
  key: 'farm',
  defaults: { farm: DEFAULT_FARM as FarmSpec }, // cảnh cũ không có nông trại (V-114)
  lists: (t) => ({ 'farm.pond.seats': t.item({ angle: 0 }) }), // chỗ ngồi câu (V-123)
  nullable: (t) => ({
    'farm.pond.sign': t.item({ angle: 0, dist: 0, text: '' }, { face: 0 }), // biển gỗ "Ao cá" (V-123); face = hướng mặt chữ (V-172)
    'farm.feeder': t.item({ x: 0, z: 0, w: 0, d: 0, h: 0, rotY: 0, grain: '', pellet: '' }), // thùng thức ăn chung (V-145)
    'farm.coop.model': t.item({ fit: 0, rotY: 0, y: 0, sy: 0, nest: [0, 0, 0], hut: [0, 0, 0, 0] }, { fitZ: 0, cut: 0, syTop: 0, stretchX: [0, 0, 0] }),
    'farm.coop.chickenModel': t.item({ height: 0, brown: '', bob: 0, sway: 0, peck: 0, legSwing: 0 }), // gà model (V-20261120-133)
    'farm.cowPen.model': t.item({ fit: 0, rotY: 0, y: 0, sy: 0, cow: [0, 0], trough: [0, 0, 0], milk: [0, 0], jug: [0, 0] }, { fitZ: 0, cut: 0, syTop: 0, stretchX: [0, 0, 0], troughLen: 0 }), // V-20261119-118
    // bò con đi lại (V-20261120-124)
    'farm.cowPen.roam': t.item({ area: [0, 0, 0, 0], eat: [0, 0], speed: 0, turn: 0, bow: 0, idle: [0, 0], graze: [0, 0], look: [0, 0], near: 0, watch: [0, 0] }, { legSwing: 0 }),
  }),
  check: (s): string[] => checkFarm(s.farm),
});
