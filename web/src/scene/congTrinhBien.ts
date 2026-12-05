/**
 * Công trình Long Cung (V-275 đợt 1 — concept `design/concept/long-cung-cong-trinh/`, số đo `congTrinhBienSpec.ts`): nền quảng
 * trường xà cừ, vực xanh, sàn gỗ thuỷ tạ, nền tròn Ngọc Các viền vỏ sò, bệ Định Hải, cột rồng quấn, nhà ốc kín (Phố San Hô),
 * đèn minh châu, chuông / trống treo trong lầu. Thuỷ Trại + Chòi Tuần Biển: `traiChoiBien.ts`.
 *
 * Khối Lambert tĩnh (`mergeSoft` gộp thành khối mềm chung của cảnh — gần như không thêm draw call); ngọc / đèn sáng là Basic
 * (giữ màu, gộp theo vật liệu). Không đèn thật, không bóng realtime. Va chạm: vòng tròn (cột, bệ, nhà ốc, đèn); sàn / nền là
 * tấm đi được (`Pad`).
 */
import * as THREE from 'three';
import type { Colliders } from '../collision/colliders';
import type { Pad } from '../collision/ground';
import type { SoftLook } from './bake';
import type { SeaFloorSpec } from './cungNgocSpec';
import { archPoints, taperTube, v3, type V3 } from './hinhBien';
import { addHall } from './giangDien';
import { dayNightTag, lambert } from './materials';
import { seededRandom } from './random';
import type { GroundY } from './terrainHeight';
import { addCamp, addTower, type Put } from './traiChoiBien';

export interface SeaTown3D {
  pads: Pad[];
  /** tâm đèn ngọc (quầng giả) */
  glow: V3[];
  /** mỗi khung theo camera (giảng điện V-336: ẩn mái khi camera trên mép mái gần điện / người chơi trong điện) */
  update(eye: { x: number; y: number; z: number }, player?: { x: number; z: number }): void;
}

/** Vật liệu sáng (ngọc, đèn) — một vật liệu mỗi màu, giữ màu ngày đêm. */
const glowMats = new Map<string, THREE.MeshBasicMaterial>();
export function glowMat(color: string): THREE.MeshBasicMaterial {
  let m = glowMats.get(color);
  if (!m) glowMats.set(color, (m = dayNightTag(new THREE.MeshBasicMaterial({ color }), 'bo')));
  return m;
}

/** Nhóm đặt tại (x, y, z) quay `rotY` độ + hàm thêm khối Lambert vào nhóm. */
function group(scene: THREE.Scene, x: number, y: number, z: number, rotY = 0): { g: THREE.Group; put: Put } {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = (rotY * Math.PI) / 180;
  scene.add(g);
  const put: Put = (geo, color, p, r = [0, 0, 0], s = [1, 1, 1]) => {
    const m = new THREE.Mesh(geo, typeof color === 'string' ? lambert(color) : color);
    m.position.set(...p);
    m.rotation.set(...r);
    m.scale.set(...s);
    g.add(m);
    return m;
  };
  return { g, put };
}

/**
 * Nhà ốc (V-277 — vỏ ốc xoắn như concept `cong-quang-truong.png`): một ống xoắn ốc liền quấn quanh trục, to ở chân, thu nhỏ dần
 * lên chóp nhọn; mỗi vòng xoắn một màu (dải kem / hồng / tím) → sọc chạy theo vòng xoáy. Đế trống tròn giữ chân chạm đất; cửa
 * vòm môi kem + rèm rong khép.
 */
function shellHouse(put: Put, r: number, h: number, nacre: [string, string, string], lip: string, kelp: string, door: string): void {
  const turns = 3.5;
  const per = 16; // điểm mỗi vòng
  const top = h * 0.8; // tâm ống ở vòng cuối
  const tube = (t: number): number => r * 0.56 * (1 - 0.82 * t); // bán kính ống
  const orbit = (t: number): number => r * 0.47 * (1 - 0.9 * t); // tâm ống cách trục
  const y0 = tube(0) * 0.78;
  const at = (t: number): V3 => {
    const a = t * turns * Math.PI * 2 + Math.PI; // bắt đầu sau lưng (cửa ở +z)
    return v3(Math.sin(a) * orbit(t), y0 + Math.pow(t, 0.9) * (top - y0), Math.cos(a) * orbit(t));
  };
  // đế trống: chân ốc chạm đất, che đầu ống
  put(new THREE.CylinderGeometry(r * 0.96, r, y0 * 1.05, 18), nacre[0], [0, (y0 * 1.05) / 2, 0]);
  put(new THREE.SphereGeometry(tube(0), 10, 6), nacre[0], [at(0).x, at(0).y, at(0).z]);
  const band = [1, 0, 2, 0]; // hồng · kem · tím · kem trên đế kem
  const segs = Math.ceil(turns);
  for (let k = 0; k < segs; k++) {
    const t0 = k / turns;
    const t1 = Math.min(1, (k + 1) / turns);
    const n = Math.max(3, Math.round(per * (t1 - t0) * turns));
    const pts: V3[] = [];
    for (let i = 0; i <= n; i++) pts.push(at(t0 + ((t1 - t0) * i) / n));
    put(taperTube(pts, tube(t0), tube(t1), 7), nacre[band[k % band.length]], [0, 0, 0]);
  }
  // chóp nhọn
  const tip = at(1);
  const spire = h - tip.y;
  put(new THREE.ConeGeometry(tube(1) * 1.05, spire, 8), nacre[2], [tip.x * 0.5, tip.y + spire / 2, tip.z * 0.5]);
  // cửa vòm: môi kem nhô ra, lòng tối, rèm rong (dải dọc) khép kín
  const dw = Math.min(1.3, r * 0.75);
  const dh = Math.min(1.9, h * 0.5);
  const front = r * 0.93;
  const shape = new THREE.Shape(archPoints(dw, dh));
  put(new THREE.ExtrudeGeometry(shape, { depth: 0.5, bevelEnabled: false, curveSegments: 4 }), lip, [0, 0, front - 0.42], [0, 0, 0], [1.25, 1.12, 1]);
  put(new THREE.ShapeGeometry(new THREE.Shape(archPoints(dw, dh)), 4), door, [0, 0.02, front + 0.09]);
  for (let k = 0; k < 5; k++) {
    const x = -dw / 2 + dw * ((k + 0.5) / 5);
    const top = dh - (Math.abs(x) > dw * 0.3 ? 0.35 : 0.08);
    put(new THREE.BoxGeometry(dw / 5 - 0.03, top - 0.05, 0.04), kelp, [x, top / 2, front + 0.12]);
  }
}

/** Cột rồng: chân vuông, thân tròn ngà, rồng lam ngọc quấn 2 vòng, đầu rồng ngẩng nhìn +z, ngọc kim trên đỉnh. */
function dragonPillar(put: Put, h: number, stone: string, col: string, dragon: string, gold: string): void {
  put(new THREE.BoxGeometry(0.95, 0.45, 0.95), stone, [0, 0.22, 0]);
  put(new THREE.CylinderGeometry(0.26, 0.3, h, 8), col, [0, 0.45 + h / 2, 0]);
  put(new THREE.CylinderGeometry(0.42, 0.34, 0.22, 8), stone, [0, 0.45 + h + 0.11, 0]);
  put(new THREE.SphereGeometry(0.24, 8, 6), gold, [0, 0.45 + h + 0.42, 0]);
  const pts: V3[] = [];
  const turns = 1.6;
  const n = 30;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = t * turns * Math.PI * 2 + Math.PI;
    pts.push(v3(Math.sin(a) * 0.42, 0.6 + t * (h - 0.6), Math.cos(a) * 0.38));
  }
  put(taperTube(pts, 0.16, 0.24, 6), dragon, [0, 0, 0]);
  // vây lưng kim dọc thân (đọc ra rồng)
  for (let i = 4; i < n; i += 4) put(new THREE.ConeGeometry(0.09, 0.3, 4), gold, [pts[i].x * 1.45, pts[i].y + 0.12, pts[i].z * 1.45]);
  // đầu rồng: khối mõm nhìn +z, hai sừng kim
  const top = pts[n];
  put(new THREE.BoxGeometry(0.42, 0.38, 0.62), dragon, [top.x * 0.4, top.y + 0.3, 0.42]);
  put(new THREE.BoxGeometry(0.26, 0.12, 0.3), gold, [top.x * 0.4, top.y + 0.18, 0.66]);
  for (const s of [-1, 1]) put(new THREE.ConeGeometry(0.05, 0.36, 5), gold, [top.x * 0.4 + s * 0.12, top.y + 0.55, 0.3], [-0.5, 0, s * 0.3]);
}

/** Chuông đồng (lathe) hoặc trống đỏ nằm ngang trên giá — treo / đặt giữa lầu. */
function bell(put: Put, kind: 'chuong' | 'trong', y: number, c: SeaFloorSpec['townColors']): void {
  if (kind === 'chuong') {
    const prof = [v3(0.02, 1.0, 0), v3(0.22, 0.98, 0), v3(0.3, 0.85, 0), v3(0.33, 0.45, 0), v3(0.42, 0.08, 0), v3(0.46, 0, 0)].map((p) => new THREE.Vector2(p.x, p.y));
    put(new THREE.LatheGeometry(prof, 12), c.bronze, [0, y, 0], [0, 0, 0], [1.5, 1.3, 1.5]);
    put(new THREE.CylinderGeometry(0.04, 0.04, 3.1 - y - 1.3, 5), c.woodDark, [0, (3.1 + y + 1.3) / 2, 0]);
    put(new THREE.TorusGeometry(0.56, 0.05, 4, 14), c.gold, [0, y + 0.26, 0], [Math.PI / 2, 0, 0]);
    return;
  }
  put(new THREE.CylinderGeometry(0.72, 0.72, 0.7, 14), c.drum, [0, y, 0], [Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) put(new THREE.CylinderGeometry(0.75, 0.75, 0.06, 14), c.gold, [0, y, s * 0.36], [Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) put(new THREE.CylinderGeometry(0.62, 0.62, 0.02, 14), '#f4e4cc', [0, y, s * 0.4], [Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) {
    put(new THREE.BoxGeometry(0.1, y + 0.2, 0.1), c.woodDark, [s * 0.84, (y + 0.2) / 2, 0]);
    put(new THREE.BoxGeometry(0.3, 0.08, 0.1), c.woodDark, [s * 0.74, y, 0]);
  }
}

/**
 * Dựng mọi công trình trong `seaFloor` (V-275). Rỗng → không dựng gì. `stone` = màu chân đá / bệ của cảnh.
 */
export function addSeaTown(scene: THREE.Scene, colliders: Colliders, f: SeaFloorSpec, groundY: GroundY, stone: string, look?: SoftLook): SeaTown3D {
  const c = f.townColors;
  const pads: Pad[] = [];
  const glow: V3[] = [];
  const rand = seededRandom(f.seed + 31);
  // quảng trường: đĩa xà cừ + vành hoa văn + viền cuội
  for (const p of f.plazas) {
    const { put } = group(scene, p.x, groundY(p.x, p.z), p.z);
    put(new THREE.CylinderGeometry(p.r, p.r, 0.1, 48), c.plaza, [0, 0.06, 0]);
    put(new THREE.TorusGeometry(p.r * 0.62, 0.06, 3, 40), f.colors.nacre[2], [0, 0.11, 0], [Math.PI / 2, 0, 0], [1, 1, 0.4]);
    put(new THREE.TorusGeometry(p.r + 0.05, 0.16, 4, 48), f.colors.pebble[0], [0, 0.08, 0], [Math.PI / 2, 0, 0], [1, 1, 0.55]);
  }
  // vực xanh: lòng nước sâu hai lớp + đá viền
  for (const p of f.pits) {
    const { put } = group(scene, p.x, groundY(p.x, p.z), p.z);
    put(new THREE.CircleGeometry(p.r, 28), c.pit, [0, 0.11, 0], [-Math.PI / 2, 0, 0]);
    put(new THREE.CircleGeometry(p.r * 0.62, 20), new THREE.Color(c.pit).multiplyScalar(0.7).getStyle(), [0, 0.115, 0], [-Math.PI / 2, 0, 0]);
    const n = Math.round((Math.PI * 2 * p.r) / 0.75);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rand() * 0.2;
      const s = 0.28 + rand() * 0.12;
      put(new THREE.DodecahedronGeometry(1, 0), f.colors.rock[i % 2], [Math.sin(a) * (p.r + 0.12), 0.1, Math.cos(a) * (p.r + 0.12)], [0, rand() * 3, 0], [s * 1.3, s * 0.6, s]);
    }
  }
  // sàn gỗ: mặt ván + đường ván sẫm + cọc góc cắm xuống
  for (const d of f.decks) {
    const y0 = groundY(d.x, d.z);
    const { put } = group(scene, d.x, y0, d.z, d.rotY);
    put(new THREE.BoxGeometry(d.w, 0.14, d.d), c.wood, [0, d.h - 0.07, 0]);
    const n = Math.floor(d.w / 0.6);
    for (let i = 1; i < n; i++) put(new THREE.BoxGeometry(0.04, 0.02, d.d - 0.04), c.woodDark, [-d.w / 2 + (i * d.w) / n, d.h + 0.005, 0]);
    for (const sx of [-1, 0, 1]) for (const sz of [-1, 1]) put(new THREE.CylinderGeometry(0.13, 0.13, d.h + 0.6, 6), c.woodDark, [(sx * (d.w - 0.25)) / 2, (d.h - 0.6) / 2, (sz * (d.d - 0.25)) / 2]);
    const turned = Math.abs((d.rotY ?? 0) % 180) === 90;
    const [hw, hd] = turned ? [d.d / 2, d.w / 2] : [d.w / 2, d.d / 2];
    pads.push({ minX: d.x - hw, maxX: d.x + hw, minZ: d.z - hd, maxZ: d.z + hd, y: y0 + d.h });
  }
  // nền tròn: thân hồng, mặt kem, vỏ sò quạt quanh mép
  for (const b of f.rounds) {
    const y0 = groundY(b.x, b.z);
    const { put } = group(scene, b.x, y0, b.z);
    put(new THREE.CylinderGeometry(b.r, b.r + 0.12, b.h, 32), f.colors.nacre[1], [0, b.h / 2, 0]);
    put(new THREE.CylinderGeometry(b.r - 0.25, b.r - 0.25, 0.02, 32), f.colors.nacre[0], [0, b.h + 0.01, 0]);
    const n = Math.round((Math.PI * 2 * b.r) / 0.85);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      put(new THREE.SphereGeometry(0.32, 6, 3, 0, Math.PI), f.colors.nacre[i % 2 ? 0 : 2], [Math.sin(a) * (b.r + 0.1), b.h * 0.45, Math.cos(a) * (b.r + 0.1)], [0, a - Math.PI / 2, 0], [1, 0.8, 0.45]);
    }
    pads.push({ minX: b.x - b.r, maxX: b.x + b.r, minZ: b.z - b.r, maxZ: b.z + b.r, y: y0 + b.h, round: true });
  }
  // bệ Định Hải: hai tầng đá, lòng trống tối, vòng sáng ngọc
  for (const a of f.altars) {
    const { put } = group(scene, a.x, groundY(a.x, a.z), a.z);
    put(new THREE.CylinderGeometry(a.r, a.r + 0.1, 0.3, 24), c.altar, [0, 0.15, 0]);
    put(new THREE.CylinderGeometry(a.r * 0.72, a.r * 0.78, 0.35, 24), c.altar, [0, 0.47, 0]);
    put(new THREE.CylinderGeometry(a.r * 0.36, a.r * 0.36, 0.02, 20), '#2f4a52', [0, 0.65, 0]);
    put(new THREE.TorusGeometry(a.r * 0.5, 0.05, 4, 28), glowMat('#bff4ee'), [0, 0.66, 0], [Math.PI / 2, 0, 0]);
    colliders.addCircle(a.x, a.z, a.r + 0.05);
  }
  for (const p of f.dragonPillars) {
    const { put } = group(scene, p.x, groundY(p.x, p.z), p.z, p.rotY);
    dragonPillar(put, p.h, stone, f.colors.nacre[0], c.dragon, c.gold);
    colliders.addCircle(p.x, p.z, 0.62);
  }
  for (const s of f.shellHouses) {
    const { put } = group(scene, s.x, groundY(s.x, s.z), s.z, s.rotY);
    shellHouse(put, s.r, s.h, c.shell, f.colors.lip, f.colors.kelp, f.colors.doorway);
    colliders.addCircle(s.x, s.z, s.r * 0.97);
  }
  // đèn minh châu: chân san hô, trụ ngà, đài kim, cầu ngọc sáng
  for (const l of f.lamps) {
    const h = l.h ?? 1.6;
    const y0 = groundY(l.x, l.z);
    const { put } = group(scene, l.x, y0, l.z);
    put(new THREE.CylinderGeometry(0.22, 0.28, 0.25, 6), f.colors.coral, [0, 0.12, 0]);
    put(new THREE.CylinderGeometry(0.06, 0.08, h - 0.25, 6), f.colors.nacre[0], [0, 0.25 + (h - 0.25) / 2, 0]);
    put(new THREE.CylinderGeometry(0.16, 0.08, 0.1, 6), c.gold, [0, h, 0]);
    put(new THREE.IcosahedronGeometry(0.26, 1), glowMat('#fffaf0'), [0, h + 0.26, 0]);
    colliders.addCircle(l.x, l.z, 0.25);
    glow.push(v3(l.x, y0 + h + 0.2, l.z));
  }
  for (const b of f.bells) {
    const { put } = group(scene, b.x, groundY(b.x, b.z), b.z, b.rotY);
    bell(put, b.kind, b.y, c);
    colliders.addCircle(b.x, b.z, b.kind === 'trong' ? 0.75 : 0.5);
  }
  for (const cp of f.camps) {
    const { g, put } = group(scene, cp.x, groundY(cp.x, cp.z), cp.z, cp.rotY);
    addCamp(g, put, colliders, cp, c, f.colors);
  }
  for (const t of f.towers) {
    const { g, put } = group(scene, t.x, groundY(t.x, t.z), t.z, t.rotY);
    addTower(g, put, colliders, t, c, f.colors);
  }
  // Thuỷ Tinh Giảng Điện (V-332 — `giangDien.ts`)
  const updates: SeaTown3D['update'][] = [];
  for (const h of f.halls) {
    const built = addHall(scene, colliders, h, f, groundY, glowMat, look);
    pads.push(...built.pads);
    glow.push(...built.glow);
    updates.push(built.update);
  }
  return { pads, glow, update: (eye, player) => updates.forEach((u) => u(eye, player)) };
}
