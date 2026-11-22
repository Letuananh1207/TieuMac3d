/**
 * Vật động của nông trại (V-114 — R-NONG-1…6; gà: `gaBay.ts`): bò con (một khối màu đỉnh, có `bo-con.glb`
 * thì thay bằng model), thóc rải, trứng trong ổ, cỏ trong máng, xô sữa, lá / quả giàn (đồ câu: `aoCaCau.ts`). Mỗi thứ một lưới tô
 * màu theo đỉnh → ít draw call. Không biết luật — `nongTrai.ts` (ghép ở gốc) bật / tắt theo trạng thái.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { markDynamic, mergeVertexColors } from './merge';
import { bakeTransforms, loadStaticModel, staticModelUrl } from './staticModel';
import { cowPose, newCow, stepCow, walkStraight, type CowInput, type CowYard } from './boConDi';
import { newRoamer, onRoute, pointIn, stepRoamer, veLai, type Lead, type RoamPlan, type XZ } from './raChuong';
import { legAttribute, legRig } from './boConChan';
import type { CowRoam } from './nongSpec';

/** Một mảnh: hình + màu + vị trí / xoay / co. */
export function part(geo: THREE.BufferGeometry, color: THREE.ColorRepresentation, pos: [number, number, number], scale: [number, number, number] = [1, 1, 1], rot: [number, number, number] = [0, 0, 0]): THREE.BufferGeometry {
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...scale));
  const out = geo.clone().applyMatrix4(m);
  out.deleteAttribute('uv');
  const c = new THREE.Color(color);
  const n = out.getAttribute('position').count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.toArray(arr, i * 3);
  out.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return out;
}

/** Gộp các mảnh (cùng có chỉ số) thành một hình tô màu đỉnh. */
export function joinParts(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const merged = mergeGeometries(parts);
  if (!merged) throw new Error('nongVat: gộp mảnh lỗi');
  for (const p of parts) p.dispose();
  return merged;
}

export const vertexLambert = (): THREE.MeshLambertMaterial => new THREE.MeshLambertMaterial({ vertexColors: true });

export const SPHERE = new THREE.SphereGeometry(1, 10, 8);
export const BOX = new THREE.BoxGeometry(1, 1, 1);
export const CONE = new THREE.ConeGeometry(1, 1, 6);
export const CYL = new THREE.CylinderGeometry(1, 1, 1, 8);
const LEAF = new THREE.IcosahedronGeometry(1, 0);

/** Bò con khối (cao ≈ 1,1 m, nhìn +z). */
function cowGeometry(body: string): THREE.BufferGeometry {
  const leg = (x: number, z: number): THREE.BufferGeometry => part(CYL, body, [x, 0.22, z], [0.08, 0.44, 0.08]);
  return joinParts([
    part(SPHERE, body, [0, 0.62, 0], [0.38, 0.3, 0.55]),
    part(SPHERE, body, [0, 0.82, 0.55], [0.24, 0.22, 0.22]),
    part(SPHERE, '#f2c4b4', [0, 0.74, 0.74], [0.16, 0.11, 0.08]),
    part(SPHERE, '#2a2420', [0.1, 0.88, 0.72], [0.035, 0.035, 0.02]),
    part(SPHERE, '#2a2420', [-0.1, 0.88, 0.72], [0.035, 0.035, 0.02]),
    part(SPHERE, body, [0.24, 0.92, 0.5], [0.1, 0.05, 0.06]),
    part(SPHERE, body, [-0.24, 0.92, 0.5], [0.1, 0.05, 0.06]),
    part(CONE, '#efe6d2', [0.12, 1.04, 0.52], [0.035, 0.1, 0.035]),
    part(CONE, '#efe6d2', [-0.12, 1.04, 0.52], [0.035, 0.1, 0.035]),
    part(CYL, body, [0, 0.62, -0.58], [0.025, 0.4, 0.025], [0.5, 0, 0]),
    leg(0.2, 0.3),
    leg(-0.2, 0.3),
    leg(0.2, -0.3),
    leg(-0.2, -0.3),
  ]);
}

export interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

/** Chiều cao model bò con `bo-con.glb` (m) — lưng ≈ ngực nhân vật 2,1 m. */
export const COW_HEIGHT = 1.2;

/** Chỗ gập cổ bò model (m, hệ bò: mặt +z, chân y 0): đỉnh phía trước `z > NECK_Z` gập quanh (y, z) khi cúi gặm. */
const NECK = { y: 0.62, z: 0.12 };

/** Trọng số gập đầu của một đỉnh (0 = thân / chân sau, 1 = đầu): mềm theo z (cổ → mõm) và theo y (không kéo chân trước). */
export function headWeight(y: number, z: number): number {
  const sm = (a: number, b: number, v: number): number => {
    const k = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return k * k * (3 - 2 * k);
  };
  return sm(0.02, 0.32, z) * sm(0.32, 0.55, y);
}

/** Lưới bò đã đưa về hệ bò → gập đầu theo góc (rad, dương = cúi); chỉ sửa các đỉnh có trọng số. */
function headBender(meshes: THREE.Mesh[]): (angle: number) => void {
  const parts = meshes.map((m) => {
    const pos = m.geometry.getAttribute('position') as THREE.BufferAttribute;
    const idx: number[] = [];
    const w: number[] = [];
    for (let i = 0; i < pos.count; i++) {
      const k = headWeight(pos.getY(i), pos.getZ(i));
      if (k > 0.001) {
        idx.push(i);
        w.push(k);
      }
    }
    const base = new Float32Array(idx.length * 2);
    idx.forEach((i, j) => {
      base[2 * j] = pos.getY(i) - NECK.y;
      base[2 * j + 1] = pos.getZ(i) - NECK.z;
    });
    return { pos, idx, w, base };
  });
  let last = 0;
  return (angle) => {
    if (Math.abs(angle - last) < 0.002) return;
    last = angle;
    for (const { pos, idx, w, base } of parts) {
      for (let j = 0; j < idx.length; j++) {
        const a = angle * w[j];
        const c = Math.cos(a);
        const sn = Math.sin(a);
        const dy = base[2 * j];
        const dz = base[2 * j + 1];
        pos.setY(idx[j], NECK.y + dy * c - dz * sn);
        pos.setZ(idx[j], NECK.z + dy * sn + dz * c);
      }
      pos.needsUpdate = true;
    }
  };
}

/**
 * Chân bò bước (V-20261120-129): gắn thuộc tính `aLeg` (= [dấu pha × trọng số, z khớp hông] — `boConChan.ts`) vào các lưới bò
 * và chèn vào vertex shader phép xoay chân quanh trục ngang tại khớp hông, góc = `swing.value` × `aLeg.x`. Cùng vật liệu,
 * không thêm draw call. Không tìm đủ 4 móng → `null` (chân đứng im).
 */
function legSwinger(meshes: THREE.Mesh[]): { value: number } | null {
  const arrs = meshes.map((m) => m.geometry.getAttribute('position').array as Float32Array);
  const all = new Float32Array(arrs.reduce((t, a) => t + a.length, 0));
  arrs.reduce((at, a) => (all.set(a, at), at + a.length), 0);
  const rig = legRig(all, COW_HEIGHT);
  if (!rig) return null;
  const swing = { value: 0 };
  const hip = { value: rig.hip };
  const done = new Set<THREE.Material>();
  for (const m of meshes) {
    m.geometry.setAttribute('aLeg', new THREE.BufferAttribute(legAttribute(rig, m.geometry.getAttribute('position').array as ArrayLike<number>), 2));
    for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
      if (done.has(mat)) continue;
      done.add(mat);
      mat.customProgramCacheKey = () => 'bo-con-chan';
      mat.onBeforeCompile = (sh) => {
        sh.uniforms.uLegSwing = swing;
        sh.uniforms.uLegHip = hip;
        sh.vertexShader = sh.vertexShader
          .replace('#include <common>', '#include <common>\nattribute vec2 aLeg;\nuniform float uLegSwing;\nuniform float uLegHip;')
          .replace(
            '#include <begin_vertex>',
            `#include <begin_vertex>
            {
              float a = uLegSwing * aLeg.x;
              vec2 d = vec2(transformed.y - uLegHip, transformed.z - aLeg.y);
              float c = cos(a);
              float s = sin(a);
              transformed.y = uLegHip + d.x * c - d.y * s;
              transformed.z = aLeg.y + d.x * s + d.y * c;
            }`,
          );
      };
      mat.needsUpdate = true;
    }
  }
  return swing;
}

/** Bò đi lại (V-20261120-124): số liệu + ô đứng; không có → đứng yên như cũ. */
export interface CowRoamSetup {
  roam: CowRoam;
  yard: CowYard;
  /** ngày ra bãi, đêm về (V-196 — R-NONG-18); thiếu = luôn trong chuồng */
  plan?: RoamPlan | null;
  /** thứ tự bò (chia bãi) */
  idx?: number;
}

/**
 * Bò con: khối tô màu đỉnh; có `design/models/bo-con.glb` (Tripo, V-20261119-118) → nạp model cao `COW_HEIGHT` thay khối.
 * [roam] có → đi lại / gặm / nhìn quanh / ra máng ăn / nhìn người chơi (`boConDi.ts`); không → đứng thở tại chỗ.
 */
export function addCow(
  scene: THREE.Scene,
  x: number,
  y: number,
  z: number,
  rotY: number,
  color: string,
  roam?: CowRoamSetup | null,
  seed0 = 11,
): { root: THREE.Group; update(dt: number, input?: CowInput): void; cheer(): void; lead(to: Lead | null, snap?: boolean): void } {
  const root = new THREE.Group();
  root.position.set(x, y, z);
  root.rotation.y = rotY;
  // khung lắc / nhấp nhô (lắc quanh trục dọc thân, chân không trượt khỏi chỗ)
  const body = new THREE.Group();
  root.add(body);
  const block = new THREE.Mesh(cowGeometry(color), vertexLambert());
  body.add(block);
  markDynamic(root);
  scene.add(root);
  let bend: ((a: number) => void) | null = null;
  let legs: { value: number } | null = null;
  const url = staticModelUrl('bo-con');
  if (url)
    loadStaticModel(url)
      .then((m) => {
        const h = new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3()).y || 1;
        m.scale.setScalar(COW_HEIGHT / h);
        m.rotation.y = Math.PI; // file Tripo nhìn −z; bò khối và hướng `rotY` nhìn +z
        body.remove(block);
        if (roam) {
          // đỉnh về hệ bò (mét, mặt +z) để gập đầu khi cúi gặm
          const wrap = new THREE.Group();
          wrap.add(m);
          for (const mesh of bakeTransforms(wrap)) body.add(mesh);
          const meshes = body.children.filter((o): o is THREE.Mesh => o instanceof THREE.Mesh);
          bend = headBender(meshes);
          if (roam.roam.legSwing) legs = legSwinger(meshes); // chân bước (V-20261120-129)
        } else body.add(m);
      })
      .catch((e: unknown) => console.warn('bo-con.glb nạp lỗi — giữ bò khối', e));
  let t = 0;
  let seed = seed0; // bò thứ hai (R-NONG-13) seed khác → không đi đồng bộ
  const rnd = (): number => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const st = roam ? newCow(x, z, rotY) : null;
  // ngày ra / đêm về (V-196): đi theo đường qua cửa chuồng, ngoài bãi thì ô đứng = bãi cỏ
  const plan = roam?.plan ?? null;
  const ro = plan ? newRoamer(plan, 'bo', false, (roam?.idx ?? 0) + 1, rnd) : null;
  let hourSeen = false;
  let joy = 0;
  const yardOf = (): CowYard => {
    const a = ro?.out ? ro.area : null;
    if (!a || 'r' in a || !roam) return roam!.yard;
    const c = { x: (a.x0 + a.x1) / 2, z: (a.z0 + a.z1) / 2 };
    return { x0: a.x0, z0: a.z0, x1: a.x1, z1: a.z1, eat: c, eatYaw: 0 };
  };
  const home = (): XZ => pointIn(roam!.yard, rnd);
  let leg: XZ | null = null;
  /** dắt đi dạo (R-NONG-20): đích + tốc độ mỗi khung; giờ gần nhất (thôi dắt → về bãi / chuồng theo giờ) */
  let led: Lead | null = null;
  let hourNow: number | null = null;
  return {
    root,
    cheer() {
      joy = 0.9;
    },
    lead(to, snap = false) {
      if (!st) return;
      if (to) {
        led = to;
        if (snap) [st.x, st.z] = [to.x, to.z];
        return;
      }
      if (!led) return;
      led = null;
      leg = null;
      st.act = 'idle';
      st.left = 0;
      if (ro && plan) veLai(ro, plan, hourNow, rnd, home);
    },
    update(dt, input) {
      t += dt;
      joy = Math.max(0, joy - dt);
      const hop = Math.abs(Math.sin(joy * Math.PI * 2.2)) * 0.1 * Math.min(1, joy * 3);
      if (!st || !roam) {
        body.scale.y = 1 + Math.sin(t * 1.6) * 0.012; // thở nhẹ
        body.position.y = hop;
        return;
      }
      const h = input?.hour;
      if (typeof h === 'number') hourNow = h;
      if (ro && plan && typeof h === 'number' && !led) {
        const r = stepRoamer(ro, plan, h, rnd, home, !hourSeen);
        hourSeen = true;
        if (r.at) [st.x, st.z] = [r.at.x, r.at.z];
        if (r.changed) leg = null;
      }
      const dtc = Math.min(dt, 0.1);
      if (led) {
        // đang theo người: quay rồi bước tới đích với tốc độ người dắt đặt; tới nơi → đứng, chân về nghỉ
        if (walkStraight(st, led.x, led.z, roam.roam, dtc, led.speed)) st.legAmp = Math.max(0, st.legAmp - dtc * 3);
      } else if (ro && (leg || onRoute(ro))) {
        leg ??= ro.route.shift() ?? null;
        if (leg && walkStraight(st, leg.x, leg.z, roam.roam, dtc)) {
          leg = null;
          if (!onRoute(ro)) st.act = 'idle';
        }
      } else stepCow(st, dtc, ro?.out ? { ...(input ?? {}), hay: false } : (input ?? { hay: false }), roam.roam, yardOf(), rnd);
      const pose = cowPose(st, t, roam.roam);
      root.position.set(st.x, y, st.z);
      root.rotation.y = st.yaw;
      body.position.y = pose.lift + hop;
      body.rotation.z = pose.roll;
      body.scale.y = pose.breath;
      if (legs) legs.value = pose.leg;
      if (bend) bend(pose.bow);
      else block.rotation.x = pose.bow * 0.3; // bò khối: nghiêng nhẹ cả thân
    },
  };
}

/** Một nhóm vật nhỏ bật / tắt cùng lúc (trứng, thóc, cỏ, sữa) — một lưới. */
export function toggleMesh(scene: THREE.Scene, parts: THREE.BufferGeometry[]): THREE.Mesh {
  const mesh = new THREE.Mesh(joinParts(parts), vertexLambert());
  mesh.visible = false;
  markDynamic(mesh);
  scene.add(mesh);
  return mesh;
}

/** Dáng gốc giàn (chuỗi như `zones/nong.ts` `VineStage`). */
export type VineLook = 'trong' | 'mam' | 'leo' | 'phu' | 'chin';

/**
 * Lá + hoa + quả của một gốc giàn: các lá xếp theo độ cao (cột lên vòm) — `set(stage)` hiện phần dưới / cả vòm, quả khi chín.
 * Mỗi thứ một InstancedMesh; ẩn bằng co về 0.
 */
export class VineLeaves {
  readonly leaves: THREE.InstancedMesh;
  readonly fruit: THREE.InstancedMesh;
  private readonly leafAt: THREE.Matrix4[];
  private readonly fruitAt: THREE.Matrix4[];
  private readonly flowerIdx: number[];
  private readonly zero = new THREE.Matrix4().makeScale(0, 0, 0);
  private look: VineLook | null = null;

  /** [path] = điểm dọc cột + vòm của gốc này (từ gốc lên đỉnh, sang nửa bên kia), [fruitSpots] = chỗ treo quả. */
  constructor(scene: THREE.Scene, path: THREE.Vector3[], fruitSpots: THREE.Vector3[], leaf: string, fruitGeo: THREE.BufferGeometry) {
    const rnd = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(path.length * 131 + 3);
    this.leafAt = [];
    this.flowerIdx = [];
    for (let i = 0; i < path.length; i++) {
      const p = path[i];
      for (let k = 0; k < 2; k++) {
        const s = 0.2 + rnd() * 0.1;
        const pos = p.clone().add(new THREE.Vector3((rnd() - 0.5) * 0.35, (rnd() - 0.5) * 0.25, (rnd() - 0.5) * 0.35));
        this.leafAt.push(new THREE.Matrix4().compose(pos, new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 3, rnd() * 3)), new THREE.Vector3(s, s * 0.35, s)));
        if (k === 0 && i % 3 === 1) this.flowerIdx.push(this.leafAt.length - 1);
      }
    }
    const leafGeo = joinParts([part(LEAF, leaf, [0, 0, 0])]);
    this.leaves = new THREE.InstancedMesh(leafGeo, vertexLambert(), this.leafAt.length);
    this.fruitAt = fruitSpots.map((p) => new THREE.Matrix4().makeTranslation(p.x, p.y, p.z));
    this.fruit = new THREE.InstancedMesh(fruitGeo, vertexLambert(), Math.max(1, this.fruitAt.length));
    for (const m of [this.leaves, this.fruit]) {
      markDynamic(m);
      scene.add(m);
    }
    this.set('trong');
  }

  set(look: VineLook): void {
    if (look === this.look) return;
    this.look = look;
    const n = this.leafAt.length;
    // phần lá hiện theo dáng: mầm vài lá ở gốc · leo tới nửa cột · phủ / chín cả vòm
    const shown = look === 'trong' ? 0 : look === 'mam' ? 3 : look === 'leo' ? Math.round(n * 0.3) : n;
    const flower = new THREE.Color('#f2c53d');
    const green = new THREE.Color('#ffffff');
    for (let i = 0; i < n; i++) {
      this.leaves.setMatrixAt(i, i < shown ? this.leafAt[i] : this.zero);
      this.leaves.setColorAt(i, look === 'phu' && this.flowerIdx.includes(i) ? flower : green);
    }
    this.fruitAt.forEach((m, i) => this.fruit.setMatrixAt(i, look === 'chin' ? m : this.zero));
    this.leaves.instanceMatrix.needsUpdate = true;
    if (this.leaves.instanceColor) this.leaves.instanceColor.needsUpdate = true;
    this.fruit.instanceMatrix.needsUpdate = true;
  }
}

/** Quả bầu hồ lô (treo, gốc ở đỉnh) và dưa leo. */
export function gourdGeometry(): THREE.BufferGeometry {
  return joinParts([part(SPHERE, '#a9c46a', [0, -0.42, 0], [0.16, 0.2, 0.16]), part(SPHERE, '#a9c46a', [0, -0.18, 0], [0.1, 0.12, 0.1]), part(CYL, '#6f8a3e', [0, -0.03, 0], [0.015, 0.08, 0.015])]);
}
export function cucumberGeometry(): THREE.BufferGeometry {
  return joinParts([part(SPHERE, '#5f8f3e', [0, -0.25, 0], [0.06, 0.24, 0.06]), part(CYL, '#4a6a2e', [0, -0.02, 0], [0.012, 0.06, 0.012])]);
}

/**
 * Khối đứng yên của một công trình → một khối màu theo đỉnh (1 draw call / công trình dù nhiều màu), rồi đánh dấu để
 * `mergeStatic` không gộp lại với vật liệu khác (mặt nước Basic giữ riêng).
 */
export function addStatic(scene: THREE.Scene, g: THREE.Group): void {
  mergeVertexColors(g);
  markDynamic(g);
  scene.add(g);
}
