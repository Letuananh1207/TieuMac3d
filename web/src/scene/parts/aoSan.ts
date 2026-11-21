/**
 * Ao cá koi trang trí sân Nhà của ta (V-177 — concept `design/concept/gia-vien-moi/san-nha.png`): cùng hình ao nông trại (`aoCa.ts`
 * — bờ đá xám to / model `ao-ca.glb`, nước shader, cá đỏ, lá súng, sen, cỏ nến) nhưng **chỉ trang trí** — không bến, không đệm
 * câu, không biển, không bảng ao (câu cá ở cảnh Nông trại — R-NONG-1). Mặc định tắt = cảnh cũ không đổi.
 */
import { DEFAULT_FARM, type PondSpec } from '../nongSpec';
import { definePart, type NoGrassZone } from '../sceneParts';

export interface YardPondSpec {
  enabled: boolean;
  /** hình ao như `farm.pond`; `pier` / `seats` / `sign` phải tắt (ao trang trí) */
  pond: PondSpec;
  /** màu thân cá koi lờ dưới nước; rỗng = bóng cá tối như ao nông trại */
  koi: string;
}

export const DEFAULT_YARD_POND: YardPondSpec = {
  enabled: false,
  pond: { ...DEFAULT_FARM.pond, pier: false, seats: [], sign: null },
  koi: '',
};

/** Lỗi đặc tả ao sân (rỗng = đúng). */
export function checkYardPond(y: YardPondSpec): string[] {
  if (!y.enabled) return [];
  const p = y.pond;
  const out: string[] = [];
  if (!(p.r >= 2 && p.r <= 6)) out.push(`yardPond.pond.r: 2 … 6 m (đang ${p.r})`);
  if (!(p.fish >= 0 && p.fish <= 6)) out.push('yardPond.pond.fish: 0–6');
  if (!(p.stone > 0 && p.stone <= 0.8)) out.push('yardPond.pond.stone: 0–0,8 m');
  if (!(p.model.fit > 0) || !(p.model.sy > 0 && p.model.sy <= 2)) out.push('yardPond.pond.model: fit > 0, sy 0–2');
  if (p.pier || p.seats.length || p.sign) out.push('yardPond.pond: ao trang trí — không bến (pier false), không đệm câu, không biển (câu ở Nông trại)');
  const inPond = (d: readonly number[]): boolean => Math.hypot(d[0], d[1]) < p.r - 0.3;
  if (![...p.lilies, ...p.lotus].every(inPond)) out.push('yardPond.pond.lilies / lotus: phải nằm trên mặt ao');
  return out;
}

/** Hình ao sân trên bản đồ (R-BANDO-2): thêm vào nước của nguồn bản đồ. */
export function withYardPondWater<S extends { yardPond: YardPondSpec; water: readonly { x: number; z: number; r?: number }[] }>(s: S): S {
  return s.yardPond.enabled ? { ...s, water: [...s.water, { x: s.yardPond.pond.x, z: s.yardPond.pond.z, r: s.yardPond.pond.r }] } : s;
}

export const yardPondPart = definePart({
  key: 'yardPond',
  defaults: { yardPond: DEFAULT_YARD_POND as YardPondSpec },
  // lòng ao + vòng đá bờ (R-VA-7)
  grassFree: ({ yardPond: y }): NoGrassZone[] => (y.enabled ? [{ what: 'ao sân', shape: { kind: 'circle', x: y.pond.x, z: y.pond.z, r: y.pond.r + y.pond.stone } }] : []),
  check: (s): string[] => checkYardPond(s.yardPond),
});
