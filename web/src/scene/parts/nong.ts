/** Nông trại Nhà của ta (V-114 — `nongSpec.ts`): chuồng gà, ao cá, chuồng bò, giàn bầu bí — tắt = không có (như cũ). */
import { checkFarm, DEFAULT_FARM, type FarmSpec } from '../nongSpec';
import { definePart } from '../sceneParts';

export const farmPart = definePart({
  key: 'farm',
  defaults: { farm: DEFAULT_FARM as FarmSpec }, // cảnh cũ không có nông trại (V-114)
  check: (s): string[] => checkFarm(s.farm),
});
