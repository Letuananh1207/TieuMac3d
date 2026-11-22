/**
 * Cổng sang cảnh (R-HANH-4), suy từ đặc tả. Thuần (không three, không DOM): dùng chung cho kiểm đặc tả
 * (`specCheck.ts`, `scripts/check-scene.mjs`) và `main.ts` (chỗ đứng khi tới qua cổng: `?qua=<cảnh vừa rời>`).
 */
import { PORTAL_RING, type PORTAL_VIAS, type PortalSpec, type SceneSpec, type XZ } from './spec';
import { HOME_FARM, INNER_SCENES } from './placeNames';
import { ringTrigger } from './teleportLayout';

/** Chỗ đứng phải cách mép vùng chạm ít nhất bấy nhiêu mét (vừa tới không chạm lại ngay). */
const ARRIVE_GAP = 1;

/** Vùng chạm đã chuẩn hoá (min ≤ max). */
export function portalRect(p: Pick<PortalSpec, 'area'>): { minX: number; maxX: number; minZ: number; maxZ: number } {
  const { from, to } = p.area;
  return { minX: Math.min(from[0], to[0]), maxX: Math.max(from[0], to[0]), minZ: Math.min(from[1], to[1]), maxZ: Math.max(from[1], to[1]) };
}

/** Khoảng cách từ (x, z) tới vùng chạm (0 = trong vùng). */
function gapTo(p: Pick<PortalSpec, 'area'>, x: number, z: number): number {
  const r = portalRect(p);
  const dx = Math.max(r.minX - x, 0, x - r.maxX);
  const dz = Math.max(r.minZ - z, 0, z - r.maxZ);
  return Math.hypot(dx, dz);
}

/** Tâm vùng chạm (cũng là tâm vòng sáng). */
export function portalCenter(p: Pick<PortalSpec, 'area'>): { x: number; z: number } {
  const r = portalRect(p);
  return { x: (r.minX + r.maxX) / 2, z: (r.minZ + r.maxZ) / 2 };
}

type TriggerFields = Pick<PortalSpec, 'area' | 'ring' | 'label' | 'marker' | 'via'>;

/** Cổng có vòng sáng có chữ (cổng sang cảnh — `vongCong.ts`): có `label`, không `marker: false`, không `ring`. */
export const hasLabelRing = (p: Pick<PortalSpec, 'label' | 'marker' | 'ring'>): boolean => !!p.label && p.marker !== false && !p.ring;

/**
 * Bán kính vùng chạm tròn của cổng: `ring` (vòng nhỏ cửa nhà — V-96), hoặc cỡ chung `common` (`SceneSpec.portalRing`, V-208)
 * cho cổng bấm nút có vòng sáng có chữ; `undefined` = vùng là ô `area` (cổng không vòng, cổng đi bộ `di` — `PortalTrigger`
 * chạm theo ô, hoặc không truyền `common`). Thuần.
 */
export function triggerRadius(p: TriggerFields, common?: number): number | undefined {
  if (p.ring) return p.ring;
  return common && hasLabelRing(p) && portalVia(p) === 'nut' ? common : undefined;
}

/**
 * (x, z) có trong vùng của cổng không: có bán kính (`triggerRadius` — vòng cửa nhà `ring`, vòng cổng sang cảnh cỡ chung
 * `common`) → trong vòng tròn quanh tâm `area`; không có → trong ô `area` (như cũ). Thuần.
 */
export function portalContains(p: TriggerFields, x: number, z: number, common?: number): boolean {
  const R = triggerRadius(p, common);
  if (R) {
    const c = portalCenter(p);
    return Math.hypot(x - c.x, z - c.z) <= R;
  }
  const r = portalRect(p);
  return x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ;
}

/** Khoảng cách từ (x, z) tới vùng của cổng (vòng nếu có bán kính, không thì ô `area`; 0 = trong vùng). */
function triggerGap(p: TriggerFields, x: number, z: number, common?: number): number {
  const R = triggerRadius(p, common);
  if (!R) return gapTo(p, x, z);
  const c = portalCenter(p);
  return Math.max(0, Math.hypot(x - c.x, z - c.z) - R);
}

/** Hai cổng trong một cảnh phải cách nhau ít nhất bấy nhiêu mét (mép vùng chạm / chỗ đứng) — không trùng, không lỡ chân. */
const PORTAL_GAP = 3;

/**
 * Lỗi cổng trong một cảnh: cổng bấm nút thiếu nhãn, vùng rỗng, chỗ đứng trong / sát vùng, chỗ đứng quay mặt vào vòng (phải quay vào trong cảnh,
 * lưng về vòng — R-HANH-4), trùng cảnh đích, chồng vòng trận, hai cổng sát nhau.
 */
export function checkPortals(s: Pick<SceneSpec, 'portals' | 'teleport'> & Partial<Pick<SceneSpec, 'portalRing'>>): string[] {
  const out: string[] = [];
  const common = s.portalRing ?? PORTAL_RING;
  // cỡ chung (V-208): mọi cảnh cùng một bán kính vòng cổng sang cảnh
  if (common !== PORTAL_RING) out.push(`portalRing: mọi cảnh dùng chung ${PORTAL_RING} m (đang ${common}) — bỏ trường này`);
  const seen = new Set<string>();
  s.portals.forEach((p, i) => {
    const name = `portals[${i}] (→ ${p.scene || '?'})`;
    if (!p.scene) out.push(`${name}: thiếu cảnh đích (scene)`);
    else if (seen.has(p.scene)) out.push(`${name}: trùng cảnh đích — mỗi cảnh tối đa một cổng tới "${p.scene}"`);
    seen.add(p.scene);
    // cổng bấm nút (V-71): nhãn là chữ trên nút nổi — bắt buộc
    const via = portalVia(p);
    if (via === 'nut' && !p.label) out.push(`${name}: cổng "nut" cần label (chữ trên nút nổi)`);
    const r = portalRect(p);
    if (r.maxX - r.minX < 0.5 || r.maxZ - r.minZ < 0.5) out.push(`${name}: vùng chạm hẹp dưới 0,5 m — nới area`);
    if (p.ring !== undefined && p.ring > Math.min(r.maxX - r.minX, r.maxZ - r.minZ) / 2 + 1e-6) out.push(`${name}: vòng (ring ${p.ring} m) rộng hơn vùng area — nới area`);
    // vòng cổng sang cảnh có chữ dùng cỡ chung (V-208): `ring` riêng chỉ cho vòng nhỏ cửa nhà (marker: false)
    if (p.ring !== undefined && p.label && p.marker !== false) out.push(`${name}: vòng cổng sang cảnh dùng cỡ chung ${common} m — bỏ ring (ring chỉ cho cửa nhà, marker: false)`);
    if (hasLabelRing(p) && common > Math.min(r.maxX - r.minX, r.maxZ - r.minZ) / 2 + 1e-6) out.push(`${name}: vùng area hẹp hơn vòng cỡ chung (∅ ${2 * common} m) — nới area`);
    const [ax, az] = p.arrive.at;
    const gap = triggerGap(p, ax, az, common);
    // cổng bấm nút không tự sang: chỗ đứng chỉ cần ngoài vùng (vừa tới không hiện nút ngay); cổng đi bộ cách ≥ 1 m
    const minGap = via === 'nut' ? 0 : ARRIVE_GAP;
    if (via === 'nut' ? gap <= 0 : gap < minGap)
      out.push(`${name}: chỗ đứng (arrive) cách vùng ${gap.toFixed(1)} m — dời ra ngoài${minGap ? ` (≥ ${minGap} m)` : ''}`);
    // hướng nhìn (rotY 0 = +z) phải ra xa tâm vòng: vừa tới thấy cảnh, không thấy ngay vòng vừa bước ra
    const a = (p.arrive.rotY * Math.PI) / 180;
    const dxr = ax - (r.minX + r.maxX) / 2;
    const dzr = az - (r.minZ + r.maxZ) / 2;
    const away = Math.sin(a) * dxr + Math.cos(a) * dzr;
    // chỉ soi khi vòng còn gần (≤ 8 m, V-233): chỗ đứng xa vòng thì vòng đã nhỏ ở rìa tầm nhìn, hướng tuỳ ý (vd. về nhà từ nông trại như về từ trấn)
    if (gap >= minGap && gap > 0 && away <= 0 && Math.hypot(dxr, dzr) <= 8) out.push(`${name}: chỗ đứng nhìn về phía vòng (arrive.rotY ${p.arrive.rotY}°) — quay vào trong cảnh`);
    const tp = s.teleport;
    if (tp.enabled && gapTo(p, ...tp.center) < ringTrigger(tp)) out.push(`${name}: vùng chạm chồng lên vòng trận — dời cổng hoặc vòng`);
    s.portals.forEach((q, j) => {
      if (j === i) return;
      if (j > i && rectGap(p, q) < PORTAL_GAP) out.push(`${name}: vùng chạm sát cổng portals[${j}] (→ ${q.scene}) dưới ${PORTAL_GAP} m — tách xa`);
      if (gapTo(p, ...q.arrive.at) < PORTAL_GAP) out.push(`${name}: chỗ đứng của cổng portals[${j}] (→ ${q.scene}) sát vùng chạm này — vừa tới đã lỡ chân sang`);
    });
  });
  return out;
}

/** Khoảng cách giữa hai vùng chạm (0 = chồng nhau). */
function rectGap(p: Pick<PortalSpec, 'area'>, q: Pick<PortalSpec, 'area'>): number {
  const a = portalRect(p);
  const b = portalRect(q);
  return Math.hypot(Math.max(b.minX - a.maxX, 0, a.minX - b.maxX), Math.max(b.minZ - a.maxZ, 0, a.minZ - b.maxZ));
}

/**
 * Chỗ đứng + hướng (radian, 0 = nhìn +z) khi tới cảnh này qua cổng từ cảnh `from` (`?qua=`): `arrive` của cổng dẫn
 * về `from`. Không có cổng như thế (hoặc không có `?qua`) → `undefined` (đứng ở chỗ xuất phát `player.start`).
 */
export function arrivalFor(portals: readonly PortalSpec[], from: string | null): { at: XZ; rotY: number } | undefined {
  const p = from ? portals.find((q) => q.scene === from) : undefined;
  return p ? { at: [p.arrive.at[0], p.arrive.at[1]], rotY: (p.arrive.rotY * Math.PI) / 180 } : undefined;
}

/**
 * Cách sang thật của cổng (R-HANH-4, V-81): `via` ghi rõ thì theo; thiếu → cổng có nhãn là **bấm nút** (`nut` — người dùng
 * 2026-11-17: "đến cổng thì đừng vội qua, phải hiện một cái gì đó"), cổng không nhãn (đặc tả cũ, chỉ là vùng chạm) đi bộ `di`.
 */
export function portalVia(p: Pick<PortalSpec, 'via' | 'label'>): (typeof PORTAL_VIAS)[number] {
  return p.via ?? (p.label ? 'nut' : 'di');
}

/** Nhãn đã mở đầu bằng động từ đi lại ("Về nhà", "Vào nhà", "Ra sân") → giữ nguyên trên nút. */
const VERB = /^(Về|Vào|Ra|Đi|Lên|Xuống|Qua|Sang)\s/u;
/** Cảnh trấn chính — cổng về đây ghi "Về …". */
const TOWN = 'tong-mon';

/**
 * Chữ trên nút nổi của cổng bấm nút (R-HANH-4, V-81): nhãn đã là lời mời ("Về nhà", "Vào nhà", "Ra sân") → giữ; cổng về trấn →
 * "Về <nhãn>" ("Về Khởi Nguyên Trấn"); cổng sang nông trại của nhà (V-137) hay vào cảnh trong một nhà (V-257) → "Vào <nhãn>"
 * ("Vào Nông trại", "Vào Tổ Sư Đường"); còn lại "Đi <nhãn>"
 * ("Đi Trúc Lâm"). Thuần.
 */
export function portalButtonText(p: Pick<PortalSpec, 'label' | 'scene'>): string {
  const label = (p.label ?? '').trim();
  if (!label || VERB.test(label)) return label;
  return `${p.scene === TOWN ? 'Về' : p.scene === HOME_FARM || INNER_SCENES[p.scene] ? 'Vào' : 'Đi'} ${label}`;
}

/** Cổng bấm nút (`portalVia` = `nut`, V-71 / V-81) mà (x, z) đang đứng trong vùng (trong vòng nếu có `ring` — V-96, hoặc vòng cỡ chung `common` — V-208) — nút nổi hiện khi có. Thuần. */
export function buttonPortalAt<T extends TriggerFields>(portals: readonly T[], x: number, z: number, common?: number): T | undefined {
  return portals.find((p) => portalVia(p) === 'nut' && portalContains(p, x, z, common));
}
