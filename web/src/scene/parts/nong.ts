/** Nông trại Nhà của ta (V-114 — `nongSpec.ts`): chuồng gà, ao cá, chuồng bò, giàn bầu bí — tắt = không có (như cũ). */
import { checkFarm, DEFAULT_FARM, farmHasPens, farmHasPond, farmPondGearOnly, type FarmSpec } from '../nongSpec';
import { checkFarmRoam } from '../raChuongSpec';
import { definePart, type NoGrassZone } from '../sceneParts';

export const farmPart = definePart({
  key: 'farm',
  defaults: { farm: DEFAULT_FARM as FarmSpec }, // cảnh cũ không có nông trại (V-114)
  lists: (t) => ({
    'farm.pond.seats': t.item({ angle: 0 }), // chỗ ngồi câu (V-123)
    'farm.roam.fields': t.item({ pen: '', area: [0, 0, 0, 0] }, { via: t.XZ0 }, t.oneOf('pen', ['ga', 'bo'])), // bãi cỏ ban ngày (V-196)
  }),
  nullable: (t) => ({
    'farm.pond.sign': t.item({ angle: 0, dist: 0, text: '' }, { face: 0 }), // biển gỗ "Ao cá" (V-123); face = hướng mặt chữ (V-172)
    'farm.arrive': t.item({ at: [0, 0], rotY: 0 }), // chỗ tới bằng đường cũ `nong-trai` (V-335, R-LANG-2)
    'farm.zone': t.item({ from: [0, 0], to: [0, 0] }), // khu chuồng trong khu nhà (V-335)
    'farm.feeder': t.item({ x: 0, z: 0, w: 0, d: 0, h: 0, rotY: 0, grain: '', pellet: '' }), // thùng thức ăn chung (V-145)
    'farm.coop.model': t.item({ fit: 0, rotY: 0, y: 0, sy: 0, nest: [0, 0, 0], hut: [0, 0, 0, 0] }, { fitZ: 0, cut: 0, syTop: 0, stretchX: [0, 0, 0] }),
    'farm.coop.chickenModel': t.item({ height: 0, brown: '', bob: 0, sway: 0, peck: 0, legSwing: 0 }), // gà model (V-20261120-133)
    'farm.cowPen.model': t.item({ fit: 0, rotY: 0, y: 0, sy: 0, cow: [0, 0], trough: [0, 0, 0], milk: [0, 0], jug: [0, 0] }, { fitZ: 0, cut: 0, syTop: 0, stretchX: [0, 0, 0], troughLen: 0 }), // V-20261119-118
    // bò con đi lại (V-20261120-124)
    // ngày ra bãi, đêm về chuồng (V-196, R-NONG-18)
    'farm.roam': t.item({ outFrom: 0, outTo: 0, stagger: 0, coopGate: [0, 0, 0, 0], penGate: [0, 0, 0, 0], swim: 0, fields: [] }),
    'farm.cowPen.roam': t.item({ area: [0, 0, 0, 0], eat: [0, 0], speed: 0, turn: 0, bow: 0, idle: [0, 0], graze: [0, 0], look: [0, 0], near: 0, watch: [0, 0] }, { legSwing: 0 }),
  }),
  grassFree: (s): NoGrassZone[] => farmGrassFree(s.farm), // sân gà, chuồng bò, ao cá + bến / đệm câu, thùng thức ăn (R-VA-7)
  check: (s): string[] => [...checkFarm(s.farm), ...(farmHasPens(s.farm) ? checkFarmRoam(s.farm.roam, { ...s.farm, pond: farmHasPond(s.farm) ? s.farm.pond : null }, s.paths, s.trees.groves) : [])],
});

/** Nền nông trại cỏ trang trí không mọc lên (R-VA-7): sân gà (trong rào), chuồng bò, ao + vòng đá, bến, đệm câu, thùng thức ăn. */
function farmGrassFree(f: FarmSpec): NoGrassZone[] {
  if (!f.enabled) return [];
  const p = f.pond;
  const out: NoGrassZone[] = farmHasPens(f)
    ? [
        { what: 'sân gà', shape: { kind: 'box', x: f.coop.x, z: f.coop.z, w: f.coop.w, d: f.coop.d } },
        { what: 'chuồng bò', shape: { kind: 'box', x: f.cowPen.x, z: f.cowPen.z, w: f.cowPen.w, d: f.cowPen.d, rotY: f.cowPen.rotY } },
      ]
    : [];
  const fd = f.feeder;
  if (fd && farmHasPens(f)) out.push({ what: 'thùng thức ăn', shape: { kind: 'box', x: fd.x, z: fd.z, w: fd.w, d: fd.d, rotY: fd.rotY } });
  if (!farmHasPond(f)) return out;
  // ao làng (khu `ao`): mặt nước là của cảnh — chỉ đệm câu
  if (!farmPondGearOnly(f)) out.push({ what: 'ao cá', shape: { kind: 'circle', x: p.x, z: p.z, r: p.r + p.stone } });
  if (p.pier) out.push({ what: 'bến câu', shape: { kind: 'line', from: p.pierFrom, to: p.pierEnd, width: p.pierWidth } });
  for (const s of p.seats) {
    const a = (s.angle * Math.PI) / 180;
    out.push({ what: 'đệm câu', shape: { kind: 'circle', x: p.x + Math.cos(a) * p.seatDist, z: p.z + Math.sin(a) * p.seatDist, r: p.seatSize } });
  }
  return out;
}
