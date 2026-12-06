/**
 * Ruộng cảnh Thôn Hạnh Hoa (V-335 đợt 1 — R-LANG-1, R-LANG-8): thửa ruộng phẳng (bờ đất thấp, mặt nước, lúa theo dáng) và hai sườn
 * ruộng bậc thang (nền ngoài ranh đi — mỗi bậc một khối đất + mặt lúa xanh / chín xen theo đoạn). Ngân sách: bờ + bậc là khối
 * Lambert tĩnh (`mergeSoft` gộp); **mọi khóm lúa một InstancedMesh** (màu theo instance) · **mọi mặt nước ruộng một lưới**
 * (`waterShader` dùng chung khi cảnh mềm) → +2 draw call. Thửa nhà mình (`mine`): ở đây chỉ bờ + đáy; lúa + nước theo luật ở `ruongNha.ts`.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RUONG_DANG, terraceSteps, type LangQueSpec, type RuongDang } from './langQueSpec';
import type { LookSpec } from './look';
import { lambert } from './materials';
import { seededRandom } from './random';
import type { GroundY } from './terrainHeight';
import { linkWaterClock, rectEdge, setShore, softWaterMaterial } from './waterShader';

/** Cao khóm lúa (m) theo dáng: mới cấy · mạ · xanh · chín. */
const CAO: Record<RuongDang, number> = { nuoc: 0.16, ma: 0.32, xanh: 0.62, chin: 0.72, trong: 0 };
/** Bước lưới khóm lúa (m): thửa ruộng / bậc thang (bậc xa: thưa — mặt bậc đã mang màu lúa). */
const BUOC_THUA = 0.42;
const BUOC_BAC = 1.05;
/** Mặt nước ruộng cao hơn đáy thửa (m); bờ cao (m). */
const NUOC_Y = 0.1;
const BO_H = 0.24;
const BO_T = 0.32;

/** Khóm lúa mẫu: 3 lá chéo (mỗi lá 1 tam giác) cao 1 — nhân cỡ theo instance. */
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

/** Màu lúa theo dáng. */
function mauLua(c: LangQueSpec['colors'], d: RuongDang): string {
  return d === 'chin' ? c.rice[2] : d === 'xanh' ? c.rice[1] : c.rice[0];
}

interface Khom {
  x: number;
  y: number;
  z: number;
  h: number;
  color: THREE.Color;
}

/** Rải khóm lúa theo lưới `buoc` trong chữ nhật (lệch ngẫu nhiên nhỏ). */
function raiKhom(out: Khom[], rand: () => number, x0: number, x1: number, z0: number, z1: number, y: number, buoc: number, dang: RuongDang, color: string): void {
  const h = CAO[dang];
  if (h <= 0) return; // thửa trống: chỉ nước
  const base = new THREE.Color(color);
  for (let x = x0 + buoc / 2; x < x1; x += buoc) {
    for (let z = z0 + buoc / 2; z < z1; z += buoc) {
      const k = 0.85 + rand() * 0.3;
      out.push({ x: x + (rand() - 0.5) * buoc * 0.4, y, z: z + (rand() - 0.5) * buoc * 0.4, h: h * k, color: base.clone().multiplyScalar(0.9 + rand() * 0.2) });
    }
  }
}

/** Dựng thửa ruộng + bậc thang; trả số khóm lúa (đo ngân sách). */
export function addRuongLua(scene: THREE.Scene, q: LangQueSpec, look: LookSpec, sky: string, soft: boolean, ground: GroundY): number {
  if (!q.paddies.length && !q.terraces.length) return 0;
  const c = q.colors;
  const rand = seededRandom(q.seed + 3);
  const khom: Khom[] = [];
  const nuoc: THREE.BufferGeometry[] = [];
  const g = new THREE.Group();
  scene.add(g);
  const earth = lambert(c.earth);
  const mud = lambert(c.mud);
  // thửa ruộng phẳng: đáy bùn, bờ đất bốn phía, mặt nước (trừ thửa chín đã rút nước), khóm lúa
  for (const p of q.paddies) {
    const y = ground(p.x, p.z);
    const floor = new THREE.Mesh(new THREE.BoxGeometry(p.w, 0.06, p.d), mud);
    floor.position.set(p.x, y - 0.02, p.z);
    g.add(floor);
    for (const [dx, dz, w, d] of [[0, -p.d / 2, p.w + BO_T, BO_T], [0, p.d / 2, p.w + BO_T, BO_T], [-p.w / 2, 0, BO_T, p.d], [p.w / 2, 0, BO_T, p.d]] as const) {
      const bo = new THREE.Mesh(new THREE.BoxGeometry(w, BO_H, d), earth);
      bo.position.set(p.x + dx, y + BO_H / 2 - 0.04, p.z + dz);
      g.add(bo);
    }
    if (p.dang !== 'chin' && !p.mine) {
      const iw = p.w - BO_T;
      const id = p.d - BO_T;
      const plane = new THREE.PlaneGeometry(iw, id, Math.ceil(iw), Math.ceil(id));
      if (soft) setShore(plane, rectEdge(iw, id), Math.min(iw, id) / 2);
      plane.rotateX(-Math.PI / 2).translate(p.x, y + NUOC_Y, p.z);
      nuoc.push(plane);
    }
    const m = BO_T;
    if (p.mine) continue; // thửa nhà mình: lúa + nước đổi theo luật — `ruongNha.ts`
    raiKhom(khom, rand, p.x - p.w / 2 + m, p.x + p.w / 2 - m, p.z - p.d / 2 + m, p.z + p.d / 2 - m, y + 0.02, BUOC_THUA, p.dang, mauLua(c, p.dang));
  }
  // bậc thang: mỗi bậc chia đoạn ~12 m, mỗi đoạn một dáng (xanh / chín / mạ) — màu mặt + khóm lúa thưa
  for (const t of q.terraces) {
    const z0 = Math.min(t.from, t.to);
    const z1 = Math.max(t.from, t.to);
    const steps = terraceSteps(t);
    steps.forEach((s, i) => {
      const bottom = -1.5;
      const body = new THREE.Mesh(new THREE.BoxGeometry(s.w, s.top - bottom, z1 - z0), earth);
      body.position.set(s.x, (s.top + bottom) / 2, (z0 + z1) / 2);
      g.add(body);
      const n = Math.max(1, Math.round((z1 - z0) / 12));
      const len = (z1 - z0) / n;
      for (let k = 0; k < n; k++) {
        const dang = RUONG_DANG[1 + Math.floor(rand() * 3)];
        const za = z0 + k * len + 0.25;
        const zb = za + len - 0.5;
        const inset = 0.35;
        const xa = s.x - s.w / 2 + (t.side === 'dong' ? inset : 0.15);
        const xb = s.x + s.w / 2 - (t.side === 'dong' ? 0.15 : inset);
        const top = new THREE.Mesh(new THREE.BoxGeometry(xb - xa, 0.08, zb - za), lambert(mauLua(c, dang)));
        top.position.set((xa + xb) / 2, s.top + 0.03, (za + zb) / 2);
        g.add(top);
        if (i < 5) raiKhom(khom, rand, xa, xb, za, zb, s.top + 0.06, BUOC_BAC, dang, mauLua(c, dang)); // bậc cao xa: chỉ màu mặt
      }
    });
  }
  // nước ruộng: một lưới
  if (nuoc.length) {
    const merged = mergeGeometries(nuoc);
    for (const n of nuoc) n.dispose();
    if (merged) {
      const mat = soft ? linkWaterClock(softWaterMaterial(look, sky, true)) : new THREE.MeshBasicMaterial({ color: look.water.shallow });
      scene.add(new THREE.Mesh(merged, mat));
    }
  }
  // khóm lúa: một InstancedMesh, màu theo instance
  if (khom.length) {
    const inst = new THREE.InstancedMesh(khomGeo(), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), khom.length);
    const m = new THREE.Matrix4();
    const q4 = new THREE.Quaternion();
    const e = new THREE.Euler();
    const v = new THREE.Vector3();
    const sc = new THREE.Vector3();
    khom.forEach((k, i) => {
      e.set((rand() - 0.5) * 0.15, rand() * Math.PI * 2, (rand() - 0.5) * 0.15);
      m.compose(v.set(k.x, k.y, k.z), q4.setFromEuler(e), sc.set(1 + k.h, k.h, 1 + k.h));
      inst.setMatrixAt(i, m);
      inst.setColorAt(i, k.color);
    });
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere(); // bao mọi khóm — không bị cắt nhầm khi khóm mẫu ra ngoài khung
    scene.add(inst);
  }
  return khom.length;
}
