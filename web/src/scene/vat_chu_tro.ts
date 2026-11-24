/**
 * Cụm vật chỗ chủ trò Long Cung (V-264 — `chuTroSpec.ts`, concept `design/concept/chu-tro-cung-ngoc/`), dựng bằng
 * khối (hộp, trụ, cầu, nón, xuyến, nửa cầu dẹt), không chữ (R-HUD-4):
 * - Bến Câu: đệm tròn, bến gỗ hai cọc, giỏ tre có hai cá chép, cần câu gác + phao đỏ lớn sáng nhịp đầu cọc, lưới phơi, đèn cá chép.
 * - Hang Cá: ba hang vòm đỏ / lam / lục có cờ cùng màu, rào san hô thấp, máng đá ba bi màu, trống gỗ, đàn cá nhỏ.
 * - Án Ngọc: thảm tím tròn, án ngọc dài bày ngọc, giá ba chuỗi ngọc, rương ngọc mở, hai đèn ngọc.
 * - Bãi Trai: ba vỏ trai khổng lồ mở có ngọc (ngọc sáng nhịp), ốc loa dựng đứng, tảng đá thấp, giáo đầu tròn, vòng sóng âm.
 * Khối Lambert tĩnh để `world.ts` gộp chung (khối mềm bóng nướng / theo vật liệu) — gần như không thêm draw call; vật sáng
 * (đèn, ngọc) Basic dùng chung vật liệu; vòng cát sáng + sóng âm 1 khối, mỗi bong bóng biểu tượng 1 sprite (`chuTroDau.ts`).
 */
import * as THREE from 'three';
import type { Colliders } from '../collision/colliders';
import type { PartBuilt } from './partBuild';
import { bongBieuTuong, vongSangMesh, type VongSang } from './chuTroDau';
import type { ChuTroCumSpec, ChuTroMau, ChuTroSpec } from './chuTroSpec';
import { dayNightTag, lambert } from './materials';
import { markDynamic } from './merge';
import type { GroundY } from './terrainHeight';

type P3 = [number, number, number];

/** Nơi dựng một cụm: nhóm theo hệ cụm, vật cản quy về toạ độ thế giới. */
interface Cum {
  g: THREE.Group;
  /** cao sàn dưới cụm (0 = mặt đất) */
  san: number;
  m: ChuTroMau;
  /** khối Lambert */
  k(geo: THREE.BufferGeometry, color: string, p: P3, r?: P3, s?: P3): THREE.Mesh;
  /** khối sáng (Basic, giữ màu ban đêm) */
  sang(geo: THREE.BufferGeometry, mat: THREE.Material, p: P3, s?: P3): THREE.Mesh;
  /** toạ độ thế giới của điểm (lx, y, lz) của cụm (y tính từ mặt đất tại tâm cụm) */
  diem(lx: number, y: number, lz: number): THREE.Vector3;
  /** vật cản tròn tại (lx, lz) của cụm */
  chan(lx: number, lz: number, r: number): void;
  /** vòng sáng phụ (sóng âm) tại (lx, lz) của cụm */
  vong(lx: number, lz: number, r: number, w: number, color: string, a: number): void;
}

const tru = (r0: number, r1: number, h: number, n = 12): THREE.CylinderGeometry => new THREE.CylinderGeometry(r0, r1, h, n);
const cau = (r: number, w = 10, h = 8): THREE.SphereGeometry => new THREE.SphereGeometry(r, w, h);
const hop = (w: number, h: number, d: number): THREE.BoxGeometry => new THREE.BoxGeometry(w, h, d);
const nuaCau = (r: number): THREE.SphereGeometry => new THREE.SphereGeometry(r, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2);

/** Vật liệu sáng dùng chung (đèn lồng, đèn ngọc, ngọc rương) — một vật liệu mỗi màu. */
const glowMats = new Map<string, THREE.MeshBasicMaterial>();
const glow = (color: string): THREE.MeshBasicMaterial => {
  let m = glowMats.get(color);
  if (!m) glowMats.set(color, (m = dayNightTag(new THREE.MeshBasicMaterial({ color }), 'bo')));
  return m;
};

/** Cá nhỏ khối: thân bầu + đuôi nón, nhìn −x. */
function caNho(c: Cum, color: string, p: P3, s = 1): void {
  c.k(cau(0.2 * s, 8, 6), color, p, [0, 0, 0], [1, 0.62, 0.5]);
  c.k(new THREE.ConeGeometry(0.11 * s, 0.18 * s, 6), color, [p[0] + 0.22 * s, p[1], p[2]], [0, 0, Math.PI / 2], [1, 1, 0.4]);
}

/* ---------- Bến Câu ---------- */

function benCau(c: Cum): (t: number) => void {
  const { m } = c;
  // (đệm tròn dưới Quy Thừa Tướng bỏ — V-275: ông đứng thẳng trên sàn Thuỷ Tạ)
  // bến gỗ 3,2 × 1,4 sàn cao 0,4, hai cọc ∅ 0,3 cao 1,0 đầu bến — trên sàn Thuỷ Tạ (`san` > 0) thì sàn đã là bến: bỏ bến,
  // giỏ đặt thẳng trên sàn, cần câu chĩa ra vực, phao nổi trên mặt vực
  const ben = c.san <= 0;
  const bx = 2.3;
  const bz = -0.4;
  const gy = ben ? 0.8 : 0.28; // đáy giỏ
  if (ben) {
    c.k(hop(3.2, 0.25, 1.4), m.go, [bx, 0.4, bz]);
    for (let i = 0; i < 4; i++) c.k(hop(0.06, 0.02, 1.36), m.goSam, [bx - 1.2 + i * 0.8, 0.53, bz]);
    for (const [x, z] of [[0.85, 0.2], [3.75, 0.2], [0.85, -1.0], [3.75, -1.0]] as const) c.k(tru(0.15, 0.15, 1.0, 8), m.goSam, [x, 0.5, z]);
    c.chan(bx - 1, bz, 0.75);
    c.chan(bx + 0.6, bz, 0.75);
    c.chan(bx + 1.6, bz, 0.6);
  }
  // giỏ tre + hai cá chép thò đầu
  const gx = ben ? 3.0 : 0.95;
  const gz = ben ? -0.45 : -0.75;
  c.k(tru(0.36, 0.3, 0.55, 12), m.tre, [gx, gy, gz]);
  c.k(new THREE.TorusGeometry(0.36, 0.04, 4, 14), m.goSam, [gx, gy + 0.27, gz], [Math.PI / 2, 0, 0]);
  c.k(cau(0.16, 8, 6), m.caChep, [gx - 0.08, gy + 0.35, gz + 0.05], [0, 0, 1.1], [1, 0.6, 0.55]);
  c.k(cau(0.15, 8, 6), '#f2f0e8', [gx + 0.1, gy + 0.32, gz - 0.07], [0, 0, 1.3], [1, 0.6, 0.55]);
  if (!ben) c.chan(gx, gz, 0.4);
  // cần câu gác dựa cọc + phao đỏ lớn sáng nhịp trên đầu cọc (trên sàn: cần chĩa ra vực, phao trên mặt vực)
  if (ben) c.k(tru(0.03, 0.03, 1.9, 6), m.tre, [3.55, 1.25, 0.25], [0.35, 0, -0.3]);
  else c.k(tru(0.03, 0.03, 3.2, 6), m.tre, [1.6, 1.05, 0.35], [0, 0, -1.05]);
  const phao = c.sang(cau(0.25, 12, 8), glow(m.phao), ben ? [0.85, 1.25, 0.2] : [3.6, -0.05, 0.35]);
  markDynamic(phao);
  // lưới phơi khung thang 1,6 × 1,2
  const lx = -1.5;
  const lz = -0.9;
  c.k(hop(0.08, 1.2, 0.08), m.goSam, [lx - 0.75, 0.6, lz], [0, 0, -0.12]);
  c.k(hop(0.08, 1.2, 0.08), m.goSam, [lx + 0.75, 0.6, lz], [0, 0, 0.12]);
  c.k(hop(1.3, 0.08, 0.08), m.goSam, [lx, 1.18, lz]);
  c.k(hop(1.4, 1.0, 0.03), '#d8d0b8', [lx, 0.62, lz]);
  c.chan(lx, lz, 0.6);
  // đèn lồng cá chép treo cọc cao 1,8
  c.k(tru(0.07, 0.08, 1.8, 8), m.goSam, [0.3, 0.9, -1.3]);
  c.k(hop(0.6, 0.06, 0.06), m.goSam, [0.55, 1.75, -1.3]);
  c.sang(cau(0.2, 10, 8), glow(m.den), [0.8, 1.45, -1.3], [1.4, 0.95, 0.9]);
  c.sang(new THREE.ConeGeometry(0.1, 0.18, 6), glow(m.den), [1.1, 1.45, -1.3], [1, 1, 0.4]);
  c.chan(0.3, -1.3, 0.25);
  return (t) => phao.scale.setScalar(1 + Math.sin(t * 3) * 0.12);
}

/* ---------- Hang Cá ---------- */

function hangCa(c: Cum): void {
  const { m } = c;
  // ba hang vòm cao 1,6 rộng 1,5 sâu 1,0 trên vòng cung sau lưng Cua Tướng
  const hang: [number, number][] = [[-2.3, -2.4], [0, -2.9], [2.3, -2.4]];
  hang.forEach(([x, z], i) => {
    const rot = -x * 0.18;
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rot;
    c.g.add(g);
    const put = (geo: THREE.BufferGeometry, color: string, p: P3, r: P3 = [0, 0, 0], s: P3 = [1, 1, 1]): void => {
      const mesh = new THREE.Mesh(geo, lambert(color));
      mesh.position.set(...p);
      mesh.rotation.set(...r);
      mesh.scale.set(...s);
      g.add(mesh);
    };
    put(nuaCau(0.85), m.da, [0, 0, -0.1], [0, 0, 0], [0.95, 1.88, 0.68]);
    put(new THREE.TorusGeometry(0.52, 0.13, 6, 12, Math.PI), m.hang[i], [0, 0.62, 0.45]);
    for (const sx of [-1, 1]) put(hop(0.26, 0.62, 0.26), m.hang[i], [sx * 0.52, 0.31, 0.45]);
    put(hop(0.78, 0.62, 0.06), '#2a3238', [0, 0.31, 0.42]);
    put(new THREE.CircleGeometry(0.39, 10, 0, Math.PI), '#2a3238', [0, 0.62, 0.42]);
    // cờ tam giác cùng màu trên đỉnh vòm
    put(tru(0.03, 0.03, 0.9, 6), m.goSam, [0.25, 1.85, -0.1]);
    const co = new THREE.Mesh(new THREE.CircleGeometry(0.26, 3), lambert(m.hang[i], { side: THREE.DoubleSide }));
    co.position.set(0.47, 2.15, -0.1);
    g.add(co);
    c.chan(x, z - 0.1, 0.85);
  });
  // rào san hô thấp giữa các hang
  for (const sx of [-1, 1]) {
    c.k(hop(0.7, 0.45, 0.3), m.rao, [sx * 1.18, 0.22, -2.45], [0, sx * 0.35, 0]);
    c.k(cau(0.16, 8, 6), m.rao, [sx * 1.0, 0.52, -2.4]);
  }
  // máng đá ∅ 1,2 có ba bi màu
  c.k(tru(0.6, 0.55, 0.45, 14), m.da, [-2.6, 0.22, 0.2]);
  c.k(tru(0.48, 0.48, 0.04, 14), '#5f6a6c', [-2.6, 0.45, 0.2]);
  m.hang.forEach((col, i) => c.k(cau(0.17), col, [-2.85 + i * 0.25, 0.55, 0.2 + (i === 1 ? 0.12 : -0.05)]));
  c.chan(-2.6, 0.2, 0.6);
  // trống gỗ ∅ 0,6 trên giá, mặt trống nhìn ra trước
  c.k(tru(0.32, 0.32, 0.42, 14), m.trong, [2.6, 0.75, 0.3], [Math.PI / 2, 0, 0]);
  for (const sz of [-1, 1]) c.k(tru(0.33, 0.33, 0.04, 14), m.vien, [2.6, 0.75, 0.3 + sz * 0.21], [Math.PI / 2, 0, 0]);
  for (const sx of [-1, 1]) c.k(hop(0.08, 0.6, 0.08), m.goSam, [2.6 + sx * 0.3, 0.3, 0.3], [0, 0, sx * 0.25]);
  c.chan(2.6, 0.3, 0.4);
  // đàn cá nhỏ lơ lửng, mỗi con một màu hang
  m.hang.forEach((col, i) => caNho(c, col, [-1.4 + i * 1.3, 1.5 + (i % 2) * 0.35, -1.3]));
}

/* ---------- Án Ngọc ---------- */

function anNgoc(c: Cum): void {
  const { m } = c;
  c.k(tru(1.5, 1.5, 0.03, 28), m.tham, [0, 0.07, 0]); // thảm tròn tím nhạt ∅ 3
  // án ngọc dài 2,2 × 0,8 × 0,8 trước mặt Long Nữ, mặt gỗ sẫm viền kem, bày dãy ngọc
  c.k(hop(2.2, 0.76, 0.8), m.an, [0, 0.38, 0.95]);
  c.k(hop(2.3, 0.07, 0.9), m.vien, [0, 0.8, 0.95]);
  for (let i = 0; i < 7; i++) c.k(cau(0.08, 8, 6), m.ngoc[i % 4], [-0.9 + i * 0.3, 0.9, 1.05 + (i % 2) * 0.12]);
  for (const x of [-0.75, 0, 0.75]) c.chan(x, 0.95, 0.5);
  // giá chuỗi ngọc: hai trụ cao 1,6 + xà, ba chuỗi buông (mỗi chuỗi 5 cầu)
  const gx = -1.55;
  const gz = -0.35;
  for (const sx of [-1, 1]) c.k(tru(0.05, 0.06, 1.6, 8), m.goSam, [gx + sx * 0.45, 0.8, gz]);
  c.k(hop(1.05, 0.07, 0.07), m.goSam, [gx, 1.6, gz]);
  for (let s = 0; s < 3; s++) for (let b = 0; b < 5; b++) c.k(cau(0.09, 8, 6), m.ngoc[(s + b) % 4], [gx - 0.3 + s * 0.3, 1.45 - b * 0.19, gz]);
  c.chan(gx, gz, 0.55);
  // rương ngọc nắp mở, ngọc sáng
  const rx = 1.6;
  const rz = -0.25;
  c.k(hop(0.7, 0.36, 0.5), m.goSam, [rx, 0.18, rz]);
  c.k(hop(0.72, 0.04, 0.52), m.vang, [rx, 0.36, rz]);
  c.k(hop(0.7, 0.06, 0.5), m.goSam, [rx, 0.55, rz - 0.3], [-1.2, 0, 0]);
  for (let i = 0; i < 4; i++) c.sang(cau(0.09, 8, 6), glow('#fffaf0'), [rx - 0.2 + i * 0.13, 0.42, rz + (i % 2) * 0.1]);
  c.chan(rx, rz, 0.45);
  // hai đèn ngọc: trụ ngắn đỉnh cầu trắng, hai bên án
  for (const sx of [-1, 1]) {
    c.k(tru(0.1, 0.14, 0.75, 8), m.vien, [sx * 1.45, 0.38, 1.0]);
    c.sang(cau(0.15, 10, 8), glow('#fffaf0'), [sx * 1.45, 0.9, 1.0]);
    c.chan(sx * 1.45, 1.0, 0.25);
  }
}

/* ---------- Bãi Trai ---------- */

function baiTrai(c: Cum): (t: number) => void {
  const { m } = c;
  const ngoc: THREE.Vector3[] = [];
  // ba vỏ trai khổng lồ mở (hai nửa cầu dẹt ∅ 1,4 ghép bản lề sau) — mỗi vỏ một ngọc
  const trai: [number, number, number][] = [[-2.1, -1.3, 0.4], [-0.3, -2.5, 0], [1.6, -2.0, -0.4]];
  for (const [x, z, ry] of trai) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = ry;
    c.g.add(g);
    const duoi = new THREE.Mesh(nuaCau(0.7), lambert(m.traiNgoai));
    duoi.rotation.x = Math.PI;
    duoi.scale.set(1, 0.35, 0.85);
    duoi.position.y = 0.26;
    g.add(duoi);
    const trong = new THREE.Mesh(tru(0.64, 0.64, 0.03, 16), lambert(m.traiTrong));
    trong.position.y = 0.27;
    trong.scale.z = 0.85;
    g.add(trong);
    const nap = new THREE.Group();
    nap.position.set(0, 0.28, -0.58);
    nap.rotation.x = -1.0;
    const napV = new THREE.Mesh(nuaCau(0.7), lambert(m.traiNgoai));
    napV.scale.set(1, 0.35, 0.85);
    napV.position.z = 0.58;
    nap.add(napV);
    const napTrong = new THREE.Mesh(tru(0.64, 0.64, 0.03, 16), lambert(m.traiTrong)); // lòng nắp hồng nhìn ra trước
    napTrong.scale.z = 0.85;
    napTrong.position.set(0, -0.02, 0.58);
    nap.add(napTrong);
    g.add(nap);
    ngoc.push(c.diem(x, 0.45, z));
    c.chan(x, z, 0.7);
  }
  // ốc loa khổng lồ dựng đứng cao 1,8, miệng quay ra trước
  const ox = 2.5;
  const oz = -0.3;
  c.k(new THREE.ConeGeometry(0.5, 1.8, 10), m.oc, [ox, 0.9, oz]);
  for (let i = 0; i < 3; i++) c.k(new THREE.TorusGeometry(0.42 - i * 0.12, 0.06, 5, 14), '#e8b8a8', [ox, 0.35 + i * 0.45, oz], [Math.PI / 2, 0, 0]);
  c.k(cau(0.32, 10, 8), m.traiTrong, [ox, 0.6, oz + 0.38], [0, 0, 0], [1, 1.3, 0.4]);
  c.chan(ox, oz, 0.55);
  // tảng đá thấp ∅ 1,6 cao 0,5
  c.k(new THREE.DodecahedronGeometry(0.8, 0), m.da, [-2.6, 0.2, 0.9], [0, 0.4, 0], [1, 0.38, 0.9]);
  c.chan(-2.6, 0.9, 0.75);
  // giáo ngắn đầu tròn cắm cát cạnh chân Tôm Binh
  c.k(tru(0.035, 0.035, 1.7, 6), m.goSam, [0.75, 0.85, -0.25], [0, 0, -0.08]);
  c.k(cau(0.11, 8, 6), m.vang, [0.82, 1.72, -0.25]);
  // hai vòng sóng âm ∅ 2,4 và 3,2 trên cát quanh vỏ trai giữa
  c.vong(-0.3, -2.0, 1.2, 0.09, '#bfe8f0', 0.55);
  c.vong(-0.3, -2.0, 1.6, 0.09, '#bfe8f0', 0.4);
  // ngọc trong vỏ: một InstancedMesh (1 draw call), nhấp sáng lần lượt theo nhịp
  const pearls = new THREE.InstancedMesh(cau(0.175, 12, 9), dayNightTag(new THREE.MeshBasicMaterial({ color: '#fffaf0' }), 'bo'), ngoc.length);
  const mx = new THREE.Matrix4();
  const put = (t: number): void => {
    ngoc.forEach((p, i) => {
      const k = 1 + Math.max(0, Math.sin(t * 2.4 - i * 1.3)) * 0.18;
      pearls.setMatrixAt(i, mx.makeScale(k, k, k).setPosition(p));
    });
    pearls.instanceMatrix.needsUpdate = true;
  };
  put(0);
  pearls.computeBoundingSphere();
  c.g.parent?.add(pearls);
  return put;
}

const DUNG: Record<ChuTroCumSpec['kieu'], (c: Cum) => ((t: number) => void) | void> = {
  'ben-cau': benCau,
  'hang-ca': hangCa,
  'an-ngoc': anNgoc,
  'bai-trai': baiTrai,
};

/** Dựng mọi chỗ chủ trò của đặc tả; rỗng → không dựng gì. */
export function addChuTro(scene: THREE.Scene, colliders: Colliders, spec: ChuTroSpec, groundY: GroundY): PartBuilt {
  if (!spec.cum.length) return {};
  const vongs: VongSang[] = [];
  const nhip: ((t: number) => void)[] = [];
  const bong: ReturnType<typeof bongBieuTuong>[] = [];
  spec.cum.forEach((cs, i) => {
    const y = groundY(cs.x, cs.z) + (cs.san ?? 0);
    const g = new THREE.Group();
    g.position.set(cs.x, y, cs.z);
    const a = THREE.MathUtils.degToRad(cs.rotY ?? 0);
    g.rotation.y = a;
    scene.add(g);
    const toWorld = (lx: number, lz: number): [number, number] => [cs.x + lx * Math.cos(a) + lz * Math.sin(a), cs.z - lx * Math.sin(a) + lz * Math.cos(a)];
    const c: Cum = {
      g,
      san: cs.san ?? 0,
      m: spec.mau,
      k(geo, color, p, r = [0, 0, 0], s = [1, 1, 1]) {
        const mesh = new THREE.Mesh(geo, lambert(color));
        mesh.position.set(...p);
        mesh.rotation.set(...r);
        mesh.scale.set(...s);
        g.add(mesh);
        return mesh;
      },
      sang(geo, mat, p, s = [1, 1, 1]) {
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(...p);
        mesh.scale.set(...s);
        g.add(mesh);
        return mesh;
      },
      diem(lx, yy, lz) {
        const [wx, wz] = toWorld(lx, lz);
        return new THREE.Vector3(wx, y + yy, wz);
      },
      chan(lx, lz, r) {
        const [wx, wz] = toWorld(lx, lz);
        colliders.addCircle(wx, wz, r);
      },
      vong(lx, lz, r, w, color, al) {
        const [wx, wz] = toWorld(lx, lz);
        vongs.push({ x: wx, y: groundY(wx, wz) + (cs.san ?? 0) + 0.09, z: wz, r, w, color, a: al });
      },
    };
    const f = DUNG[cs.kieu](c);
    if (f) nhip.push(f);
    vongs.push({ x: cs.x, y: y + 0.1, z: cs.z, r: spec.vongR, w: spec.vongR * 0.55, color: cs.vong, a: 0.85 });
    const b = bongBieuTuong(cs.kieu, cs.x, y + spec.bongY, cs.z, spec.bongD, i * 1.7);
    scene.add(b.sprite);
    bong.push(b);
  });
  const ring = vongSangMesh(vongs);
  if (ring) scene.add(ring.mesh);
  let t = 0;
  return {
    update(dt, player) {
      t += dt;
      ring?.update(dt);
      for (const f of nhip) f(t);
      for (const b of bong) b.update(t, player);
    },
  };
}
