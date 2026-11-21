/**
 * Cây che camera thường thì mờ đi (R-DIEU-4, V-203 — người dùng 2026-11-22): tre, tùng, tán lá, tán đào… nằm trên đoạn đầu nhân
 * vật → camera thì vật đó mờ xuống `fadeOpacity` (chuyển mượt `fadeRate`), hết chắn → hiện lại; camera không phải kéo vào (vật đặc
 * mới kéo — `input/tranhCan.ts`). Cây = mesh có `userData.chum` / `userData.cay` như `cayAn.ts` (V-191).
 *
 * Mỗi mesh gom nhiều cây (InstancedMesh, một kiểu cây trong cả cảnh; cây chùm chia bậc gần / xa) → dò TỪNG cây theo ma trận instance
 * (khung trục đứng + bán kính lấy từ hộp bao hình mẫu), nhưng mờ CẢ MESH chứa cây chắn — mờ từng cây phải tách instance / sửa
 * shader, chưa đáng. Cây chùm: cây gần camera nằm ở mesh bậc gần → chỉ cụm gần mờ, rừng xa giữ nguyên.
 * Vật liệu: lúc đang mờ thay bằng bản sao `transparent` (giữ shader gió / lambert mềm), hiện lại → trả vật liệu gốc. Không raycast
 * cả cảnh: dò ~12 lần/giây, bỏ nhanh mesh có khung cầu không chạm đoạn.
 */
import * as THREE from 'three';

/** Khung một cây trong hệ toạ độ hình mẫu: trục đứng tại (x, z) từ y0 tới y1, bán kính ngang r. */
export interface TreeShape {
  x: number;
  z: number;
  y0: number;
  y1: number;
  r: number;
}

/** Khoảng cách gần nhất giữa hai đoạn thẳng P0P1 và Q0Q1 (Ericson, "Real-Time Collision Detection" 5.1.9). */
export function segSegDist(p0: THREE.Vector3, p1: THREE.Vector3, q0: THREE.Vector3, q1: THREE.Vector3): number {
  const d1 = D1.subVectors(p1, p0);
  const d2 = D2.subVectors(q1, q0);
  const r = R.subVectors(p0, q0);
  const a = d1.dot(d1);
  const e = d2.dot(d2);
  const f = d2.dot(r);
  let s = 0;
  let t = 0;
  if (a <= 1e-9 && e <= 1e-9) return r.length();
  if (a <= 1e-9) t = clamp01(f / e);
  else {
    const c = d1.dot(r);
    if (e <= 1e-9) s = clamp01(-c / a);
    else {
      const b = d1.dot(d2);
      const den = a * e - b * b;
      s = den > 1e-9 ? clamp01((b * f - c * e) / den) : 0;
      t = (b * s + f) / e;
      if (t < 0) {
        t = 0;
        s = clamp01(-c / a);
      } else if (t > 1) {
        t = 1;
        s = clamp01((b - c) / a);
      }
    }
  }
  return C1.copy(p0).addScaledVector(d1, s).distanceTo(C2.copy(q0).addScaledVector(d2, t));
}

/**
 * Có cây nào (instance 0 … `count`−1, ma trận trong `m` — mảng `instanceMatrix`, 16 số / cây, cột trước) chắn đoạn `a` → `b`
 * (toạ độ của mesh) không: trục cây cách đoạn dưới bán kính tán + `pad`.
 */
export function blocksSight(m: ArrayLike<number>, count: number, shape: TreeShape, a: THREE.Vector3, b: THREE.Vector3, pad: number): boolean {
  for (let i = 0; i < count; i++) {
    const k = i * 16;
    // bán kính ngang theo cỡ trục x của instance (cây quay quanh trục đứng, co đều ngang)
    const sx = Math.hypot(m[k], m[k + 1], m[k + 2]);
    const reach = shape.r * sx + pad;
    const lo = Q0.set(shape.x, shape.y0, shape.z);
    const hi = Q1.set(shape.x, shape.y1, shape.z);
    for (const p of [lo, hi]) {
      const { x, y, z } = p;
      p.set(m[k] * x + m[k + 4] * y + m[k + 8] * z + m[k + 12], m[k + 1] * x + m[k + 5] * y + m[k + 9] * z + m[k + 13], m[k + 2] * x + m[k + 6] * y + m[k + 10] * z + m[k + 14]);
    }
    if (segSegDist(a, b, lo, hi) < reach) return true;
  }
  return false;
}

/** Độ đục tiến về `goal` theo hàm mũ `rate` (1/s); sát đích thì nhảy tới đích (hết mờ → trả vật liệu gốc). */
export function fadeStep(cur: number, goal: number, rate: number, dt: number): number {
  const next = cur + (goal - cur) * (1 - Math.exp(-dt * rate));
  return Math.abs(goal - next) < 0.01 ? goal : next;
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const D1 = new THREE.Vector3();
const D2 = new THREE.Vector3();
const R = new THREE.Vector3();
const C1 = new THREE.Vector3();
const C2 = new THREE.Vector3();
const Q0 = new THREE.Vector3();
const Q1 = new THREE.Vector3();

/** Thông số mờ (đặc tả `camera.occlusion`). */
export interface FadeSettings {
  fadeOpacity: number;
  fadeRate: number;
  fadePad: number;
}

interface Faded {
  mesh: THREE.InstancedMesh;
  shape: TreeShape;
  base: THREE.Material;
  ghost: THREE.Material | null;
  alpha: number;
  hit: boolean;
}

/** giây giữa hai lần dò / gom lại danh sách cây */
const SCAN_EVERY = 0.08;
const COLLECT_EVERY = 2;

const isTree = (o: THREE.Object3D): o is THREE.InstancedMesh =>
  (o as THREE.InstancedMesh).isInstancedMesh === true && !!(o.userData.chum || o.userData.cay) && o.frustumCulled && !Array.isArray((o as THREE.Mesh).material);

/** Khung trục + bán kính từ hộp bao hình mẫu (một lần mỗi mesh). */
function shapeOf(g: THREE.BufferGeometry): TreeShape {
  if (!g.boundingBox) g.computeBoundingBox();
  const bb = g.boundingBox!;
  return {
    x: (bb.min.x + bb.max.x) / 2,
    z: (bb.min.z + bb.max.z) / 2,
    y0: bb.min.y,
    y1: bb.max.y,
    r: Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2,
  };
}

/** Bản sao trong suốt giữ shader riêng (gió, lambert mềm — `materials.ts`). */
function ghostOf(m: THREE.Material): THREE.Material {
  const g = m.clone();
  g.onBeforeCompile = m.onBeforeCompile;
  g.customProgramCacheKey = m.customProgramCacheKey;
  if ((m as THREE.ShaderMaterial).isShaderMaterial) (g as THREE.ShaderMaterial).uniforms = (m as THREE.ShaderMaterial).uniforms;
  g.transparent = true;
  return g;
}

export class CayMo {
  private list: Faded[] = [];
  private scan = SCAN_EVERY;
  private collect = 0;
  private readonly a = new THREE.Vector3();
  private readonly b = new THREE.Vector3();
  private readonly dir = new THREE.Vector3();
  private readonly inv = new THREE.Matrix4();
  private readonly ray = new THREE.Ray();
  private readonly sphere = new THREE.Sphere();

  constructor(
    private readonly root: THREE.Object3D,
    private readonly s: FadeSettings,
  ) {}

  /**
   * Mỗi khung: `head` → `eye` (toạ độ cảnh) là tia nhìn camera thường; `on` false (bao quát, ngồi, cưỡi hạc…) → mọi cây hiện lại.
   */
  update(dt: number, head: THREE.Vector3, eye: THREE.Vector3, on: boolean): void {
    this.collect -= dt;
    if (this.collect <= 0) this.gather();
    this.scan -= dt;
    if (this.scan <= 0) {
      this.scan = SCAN_EVERY;
      for (const f of this.list) f.hit = on && f.mesh.visible && this.blocked(f, head, eye);
    }
    for (const f of this.list) {
      const goal = f.hit ? this.s.fadeOpacity : 1;
      if (f.alpha === goal) continue;
      f.alpha = fadeStep(f.alpha, goal, this.s.fadeRate, dt);
      if (f.alpha >= 1) {
        f.mesh.material = f.base;
        continue;
      }
      f.ghost ??= ghostOf(f.base);
      f.ghost.opacity = f.alpha;
      f.mesh.material = f.ghost;
    }
  }

  /** số mesh đang mờ (test / đo) */
  get count(): number {
    return this.list.filter((f) => f.alpha < 1).length;
  }

  private gather(): void {
    this.collect = COLLECT_EVERY;
    const had = new Map(this.list.map((f) => [f.mesh, f]));
    const next: Faded[] = [];
    this.root.traverse((o) => {
      if (!isTree(o)) return;
      const old = had.get(o);
      if (old) return void next.push(old);
      next.push({ mesh: o, shape: shapeOf(o.geometry), base: o.material as THREE.Material, ghost: null, alpha: 1, hit: false });
    });
    for (const f of this.list) if (!next.includes(f)) f.mesh.material = f.base; // mesh rời cảnh: trả vật liệu
    this.list = next;
  }

  private blocked(f: Faded, head: THREE.Vector3, eye: THREE.Vector3): boolean {
    const m = f.mesh;
    if (m.count === 0) return false;
    // đoạn về toạ độ của mesh (cây đặt thẳng trong cảnh thì là phép đồng nhất)
    this.inv.copy(m.matrixWorld).invert();
    this.a.copy(head).applyMatrix4(this.inv);
    this.b.copy(eye).applyMatrix4(this.inv);
    if (!m.boundingSphere) m.computeBoundingSphere();
    this.sphere.copy(m.boundingSphere!);
    this.sphere.radius += this.s.fadePad;
    const len = this.a.distanceTo(this.b);
    this.ray.set(this.a, this.dir.subVectors(this.b, this.a).normalize());
    const near = this.ray.distanceSqToPoint(this.sphere.center);
    if (near > this.sphere.radius * this.sphere.radius) return false;
    if (this.a.distanceTo(this.sphere.center) > this.sphere.radius + len) return false;
    return blocksSight(m.instanceMatrix.array, m.count, f.shape, this.a, this.b, this.s.fadePad);
  }
}
