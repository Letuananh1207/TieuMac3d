/**
 * Bầy gà sân chuồng gà (V-114 — R-NONG-1, R-NONG-2): gà khối tô màu instance; có `farm.coop.chickenModel` + `ga.glb` → model
 * Tripo dùng chung cho cả bầy (V-20261120-133 — `gaModel.ts`, dáng `gaDang.ts`). Số con + màu từng con đổi được lúc chạy
 * (`setFlock` — gà mua thả từ Kho nông trại, R-NONG-13): dựng sẵn [FLOCK_MAX] chỗ instance, chỉ vẽ `count` con đầu.
 */
import * as THREE from 'three';
import { henPose } from './gaDang';
import { buildHenModel, type HenModel } from './gaModel';
import { markDynamic } from './merge';
import type { ChickenModel } from './nongSpec';
import { BOX, CONE, CYL, joinParts, part, SPHERE, vertexLambert, type Rect } from './nongVat';
import { loadStaticModel, staticModelUrl } from './staticModel';

/** Gà (cao ≈ 0,45 m, nhìn +z): thân tròn, đầu, mào đỏ, mỏ vàng, đuôi. Màu thân ở màu instance. */
function chickenGeometry(): THREE.BufferGeometry {
  const W = '#ffffff';
  return joinParts([
    part(SPHERE, W, [0, 0.22, 0], [0.17, 0.15, 0.2]),
    part(SPHERE, W, [0, 0.37, 0.12], [0.09, 0.09, 0.09]),
    part(CONE, W, [0, 0.3, -0.18], [0.07, 0.14, 0.05], [-0.9, 0, 0]),
    part(BOX, '#d8443a', [0, 0.47, 0.12], [0.03, 0.06, 0.08]),
    part(CONE, '#e8a83a', [0, 0.36, 0.22], [0.025, 0.06, 0.025], [Math.PI / 2, 0, 0]),
    part(BOX, '#d8443a', [0, 0.32, 0.19], [0.03, 0.05, 0.02]),
    part(CYL, '#e8a83a', [0.06, 0.05, 0], [0.012, 0.1, 0.012]),
    part(CYL, '#e8a83a', [-0.06, 0.05, 0], [0.012, 0.1, 0.012]),
  ]);
}

/** Chỗ instance dựng sẵn (sức chứa sân gà — R-NONG-13 `GA_MAX`). */
export const FLOCK_MAX = 8;

interface Hen {
  x: number;
  z: number;
  tx: number;
  tz: number;
  rot: number;
  wait: number;
  peck: number;
  /** pha bước (rad) / độ đang đi 0…1 — gà model (V-20261120-133) */
  phase: number;
  walk: number;
}

/**
 * Bầy gà đi lại trong sân [area] (tránh ô [avoid] — chuồng); có thóc → kéo về chỗ thóc mổ. Gà khối tô màu instance;
 * [look] có + có `design/models/ga.glb` → nạp model một lần thay gà khối (V-20261120-133 — lỗi → giữ gà khối).
 */
export class Flock {
  /** gà khối (gỡ khỏi cảnh khi model nạp xong) */
  readonly mesh: THREE.InstancedMesh;
  private model: HenModel | null = null;
  private readonly hens: Hen[] = [];
  private food: { x: number; z: number } | null = null;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly up = new THREE.Vector3(0, 1, 0);
  private readonly side = new THREE.Vector3(1, 0, 0);
  private readonly fwd = new THREE.Vector3(0, 0, 1);
  private readonly pos = new THREE.Vector3();
  private readonly one = new THREE.Vector3(1, 1, 1);
  private readonly t = new THREE.Matrix4();
  private seed = 7;
  /** con thứ i là gà nâu */
  private brown: boolean[] = [];
  private readonly colors: [THREE.Color, THREE.Color];

  constructor(
    private readonly scene: THREE.Scene,
    n: number,
    private readonly area: Rect,
    private readonly avoid: Rect,
    private readonly y: number,
    colors: [string, string],
    private readonly look: ChickenModel | null = null,
  ) {
    const cap = Math.max(FLOCK_MAX, n);
    this.colors = [new THREE.Color(colors[0]), new THREE.Color(colors[1])];
    this.mesh = new THREE.InstancedMesh(chickenGeometry(), vertexLambert(), cap);
    markDynamic(this.mesh);
    scene.add(this.mesh);
    this.setFlock(Array.from({ length: n }, (_, i) => i % 2 === 1)); // sẵn có: con lẻ (thứ 2, 4…) gà nâu
    const url = look ? staticModelUrl('ga') : null;
    if (look && url)
      loadStaticModel(url)
        .then((g) => this.useModel(buildHenModel(g, look.height, cap), look))
        .catch((e: unknown) => console.warn('ga.glb nạp lỗi — giữ gà khối', e));
  }

  /** Đặt bầy: [brown] từng con theo thứ tự (`true` = gà nâu); thêm con → con mới hiện ở chỗ ngẫu nhiên trong sân, bớt → bỏ con cuối. */
  setFlock(brown: readonly boolean[]): void {
    const n = Math.min(brown.length, this.mesh.instanceMatrix.count);
    while (this.hens.length < n) {
      const p = this.pick();
      this.hens.push({ ...p, tx: p.x, tz: p.z, rot: this.rand() * 6.28, wait: this.rand() * 2, peck: 0, phase: this.rand() * 6.28, walk: 0 });
    }
    this.hens.length = n;
    this.brown = brown.slice(0, n);
    this.mesh.count = n;
    for (let i = 0; i < n; i++) this.mesh.setColorAt(i, this.colors[this.brown[i] ? 1 : 0]);
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    if (this.model && this.look) this.tintModel(this.model, this.look);
    this.update(0);
  }

  private tintModel(hm: HenModel, look: ChickenModel): void {
    const brown = new THREE.Color(look.brown);
    for (let i = 0; i < this.hens.length; i++) (this.brown[i] ? brown : this.one).toArray(hm.tint.array, i * 3);
    hm.tint.needsUpdate = true;
    for (const im of hm.meshes) im.count = this.hens.length;
  }

  /** Thay gà khối bằng model; gà nâu nhuộm màu `look.brown`. */
  private useModel(hm: HenModel, look: ChickenModel): void {
    this.tintModel(hm, look);
    for (const im of hm.meshes) {
      markDynamic(im);
      this.scene.add(im);
    }
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    this.model = hm;
    this.update(0);
  }

  private rand(): number {
    this.seed = (this.seed * 16807) % 2147483647;
    return this.seed / 2147483647;
  }

  private pick(): { x: number; z: number } {
    for (let t = 0; t < 20; t++) {
      const x = this.area.x0 + 0.5 + this.rand() * (this.area.x1 - this.area.x0 - 1);
      const z = this.area.z0 + 0.5 + this.rand() * (this.area.z1 - this.area.z0 - 1);
      const a = this.avoid;
      if (!(x > a.x0 - 0.3 && x < a.x1 + 0.3 && z > a.z0 - 0.3 && z < a.z1 + 0.3)) return { x, z };
    }
    return { x: (this.area.x0 + this.area.x1) / 2, z: this.area.z1 - 1 };
  }

  /** Chỗ đứng từng con (cùng thứ tự đàn) — thẻ con (R-NONG-15). */
  spots(): readonly { x: number; z: number }[] {
    return this.hens;
  }

  /** Có thóc rải ở [at] (`null` = hết thóc). */
  setFood(at: { x: number; z: number } | null): void {
    this.food = at;
  }

  update(dt: number): void {
    const hm = this.model;
    const look = this.look;
    this.hens.forEach((h, i) => {
      const dx = h.tx - h.x;
      const dz = h.tz - h.z;
      const d = Math.hypot(dx, dz);
      const moving = d > 0.05;
      if (moving) {
        const step = Math.min(d, dt * 0.7);
        h.x += (dx / d) * step;
        h.z += (dz / d) * step;
        h.rot = Math.atan2(dx, dz);
        h.peck = 0;
      } else if ((h.wait -= dt) <= 0) {
        // tới đích: đứng mổ một lúc rồi đi chỗ khác (có thóc → quanh đống thóc)
        h.wait = 1.5 + this.rand() * 3;
        const f = this.food;
        const p = f ? { x: f.x + (this.rand() - 0.5) * 1.4, z: f.z + (this.rand() - 0.5) * 1.0 } : this.pick();
        h.tx = p.x;
        h.tz = p.z;
      } else h.peck += dt;
      if (hm && look) {
        // gà model: nhấp nhô + lắc theo bước, cúi mổ quanh mũi chân, chân bước trong shader
        h.walk = Math.min(1, Math.max(0, h.walk + (moving ? dt : -dt) * 6));
        if (h.walk > 0) h.phase += dt * 14;
        const pose = henPose(h.phase, h.walk, h.peck, look);
        const pivot = 0.15 * look.height;
        this.q.setFromAxisAngle(this.up, h.rot);
        this.m.compose(this.pos.set(h.x, this.y + pose.lift, h.z), this.q, this.one);
        this.m.multiply(this.t.makeTranslation(0, 0, pivot));
        this.m.multiply(this.t.makeRotationAxis(this.side, pose.pitch));
        this.m.multiply(this.t.makeTranslation(0, 0, -pivot));
        this.m.multiply(this.t.makeRotationAxis(this.fwd, pose.roll));
        for (const im of hm.meshes) im.setMatrixAt(i, this.m);
        hm.step.setX(i, pose.leg);
        return;
      }
      const bob = h.peck > 0 ? Math.max(0, Math.sin(h.peck * 9)) * 0.35 : 0;
      this.q.setFromAxisAngle(this.up, h.rot);
      const tilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), bob);
      this.m.compose(new THREE.Vector3(h.x, this.y, h.z), this.q.clone().multiply(tilt), new THREE.Vector3(1, 1, 1));
      this.mesh.setMatrixAt(i, this.m);
    });
    if (hm) {
      for (const im of hm.meshes) im.instanceMatrix.needsUpdate = true;
      hm.step.needsUpdate = true;
    } else this.mesh.instanceMatrix.needsUpdate = true;
  }
}
