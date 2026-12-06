/**
 * 6 thửa ruộng nhà mình trong cảnh Thôn Hạnh Hoa (V-335 đợt 5 — R-LANG-7/8, thiết kế 2026-12-06.7): lúa + mặt nước **đổi theo
 * luật** lúc chạy (`homeGarden.ts` gọi `show` theo `zones/ruongVong.ts` `riceLook`): gốc rạ (trống) · nước mới cấy · mạ · lúa xanh ·
 * chín vàng; mặt nước đầy khi vừa giữ nước, cạn khi tới lượt / chín. Ngân sách: mọi khóm lúa của 6 thửa **một InstancedMesh**
 * (đổi ma trận + màu từng đoạn), mọi mặt nước **một lưới** (dâng / hạ đỉnh từng đoạn) → +2 draw call. Bờ + đáy bùn dựng tĩnh ở
 * `ruongLua.ts`. Không chặn người. Thoả `WorkGarden` của `gardenWork.ts` (vòng công cụ ruộng dùng lại vòng luống).
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { LangQueSpec, PaddySpec, RuongDang } from './langQueSpec';
import type { LookSpec } from './look';
import { seededRandom } from './random';
import type { GroundY } from './terrainHeight';
import { HatPool } from './vuonHat';
import type { GardenFxSpec } from './spec';
import { linkWaterClock, rectEdge, setShore, softWaterMaterial } from './waterShader';

/** Cao khóm (m) theo dáng; `trong` = gốc rạ thấp. */
const CAO: Record<RuongDang, number> = { trong: 0.07, nuoc: 0.16, ma: 0.32, xanh: 0.62, chin: 0.72 };
const BUOC = 0.42;
/** Bờ dày (m) — khóm / nước nằm trong bờ (như `ruongLua.ts`). */
const BO_T = 0.32;
/** Mặt nước đầy cao hơn đáy (m); cạn → hạ dưới đáy bùn (ẩn). */
const NUOC_Y = 0.1;
const CAN_Y = -0.06;

export interface RicePlots3D {
  /** tâm thửa `r-1` … `r-6` theo thứ tự đặc tả */
  plots: readonly { id: string; x: number; z: number }[];
  /** cạnh nhỏ của thửa (m) — chạm trong thửa = chọn thửa */
  size: number;
  /** bờ ngoài thửa: khoảng từ tâm ra chỗ đứng làm (m) */
  standOff: number;
  beds: { topY(i: number): number };
  crops: { reduced: boolean; bounce(i: number): void; flyHarvest(i: number, to?: { x: number; y: number; z: number }): void; topOf(i: number): number };
  pests: { tick(dt: number): void; pop(i: number, kind: 'bug' | 'weed'): void };
  hats: HatPool;
  /** vẽ thửa [i]: dáng lúa + nước đầy / cạn */
  show(i: number, dang: RuongDang, wet: boolean): void;
  /** mỗi khung: nảy */
  tick(dt: number): void;
}

interface Slot {
  x: number;
  z: number;
  k: number;
  rot: THREE.Quaternion;
}

/** Dựng lớp lúa + nước của các thửa `mine` (thứ tự = `r-1` …). Không có thửa → `null`. */
export function addRuongNha(scene: THREE.Scene, q: LangQueSpec, look: LookSpec, sky: string, soft: boolean, ground: GroundY, fx: GardenFxSpec): RicePlots3D | null {
  const mine = q.paddies.filter((p) => p.mine);
  if (!mine.length) return null;
  const c = q.colors;
  const rand = seededRandom(q.seed + 11);
  const ys = mine.map((p) => ground(p.x, p.z));
  // ô khóm cố định từng thửa (lệch ngẫu nhiên nhỏ) — đổi dáng chỉ đổi cỡ + màu
  const ranges: { from: number; slots: Slot[] }[] = [];
  let total = 0;
  const e = new THREE.Euler();
  for (const p of mine) {
    const slots: Slot[] = [];
    const x0 = p.x - p.w / 2 + BO_T;
    const x1 = p.x + p.w / 2 - BO_T;
    const z0 = p.z - p.d / 2 + BO_T;
    const z1 = p.z + p.d / 2 - BO_T;
    for (let x = x0 + BUOC / 2; x < x1; x += BUOC) {
      for (let z = z0 + BUOC / 2; z < z1; z += BUOC) {
        e.set((rand() - 0.5) * 0.15, rand() * Math.PI * 2, (rand() - 0.5) * 0.15);
        slots.push({ x: x + (rand() - 0.5) * BUOC * 0.4, z: z + (rand() - 0.5) * BUOC * 0.4, k: 0.85 + rand() * 0.3, rot: new THREE.Quaternion().setFromEuler(e) });
      }
    }
    ranges.push({ from: total, slots });
    total += slots.length;
  }
  const inst = new THREE.InstancedMesh(khomGeo(), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), total);
  inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(inst);
  // nước: một lưới, mỗi thửa một đoạn đỉnh
  const planes: THREE.BufferGeometry[] = [];
  const vr: { from: number; count: number }[] = [];
  let vtx = 0;
  mine.forEach((p, i) => {
    const iw = p.w - BO_T;
    const id = p.d - BO_T;
    const plane = new THREE.PlaneGeometry(iw, id, Math.ceil(iw), Math.ceil(id));
    if (soft) setShore(plane, rectEdge(iw, id), Math.min(iw, id) / 2);
    plane.rotateX(-Math.PI / 2).translate(p.x, ys[i] + CAN_Y, p.z);
    const n = plane.getAttribute('position').count;
    vr.push({ from: vtx, count: n });
    vtx += n;
    planes.push(plane);
  });
  const merged = mergeGeometries(planes);
  for (const g of planes) g.dispose();
  const water = new THREE.Mesh(merged ?? new THREE.BufferGeometry(), soft ? linkWaterClock(softWaterMaterial(look, sky, true)) : new THREE.MeshBasicMaterial({ color: look.water.shallow }));
  scene.add(water);
  const pos = water.geometry.getAttribute('position') as THREE.BufferAttribute | undefined;

  const m = new THREE.Matrix4();
  const v = new THREE.Vector3();
  const sc = new THREE.Vector3();
  const col = new THREE.Color();
  const shown: { dang: RuongDang; wet: boolean }[] = mine.map(() => ({ dang: 'trong', wet: false }));
  const bounce = mine.map(() => 0);
  let reduced = false;

  const colorOf = (d: RuongDang): string => (d === 'trong' ? c.bamboo : d === 'chin' ? c.rice[2] : d === 'xanh' ? c.rice[1] : c.rice[0]);

  const draw = (i: number): void => {
    const { dang } = shown[i];
    const h = CAO[dang] * (1 + bounce[i] * 0.25);
    const base = col.set(colorOf(dang));
    const r = ranges[i];
    r.slots.forEach((s, k) => {
      const hh = h * s.k;
      m.compose(v.set(s.x, ys[i] + 0.02, s.z), s.rot, sc.set(1 + hh, hh, 1 + hh));
      inst.setMatrixAt(r.from + k, m);
      inst.setColorAt(r.from + k, base.clone().multiplyScalar(0.9 + ((k * 37) % 20) / 100));
    });
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  };

  const setWater = (i: number): void => {
    if (!pos) return;
    const y = ys[i] + (shown[i].wet ? NUOC_Y : CAN_Y);
    const { from, count } = vr[i];
    for (let k = from; k < from + count; k++) pos.setY(k, y);
    pos.needsUpdate = true;
  };

  mine.forEach((p, i) => {
    shown[i] = { dang: p.dang, wet: p.dang === 'nuoc' };
    draw(i);
    setWater(i);
  });
  inst.computeBoundingSphere();
  water.geometry.computeBoundingSphere();

  const plots = mine.map((p, i) => ({ id: `r-${i + 1}`, x: p.x, z: p.z }));
  const size = Math.min(...mine.map((p: PaddySpec) => Math.min(p.w, p.d)));
  return {
    plots,
    size,
    standOff: Math.max(...mine.map((p) => Math.max(p.w, p.d))) / 2 + 0.35,
    beds: { topY: (i) => ys[i] ?? 0 },
    crops: {
      get reduced() {
        return reduced;
      },
      set reduced(on: boolean) {
        reduced = on;
      },
      bounce: (i) => {
        if (!reduced && i >= 0 && i < mine.length) bounce[i] = 1;
      },
      flyHarvest: () => undefined, // bông lúa bay vào Túi đồ ở HUD (báo nhận món — V-201)
      topOf: (i) => CAO[shown[i]?.dang ?? 'trong'],
    },
    pests: { tick: () => undefined, pop: () => undefined }, // thửa ruộng không sâu / cỏ (R-LANG-7)
    hats: new HatPool(scene, fx),
    show(i, dang, wet) {
      const s = shown[i];
      if (!s || (s.dang === dang && s.wet === wet)) return;
      const grew = s.dang !== dang;
      shown[i] = { dang, wet };
      if (grew) draw(i);
      setWater(i);
    },
    tick(dt) {
      bounce.forEach((b, i) => {
        if (b <= 0) return;
        bounce[i] = Math.max(0, b - dt * 3);
        draw(i);
      });
    },
  };
}

/** Khóm lúa mẫu: 3 lá chéo cao 1 (như `ruongLua.ts`). */
function khomGeo(): THREE.BufferGeometry {
  const pos: number[] = [];
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI;
    const dx = Math.cos(a) * 0.09;
    const dz = Math.sin(a) * 0.09;
    const lean = (i - 1) * 0.12;
    pos.push(-dx, 0, -dz, dx, 0, dz, lean, 1, lean * 0.5);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}
