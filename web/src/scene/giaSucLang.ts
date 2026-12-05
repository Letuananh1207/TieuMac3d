/**
 * Gia súc Thôn Hạnh Hoa (V-335 đợt 1, R-LANG-6): trâu, dê ở bãi chăn (đi lững thững trong bãi, đứng gặm cỏ; đêm 19:00 – 6:00 giờ VN
 * nằm nghỉ), vịt bơi vòng trên ao. **Thế khối** tới khi có model (`/tai-nguyen` trâu, dê — kế hoạch V-335): mỗi con gộp một khối
 * màu theo đỉnh (1 draw call / con). Gia súc của chung: không cho ăn, không sản phẩm (R-LANG-6). Phần lựa đường: thuần (`buocGiaSuc`).
 */
import * as THREE from 'three';
import type { AnimalSpec, LangQueSpec } from './langQueSpec';
import { lambert } from './materials';
import { markDynamic, mergeVertexColors } from './merge';
import { gioVN } from './ngayDem';
import { seededRandom } from './random';
import type { GroundY } from './terrainHeight';

type Colors = LangQueSpec['colors'];

/** Tốc độ đi (m/s), quay (rad/s), gặm cỏ (s). */
const DI = 0.28;
const QUAY = 0.9;
const GAM: [number, number] = [4, 9];

/** Đêm (giờ VN): gia súc nằm nghỉ. */
export const laDem = (gio: number): boolean => gio >= 19 || gio < 6;

export interface ConVat {
  x: number;
  z: number;
  /** hướng mặt (rad, 0 = +z) */
  yaw: number;
  /** đích đang đi tới; `null` = đang gặm */
  dich: [number, number] | null;
  /** còn gặm bao lâu (s) */
  gam: number;
}

/**
 * Một bước của con vật trong bãi `[minX, minZ, maxX, maxZ]` (thuần): đang gặm → hết giờ thì chọn đích mới trong bãi; đang đi →
 * quay dần về đích rồi tiến, tới nơi (≤ 0,3 m) thì đứng gặm.
 */
export function buocGiaSuc(c: ConVat, dt: number, bai: readonly [number, number, number, number], rand: () => number): void {
  if (!c.dich) {
    c.gam -= dt;
    if (c.gam > 0) return;
    c.dich = [bai[0] + 0.6 + rand() * (bai[2] - bai[0] - 1.2), bai[1] + 0.6 + rand() * (bai[3] - bai[1] - 1.2)];
  }
  const dx = c.dich[0] - c.x;
  const dz = c.dich[1] - c.z;
  const d = Math.hypot(dx, dz);
  if (d < 0.3) {
    c.dich = null;
    c.gam = GAM[0] + rand() * (GAM[1] - GAM[0]);
    return;
  }
  const want = Math.atan2(dx, dz);
  let turn = want - c.yaw;
  turn = Math.atan2(Math.sin(turn), Math.cos(turn));
  const step = QUAY * dt;
  c.yaw += Math.max(-step, Math.min(step, turn));
  if (Math.abs(turn) < 0.6) {
    const v = Math.min(d, DI * dt);
    c.x += Math.sin(c.yaw) * v;
    c.z += Math.cos(c.yaw) * v;
  }
}

function khoi(g: THREE.Object3D, geo: THREE.BufferGeometry, color: string, x: number, y: number, z: number): THREE.Mesh {
  const m = new THREE.Mesh(geo, lambert(color));
  m.position.set(x, y, z);
  g.add(m);
  return m;
}

/** Trâu khối: thân tròn dài ≈ 2 m, đầu thấp, sừng cong ra sau, 4 chân, đuôi. Mặt nhìn +z. */
function trau(c: Colors): THREE.Group {
  const g = new THREE.Group();
  khoi(g, new THREE.SphereGeometry(1, 10, 6).scale(0.55, 0.47, 0.95), c.buffalo, 0, 0.98, 0);
  khoi(g, new THREE.SphereGeometry(1, 8, 5).scale(0.28, 0.27, 0.36), c.buffalo, 0, 0.98, 1.0);
  khoi(g, new THREE.BoxGeometry(0.34, 0.2, 0.22), '#6e6e74', 0, 0.86, 1.3);
  for (const sx of [-1, 1]) {
    const horn = khoi(g, new THREE.TorusGeometry(0.26, 0.05, 4, 8, Math.PI * 0.9), c.horn, sx * 0.24, 1.2, 0.92);
    horn.rotation.set(Math.PI / 2, 0, sx > 0 ? 0 : Math.PI);
    khoi(g, new THREE.BoxGeometry(0.16, 0.06, 0.1), c.buffalo, sx * 0.3, 1.1, 0.95);
    for (const sz of [-0.55, 0.55]) khoi(g, new THREE.CylinderGeometry(0.1, 0.09, 0.66, 6), c.buffalo, sx * 0.3, 0.33, sz);
  }
  khoi(g, new THREE.CylinderGeometry(0.03, 0.03, 0.6, 4), c.buffalo, 0, 0.8, -0.95).rotation.x = 0.3;
  return g;
}

/** Dê khối: thân trắng nhỏ, đầu có sừng ngắn + chòm râu, 4 chân mảnh. Mặt nhìn +z. */
function de(c: Colors): THREE.Group {
  const g = new THREE.Group();
  khoi(g, new THREE.SphereGeometry(1, 8, 5).scale(0.3, 0.28, 0.5), c.goat, 0, 0.66, 0);
  khoi(g, new THREE.SphereGeometry(1, 8, 5).scale(0.15, 0.16, 0.22), c.goat, 0, 0.9, 0.52);
  khoi(g, new THREE.ConeGeometry(0.05, 0.2, 4), '#bfb6a6', 0, 0.68, 0.62).rotation.x = Math.PI;
  for (const sx of [-1, 1]) {
    khoi(g, new THREE.ConeGeometry(0.035, 0.2, 4), c.horn, sx * 0.07, 1.08, 0.45).rotation.x = -0.5;
    for (const sz of [-0.3, 0.3]) khoi(g, new THREE.CylinderGeometry(0.045, 0.04, 0.45, 5), c.goat, sx * 0.15, 0.22, sz);
  }
  return g;
}

/** Vịt khối: thân trắng ngà, đầu, mỏ cam. Mặt nhìn +z. */
function vit(c: Colors): THREE.Group {
  const g = new THREE.Group();
  khoi(g, new THREE.SphereGeometry(1, 8, 5).scale(0.17, 0.13, 0.26), c.duck, 0, 0.08, 0);
  khoi(g, new THREE.SphereGeometry(0.1, 6, 4), c.duck, 0, 0.24, 0.15);
  khoi(g, new THREE.BoxGeometry(0.07, 0.03, 0.1), '#e8963a', 0, 0.22, 0.27);
  return g;
}

/** Một con đã gộp khối (1 draw call), động. */
function gop(g: THREE.Group, scene: THREE.Scene): THREE.Group {
  mergeVertexColors(g);
  markDynamic(g);
  scene.add(g);
  return g;
}

/** Dựng gia súc + vịt; trả hàm cập nhật mỗi khung (`player` để tắt cử động khi xa — như NPC ẩn từ 35 m). */
export function addGiaSucLang(scene: THREE.Scene, q: LangQueSpec, ground: GroundY, waterY: (x: number, z: number) => number): (dt: number, player?: { x: number; z: number }) => void {
  if (!q.animals.length && q.ducks.count <= 0) return () => {};
  const rand = seededRandom(q.seed + 19);
  const [ax, az] = q.pasture.from;
  const [bx, bz] = q.pasture.to;
  const bai = [Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz)] as const;
  const con = q.animals.map((a: AnimalSpec) => ({
    a,
    g: gop(a.kind === 'trau' ? trau(q.colors) : de(q.colors), scene),
    s: { x: a.x, z: a.z, yaw: ((a.rotY ?? 0) * Math.PI) / 180, dich: null, gam: rand() * GAM[1] } as ConVat,
    pha: rand() * 6,
  }));
  const vits = Array.from({ length: Math.max(0, q.ducks.count) }, (_, i) => ({ g: gop(vit(q.colors), scene), pha: (i / Math.max(1, q.ducks.count)) * Math.PI * 2, r: q.ducks.r * (0.7 + rand() * 0.5) }));
  let t = 0;
  let dem = laDem(gioVN(Date.now()));
  let hen = 0;
  return (dt, player) => {
    t += dt;
    hen -= dt;
    if (hen <= 0) {
      dem = laDem(gioVN(Date.now()));
      hen = 30;
    }
    for (const c of con) {
      const xa = !!player && Math.hypot(player.x - c.s.x, player.z - c.s.z) > 35;
      if (!dem && !xa) buocGiaSuc(c.s, dt, bai, rand);
      const di = !!c.s.dich;
      const y = ground(c.s.x, c.s.z);
      c.g.position.set(c.s.x, y + (dem ? -0.32 : di ? Math.abs(Math.sin(t * 5 + c.pha)) * 0.04 : 0), c.s.z);
      c.g.rotation.set(dem ? 0 : di ? 0 : 0.1 + Math.sin(t * 1.3 + c.pha) * 0.04, c.s.yaw, 0); // gặm: cúi nhẹ
    }
    for (const v of vits) {
      const a = v.pha + t * 0.12;
      const x = q.ducks.x + Math.cos(a) * v.r;
      const z = q.ducks.z + Math.sin(a) * v.r * 0.75;
      v.g.position.set(x, waterY(x, z) + Math.sin(t * 2 + v.pha) * 0.015, z);
      v.g.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a) * 0.75); // hướng theo vòng bơi
    }
  };
}
