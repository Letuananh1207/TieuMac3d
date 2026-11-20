/**
 * Đồ câu ở ao cá (R-NONG-3 — chỉ hình, V-117 / V-123): dây câu võng mềm từ đầu cần xuống phao, phao đỏ trắng nhấp nhẹ / chìm.
 * Một hay nhiều chỗ câu (`Rig`): bến gỗ — một chỗ, cần tre cầm tay chỉ hiện khi câu (`handRod`), dây + phao ẩn lúc nghỉ;
 * đệm ngồi câu (V-123) — mỗi đệm một cần cắm sẵn (dựng ở `aoCa.ts`), dây thõng + phao nằm yên trên nước cả lúc nghỉ, chỗ đang
 * câu thì phao nhấp / chìm. Mọi phao 1 InstancedMesh, mọi dây 1 LineSegments → 2 draw call bất kể số chỗ. Gợn tròn quanh phao
 * vẽ trong shader nước (`aoCaNuoc.ts`) qua `ripple` — không thêm hình. `off` · `float` nhấp nhẹ, gợn nhỏ · `bite` chìm, gợn to.
 */
import * as THREE from 'three';
import { markDynamic } from './merge';
import { joinParts, part, vertexLambert } from './nongVat';

const SPHERE = new THREE.SphereGeometry(1, 12, 8);
const HALF_TOP = new THREE.SphereGeometry(1, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2);
const HALF_BOTTOM = new THREE.SphereGeometry(1, 12, 5, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 6);
const LINE_SEG = 14;

/** Cần tre dọc trục y (gốc y = 0 → ngọn y = len), thon dần, đốt tối mỗi ~0,35 m. Có chỉ số, màu đỉnh. */
export function rodGeometry(len: number, base = 0.024): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [new THREE.CylinderGeometry(0.011, base, len, 6).translate(0, len / 2, 0)];
  const out = [part(parts[0], '#d9bc6a', [0, 0, 0])];
  parts[0].dispose();
  for (let y = 0.3; y < len - 0.1; y += 0.36) {
    const r = base - ((base - 0.011) * y) / len + 0.004;
    out.push(part(CYL, '#9a7a3a', [0, y, 0], [r, 0.025, r]));
  }
  return joinParts(out);
}

/** Một chỗ câu: đầu cần (dây treo từ đây) + chỗ phao nổi trên mặt nước. */
export interface Rig {
  tip: THREE.Vector3;
  at: THREE.Vector3;
}

/** Cần tre cầm tay từ người đứng ở [stand] chĩa ra phía phao [at], ngọn cao ≈ 2 m (bến gỗ — chỉ hiện khi câu). */
export function handRod(stand: THREE.Vector3, at: THREE.Vector3): { mesh: THREE.Mesh; tip: THREE.Vector3 } {
  const dir = new THREE.Vector3().subVectors(at, stand).setY(0).normalize();
  const side = new THREE.Vector3(-dir.z, 0, dir.x);
  const hand = stand.clone().addScaledVector(dir, 0.3).addScaledVector(side, 0.18).setY(stand.y + 0.85);
  const tip = hand.clone().addScaledVector(dir, 1.9).setY(stand.y + 2.0);
  const mesh = new THREE.Mesh(rodGeometry(hand.distanceTo(tip)), vertexLambert());
  mesh.position.copy(hand);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tip.clone().sub(hand).normalize());
  return { mesh, tip };
}

/** Cần + dây + phao của chỗ [i] có hiện không (V-125): `onCast` = chỉ chỗ đang câu; không thì theo `idle` (hiện sẵn) hoặc đang câu. */
export function rigShown(state: 'off' | 'float' | 'bite', seat: number, i: number, idle: boolean, onCast: boolean): boolean {
  if (onCast) return state !== 'off' && i === seat;
  return idle || state !== 'off';
}

export class Bobber {
  private readonly floats: THREE.InstancedMesh;
  private readonly lines: THREE.LineSegments;
  private state: 'off' | 'float' | 'bite' = 'off';
  private seat = 0;
  private t = 0;
  private idleT = 0;
  private readonly p = new THREE.Vector3();
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new THREE.Euler();
  private readonly one = new THREE.Vector3(1, 1, 1);

  /**
   * [ripple] = ô uniform gợn của nước (x, z, mạnh, tốc độ lan) — phao đang câu ghi vào mỗi khung. [idle] = dây + phao hiện cả
   * lúc không câu (đệm ngồi câu); [rods] (V-125) = cần của từng chỗ, chỉ cần của chỗ đang câu hiện, và dây + phao các chỗ khác cũng
   * ẩn (đi kèm `idle: false`); [hand] = vật chỉ hiện khi đang câu (cần cầm tay ở bến). [scale] = cỡ phao (1 = ∅ 0,22 m).
   */
  constructor(
    scene: THREE.Scene,
    private readonly rigs: Rig[],
    private readonly ripple: THREE.Vector4,
    private readonly opts: { idle: boolean; hand?: THREE.Object3D; scale?: number; rods?: THREE.Object3D[] } = { idle: false },
  ) {
    const k = opts.scale ?? 1;
    this.floats = new THREE.InstancedMesh(
      joinParts([
        part(HALF_TOP, '#d8443a', [0, 0, 0], [0.11 * k, 0.1 * k, 0.11 * k]),
        part(HALF_BOTTOM, '#f6f2ea', [0, 0, 0], [0.11 * k, 0.08 * k, 0.11 * k]),
        part(SPHERE, '#f6f2ea', [0, 0.1 * k, 0], [0.035 * k, 0.022 * k, 0.035 * k]),
        part(CYL, '#d8443a', [0, 0.17 * k, 0], [0.013 * k, 0.13 * k, 0.013 * k]),
      ]),
      vertexLambert(),
      Math.max(1, rigs.length),
    );
    this.floats.frustumCulled = false; // phao đổi chỗ mỗi khung
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(rigs.length * LINE_SEG * 2 * 3), 3));
    this.lines = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: '#efe6cf' }));
    this.lines.frustumCulled = false; // điểm dây đổi mỗi khung
    const objs: THREE.Object3D[] = [this.floats, this.lines];
    if (opts.hand) objs.push(opts.hand);
    if (opts.rods) objs.push(...opts.rods);
    for (const o of objs) {
      markDynamic(o);
      scene.add(o);
    }
    this.show();
    if (opts.idle) this.update(0);
  }

  private show(): void {
    const on = this.state !== 'off';
    this.floats.visible = this.lines.visible = on || this.opts.idle;
    if (this.opts.hand) this.opts.hand.visible = on;
    this.opts.rods?.forEach((r, i) => (r.visible = rigShown(this.state, this.seat, i, false, true)));
  }

  /** Đổi trạng thái; [seat] = chỗ câu (chỉ số `rigs`) — phao chỗ đó nhấp / chìm. */
  set(state: 'off' | 'float' | 'bite', seat = this.seat): void {
    if (state === this.state && seat === this.seat) return;
    this.state = state;
    this.seat = Math.min(Math.max(0, seat), this.rigs.length - 1);
    this.t = 0;
    this.show();
    if (this.opts.rods && state !== 'off') this.update(0); // ẩn phao / dây các chỗ khác ngay
    if (state === 'off') this.ripple.z = 0;
  }

  /** Phao đang thả (cá kéo về gần). */
  get active(): boolean {
    return this.state !== 'off';
  }

  /** Chỗ phao đang câu. */
  get at(): THREE.Vector3 {
    return this.rigs[this.seat].at;
  }

  update(dt: number): void {
    if (!this.floats.visible) return;
    this.t += dt;
    this.idleT += dt;
    const pos = this.lines.geometry.getAttribute('position') as THREE.BufferAttribute;
    this.rigs.forEach((rig, i) => {
      const live = this.state !== 'off' && i === this.seat;
      const base = i * LINE_SEG * 2;
      if (this.opts.rods && !live) {
        // chỗ không câu: cần / dây / phao ẩn (phao cỡ 0, dây dồn một điểm)
        this.floats.setMatrixAt(i, this.m.makeScale(0, 0, 0));
        for (let v = 0; v < LINE_SEG * 2; v++) pos.setXYZ(base + v, 0, 0, 0);
        return;
      }
      const bite = live && this.state === 'bite';
      const sink = bite ? Math.min(1, this.t * 6) * 0.12 : 0;
      // đang câu: nhấp rõ (chìm khi cá cắn); nghỉ: dập dềnh rất khẽ, lệch pha từng chỗ
      const y = live
        ? rig.at.y + Math.sin(this.t * (bite ? 14 : 2.6)) * (bite ? 0.03 : 0.012) - sink
        : rig.at.y + Math.sin(this.idleT * 1.3 + i * 1.7) * 0.006;
      const tilt = Math.sin((live ? this.t : this.idleT) * 1.7 + i) * (live ? 0.08 : 0.04);
      this.m.compose(this.p.set(rig.at.x, y, rig.at.z), this.q.setFromEuler(this.e.set(0, 0, tilt)), this.one);
      this.floats.setMatrixAt(i, this.m);
      if (live) this.ripple.set(rig.at.x, rig.at.z, bite ? 1 : 0.7, bite ? 9 : 3);
      // dây võng: nối thẳng đầu cần → đỉnh phao, trừ võng parabol (sâu ≈ 7 % độ dài; nghỉ thõng hơn), chạm phao gần thẳng đứng
      const k = this.opts.scale ?? 1;
      const end = this.p.set(rig.at.x, y + 0.2 * k, rig.at.z);
      const sag = rig.tip.distanceTo(end) * (bite ? 0.03 : live ? 0.07 : 0.1);
      let px = rig.tip.x;
      let py = rig.tip.y;
      let pz = rig.tip.z;
      for (let s = 1; s <= LINE_SEG; s++) {
        const u = s / LINE_SEG;
        const w = Math.sin((u * Math.PI) / 2);
        const x = rig.tip.x + (end.x - rig.tip.x) * w;
        const z = rig.tip.z + (end.z - rig.tip.z) * w;
        const yy = rig.tip.y + (end.y - rig.tip.y) * u - sag * 4 * u * (1 - u);
        pos.setXYZ(base + (s - 1) * 2, px, py, pz);
        pos.setXYZ(base + (s - 1) * 2 + 1, x, yy, z);
        px = x;
        py = yy;
        pz = z;
      }
    });
    this.floats.instanceMatrix.needsUpdate = true;
    pos.needsUpdate = true;
  }
}
