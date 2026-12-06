/**
 * Vòng công cụ thửa ruộng (thiết kế 2026-12-06.7 "Ruộng lúa", artboard `Ruong-*`; R-LANG-7/8) — biến thể của vòng luống
 * (`vuonVong.ts`): ô giữa **Gặt** + 3 ô quanh cách 120° từ 12 giờ: **Cấy · Giữ nước · Bón phân**. Ô sáng / mờ + viên lý do, số trên
 * ô (hạt Lúa · "n/2" lượt giữ nước · bao phân), ô "nên làm", nhãn 2 dòng khi đứng gần, dấu thửa (giọt nước · lấp lánh), chữ nổi
 * gặt. Luật thửa ở `vuon.ts` + `ruong.ts` (Dart gốc). Thuần — không DOM / three. Chữ chỉ tiếng Việt (R-HUD-4) — chuỗi `rice*`.
 */
import { canWater, cropOf, elapsedMs, growMs, MAX_WATER, plotOf, plotState, remainingMs, type Garden } from './vuon';
import type { FloatText } from './vuonHud';
import { remainText } from './vuonHud';
import { RUONG_CROP } from './ruong';
import type { Fit, Pick, RingRules, RingView, WorkKind } from './vuonVong';
import { FERT_FLOAT, SOW_FLOAT } from './vuonHud';

/** Ô vòng ruộng: Gặt (giữa) · Cấy · Giữ nước · Bón phân. */
export type RiceSlot = 'gat' | 'cay' | 'nuoc' | 'phan';

/** Bố cục (phím 1 … 4 theo thứ tự này): `at` null = ô giữa; số = góc (độ) chiều kim đồng hồ từ đỉnh. */
export const RICE_RING: readonly { id: RiceSlot; name: string; work: WorkKind; at: number | null }[] = [
  { id: 'gat', name: 'Gặt', work: 'thu', at: null }, // riceToolHarvest
  { id: 'cay', name: 'Cấy', work: 'gieo', at: 0 }, // riceToolPlant
  { id: 'nuoc', name: 'Giữ nước', work: 'tuoi', at: 120 }, // riceToolWater
  { id: 'phan', name: 'Bón phân', work: 'bon', at: 240 }, // riceToolFertilize
];

export const RICE_FIELD = 'Thửa ruộng'; // riceField
export const RICE_NO_SEED = 'Hết hạt Lúa — mua ở chợ'; // riceWhyNoSeed
export const RICE_WATER_DONE = 'Đã giữ nước đủ 2 lượt'; // riceWhyWaterDone
export const RICE_PLANT_FIRST = 'Cấy lúa trước đã'; // riceWhyPlantFirst
export const RICE_FERTILIZED = 'Đã bón phân'; // riceWhyFertilized
export const RICE_NO_FERT = 'Hết phân bón — mua ở Tạp hoá'; // riceWhyNoFert
export const RICE_RIPE = 'Chín rồi — chạm thửa để gặt'; // riceLabelRipe
/** Thiết kế không vẽ lý do cho Cấy ở thửa đã có lúa / Giữ nước · Bón ở thửa chín — câu phiên code (ghi báo cáo 2026-12-06.7). */
export const RICE_PLANTED = 'Thửa đã cấy lúa';
export const RICE_RIPE_GAT = 'Lúa chín rồi — chọn Gặt';
export const riceWaterWait = (t: string): string => `Chưa tới lượt giữ nước · còn ${t}`; // riceWhyWaterWait
export const riceNotRipe = (t: string): string => `Lúa chưa chín · còn ${t}`; // riceWhyNotRipe

const yes = (act: Fit & { ok: true }): Fit => act;
const nope = (why: string): Fit => ({ ok: false, why });

/** Lượt giữ nước kế tiếp mở sau bao lâu (ms) — lượt 2 từ nửa thời gian (R-VUON-5). */
function nextWaterMs(g: Garden, id: string, now: number, speed: number): number {
  const p = plotOf(g, id);
  const c = cropOf(p.crop);
  return c ? Math.max(0, growMs(c, speed) / 2 - elapsedMs(p, now)) : 0;
}

/** Việc [slot] làm được ở thửa [id] không (R-LANG-7 — kiểm như luật, câu báo theo thiết kế). */
export function riceFits(g: Garden, id: string, slot: RiceSlot, now: number, speed = 1): Fit {
  const st = plotState(g, id, now, speed);
  const p = plotOf(g, id);
  const planted = !!p.crop;
  const ripe = st === 'chin';
  const left = remainText(remainingMs(p, now, speed));
  switch (slot) {
    case 'cay':
      if (planted) return nope(RICE_PLANTED);
      if ((g.seeds[RUONG_CROP] ?? 0) <= 0) return nope(RICE_NO_SEED);
      return yes({ ok: true, act: { act: 'sow', plot: id, crop: RUONG_CROP }, work: 'gieo' });
    case 'gat':
      if (!planted) return nope(RICE_PLANT_FIRST);
      return ripe ? yes({ ok: true, act: { act: 'harvest', plot: id }, work: 'thu' }) : nope(riceNotRipe(left));
    case 'nuoc':
      if (!planted) return nope(RICE_PLANT_FIRST);
      if (canWater(p, now, speed)) return yes({ ok: true, act: { act: 'water', plot: id }, work: 'tuoi' });
      if (p.watered >= MAX_WATER) return nope(RICE_WATER_DONE);
      if (ripe) return nope(RICE_RIPE_GAT);
      return nope(riceWaterWait(remainText(nextWaterMs(g, id, now, speed))));
    case 'phan':
      if (!planted) return nope(RICE_PLANT_FIRST);
      if (ripe) return nope(RICE_RIPE_GAT);
      if (p.boost > 0) return nope(RICE_FERTILIZED);
      if (g.fert <= 0) return nope(RICE_NO_FERT);
      return yes({ ok: true, act: { act: 'fert', plot: id }, work: 'bon' });
  }
}

/** Vòng công cụ của thửa [id] (R-LANG-8): số trên ô — Cấy = hạt Lúa · Giữ nước = "n/2" · Bón phân = bao. */
export function riceRingView(g: Garden, id: string, now: number, speed = 1): RingView {
  const p = plotOf(g, id);
  const slots = RICE_RING.map(({ id: slot, name, at }, i) => {
    const f = riceFits(g, id, slot, now, speed);
    const count = slot === 'cay' ? (g.seeds[RUONG_CROP] ?? 0) : slot === 'phan' ? g.fert : null;
    const tag = slot === 'nuoc' ? `${p.watered}/${MAX_WATER}` : null; // riceWaterCount
    return { id: slot, name, key: i + 1, at, lit: f.ok, why: f.ok ? null : f.why, count, tag };
  });
  return { plot: id, slots };
}

/** Chọn ô [slot] trên vòng thửa [id]: việc làm ngay · không được (câu báo). Không có lưới hạt — thửa chỉ cấy Lúa. */
export function ricePick(g: Garden, id: string, slot: RiceSlot, now: number, speed = 1): Pick {
  const f = riceFits(g, id, slot, now, speed);
  return f.ok ? { kind: 'job', plot: id, act: f.act, work: f.work } : { kind: 'no', why: f.why };
}

/** Động tác → ô vòng ruộng (kiểm lại việc chờ lúc bắt đầu). */
export const RICE_TOOL_OF: Readonly<Partial<Record<WorkKind, RiceSlot>>> = { gieo: 'cay', tuoi: 'nuoc', thu: 'gat', bon: 'phan' };

/** Thứ tự "nên làm" (tối đa 1): Gặt (chín) › Giữ nước (tới lượt) › Cấy (trống, có hạt). Bón phân không bao giờ. */
export const RICE_SUGGEST: readonly RiceSlot[] = ['gat', 'nuoc', 'cay'];

/** Nhãn thửa khi vòng đóng, đứng < 1,6 m: "Thửa ruộng · Lúa" + dòng 2. Thửa trống → `null`. */
export function riceLabel(g: Garden, id: string, now: number, speed = 1): { title: string; line: string } | null {
  const p = plotOf(g, id);
  const c = cropOf(p.crop);
  if (!c) return null;
  const title = `${RICE_FIELD} · ${c.name}`;
  if (plotState(g, id, now, speed) === 'chin') return { title, line: RICE_RIPE };
  const t = remainText(remainingMs(p, now, speed));
  return { title, line: canWater(p, now, speed) ? `Còn ${t} · giữ nước được (${p.watered}/${MAX_WATER})` : `Còn ${t}` }; // riceLabelWaterReady · riceLabelGrowing
}

/** Dấu thửa: giọt nước = tới lượt giữ nước · lấp lánh = chín (đứng một mình). Không sâu / cỏ (R-LANG-7). */
export function riceBadges(g: Garden, id: string, now: number, speed = 1): ('kho' | 'chin')[] {
  const p = plotOf(g, id);
  if (!p.crop) return [];
  if (plotState(g, id, now, speed) === 'chin') return ['chin'];
  return canWater(p, now, speed) ? ['kho'] : [];
}

/** Chữ nổi sau gặt: "+n Lúa" + "Gặt · n lượt giữ nước" (riceFloat · riceFloatSub). [watered] = lượt trước khi gặt. */
export const riceHarvestFloat = (got: number, watered: number): FloatText => ({ text: `+${got} Lúa`, sub: `Gặt · ${watered} lượt giữ nước` });

/** Dáng thửa theo trạng thái luật (vẽ cảnh): trống (gốc rạ) · nước mới cấy · mạ · lúa xanh · chín. */
export type RiceLook = 'trong' | 'nuoc' | 'ma' | 'xanh' | 'chin';
export function riceLook(g: Garden, id: string, now: number, speed = 1): { dang: RiceLook; wet: boolean } {
  const st = plotState(g, id, now, speed);
  const p = plotOf(g, id);
  const dang: RiceLook = st === 'trong' ? 'trong' : st === 'vua-gieo' ? 'nuoc' : st === 'mam' ? 'ma' : st === 'lon' ? 'xanh' : 'chin';
  // nước đầy khi đã giữ nước mà chưa tới lượt kế; tới lượt / chưa giữ / chín → cạn
  const wet = !!p.crop && st !== 'chin' && p.watered > 0 && !canWater(p, now, speed);
  return { dang, wet };
}

/** Luật vòng ruộng cho `gardenWork.ts` (R-LANG-7/8). Chữ nổi: gặt "+n Lúa"; cấy "−1 hạt"; bón "Mau lớn!"; giữ nước — mặt nước dâng là đủ. */
export const RICE_RULES: RingRules = {
  view: (g, id, now, speed) => riceRingView(g, id, now, speed),
  pick: (g, id, slot, now, speed) => ricePick(g, id, slot as RiceSlot, now, speed),
  refit: (g, id, work, _act, now, speed) => {
    const slot = RICE_TOOL_OF[work];
    return slot ? riceFits(g, id, slot, now, speed) : { ok: false, why: RICE_PLANT_FIRST };
  },
  harvestFloat: (before, id, _crop, got) => riceHarvestFloat(got, plotOf(before, id).watered),
  float: (work) => (work === 'gieo' ? SOW_FLOAT : work === 'bon' ? FERT_FLOAT : null),
  grid: false,
};
