/** Học từ trên vật (V-148 — `vatTu.ts`): khoảng hiện bong bóng / chấm loa + chỗ gắn từ thêm tay — mặc định giữ cảnh như cũ (không vẽ gì). */
import { definePart } from '../sceneParts';
import { checkTuVat, DEFAULT_TU_VAT, type TuVatSpec } from '../vatTu';

export const tuVatPart = definePart({
  key: 'tuVat',
  defaults: { tuVat: DEFAULT_TU_VAT as TuVatSpec },
  lists: (t) => ({ 'tuVat.extra': t.item({ kind: '', x: 0, z: 0 }, { h: 0, r: 0 }) }),
  check: (s): string[] => checkTuVat(s.tuVat),
});
