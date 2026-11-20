/**
 * Vật động của nông trại (V-114 — R-NONG-1…6): gà đi lại (một InstancedMesh), bò con (một khối màu đỉnh, có `bo-con.glb`
 * thì thay bằng model), thóc rải, trứng trong ổ, cỏ trong máng, xô sữa, lá / quả giàn (đồ câu: `aoCaCau.ts`). Mỗi thứ một lưới tô
 * màu theo đỉnh → ít draw call. Không biết luật — `nongTrai.ts` (ghép ở gốc) bật / tắt theo trạng thái.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { markDynamic, mergeVertexColors } from './merge';
import { bakeTransforms, loadStaticModel, staticModelUrl } from './staticModel';
import { cowPose, newCow, stepCow, type CowInput, type CowYard } from './boConDi';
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

const SPHERE = new THREE.SphereGeometry(1, 10, 8);
const BOX = new THREE.BoxGeometry(1, 1, 1);
const CONE = new THREE.ConeGeometry(1, 1, 6);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 8);
const LEAF = new THREE.IcosahedronGeometry(1, 0);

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

interface Hen {
  x: number;
  z: number;
  tx: number;
  tz: number;
  rot: number;
  wait: number;
  peck: number;
}

/** Bầy gà đi lại trong sân [area] (tránh ô [avoid] — chuồng); có thóc → kéo về chỗ thóc mổ. */
export class Flock {
  readonly mesh: THREE.InstancedMesh;
  private readonly hens: Hen[] = [];
  private food: { x: number; z: number } | null = null;
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly up = new THREE.Vector3(0, 1, 0);
  private seed = 7;

  constructor(
    scene: THREE.Scene,
    n: number,
    private readonly area: Rect,
    private readonly avoid: Rect,
    private readonly y: number,
    colors: [string, string],
  ) {
    this.mesh = new THREE.InstancedMesh(chickenGeometry(), vertexLambert(), Math.max(1, n));
    this.mesh.count = n;
    markDynamic(this.mesh);
    for (let i = 0; i < n; i++) {
      const p = this.pick();
      this.hens.push({ ...p, tx: p.x, tz: p.z, rot: this.rand() * 6.28, wait: this.rand() * 2, peck: 0 });
      this.mesh.setColorAt(i, new THREE.Color(colors[i % 2]));
    }
    scene.add(this.mesh);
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

  /** Có thóc rải ở [at] (`null` = hết thóc). */
  setFood(at: { x: number; z: number } | null): void {
    this.food = at;
  }

  update(dt: number): void {
    this.hens.forEach((h, i) => {
      const dx = h.tx - h.x;
      const dz = h.tz - h.z;
      const d = Math.hypot(dx, dz);
      if (d > 0.05) {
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
      const bob = h.peck > 0 ? Math.max(0, Math.sin(h.peck * 9)) * 0.35 : 0;
      this.q.setFromAxisAngle(this.up, h.rot);
      const tilt = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), bob);
      this.m.compose(new THREE.Vector3(h.x, this.y, h.z), this.q.clone().multiply(tilt), new THREE.Vector3(1, 1, 1));
      this.mesh.setMatrixAt(i, this.m);
    });
    this.mesh.instanceMatrix.needsUpdate = true;
  }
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
}

/**
 * Bò con: khối tô màu đỉnh; có `design/models/bo-con.glb` (Tripo, V-20261119-118) → nạp model cao `COW_HEIGHT` thay khối.
 * [roam] có → đi lại / gặm / nhìn quanh / ra máng ăn / nhìn người chơi (`boConDi.ts`); không → đứng thở tại chỗ.
 */
export function addCow(scene: THREE.Scene, x: number, y: number, z: number, rotY: number, color: string, roam?: CowRoamSetup | null): { root: THREE.Group; update(dt: number, input?: CowInput): void } {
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
  let seed = 11;
  const rnd = (): number => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const st = roam ? newCow(x, z, rotY) : null;
  return {
    root,
    update(dt, input) {
      t += dt;
      if (!st || !roam) {
        body.scale.y = 1 + Math.sin(t * 1.6) * 0.012; // thở nhẹ
        return;
      }
      stepCow(st, Math.min(dt, 0.1), input ?? { hay: false }, roam.roam, roam.yard, rnd);
      const pose = cowPose(st, t, roam.roam);
      root.position.set(st.x, y, st.z);
      root.rotation.y = st.yaw;
      body.position.y = pose.lift;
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
