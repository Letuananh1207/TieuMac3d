/**
 * Đàn vịt · ngỗng · thỏ trong cảnh nông trại (V-196 — R-NONG-17/18/19): mỗi loài một InstancedMesh khối tạm (`thuHinh.ts`, +1 draw
 * call / loài dù bao nhiêu con). Đêm: vịt / ngỗng đi lại trong sân gà (tránh chòi), thỏ trong ô bò đứng ở chuồng bò; ngày (có
 * `farm.roam`): ra bãi cỏ qua cửa chuồng, vịt / ngỗng xuống ao bơi (nổi trên mặt nước, thỉnh thoảng ngụp đầu) — `raChuong.ts`.
 * Đi: vịt / ngỗng lạch bạch (lắc thân), thỏ nhảy cóc. Vuốt ve: đứng chờ ([hold]) rồi nhảy nhẹ 2 lần ([cheer]).
 */
import * as THREE from 'three';
import { THU, type Thu } from '../zones/nongLoai';
import { markDynamic } from './merge';
import { vertexLambert, type Rect } from './nongVat';
import { inPond, newRoamer, nextTarget, onRoute, stepRoamer, type RoamPlan, type Roamer, type XZ } from './raChuong';
import { THU_HEIGHT, thuGeometry } from './thuHinh';

/** Chỗ instance dựng sẵn = sức chứa loài (R-NONG-17 `THU_MAX`). */
const CAP: Readonly<Record<Thu, number>> = { vit: 6, ngong: 3, tho: 4 };
/** Tốc độ đi (m/s). */
const SPEED: Readonly<Record<Thu, number>> = { vit: 0.55, ngong: 0.5, tho: 0.85 };

interface Beast {
  x: number;
  z: number;
  tx: number;
  tz: number;
  rot: number;
  wait: number;
  phase: number;
  walk: number;
  /** giây còn đứng chờ (vuốt ve) / nhảy vui / ngụp đầu */
  hold: number;
  joy: number;
  dip: number;
  ro: Roamer | null;
}

export interface ThuHome {
  /** sân gà (vịt / ngỗng) + ô chòi tránh */
  coop: Rect;
  avoid: Rect;
  /** ô thỏ đứng trong chuồng bò */
  pen: Rect;
  /** y nền, y mặt nước ao */
  y: number;
  waterY: number;
  pond: { x: number; z: number; r: number };
}

export class ThuDan {
  private readonly mesh = {} as Record<Thu, THREE.InstancedMesh>;
  private readonly herd: Record<Thu, Beast[]> = { vit: [], ngong: [], tho: [] };
  private seed = 13;
  private hour: number | null = null;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler(0, 0, 0, 'YXZ');
  private readonly p = new THREE.Vector3();
  private readonly s = new THREE.Vector3(1, 1, 1);

  constructor(
    scene: THREE.Scene,
    private readonly home: ThuHome,
    private readonly plan: RoamPlan | null,
  ) {
    for (const k of THU) {
      const im = new THREE.InstancedMesh(thuGeometry(k), vertexLambert(), CAP[k]);
      im.count = 0;
      im.frustumCulled = false; // con đi khắp nông trại — khối bao instance tính lúc 0 con sẽ cắt nhầm
      markDynamic(im);
      scene.add(im);
      this.mesh[k] = im;
    }
  }

  private rand(): number {
    this.seed = (this.seed * 16807) % 2147483647;
    return this.seed / 2147483647;
  }

  /** Điểm trong chuồng của loài (vịt / ngỗng: sân gà trừ chòi; thỏ: ô chuồng bò). */
  private pickHome(k: Thu): XZ {
    const r = k === 'tho' ? this.home.pen : this.home.coop;
    const pad = k === 'tho' ? 0 : 0.5;
    for (let t = 0; t < 20; t++) {
      const x = r.x0 + pad + this.rand() * (r.x1 - r.x0 - 2 * pad);
      const z = r.z0 + pad + this.rand() * (r.z1 - r.z0 - 2 * pad);
      const a = this.home.avoid;
      if (k === 'tho' || !(x > a.x0 - 0.3 && x < a.x1 + 0.3 && z > a.z0 - 0.3 && z < a.z1 + 0.3)) return { x, z };
    }
    return { x: (r.x0 + r.x1) / 2, z: r.z1 - 0.8 };
  }

  /** Số con từng loài (R-NONG-13 — thả từ kho hiện ngay ở chuồng). */
  setCounts(n: Partial<Record<Thu, number>>): void {
    for (const k of THU) {
      const herd = this.herd[k];
      const want = Math.min(CAP[k], n[k] ?? 0);
      while (herd.length < want) {
        const at = this.pickHome(k);
        const i = herd.length;
        const ro = this.plan ? newRoamer(this.plan, k === 'tho' ? 'bo' : 'ga', k !== 'tho', i + (k === 'ngong' ? 1 : 0), () => this.rand()) : null;
        herd.push({ ...at, tx: at.x, tz: at.z, rot: this.rand() * 6.28, wait: this.rand() * 2, phase: 0, walk: 0, hold: 0, joy: 0, dip: 0, ro });
        if (ro && this.hour !== null) this.roam(k, herd[i], true); // con mới thả ban ngày → ra bãi luôn
      }
      herd.length = want;
      this.mesh[k].count = want;
    }
    this.update(0);
  }

  /** Giờ VN (ngày ra, đêm về — R-NGAY-1); lần đầu đặt thẳng chỗ đúng giờ. */
  setHour(h: number): void {
    const first = this.hour === null;
    this.hour = h;
    for (const k of THU) for (const b of this.herd[k]) this.roam(k, b, first);
  }

  private roam(k: Thu, b: Beast, jump: boolean): void {
    if (!b.ro || !this.plan || this.hour === null) return;
    const r = stepRoamer(b.ro, this.plan, this.hour, () => this.rand(), () => this.pickHome(k), jump);
    if (!r.changed) return;
    if (r.at) [b.x, b.z, b.tx, b.tz] = [r.at.x, r.at.z, r.at.x, r.at.z];
    else this.retarget(k, b);
  }

  private retarget(k: Thu, b: Beast): void {
    const t = b.ro ? nextTarget(b.ro, () => this.rand(), () => this.pickHome(k)) : this.pickHome(k);
    b.tx = t.x;
    b.tz = t.z;
  }

  /** Chỗ đứng từng con loài [k] (thẻ con, vuốt ve). */
  spots(k: Thu): readonly XZ[] {
    return this.herd[k];
  }

  /** Mặt đất / mặt nước dưới con (m) — neo thẻ / tim. */
  baseY(k: Thu, i: number): number {
    const b = this.herd[k][i];
    return b && this.swimming(b) ? this.home.waterY : this.home.y;
  }

  private swimming(b: Beast): boolean {
    return !!this.plan && inPond(this.plan, this.home.pond, b.x, b.z);
  }

  /** Đứng yên [sec] giây, quay về phía (fx, fz) — người chơi đi tới vuốt ve (R-NONG-19). */
  hold(k: Thu, i: number, sec: number, fx: number, fz: number): void {
    const b = this.herd[k][i];
    if (!b) return;
    b.hold = sec;
    b.rot = Math.atan2(fx - b.x, fz - b.z);
  }

  /** Vui: nhảy nhẹ 2 lần (R-NONG-19). */
  cheer(k: Thu, i: number): void {
    const b = this.herd[k][i];
    if (b) [b.joy, b.hold] = [0.9, Math.max(b.hold, 1)];
  }

  update(dt: number): void {
    for (const k of THU) {
      const h = THU_HEIGHT[k];
      this.herd[k].forEach((b, i) => {
        if (dt > 0 && b.ro && this.hour !== null) this.roam(k, b, false);
        const dx = b.tx - b.x;
        const dz = b.tz - b.z;
        const d = Math.hypot(dx, dz);
        const moving = b.hold <= 0 && d > 0.05;
        if (b.hold > 0) b.hold -= dt;
        else if (moving) {
          const step = Math.min(d, dt * SPEED[k]);
          b.x += (dx / d) * step;
          b.z += (dz / d) * step;
          b.rot = Math.atan2(dx, dz);
        } else if (b.ro && onRoute(b.ro)) this.retarget(k, b);
        else if ((b.wait -= dt) <= 0) {
          b.wait = 2 + this.rand() * 4;
          this.retarget(k, b);
          if (k !== 'tho' && this.swimming(b) && this.rand() < 0.5) b.dip = 1.2; // ngụp đầu
        }
        b.walk = Math.min(1, Math.max(0, b.walk + (moving ? dt : -dt) * 5));
        if (b.walk > 0) b.phase += dt * (k === 'tho' ? 11 : 12);
        b.dip = Math.max(0, b.dip - dt);
        b.joy = Math.max(0, b.joy - dt);
        const swim = k !== 'tho' && this.swimming(b);
        const sn = Math.sin(b.phase);
        // thỏ nhảy cóc · vịt / ngỗng lạch bạch (bơi: trôi êm, nửa thân dưới nước)
        let lift = k === 'tho' ? Math.abs(sn) * 0.09 * b.walk : swim ? -0.3 * h + Math.sin(b.phase * 0.25) * 0.008 : Math.abs(sn) * 0.012 * b.walk;
        lift += Math.abs(Math.sin(b.joy * Math.PI * 2.2)) * 0.12 * Math.min(1, b.joy * 3);
        const roll = k === 'tho' || swim ? 0 : sn * 0.14 * b.walk;
        const pitch = (k === 'tho' ? -sn * 0.18 * b.walk : 0) + Math.sin(Math.min(1, b.dip) * Math.PI) * 0.9;
        this.e.set(pitch, b.rot, roll);
        this.q.setFromEuler(this.e);
        this.m.compose(this.p.set(b.x, (swim ? this.home.waterY : this.home.y) + lift, b.z), this.q, this.s);
        this.mesh[k].setMatrixAt(i, this.m);
      });
      this.mesh[k].instanceMatrix.needsUpdate = true;
    }
  }
}
