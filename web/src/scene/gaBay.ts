/**
 * Bầy gà sân chuồng gà (V-114 — R-NONG-1, R-NONG-2): gà khối tô màu instance; có `farm.coop.chickenModel` + `ga.glb` → model
 * Tripo dùng chung cho cả bầy (V-20261120-133 — `gaModel.ts`, dáng `gaDang.ts`). Số con + màu từng con đổi được lúc chạy
 * (`setFlock` — gà mua thả từ Kho nông trại, R-NONG-13): dựng sẵn [FLOCK_MAX] chỗ instance, chỉ vẽ `count` con đầu.
 * V-196 (R-NONG-18/19): có `farm.roam` → ban ngày ra bãi cỏ qua cửa sân, chiều về (`raChuong.ts`); vuốt ve → đứng chờ, nhảy vui.
 */
import * as THREE from 'three';
import { henPose } from './gaDang';
import { buildHenModel, type HenModel } from './gaModel';
import { markDynamic } from './merge';
import type { ChickenModel } from './nongSpec';
import { BOX, CONE, CYL, joinParts, part, SPHERE, vertexLambert, type Rect } from './nongVat';
import { loadStaticModel, staticModelUrl } from './staticModel';
import { newRoamer, nextTarget, onRoute, stepRoamer, veLai, type Lead, type RoamPlan, type Roamer } from './raChuong';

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
  /** ngày ra / đêm về (V-196); `null` = luôn trong sân */
  ro: Roamer | null;
  /** giây đứng chờ (vuốt ve) / nhảy vui */
  hold: number;
  joy: number;
  /** đang được dắt đi dạo (R-NONG-20): đích + tốc độ do người dắt đặt mỗi khung; `null` = đi theo đàn */
  lead: Lead | null;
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
  private hour: number | null = null;

  constructor(
    private readonly scene: THREE.Scene,
    n: number,
    private readonly area: Rect,
    private readonly avoid: Rect,
    private readonly y: number,
    colors: [string, string],
    private readonly look: ChickenModel | null = null,
    private readonly plan: RoamPlan | null = null,
  ) {
    const cap = Math.max(FLOCK_MAX, n);
    this.colors = [new THREE.Color(colors[0]), new THREE.Color(colors[1])];
    this.mesh = new THREE.InstancedMesh(chickenGeometry(), vertexLambert(), cap);
    this.mesh.frustumCulled = false; // gà ra bãi cỏ ban ngày (V-196) — khối bao instance tính một lần sẽ cắt nhầm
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
      const ro = this.plan ? newRoamer(this.plan, 'ga', false, this.hens.length, () => this.rand()) : null;
      const hen: Hen = { ...p, tx: p.x, tz: p.z, rot: this.rand() * 6.28, wait: this.rand() * 2, peck: 0, phase: this.rand() * 6.28, walk: 0, ro, hold: 0, joy: 0, lead: null };
      this.hens.push(hen);
      if (ro && this.hour !== null) this.roam(hen, true); // gà mới thả ban ngày → ra bãi luôn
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

  /** Giờ VN (ngày ra, đêm về — R-NONG-18); lần đầu đặt thẳng chỗ đúng giờ. */
  setHour(h: number): void {
    const first = this.hour === null;
    this.hour = h;
    for (const hen of this.hens) this.roam(hen, first);
  }

  private roam(h: Hen, jump: boolean): void {
    if (!h.ro || !this.plan || this.hour === null) return;
    const r = stepRoamer(h.ro, this.plan, this.hour, () => this.rand(), () => this.pick(), jump);
    if (!r.changed) return;
    if (r.at) [h.x, h.z, h.tx, h.tz] = [r.at.x, r.at.z, r.at.x, r.at.z];
    else ({ x: h.tx, z: h.tz } = nextTarget(h.ro, () => this.rand(), () => this.pick()));
  }

  /** Đứng yên [sec] giây quay về (fx, fz) — người chơi tới vuốt ve (R-NONG-19). */
  hold(i: number, sec: number, fx: number, fz: number): void {
    const h = this.hens[i];
    if (!h) return;
    h.hold = sec;
    h.rot = Math.atan2(fx - h.x, fz - h.z);
  }

  /**
   * Dắt đi dạo (R-NONG-20): [to] = đích + tốc độ khung này (con rời đàn, không ra / về theo giờ); [snap] = đặt thẳng tới đích;
   * `null` = thôi dắt → đi về bãi / chuồng theo giờ ([veLai]).
   */
  lead(i: number, to: Lead | null, snap = false): void {
    const h = this.hens[i];
    if (!h) return;
    if (to) {
      h.lead = to;
      if (snap) [h.x, h.z] = [to.x, to.z];
      return;
    }
    if (!h.lead) return;
    h.lead = null;
    h.wait = 0;
    if (h.ro && this.plan) {
      veLai(h.ro, this.plan, this.hour, () => this.rand(), () => this.pick());
      ({ x: h.tx, z: h.tz } = nextTarget(h.ro, () => this.rand(), () => this.pick()));
    } else ({ x: h.tx, z: h.tz } = this.pick());
  }

  /** Vui: nhảy nhẹ 2 lần (R-NONG-19). */
  cheer(i: number): void {
    const h = this.hens[i];
    if (h) [h.joy, h.hold] = [0.9, Math.max(h.hold, 1)];
  }

  /** Có thóc rải ở [at] (`null` = hết thóc). */
  setFood(at: { x: number; z: number } | null): void {
    this.food = at;
  }

  update(dt: number): void {
    const hm = this.model;
    const look = this.look;
    this.hens.forEach((h, i) => {
      if (h.lead) [h.tx, h.tz] = [h.lead.x, h.lead.z];
      else if (dt > 0 && h.ro) this.roam(h, false);
      const dx = h.tx - h.x;
      const dz = h.tz - h.z;
      const d = Math.hypot(dx, dz);
      const moving = h.hold <= 0 && d > 0.05;
      h.joy = Math.max(0, h.joy - dt);
      const hop = Math.abs(Math.sin(h.joy * Math.PI * 2.2)) * 0.12 * Math.min(1, h.joy * 3);
      if (h.hold > 0) {
        h.hold -= dt;
        h.peck = 0;
      } else if (moving) {
        const step = Math.min(d, dt * (h.lead?.speed || 0.7));
        h.x += (dx / d) * step;
        h.z += (dz / d) * step;
        h.rot = Math.atan2(dx, dz);
        h.peck = 0;
      } else if (h.lead) {
        h.peck = 0; // đang theo người: đứng chờ, không mổ / đi chỗ khác
      } else if (h.ro && onRoute(h.ro)) {
        ({ x: h.tx, z: h.tz } = nextTarget(h.ro, () => this.rand(), () => this.pick())); // điểm rẽ trên đường ra / về: đi tiếp
      } else if ((h.wait -= dt) <= 0) {
        // tới đích: đứng mổ một lúc rồi đi chỗ khác (có thóc + đang trong sân → quanh đống thóc; ngoài bãi → điểm khác trong bãi)
        h.wait = 1.5 + this.rand() * 3;
        const f = h.ro?.out ? null : this.food;
        const p = f ? { x: f.x + (this.rand() - 0.5) * 1.4, z: f.z + (this.rand() - 0.5) * 1.0 } : h.ro ? nextTarget(h.ro, () => this.rand(), () => this.pick()) : this.pick();
        h.tx = p.x;
        h.tz = p.z;
      } else h.peck += dt;
      if (hm && look) {
        // gà model: nhấp nhô + lắc theo bước, cúi mổ quanh mũi chân, chân bước trong shader
        h.walk = Math.min(1, Math.max(0, h.walk + (moving ? dt : -dt) * 6));
        if (h.walk > 0) h.phase += dt * 14 * Math.min(2.5, Math.max(1, (h.lead?.speed ?? 0) / 0.7)); // bị bỏ xa: bước nhanh hơn
        const pose = henPose(h.phase, h.walk, h.peck, look);
        const pivot = 0.15 * look.height;
        this.q.setFromAxisAngle(this.up, h.rot);
        this.m.compose(this.pos.set(h.x, this.y + pose.lift + hop, h.z), this.q, this.one);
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
      this.m.compose(new THREE.Vector3(h.x, this.y + hop, h.z), this.q.clone().multiply(tilt), new THREE.Vector3(1, 1, 1));
      this.mesh.setMatrixAt(i, this.m);
    });
    if (hm) {
      for (const im of hm.meshes) im.instanceMatrix.needsUpdate = true;
      hm.step.needsUpdate = true;
    } else this.mesh.instanceMatrix.needsUpdate = true;
  }
}
