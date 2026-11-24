/**
 * Thuỷ Trại + Chòi Tuần Biển (V-275 đợt 1 — concept `design/concept/long-cung-cong-trinh/{thuy-trai,choi-tuan}.png`, số đo
 * `congTrinhBienSpec.ts`). Khối Lambert tĩnh (gộp mềm chung). Vật cản là vòng tròn (trụ, cọc rào, lều, giá, cọc chòi, thang)
 * — quay tuỳ ý. Không chữ trên cờ (R-HUD-4), binh khí đầu tròn.
 */
import * as THREE from 'three';
import type { Colliders } from '../collision/colliders';
import type { CampSpec, SeaTownColors, TowerSpec } from './congTrinhBienSpec';
import type { SeaFloorSpec } from './cungNgocSpec';
import { maiCong, polyCorners, rectRoof } from './kien_truc/mai_cong';

type P3 = [number, number, number];
/** thêm một khối vào nhóm công trình (hệ nhóm): màu Lambert hoặc vật liệu riêng */
export type Put = (geo: THREE.BufferGeometry, color: string | THREE.Material, p: P3, r?: P3, s?: P3) => THREE.Mesh;

/** (lx, lz) trong hệ quay `rotY` độ quanh (x, z) → toạ độ cảnh (như three `rotation.y`). */
export function toWorld(x: number, z: number, rotY: number | undefined, lx: number, lz: number): [number, number] {
  const a = ((rotY ?? 0) * Math.PI) / 180;
  return [x + lx * Math.cos(a) + lz * Math.sin(a), z - lx * Math.sin(a) + lz * Math.cos(a)];
}

/** Lều tròn: thân vải nón cụt, mái vỏ sò quạt (nửa cầu có gờ), cửa tối nhìn +z. */
function tent(put: Put, x: number, z: number, r: number, c: SeaTownColors, roof: string, door: string, body = 1.8): void {
  put(new THREE.CylinderGeometry(r * 0.92, r, body, 12), c.tent, [x, body / 2, z]);
  const geo = new THREE.SphereGeometry(r * 1.12, 16, 5, 0, Math.PI * 2, 0, Math.PI / 2);
  const pos = geo.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const a = Math.atan2(pos.getX(i), pos.getZ(i));
    const k = 1 + 0.07 * Math.abs(Math.sin(a * 4)); // gờ quạt vỏ sò
    pos.setXYZ(i, pos.getX(i) * k, pos.getY(i) * 0.85, pos.getZ(i) * k);
  }
  geo.computeVertexNormals();
  put(geo, roof, [x, body - 0.05, z]);
  put(new THREE.SphereGeometry(0.16, 6, 4), c.gold, [x, body - 0.05 + r * 0.95, z]);
  const dh = Math.min(1.3 * (body / 1.8), 1.7);
  put(new THREE.BoxGeometry(0.75, dh, 0.06), door, [x, dh / 2, z + r * 0.97]);
}

/**
 * Thuỷ Trại (hệ cổng: cổng ở z 0, trại lùi về −z): cổng hai trụ san hô + hai xà (lam sẫm / kim) + mái lam ngọc + 3 cờ, rào
 * cọc san hô hai bên + sau, 2 lều, giá binh khí đầu tròn.
 */
export function addCamp(root: THREE.Group, put: Put, colliders: Colliders, cp: CampSpec, c: SeaTownColors, sea: SeaFloorSpec['colors']): void {
  const hw = cp.w / 2;
  const gw = Math.min(cp.gate ?? cp.w, cp.w) / 2; // nửa khoảng hai trụ cổng
  const H = 3.2;
  const hit = (lx: number, lz: number, r: number): void => void colliders.addCircle(...toWorld(cp.x, cp.z, cp.rotY, lx, lz), r);
  for (const s of [-1, 1]) {
    put(new THREE.BoxGeometry(0.7, 0.5, 0.7), sea.rock[0], [s * gw, 0.25, 0]);
    put(new THREE.BoxGeometry(0.36, H, 0.36), sea.coral, [s * gw, H / 2, 0]);
    hit(s * gw, 0, 0.42);
  }
  put(new THREE.BoxGeometry(gw * 2 + 0.8, 0.26, 0.32), c.roofDeep, [0, H - 0.5, 0]);
  put(new THREE.BoxGeometry(gw * 2 + 0.5, 0.12, 0.36), c.gold, [0, H - 0.25, 0]);
  maiCong(root, { ...rectRoof(gw * 2 + 1.1, 1.4), y: H, h: 0.75, color: c.roof, tile: c.roofTile, trim: c.gold, lift: 0.35 });
  put(new THREE.BoxGeometry(gw * 2 - 0.2, 0.2, 0.24), c.gold, [0, H + 0.8, 0]);
  // ba cờ tam giác trơn trên nóc (đỏ / lam / lục)
  c.flags.forEach((col, i) => {
    const x = (i - 1) * gw * 0.62;
    put(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 5), c.woodDark, [x, H + 1.35, 0]);
    put(new THREE.CircleGeometry(0.36, 3), new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide }), [x + 0.3, H + 1.7, 0], [0, 0, 0], [1, 0.75, 1]);
  });
  // rào cọc san hô: hai bên (từ trụ cổng lùi về −d) + mặt sau
  const fence = (ax: number, az: number, bx: number, bz: number): void => {
    const L = Math.hypot(bx - ax, bz - az);
    const n = Math.max(1, Math.round(L / 0.75));
    const yaw = -Math.atan2(bz - az, bx - ax);
    for (let i = 0; i <= n; i++) {
      const x = ax + ((bx - ax) * i) / n;
      const z = az + ((bz - az) * i) / n;
      put(new THREE.CylinderGeometry(0.07, 0.09, 0.85, 5), sea.coral, [x, 0.42, z]);
      put(new THREE.SphereGeometry(0.1, 5, 3), sea.coral, [x, 0.87, z]);
      hit(x, z, 0.28);
    }
    for (const y of [0.32, 0.64]) put(new THREE.BoxGeometry(L, 0.07, 0.06), sea.coral, [(ax + bx) / 2, y, (az + bz) / 2], [0, yaw, 0]);
  };
  if (hw - gw > 0.9) {
    // cổng hẹp hơn trại (V-277): rào trước từ trụ cổng ra hai góc, rồi hai bên
    fence(-gw - 0.6, 0, -hw, 0);
    fence(gw + 0.6, 0, hw, 0);
    fence(-hw, -0.75, -hw, -cp.d);
    fence(hw, -0.75, hw, -cp.d);
  } else {
    fence(-hw, -0.7, -hw, -cp.d);
    fence(hw, -0.7, hw, -cp.d);
  }
  fence(-hw, -cp.d, hw, -cp.d);
  // lều hai bên phía sau (ngoài hàng hang giữa — nhìn từ cổng không bị hang che); trại rộng → lều to, thân cao (V-277: lộ cạnh cổng)
  const big = hw - gw > 0.9;
  const tr = big ? Math.min(1.6, cp.w * 0.13) : Math.min(1.2, cp.w * 0.14);
  [-1, 1].forEach((s, i) => {
    const x = s * (cp.w / 2 - tr - (big ? 0.45 : 0.25));
    const z = -cp.d + tr + 0.6;
    tent(put, x, z, tr, c, c.tentRoof[i], sea.doorway, big ? 2.5 : 1.8);
    hit(x, z, tr + 0.1);
  });
  // giá binh khí: hai trụ + xà, bốn gậy đầu tròn kim
  const rz = -cp.d + 0.75;
  for (const s of [-1, 1]) put(new THREE.BoxGeometry(0.1, 1.5, 0.1), c.woodDark, [s * 0.7, 0.75, rz]);
  for (const y of [0.45, 1.25]) put(new THREE.BoxGeometry(1.6, 0.08, 0.1), c.woodDark, [0, y, rz]);
  for (let i = 0; i < 4; i++) {
    const x = -0.48 + i * 0.32;
    put(new THREE.CylinderGeometry(0.03, 0.03, 1.9, 5), c.wood, [x, 0.95, rz + 0.08]);
    put(new THREE.SphereGeometry(0.1, 6, 4), c.gold, [x, 1.95, rz + 0.08]);
  }
  hit(0, rz, 0.55);
}

/**
 * Chòi Tuần Biển (hệ chòi: tâm sàn ở (0; 0), thang mặt +z): 4 cọc san hô, giằng chéo, sàn gỗ + lan can (chừa chỗ thang), mái
 * chóp xanh biển sâu viền kim, sao biển cam trên chóp, loa ốc lớn treo hông sàn.
 */
export function addTower(root: THREE.Group, put: Put, colliders: Colliders, t: TowerSpec, c: SeaTownColors, sea: SeaFloorSpec['colors']): void {
  const hs = t.size / 2;
  const top = t.h + 2.0; // chân mái
  const hit = (lx: number, lz: number, r: number): void => void colliders.addCircle(...toWorld(t.x, t.z, t.rotY, lx, lz), r);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      put(new THREE.CylinderGeometry(0.15, 0.22, top, 6), sea.coral, [sx * hs, top / 2, sz * hs]);
      hit(sx * hs, sz * hs, 0.32);
    }
    // giằng chéo hai bên (không chắn mặt thang)
    const brace = Math.hypot(t.size, t.h * 0.8);
    put(new THREE.BoxGeometry(0.08, brace, 0.08), c.woodDark, [sx * hs, t.h * 0.45, 0], [Math.atan2(t.size, t.h * 0.8), 0, 0]);
  }
  put(new THREE.BoxGeometry(t.size + 0.5, 0.16, t.size + 0.5), c.wood, [0, t.h, 0]);
  // lan can: thanh vịn ba mặt + nửa mặt trước (chừa thang)
  const rail = (w: number, x: number, z: number, yaw: number): void => {
    put(new THREE.BoxGeometry(w, 0.08, 0.08), c.wood, [x, t.h + 0.85, z], [0, yaw, 0]);
    put(new THREE.BoxGeometry(w, 0.06, 0.06), c.wood, [x, t.h + 0.45, z], [0, yaw, 0]);
  };
  const e = hs + 0.2;
  rail(t.size + 0.4, 0, -e, 0);
  rail(t.size + 0.4, -e, 0, Math.PI / 2);
  rail(t.size + 0.4, e, 0, Math.PI / 2);
  rail(hs - 0.2, -hs / 2 - 0.3, e, 0);
  // mái chóp 4 cạnh xanh biển sâu, viền kim, sao biển trên chóp
  const roofR = t.size * 0.95;
  maiCong(root, { eave: polyCorners(4, roofR * 1.15, Math.PI / 4), top: polyCorners(4, 0, 0), y: top, h: 1.35, color: c.roofDeep, tile: c.roofDeepTile, trim: c.gold, rows: 1.1 });
  const star = top + 1.45;
  put(new THREE.SphereGeometry(0.16, 6, 4), '#f4a261', [0, star, 0]);
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    put(new THREE.ConeGeometry(0.09, 0.42, 4), '#f4a261', [Math.sin(a) * 0.2, star + Math.cos(a) * 0.2, 0.02], [0, 0, -a]);
  }
  // thang mặt trước: hai gióng nghiêng + bậc
  const lz = hs + 0.9;
  const len = Math.hypot(t.h, 0.9);
  const tilt = Math.atan2(0.9, t.h);
  for (const sx of [0.15, 0.75]) put(new THREE.BoxGeometry(0.07, len, 0.07), c.woodDark, [sx, t.h / 2, hs + 0.45], [tilt, 0, 0]);
  const steps = Math.round(t.h / 0.4);
  for (let i = 1; i < steps; i++) put(new THREE.BoxGeometry(0.62, 0.05, 0.08), c.wood, [0.45, (t.h * i) / steps, lz - (0.9 * i) / steps], [0, 0, 0]);
  hit(0.45, lz - 0.3, 0.4);
  // loa ốc lớn: nón xoắn nằm ngang treo hông sàn (miệng hồng nhìn +z chếch)
  put(new THREE.ConeGeometry(0.42, 1.5, 9), sea.nacre[0], [hs + 0.45, t.h + 0.55, 0.2], [Math.PI / 2 + 0.3, 0, 0.2]);
  put(new THREE.TorusGeometry(0.36, 0.07, 4, 10), sea.nacre[1], [hs + 0.45, t.h + 0.55 + 0.2, 0.2 + 0.7], [0.3, 0, 0]);
  put(new THREE.TorusGeometry(0.28, 0.05, 4, 10), sea.nacre[2], [hs + 0.45, t.h + 0.55 - 0.05, 0.2 - 0.1], [0.3, 0, 0]);
}
