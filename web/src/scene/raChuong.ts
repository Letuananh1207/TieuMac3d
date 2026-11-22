/**
 * Ngày ra, đêm về (V-196 — R-NONG-18): logic thuần (không three) cho từng con vật nông trại — lúc nào muốn ra / về theo giờ VN
 * (lệch ngẫu nhiên từng con), đường đi qua cửa chuồng (+ điểm rẽ `via`) tới bãi cỏ / mặt ao, rồi chọn điểm đi lại trong vùng
 * hiện tại. Bên dựng (`gaBay.ts`, `thuDan.ts`, `nongVat.ts` bò) tự bước tới đích; hết đường thì hỏi [nextTarget].
 */
import type { FarmRoamSpec } from './raChuongSpec';

export type XZ = { x: number; z: number };
/** Con đang được dắt (R-NONG-20): đích khung này + tốc độ (m/s). */
export type Lead = XZ & { speed: number };
/** Vùng đi lại: ô chữ nhật (bãi cỏ / trong chuồng) hoặc vòng tròn (mặt ao). */
export type Area = { x0: number; z0: number; x1: number; z1: number } | { x: number; z: number; r: number };

/** Kế hoạch ra / về của cả nông trại (dựng một lần từ đặc tả + hình chuồng / ao). */
export interface RoamPlan {
  outFrom: number;
  outTo: number;
  stagger: number;
  gate: Record<'ga' | 'bo', { inn: XZ; out: XZ }>;
  fields: { pen: 'ga' | 'bo'; area: Area; via: XZ | null }[];
  /** vòng bơi (tâm ao, bán kính đã nhân `swim`) */
  swim: { x: number; z: number; r: number } | null;
}

export function roamPlan(s: FarmRoamSpec, pond: { x: number; z: number; r: number } | null): RoamPlan {
  const g = (a: readonly number[]): { inn: XZ; out: XZ } => ({ inn: { x: a[0], z: a[1] }, out: { x: a[2], z: a[3] } });
  return {
    outFrom: s.outFrom,
    outTo: s.outTo,
    stagger: s.stagger,
    gate: { ga: g(s.coopGate), bo: g(s.penGate) },
    fields: s.fields.map((f) => ({ pen: f.pen, area: { x0: f.area[0], z0: f.area[1], x1: f.area[2], z1: f.area[3] }, via: f.via ? { x: f.via[0], z: f.via[1] } : null })),
    swim: pond ? { x: pond.x, z: pond.z, r: pond.r * s.swim } : null,
  };
}

/** Một con: chuồng, có bơi không (vịt / ngỗng), giờ lệch (phút), đang ở ngoài chưa, đường còn đi, vùng đi lại hiện tại. */
export interface Roamer {
  pen: 'ga' | 'bo';
  swims: boolean;
  /** lệch giờ ra / về (phút, 0…stagger) */
  offset: number;
  /** chỉ số bãi (khi không bơi) */
  field: number;
  out: boolean;
  route: XZ[];
  /** `null` = trong chuồng (bên dựng tự chọn điểm trong chuồng) */
  area: Area | null;
}

/** Con thứ [i] của chuồng [pen]: lệch giờ theo [rnd], bãi chia lần lượt các bãi của chuồng. */
export function newRoamer(plan: RoamPlan, pen: 'ga' | 'bo', swims: boolean, i: number, rnd: () => number): Roamer {
  const n = plan.fields.filter((f) => f.pen === pen).length;
  return { pen, swims: swims && !!plan.swim, offset: rnd() * plan.stagger, field: n ? i % n : 0, out: false, route: [], area: null };
}

/** Giờ [hour] (0…24) con lệch [offset] phút có muốn ở ngoài không (ban ngày — R-NGAY-1). */
export const wantsOut = (plan: RoamPlan, hour: number, offset: number): boolean => {
  const h = hour - offset / 60;
  return h >= plan.outFrom && h < plan.outTo;
};

const fieldOf = (plan: RoamPlan, r: Roamer): { area: Area; via: XZ | null } | null => {
  if (r.swims && plan.swim) return { area: plan.swim, via: plan.fields.find((f) => f.pen === r.pen)?.via ?? null };
  return plan.fields.filter((f) => f.pen === r.pen)[r.field] ?? null;
};

/** Điểm ngẫu nhiên trong vùng (vòng tròn: phân bố đều). */
export function pointIn(a: Area, rnd: () => number): XZ {
  if ('r' in a) {
    const t = rnd() * Math.PI * 2;
    const d = a.r * Math.sqrt(rnd());
    return { x: a.x + Math.cos(t) * d, z: a.z + Math.sin(t) * d };
  }
  return { x: a.x0 + (a.x1 - a.x0) * rnd(), z: a.z0 + (a.z1 - a.z0) * rnd() };
}

/**
 * Đổi trạng thái theo giờ: muốn ra mà đang trong → đường = cửa trong → cửa ngoài → `via` → một điểm trong bãi; muốn về → ngược lại
 * (`via` → cửa ngoài → cửa trong → [home]()). [jump] = đặt thẳng (mở app giữa ngày / đêm — không đi). Trả `true` khi vừa đổi.
 */
export function stepRoamer(r: Roamer, plan: RoamPlan, hour: number, rnd: () => number, home: () => XZ, jump = false): { changed: boolean; at?: XZ } {
  const want = wantsOut(plan, hour, r.offset);
  if (want === r.out) return { changed: false };
  const f = fieldOf(plan, r);
  if (want && !f) return { changed: false }; // chuồng không có bãi → ở trong
  r.out = want;
  const g = plan.gate[r.pen];
  if (want && f) {
    const target = pointIn(f.area, rnd);
    r.area = f.area;
    r.route = jump ? [] : [g.inn, g.out, ...(f.via ? [f.via] : []), target];
    return { changed: true, ...(jump ? { at: target } : {}) };
  }
  const back = home();
  r.area = null;
  r.route = jump ? [] : [...(f?.via ? [f.via] : []), g.out, g.inn, back];
  return { changed: true, ...(jump ? { at: back } : {}) };
}

/** Đích kế tiếp: còn đường → điểm đầu (bỏ khỏi đường); hết → điểm ngẫu nhiên trong vùng hiện tại (trong chuồng: [home]). */
export function nextTarget(r: Roamer, rnd: () => number, home: () => XZ): XZ {
  const p = r.route.shift();
  if (p) return p;
  return r.area ? pointIn(r.area, rnd) : home();
}

/** Đang trên đường ra / về (không dừng mổ / gặm ở điểm rẽ). */
export const onRoute = (r: Roamer): boolean => r.route.length > 0;

/** Điểm (x, z) trong mặt ao bơi (vịt / ngỗng nổi trên nước). */
export const inPond = (plan: RoamPlan, pond: { x: number; z: number; r: number } | null, x: number, z: number): boolean =>
  !!pond && !!plan.swim && Math.hypot(x - pond.x, z - pond.z) < pond.r - 0.15;

/**
 * Con vừa thôi đi theo người (dắt đi dạo — R-NONG-20) ở đâu đó trong nông trại: đặt lại đường theo giờ [hour] — đang giờ ra bãi → qua
 * `via` tới một điểm trong bãi; ngoài giờ (chạng vạng / đêm) → `via` → cửa ngoài → cửa trong → [home](). Bên dựng bước theo [nextTarget].
 */
export function veLai(r: Roamer, plan: RoamPlan, hour: number | null, rnd: () => number, home: () => XZ): void {
  const f = fieldOf(plan, r);
  const out = hour !== null && wantsOut(plan, hour, r.offset) && !!f;
  r.out = out;
  if (out && f) {
    r.area = f.area;
    r.route = [...(f.via ? [f.via] : []), pointIn(f.area, rnd)];
    return;
  }
  const g = plan.gate[r.pen];
  r.area = null;
  r.route = [...(f?.via ? [f.via] : []), g.out, g.inn, home()];
}
