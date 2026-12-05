/**
 * Chợ quê Thôn Hạnh Hoa bằng khối (V-335 đợt 1 — concept `design/concept/lang-que/cho-que.png`, R-LANG-5): 3 sạp mái vải trơn
 * (hạt giống · thức ăn + dụng cụ · con giống trong lồng) + 1 quầy cân thu mua (bàn gỗ, cân đòn hai đĩa, thùng nông sản). Không
 * chữ, không biển (R-HUD-4). Khối Lambert tĩnh — `mergeSoft` gộp. Mỗi sạp / quầy chặn người như một khối.
 */
import * as THREE from 'three';
import type { Colliders } from '../collision/colliders';
import type { LangQueSpec, LangStallSpec, SpotRot } from './langQueSpec';
import { lambert } from './materials';
import type { GroundY } from './terrainHeight';
import { hop, ong } from './vat_lang';

const DEG = Math.PI / 180;
type Colors = LangQueSpec['colors'];

/** Chân sạp (m): ngang × sâu — cùng số dùng cho va chạm. */
export const SAP_W = 2.6;
export const SAP_D = 1.6;

/** Màu hạt trong thúng (đỏ đậu · vàng ngô · xanh đỗ · tím đậu đen). */
const HAT = ['#b8433a', '#e2b84e', '#7aa24e', '#6a4a6a'];
const RAU = ['#7aa24e', '#e08a3a', '#c94a3a'];

function nhom(scene: THREE.Scene, s: SpotRot, ground: GroundY): THREE.Group {
  const g = new THREE.Group();
  g.position.set(s.x, ground(s.x, s.z), s.z);
  g.rotation.y = s.rotY * DEG;
  scene.add(g);
  return g;
}

/** Bao tải dựng (trụ phình) tại (x, y0, z). */
function bao(g: THREE.Object3D, c: string, x: number, y0: number, z: number, h = 0.55): void {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, h, 7), lambert(c));
  m.position.set(x, y0 + h / 2, z);
  g.add(m);
  const tie = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.16, 6), lambert(c));
  tie.position.set(x, y0 + h + 0.06, z);
  g.add(tie);
}

/** Thúng tre đựng hạt / rau, mặt hàng màu `fill`. */
function thung(g: THREE.Object3D, wood: string, fill: string, x: number, y0: number, z: number, r = 0.24): void {
  ong(g, r, 0.2, wood, x, y0, z, 8);
  const top = new THREE.Mesh(new THREE.SphereGeometry(r * 0.92, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.35, 1), lambert(fill));
  top.position.set(x, y0 + 0.19, z);
  g.add(top);
}

/** Lồng tre tròn có mái vòm + gà con / vịt con bên trong. */
function long(g: THREE.Object3D, c: Colors, x: number, y0: number, z: number, chick: string): void {
  ong(g, 0.3, 0.05, c.bambooDark, x, y0, z, 10);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ong(g, 0.015, 0.34, c.bamboo, x + Math.cos(a) * 0.28, y0 + 0.05, z + Math.sin(a) * 0.28, 3);
  }
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 4, 0, Math.PI * 2, 0, Math.PI / 2), lambert(c.bamboo, { side: THREE.DoubleSide }));
  dome.scale.y = 0.6;
  dome.position.set(x, y0 + 0.39, z);
  g.add(dome);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 4), lambert(chick));
  body.position.set(x, y0 + 0.14, z);
  g.add(body);
}

/** Sạp: 4 cột, quầy gỗ, mái vải dốc ra trước + diềm; hàng theo `hang`. */
function addStall(scene: THREE.Scene, colliders: Colliders, s: LangStallSpec, c: Colors, ground: GroundY): void {
  const g = nhom(scene, s, ground);
  const cloth = c.cloth[s.color] ?? c.cloth[0];
  const hw = SAP_W / 2;
  const hd = SAP_D / 2;
  for (const sx of [-1, 1]) {
    ong(g, 0.06, 2.35, c.wood, sx * (hw - 0.08), 0, hd - 0.1, 5);
    ong(g, 0.06, 2.6, c.wood, sx * (hw - 0.08), 0, -hd + 0.1, 5);
  }
  // quầy trước + kệ sau thấp
  hop(g, SAP_W - 0.3, 0.75, 0.62, c.woodDark, 0, 0, hd - 0.42);
  hop(g, SAP_W - 0.2, 0.06, 0.7, c.wood, 0, 0.75, hd - 0.42);
  hop(g, SAP_W - 0.4, 0.4, 0.5, c.woodDark, 0, 0, -hd + 0.35);
  // mái vải: tấm dốc từ sau (cao) ra trước (thấp) + diềm trước
  const roof = new THREE.Mesh(new THREE.BoxGeometry(SAP_W + 0.5, 0.06, SAP_D + 0.8), lambert(cloth));
  roof.position.set(0, 2.5, 0.05);
  roof.rotation.x = 0.2;
  g.add(roof);
  hop(g, SAP_W + 0.5, 0.28, 0.05, cloth, 0, 2.02, hd + 0.44);
  // hàng
  const y = 0.81;
  if (s.hang === 'hat') {
    HAT.forEach((h, i) => thung(g, c.bambooDark, h, -0.85 + i * 0.57, y, hd - 0.42));
    for (const [x, z] of [[-1.6, hd + 0.1], [-1.55, hd - 0.45], [1.6, hd + 0.05]] as const) bao(g, c.sack, x, 0, z);
    thung(g, c.bambooDark, HAT[1], 1.25, 0, hd + 0.55, 0.3);
  } else if (s.hang === 'thuc-an') {
    for (const [x, z] of [[-0.8, hd - 0.42], [-0.25, hd - 0.42]] as const) bao(g, c.sack, x, y, z, 0.42);
    thung(g, c.bambooDark, RAU[0], 0.45, y, hd - 0.42);
    // cuốc dựng cạnh sạp + bình tưới gỗ
    ong(g, 0.035, 1.45, c.wood, 1.55, 0, hd + 0.15, 4).rotation.z = 0.18;
    hop(g, 0.3, 0.06, 0.18, c.stoneDark, 1.68, 0.02, hd + 0.15);
    ong(g, 0.16, 0.3, c.wood, -1.6, 0, hd + 0.35, 8);
    for (const x of [-1.55, -1.2]) bao(g, c.sack, x, 0, hd - 0.3, 0.6);
  } else {
    for (let i = 0; i < 3; i++) long(g, c, -0.75 + i * 0.7, y, hd - 0.42, i === 1 ? c.duck : '#f0d060');
    long(g, c, 1.6, 0, hd + 0.3, '#f0d060');
    long(g, c, -1.6, 0, hd + 0.3, c.duck);
  }
  const along = s.rotY % 180 === 0;
  if (s.rotY % 90 === 0) colliders.add(s.x, s.z, along ? SAP_W : SAP_D, along ? SAP_D : SAP_W, 0);
  else colliders.addCircle(s.x, s.z, SAP_D / 2 + 0.3);
}

/** Quầy cân thu mua: bàn gỗ dài, cân đòn hai đĩa trên trụ, thùng gỗ nông sản cạnh quầy. */
function addCounter(scene: THREE.Scene, colliders: Colliders, s: SpotRot, c: Colors, ground: GroundY): void {
  const g = nhom(scene, s, ground);
  hop(g, 2.4, 0.85, 0.8, c.woodDark, 0, 0, 0);
  hop(g, 2.5, 0.08, 0.9, c.wood, 0, 0.85, 0);
  // cân đòn: trụ + đòn ngang + hai đĩa treo
  ong(g, 0.05, 0.9, c.woodDark, 0.5, 0.93, 0, 5);
  hop(g, 1.2, 0.05, 0.05, c.woodDark, 0.5, 1.8, 0);
  for (const dx of [-0.55, 0.55]) {
    ong(g, 0.008, 0.5, c.woodDark, 0.5 + dx, 1.3, 0, 3);
    ong(g, 0.2, 0.04, c.horn, 0.5 + dx, 1.28, 0, 10);
  }
  // nông sản trên quầy + thùng cạnh quầy
  hop(g, 0.5, 0.25, 0.35, c.wood, -0.6, 0.93, 0);
  thung(g, c.bambooDark, RAU[2], -0.6, 1.18, 0, 0.18);
  for (const [x, col] of [[-1.55, RAU[0]], [1.6, RAU[1]]] as const) {
    hop(g, 0.55, 0.4, 0.5, c.wood, x, 0, 0.45);
    thung(g, c.bambooDark, col, x, 0.4, 0.45, 0.22);
  }
  bao(g, c.sack, -1.5, 0, -0.35, 0.6);
  if (s.rotY % 90 === 0) colliders.add(s.x, s.z, s.rotY % 180 === 0 ? 2.6 : 1.0, s.rotY % 180 === 0 ? 1.0 : 2.6, 0);
  else colliders.addCircle(s.x, s.z, 1.1);
}

/** Dựng sạp + quầy cân của chợ quê. */
export function addLangCho(scene: THREE.Scene, colliders: Colliders, q: LangQueSpec, ground: GroundY): void {
  for (const s of q.stalls) addStall(scene, colliders, s, q.colors, ground);
  for (const s of q.counters) addCounter(scene, colliders, s, q.colors, ground);
}
