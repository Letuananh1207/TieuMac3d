/**
 * Cánh hoa đào rơi (`hoa-dao`, V-187) — phần tính thuần (không three, không DOM — test được). Mỗi cây một nhóm cánh cố định
 * (`petalsPerTree`, ≤ `MAX_PETALS`): cánh sinh trong tán, rơi chậm, xoáy nhẹ theo hai sóng sin + gió đẩy (`drift`), chạm đất
 * thì đọng lại rồi **thu nhỏ dần tới mất** (`GROUND_FADE` giây — vật liệu đục, không cần trong suốt), rồi sinh lại trong tán.
 * Cây xa camera quá `fadeDist` (hoặc không có camera ở gần) → nhóm cánh của cây đó tắt (cỡ 0, không tính).
 * Phía dựng (InstancedMesh, ma trận mỗi khung): `hoaDao.ts`.
 */
import { seededRandom } from './random';

/** cánh đang rơi tối đa mỗi cây (đặc tả `trees.blossom.petals` bị kẹp về số này) */
export const MAX_PETALS = 60;
/** cánh đọng trên cỏ (tĩnh, gộp vào hình cây) tối đa mỗi cây */
export const MAX_GROUND_PETALS = 80;
/** thời gian cánh nằm trên đất trước khi biến mất (giây) */
export const GROUND_FADE = 2.4;

/** Một cây đào: gốc (x, y, z) + tán (bán kính ngang `r`, đáy tán `bottom`, đỉnh tán `top` — độ cao tuyệt đối). */
export interface PetalTree {
  x: number;
  y: number;
  z: number;
  r: number;
  bottom: number;
  top: number;
}

export interface Point3 {
  x: number;
  y?: number;
  z: number;
}

/** Số cánh rơi mỗi cây theo đặc tả + mức chi tiết (`quality.ts` `detailOf`: Thấp 0,5 → thưa một nửa). */
export function petalsPerTree(perTree: number, detail: number): number {
  return Math.max(0, Math.min(MAX_PETALS, Math.round(perTree * Math.min(1, Math.max(0, detail)))));
}

/** Cây còn bật cánh rơi: camera trong `fadeDist` (m, khoảng cách 3D tới giữa tán). Chưa biết camera → bật. */
export function treeActive(t: PetalTree, eye: Point3 | undefined, fadeDist: number): boolean {
  if (!eye) return true;
  const cy = (t.bottom + t.top) / 2;
  return Math.hypot(eye.x - t.x, (eye.y ?? cy) - cy, eye.z - t.z) <= fadeDist;
}

/**
 * Mưa cánh của mọi cây: mảng phẳng theo cánh (cánh `i` thuộc cây `Math.floor(i / per)`). `step` mỗi khung; đọc vị trí ở
 * `x/y/z`, góc lật ở `spin`, cỡ (0…1) qua `size(i)`.
 */
export class PetalRain {
  readonly per: number;
  readonly count: number;
  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly z: Float32Array;
  /** pha riêng từng cánh (xoáy, lật) */
  readonly phase: Float32Array;
  /** tốc độ rơi (m/s, dương) */
  readonly fall: Float32Array;
  /** giây đã nằm trên đất (< 0 = đang rơi) */
  readonly onGround: Float32Array;
  /** cây bật / tắt (theo camera) */
  readonly active: boolean[];
  private time = 0;
  private readonly rand: () => number;

  constructor(
    readonly trees: readonly PetalTree[],
    per: number,
    readonly drift: readonly [number, number],
    seed = 1,
  ) {
    this.per = Math.max(0, Math.min(MAX_PETALS, Math.floor(per)));
    this.count = this.per * trees.length;
    this.x = new Float32Array(this.count);
    this.y = new Float32Array(this.count);
    this.z = new Float32Array(this.count);
    this.phase = new Float32Array(this.count);
    this.fall = new Float32Array(this.count);
    this.onGround = new Float32Array(this.count);
    this.active = trees.map(() => true);
    this.rand = seededRandom(seed * 2654435 + 101);
    // khởi đầu rải đều theo độ cao (không rơi thành một lớp cùng lúc)
    for (let i = 0; i < this.count; i++) this.spawn(i, true);
  }

  /** Sinh lại cánh `i` trong tán cây của nó; `anyHeight` = rải khắp từ đất tới tán (lúc khởi đầu / vừa bật lại). */
  private spawn(i: number, anyHeight = false): void {
    const t = this.trees[Math.floor(i / this.per)];
    const r = this.rand;
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * t.r * 0.85;
    this.x[i] = t.x + Math.cos(a) * d;
    this.z[i] = t.z + Math.sin(a) * d;
    this.y[i] = anyHeight ? t.y + 0.05 + r() * (t.top - t.y) : t.bottom + r() * (t.top - t.bottom) * 0.6;
    this.phase[i] = r() * Math.PI * 2;
    this.fall[i] = 0.32 + r() * 0.28;
    this.onGround[i] = -1;
  }

  /** Bật / tắt từng cây theo camera; cây vừa bật lại rải cánh khắp độ cao. Trả về số cây đang bật. */
  setActive(eye: Point3 | undefined, fadeDist: number): number {
    let n = 0;
    this.trees.forEach((t, k) => {
      const on = treeActive(t, eye, fadeDist);
      if (on && !this.active[k]) for (let i = k * this.per; i < (k + 1) * this.per; i++) this.spawn(i, true);
      this.active[k] = on;
      if (on) n++;
    });
    return n;
  }

  /** Cỡ cánh `i` (0…1): đang rơi 1; nằm đất nhỏ dần tới 0 sau `GROUND_FADE`; cây tắt 0. */
  size(i: number): number {
    if (!this.active[Math.floor(i / this.per)]) return 0;
    const g = this.onGround[i];
    return g < 0 ? 1 : Math.max(0, 1 - g / GROUND_FADE);
  }

  /** Góc lật (radian) của cánh `i` theo hai trục — cánh vừa rơi vừa lật lả tả; nằm đất thì phẳng. */
  spin(i: number): [number, number] {
    if (this.onGround[i] >= 0) return [0, this.phase[i]];
    const p = this.phase[i];
    return [Math.sin(this.time * 2.1 + p) * 1.2 + p, this.time * 1.4 + p * 2];
  }

  step(dt: number): void {
    this.time += dt;
    const t = this.time;
    const [wx, wz] = this.drift;
    for (let i = 0; i < this.count; i++) {
      const k = Math.floor(i / this.per);
      if (!this.active[k]) continue;
      const ground = this.trees[k].y + 0.04;
      if (this.onGround[i] >= 0) {
        this.onGround[i] += dt;
        if (this.onGround[i] >= GROUND_FADE) this.spawn(i);
        continue;
      }
      const p = this.phase[i];
      // xoáy nhẹ (hai sóng lệch pha) + gió đẩy; rơi chậm hơn khi đang "lượn" ngang
      const sx = Math.sin(t * 1.6 + p) * 0.45;
      const sz = Math.cos(t * 1.2 + p * 1.3) * 0.35;
      this.x[i] += (sx + wx) * dt;
      this.z[i] += (sz + wz) * dt;
      this.y[i] -= this.fall[i] * (0.75 + 0.25 * Math.abs(Math.sin(t * 2.1 + p))) * dt;
      if (this.y[i] <= ground) {
        this.y[i] = ground;
        this.onGround[i] = 0;
      }
    }
  }
}

/**
 * Canvas 3D (chỉ trang thử, app không đọc): `?cay=<kiểu>` đổi mọi cây lẻ `trees.yard` sang kiểu đó; `&cay-so=N` giữ N cây
 * to nhất (cùng cỡ thì theo thứ tự file) — vd. `?vung=nha-ta&cay=hoa-dao&cay-so=2` xem hai cây đào sân nhà khi đặc tả chưa đổi.
 */
export function withTreeParam<S extends { trees: { yard: { scale: number; kind?: string }[] } }>(spec: S, params: URLSearchParams, kinds: readonly string[]): S {
  const kind = params.get('cay');
  if (!kind || !kinds.includes(kind)) return spec;
  const n = Number(params.get('cay-so'));
  let yard = spec.trees.yard.map((t, i) => ({ t: { ...t, kind }, i }));
  if (n > 0) yard = [...yard].sort((a, b) => b.t.scale - a.t.scale || a.i - b.i).slice(0, n).sort((a, b) => a.i - b.i);
  return { ...spec, trees: { ...spec.trees, yard: yard.map((y) => y.t) } };
}
