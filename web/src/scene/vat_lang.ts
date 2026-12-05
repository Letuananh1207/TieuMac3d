/**
 * Vật làng Thôn Hạnh Hoa bằng khối (V-335 đợt 1 — concept `design/concept/lang-que/`, R-LANG-1): cổng tre (cổng làng, cổng ngõ),
 * cối xay nước, cầu tre, cầu ván câu, sân chợ đá tròn, cây đa + đèn giấy, ghế đá. Số đo / màu: `langQue` (`langQueSpec.ts`).
 * Khối Lambert tĩnh → `mergeSoft` cuối `world.ts` gộp; bánh xe nước quay (1 khối màu đỉnh, dynamic); tán đa 1 khối mềm.
 * Không chữ trên vật nào (R-HUD-4). Sạp + quầy cân: `vat_lang_cho.ts`.
 */
import * as THREE from 'three';
import type { Colliders } from '../collision/colliders';
import type { Pad } from '../collision/ground';
import { softCrown, type Lobe } from './khoiMem';
import { pierRect, type BambooBridgeSpec, type BanyanSpec, type LangGateSpec, type LangQueSpec, type PierSpec, type SpotRot, type WaterWheelSpec } from './langQueSpec';
import { lambert, lampMaterial, softMaterial } from './materials';
import { markDynamic, mergeVertexColors } from './merge';
import { seededRandom } from './random';
import type { GroundY } from './terrainHeight';

const DEG = Math.PI / 180;
type Colors = LangQueSpec['colors'];

/** Khối hộp tại (x, y đáy, z) trong nhóm. */
export function hop(g: THREE.Object3D, w: number, h: number, d: number, color: string, x: number, y0: number, z: number): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lambert(color));
  m.position.set(x, y0 + h / 2, z);
  g.add(m);
  return m;
}

/** Ống tre / gỗ đứng từ (x, y0, z) cao `h`. */
export function ong(g: THREE.Object3D, r: number, h: number, color: string, x: number, y0: number, z: number, seg = 6): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r, h, seg), lambert(color));
  m.position.set(x, y0 + h / 2, z);
  g.add(m);
  return m;
}

/** Ống nằm ngang dọc trục x cục bộ, tâm (x, y, z), dài `len`. */
function ongNgang(g: THREE.Object3D, r: number, len: number, color: string, x: number, y: number, z: number): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 6).rotateZ(Math.PI / 2), lambert(color));
  m.position.set(x, y, z);
  g.add(m);
  return m;
}

/** Nhóm đặt tại chỗ trên mặt đất, quay `rotY` độ. */
function nhom(scene: THREE.Scene, x: number, z: number, rotY: number, ground: GroundY): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, ground(x, z), z);
  g.rotation.y = rotY * DEG;
  scene.add(g);
  return g;
}

/** Toạ độ cảnh của điểm cục bộ (dx, dz) trong nhóm quay `rotY` độ tại (x, z). */
function the(x: number, z: number, rotY: number, dx: number, dz: number): [number, number] {
  const a = rotY * DEG;
  return [x + dx * Math.cos(a) + dz * Math.sin(a), z - dx * Math.sin(a) + dz * Math.cos(a)];
}

/** Cổng tre: hai cột + xà ngang + xà phụ, đá kê chân; `door` = một cánh tre mở hé về +z cục bộ. Chỉ hai cột chặn. */
function addGate(scene: THREE.Scene, colliders: Colliders, s: LangGateSpec, c: Colors, ground: GroundY): void {
  const rot = s.rotY ?? 0;
  const g = nhom(scene, s.x, s.z, rot, ground);
  const px = s.width / 2 + 0.15;
  for (const sx of [-1, 1]) {
    hop(g, 0.6, 0.25, 0.6, c.stoneDark, sx * px, -0.05, 0);
    ong(g, 0.15, s.height + 0.1, c.bamboo, sx * px, 0.15, 0);
    for (const k of [0.3, 0.55, 0.8]) ong(g, 0.17, 0.06, c.bambooDark, sx * px, 0.15 + s.height * k, 0);
    colliders.addCircle(...the(s.x, s.z, rot, sx * px, 0), 0.3);
  }
  ongNgang(g, 0.13, s.width + 1.2, c.bamboo, 0, s.height + 0.1, 0);
  ongNgang(g, 0.09, s.width + 0.3, c.bambooDark, 0, s.height - 0.45, 0);
  // dây buộc chéo ở hai đầu xà
  for (const sx of [-1, 1]) hop(g, 0.36, 0.36, 0.36, c.bambooDark, sx * px, s.height - 0.05, 0);
  if (!s.door) return;
  // cánh cổng: các nẹp tre dọc + hai thanh ngang, quay quanh bản lề cột trái ~70° về +z
  const leaf = new THREE.Group();
  leaf.position.set(-px + 0.15, 0, 0);
  leaf.rotation.y = -70 * DEG;
  g.add(leaf);
  const lw = s.width / 2;
  for (let i = 0; i < 6; i++) ong(leaf, 0.05, 1.35, c.bamboo, 0.1 + (i * (lw - 0.15)) / 5, 0.12, 0, 5);
  for (const y of [0.4, 1.15]) ongNgang(leaf, 0.04, lw, c.bambooDark, lw / 2, y, 0.05);
}

/** Cối xay nước: bánh xe quay quanh trục x cục bộ + giá đỡ + máng dẫn nước trên cao từ thượng nguồn (−z cục bộ). */
function addWheel(scene: THREE.Scene, colliders: Colliders, s: WaterWheelSpec, c: Colors, ground: GroundY): (dt: number) => void {
  const g = nhom(scene, s.x, s.z, s.rotY, ground);
  g.position.y -= 0.45; // chân bánh chìm trong lòng suối
  const r = s.r;
  const hub = r + 0.15;
  // giá: hai cặp cột hai bên bánh + trục
  for (const sx of [-1, 1]) {
    ong(g, 0.12, hub + 0.2, c.woodDark, sx * 0.75, 0, -0.35);
    ong(g, 0.12, hub + 0.2, c.woodDark, sx * 0.75, 0, 0.35);
    hop(g, 0.22, 0.18, 1.0, c.wood, sx * 0.75, hub - 0.1, 0);
  }
  ongNgang(g, 0.09, 1.8, c.woodDark, 0, hub, 0);
  // máng gỗ: từ thượng nguồn tới đỉnh bánh, trên hai cột
  const top = hub + r + 0.25;
  const len = 4.2;
  hop(g, 0.5, 0.3, len, c.wood, 0, top, -len / 2 - 0.2);
  hop(g, 0.06, 0.22, len, c.woodDark, -0.25, top + 0.25, -len / 2 - 0.2);
  hop(g, 0.06, 0.22, len, c.woodDark, 0.25, top + 0.25, -len / 2 - 0.2);
  ong(g, 0.1, top, c.woodDark, 0, 0, -len + 0.4);
  colliders.addCircle(s.x, s.z, Math.min(r, 1.4));
  // bánh xe: hai vành + nan + gàu — một khối màu đỉnh quay
  const wheel = new THREE.Group();
  wheel.position.set(0, hub, 0);
  g.add(wheel);
  for (const sx of [-0.28, 0.28]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.07, 4, 20).rotateY(Math.PI / 2), lambert(c.wood));
    rim.position.x = sx;
    wheel.add(rim);
  }
  for (let i = 0; i < 8; i++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, r * 2), lambert(c.woodDark));
    spoke.rotation.x = (i * Math.PI) / 8;
    wheel.add(spoke);
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI * 2) / 12;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.42), lambert(c.wood));
    blade.position.set(0, Math.sin(a) * r, Math.cos(a) * r);
    blade.rotation.x = -a;
    wheel.add(blade);
  }
  mergeVertexColors(wheel);
  markDynamic(wheel);
  return (dt) => {
    wheel.rotation.x += dt * 0.6; // nước đổ từ máng xuống phía trước — bánh quay chậm
  };
}

/** Cầu tre qua suối: mặt cầu nan tre trên hai dầm, tay vịn tre hai bên; mặt cầu là tấm đi được. */
function addBridge(scene: THREE.Scene, colliders: Colliders, s: BambooBridgeSpec, c: Colors, ground: GroundY): Pad {
  const [ex1, ez1] = the(s.x, s.z, s.rotY, 0, -s.length / 2);
  const [ex2, ez2] = the(s.x, s.z, s.rotY, 0, s.length / 2);
  const deck = Math.max(ground(ex1, ez1), ground(ex2, ez2)) + 0.18;
  const g = new THREE.Group();
  g.position.set(s.x, deck, s.z);
  g.rotation.y = s.rotY * DEG;
  scene.add(g);
  // nan tre ngang
  const n = Math.round(s.length / 0.2);
  for (let i = 0; i < n; i++) {
    const m = ongNgang(g, 0.07, s.width, i % 2 ? c.bamboo : c.bambooDark, 0, -0.05, -s.length / 2 + (i + 0.5) * (s.length / n));
    m.scale.y = 0.8;
  }
  // dầm + cột + tay vịn
  for (const sx of [-1, 1]) {
    const x = sx * (s.width / 2 - 0.1);
    hop(g, 0.14, 0.14, s.length + 0.4, c.woodDark, x, -0.3, 0);
    for (const z of [-s.length / 2, 0, s.length / 2]) ong(g, 0.06, 1.85, c.bamboo, x, -0.9, z, 5);
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, s.length, 5).rotateX(Math.PI / 2), lambert(c.bamboo));
    rail.position.set(x, 0.85, 0);
    g.add(rail);
  }
  const along = s.rotY % 180 === 0;
  const hw = along ? s.width / 2 : s.length / 2;
  const hd = along ? s.length / 2 : s.width / 2;
  // tay vịn chặn hai bên (thẳng trục)
  if (along) for (const sx of [-1, 1]) colliders.add(s.x + sx * hw, s.z, 0.15, s.length, 0);
  else for (const sz of [-1, 1]) colliders.add(s.x, s.z + sz * hd, s.length, 0.15, 0);
  return { minX: s.x - hw + 0.1, maxX: s.x + hw - 0.1, minZ: s.z - hd, maxZ: s.z + hd, y: deck };
}

/**
 * Cầu ván câu chìa ra ao: ván gỗ trên cọc; mặt ván đi được (mặt nước khoét chỗ cầu — `pierRect`, phần `langQue`), đệm câu ở đầu cầu
 * là đồ câu nông trại khu `ao` (V-335, R-LANG-11). Trả nền đi được (mặt ván).
 */
function addPier(scene: THREE.Scene, s: PierSpec, c: Colors, ground: GroundY): Pad {
  const g = nhom(scene, s.x, s.z, s.rotY, ground);
  const y = 0.32;
  const r = pierRect(s);
  const pad: Pad = { ...r, y: g.position.y + y + 0.04 };
  const n = Math.round(s.length / 0.3);
  for (let i = 0; i < n; i++) hop(g, s.width, 0.08, 0.26, i % 3 ? c.wood : c.woodDark, 0, y, (i + 0.5) * (s.length / n));
  for (const sx of [-1, 1]) {
    hop(g, 0.1, 0.12, s.length, c.woodDark, sx * (s.width / 2 - 0.08), y - 0.12, s.length / 2);
    for (const z of [0.3, s.length / 2, s.length - 0.2]) ong(g, 0.08, 1.1, c.woodDark, sx * (s.width / 2 - 0.05), y - 0.8, z, 5);
  }
  return pad;
}

/** Sân chợ đá tròn: mặt đá + phiến lát sẫm rải + vành đá thấp (thấp hơn bậc — đi qua tự nhiên). */
function addSquare(scene: THREE.Scene, q: LangQueSpec, ground: GroundY): void {
  const { x, z, r } = q.square;
  const c = q.colors;
  const g = nhom(scene, x, z, 0, ground);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.08, 36), lambert(c.stone));
  disc.position.y = -0.02;
  g.add(disc);
  const rand = seededRandom(q.seed + 7);
  for (let i = 0; i < 30; i++) {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand()) * (r - 0.8);
    const tile = hop(g, 0.5 + rand() * 0.4, 0.03, 0.4 + rand() * 0.35, c.stoneDark, Math.cos(a) * d, 0.01, Math.sin(a) * d);
    tile.rotation.y = rand() * Math.PI;
  }
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.22, 4, 36).rotateX(Math.PI / 2), lambert(c.stoneDark));
  rim.scale.y = 0.4;
  rim.position.y = 0.02;
  g.add(rim);
}

/** Cây đa: thân to + rễ bạnh + rễ phụ buông + tán chùm rộng; đèn giấy treo dưới tán. Trả tâm đèn (quầng giả). */
function addBanyan(scene: THREE.Scene, colliders: Colliders, b: BanyanSpec, q: LangQueSpec, wrap: number, ground: GroundY): THREE.Vector3[] {
  const c = q.colors;
  const g = nhom(scene, b.x, b.z, 0, ground);
  const trunkH = b.h * 0.48;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.55, trunkH, 9), lambert(c.bark));
  trunk.position.y = trunkH / 2;
  g.add(trunk);
  colliders.addCircle(b.x, b.z, 1.7);
  const rand = seededRandom(q.seed + 11);
  // rễ bạnh quanh gốc
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + rand() * 0.4;
    const root = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.2, 5).rotateZ(Math.PI / 2 - 0.35), lambert(c.bark));
    root.position.set(Math.cos(a) * 1.5, 0.3, Math.sin(a) * 1.5);
    root.rotation.y = -a;
    g.add(root);
  }
  // cành lớn toả ra đỡ tán
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.5;
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.5, b.r * 0.7, 6), lambert(c.bark));
    limb.position.set(Math.cos(a) * b.r * 0.25, trunkH + 0.6, Math.sin(a) * b.r * 0.25);
    limb.rotation.set(0, -a, 0);
    limb.rotateZ(-1.05);
    g.add(limb);
  }
  // rễ phụ buông từ tán (phía bắc — không vướng sân chợ)
  for (let i = 0; i < 9; i++) {
    const a = Math.PI + (rand() - 0.5) * 1.4;
    const d = 2.4 + rand() * (b.r * 0.3);
    ong(g, 0.06 + rand() * 0.05, trunkH + 0.8, c.bark, Math.sin(a) * d, 0, Math.cos(a) * d, 4);
  }
  // tán chùm
  const lobes: Lobe[] = [{ x: 0, y: b.h * 0.74, z: 0, rx: b.r * 0.6, ry: b.h * 0.27, rz: b.r * 0.6 }];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + rand() * 0.5;
    const d = b.r * (0.5 + rand() * 0.2);
    lobes.push({ x: Math.cos(a) * d, y: b.h * (0.6 + rand() * 0.12), z: Math.sin(a) * d, rx: b.r * 0.44, ry: b.h * 0.24, rz: b.r * 0.44 });
  }
  const crown = new THREE.Mesh(softCrown({ lobes, colors: c.leaves, seg: [10, 6], noise: 0.14 }), softMaterial(wrap));
  g.add(crown);
  markDynamic(crown); // khối màu đỉnh sẵn — không qua mergeSoft
  // đèn giấy treo dưới tán, phía nam (trên sân chợ)
  const glow: THREE.Vector3[] = [];
  const mat = lampMaterial(c.lantern);
  const geo = new THREE.SphereGeometry(0.28, 8, 6).scale(1, 1.3, 1);
  for (let i = 0; i < b.lanterns; i++) {
    const a = ((i + 0.5) / b.lanterns) * Math.PI * 0.9 + Math.PI * 0.05; // cung nửa nam (z +)
    const d = b.r * 0.62;
    const y = b.h * 0.5 - 0.6;
    const lx = Math.cos(a) * d;
    const lz = Math.sin(a) * d;
    const l = new THREE.Mesh(geo, mat);
    l.position.set(lx, y, lz);
    g.add(l);
    ong(g, 0.015, b.h * 0.12, c.woodDark, lx, y + 0.3, lz, 3);
    glow.push(new THREE.Vector3(b.x + lx, g.position.y + y, b.z + lz));
  }
  return glow;
}

/** Ghế đá: phiến đá trên hai chân đá — chặn người như một khối thấp. */
function addBench(scene: THREE.Scene, colliders: Colliders, s: SpotRot, c: Colors, ground: GroundY): void {
  const g = nhom(scene, s.x, s.z, s.rotY, ground);
  hop(g, 2.0, 0.14, 0.62, c.stone, 0, 0.42, 0);
  for (const sx of [-0.7, 0.7]) hop(g, 0.36, 0.42, 0.5, c.stoneDark, sx, 0, 0);
  colliders.addCircle(s.x, s.z, 0.7);
}

export interface LangVat {
  pads: Pad[];
  glow: THREE.Vector3[];
  update(dt: number): void;
}

/** Dựng mọi vật làng (trừ sạp / quầy, ruộng, gia súc). */
export function addLangVat(scene: THREE.Scene, colliders: Colliders, q: LangQueSpec, wrap: number, ground: GroundY): LangVat {
  const c = q.colors;
  for (const gt of q.gates) addGate(scene, colliders, gt, c, ground);
  const spin = q.wheel.r > 0 ? addWheel(scene, colliders, q.wheel, c, ground) : null;
  const pads = q.bridges.map((b) => addBridge(scene, colliders, b, c, ground));
  for (const p of q.piers) pads.push(addPier(scene, p, c, ground));
  if (q.square.r > 0) addSquare(scene, q, ground);
  const glow = q.banyan.r > 0 ? addBanyan(scene, colliders, q.banyan, q, wrap, ground) : [];
  for (const b of q.benches) addBench(scene, colliders, b, c, ground);
  return { pads, glow, update: (dt) => spin?.(dt) };
}
