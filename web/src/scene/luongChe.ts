/**
 * Luống chè (V-46; V-341 dựng lại thành chuỗi bụi chè): mỗi luống là chuỗi bụi tròn chồng nhau (`teaBushes`) — tán dẹt, mặt
 * hái xén phẳng hơi gợn, phình nhẹ ở mặt hái như ô chè thật; gốc nâu thấp lộ ở chân giữa các bụi; rãnh đất dưới / giữa hàng.
 * Hình sinh bằng code (không nạp model) rồi gộp **một lưới** cả đồi (1 draw call). Màu nướng vào màu đỉnh: chân tối (bóng) →
 * sườn → mặt hái, đốm búp non vàng chanh trên mặt hái; mỗi bụi sáng tối lệch nhẹ. Gió lay theo `aSway` (0 ở gốc / đất → 1 ở
 * mặt hái), pha theo toạ độ thế giới. Va chạm: một hộp thấp mỗi luống (như cũ — không che camera).
 */
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Colliders } from '../collision/colliders';
import type { LookSpec } from './look';
import { teaBox, teaBushes, teaSegments, type TeaSegment } from './luongCheLayout';
import { softMaterial } from './materials';
import { markDynamic } from './merge';
import { seededRandom } from './random';
import type { TeaRowSpec, TeaStyle } from './spec';
import type { GroundY } from './terrainHeight';

/** chìm chân bụi xuống đất một chút để không hở trên đất hơi gồ */
const SINK = 0.03;
/** tán bắt đầu ở bao nhiêu phần chiều cao (dưới đó lộ gốc) */
const CANOPY_FOOT = 0.14;
/** rãnh đất nổi trên mặt đất (tránh lẫn mặt đất) */
const SOIL_LIFT = 0.02;
/** rãnh đất rộng hơn luống mỗi bên (m) */
const SOIL_PAD = 0.15;

export interface TeaRows {
  mesh: THREE.Mesh;
  segments: (TeaSegment & { y: number })[];
  /** số bụi chè (đo / test) */
  bushes: number;
}

/** băm số (0…1) theo vị trí đỉnh — đỉnh trùng chỗ (đường nối hình cầu) ra cùng số nên không nứt */
function hash(x: number, y: number, z: number, seed: number): number {
  const v = Math.sin(Math.round(x * 997) * 12.9898 + Math.round(y * 991) * 78.233 + Math.round(z * 983) * 37.719 + seed * 4.581) * 43758.5453;
  return v - Math.floor(v);
}

let baseBall: THREE.BufferGeometry | null = null;
/** cầu thấp đa giác đã hàn đường nối (56 tam giác) — khuôn của mọi bụi */
function ball(): THREE.BufferGeometry {
  if (!baseBall) {
    const g = new THREE.SphereGeometry(1, 7, 5);
    g.deleteAttribute('uv');
    g.deleteAttribute('normal');
    baseBall = mergeVertices(g);
  }
  return baseBall;
}

const C = { foot: new THREE.Color(), side: new THREE.Color(), top: new THREE.Color(), shoot: new THREE.Color(), trunk: new THREE.Color(), soil: new THREE.Color() };

function setPalette(st: TeaStyle): void {
  C.foot.set(st.colors[0]);
  C.side.set(st.colors[1]);
  C.top.set(st.colors[2]);
  C.shoot.set(st.bush.shoot);
  C.trunk.set(st.bush.trunk);
  C.soil.set(st.bush.soil);
}

/**
 * Một bụi chè, toạ độ riêng: gốc ở (0, 0, 0), dài `length` theo x, ngang `width` theo z, cao `height`. `seed` đổi gợn / đốm /
 * độ sáng. Có `color` + `aSway`; pháp tuyến tính sẵn.
 */
export function teaBushGeometry(length: number, width: number, height: number, st: TeaStyle, seed: number): THREE.BufferGeometry {
  const g = ball().clone();
  const pos = g.getAttribute('position');
  const yb = height * CANOPY_FOOT;
  const yc = (height + yb) / 2;
  const hh = (height - yb) / 2;
  const cut = height * (0.96 + 0.04 * hash(1, 2, 3, seed)); // mặt hái
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    const n = 1 + (hash(px, py, pz, seed) - 0.5) * 0.22; // mép lượn, không tròn đều
    const flare = 1 + 0.1 * Math.max(0, py); // ô chè: phình ở mặt hái, thót ở chân
    let y = yc + py * hh * 1.6 * (1 + (n - 1) * 0.5);
    // xén phẳng mặt hái, gợn ±2 cm
    const ripple = (hash(pz, px, py, seed + 7) - 0.5) * 0.04;
    if (y > cut + ripple) y = cut + ripple;
    y = Math.max(yb, y);
    pos.setXYZ(i, (px * length) / 2 * n * flare, y, (pz * width) / 2 * n * flare);
  }
  g.computeVertexNormals();
  const nor = g.getAttribute('normal');
  const col = new Float32Array(pos.count * 3);
  const sway = new Float32Array(pos.count);
  const c = new THREE.Color();
  const tint = 0.92 + 0.14 * hash(3, 1, 4, seed);
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const up = nor.getY(i);
    const t = Math.min(1, Math.max(0, (y - yb) / (height - yb)));
    // chân tối (bóng nướng) → sườn → mặt hái: màu mặt hái chỉ nơi pháp tuyến hướng lên
    const k = Math.min(1, t * 0.8 + Math.max(0, up) * 0.45);
    if (k < 0.5) c.copy(C.foot).lerp(C.side, k / 0.5);
    else c.copy(C.side).lerp(C.top, (k - 0.5) / 0.5);
    // đốm búp non trên mặt hái
    if (up > 0.45 && hash(pos.getX(i), y, pos.getZ(i), seed + 13) < st.bush.shoots) c.lerp(C.shoot, 0.6 + 0.35 * hash(y, pos.getZ(i), pos.getX(i), seed));
    c.multiplyScalar(tint * (0.94 + 0.12 * hash(pos.getZ(i), pos.getX(i), y, seed + 3)));
    c.toArray(col, i * 3);
    sway[i] = t * t;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aSway', new THREE.BufferAttribute(sway, 1));
  return g;
}

/** Gốc chè: thân nâu bốn mặt, hở hai đầu (8 tam giác), cao tới trong tán. */
function trunkGeometry(height: number, lean: number): THREE.BufferGeometry {
  const h = height * (CANOPY_FOOT + 0.1);
  const g = new THREE.CylinderGeometry(0.035, 0.055, h, 4, 1, true);
  g.deleteAttribute('uv');
  g.translate(0, h / 2, 0);
  g.rotateZ(lean);
  const n = g.getAttribute('position').count;
  const col = new Float32Array(n * 3);
  const pos = g.getAttribute('position');
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) c.copy(C.trunk).multiplyScalar(0.55 + 0.35 * Math.min(1, pos.getY(i) / h)).toArray(col, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('aSway', new THREE.BufferAttribute(new Float32Array(n), 1));
  return g;
}

/**
 * Rãnh đất một luống: dải phẳng theo mặt đất (chia khúc theo bụi), mép lượn nhẹ, giữa tối hơn (bóng tán). Toạ độ thế giới.
 */
function soilGeometry(row: TeaRowSpec, st: TeaStyle, groundY: GroundY, rand: () => number): THREE.BufferGeometry {
  const bushes = teaBushes(row, st);
  const half = (bushes[0].width / 2 + SOIL_PAD) * 1;
  const L = st.bush.length / 2;
  const n = bushes.length;
  const p: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  const edge = new THREE.Color().copy(C.soil);
  const mid = new THREE.Color().copy(C.soil).multiplyScalar(0.7);
  // điểm dọc luống: trước bụi đầu, giữa các bụi, sau bụi cuối
  const along = [-L, ...bushes.slice(0, -1).map((_, i) => 0.5 + i), n - 1 + 1e-6];
  const pt = (k: number): { x: number; z: number } => {
    if (k <= 0) {
      const b = bushes[0];
      return b.alongX ? { x: b.x + k, z: b.z } : { x: b.x, z: b.z + k };
    }
    if (k >= n - 1) {
      const b = bushes[n - 1];
      return b.alongX ? { x: b.x + L, z: b.z } : { x: b.x, z: b.z + L };
    }
    const a = bushes[Math.floor(k)];
    const b = bushes[Math.ceil(k)];
    const f = k - Math.floor(k);
    return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f };
  };
  along.forEach((k, i) => {
    const q = pt(k);
    const ax = bushes[0].alongX;
    for (const [side, c] of [[-1, edge], [0, mid], [1, edge]] as const) {
      const w = side === 0 ? 0 : side * half * (0.8 + 0.35 * rand());
      const x = ax ? q.x : q.x + w;
      const z = ax ? q.z + w : q.z;
      p.push(x, groundY(x, z) + SOIL_LIFT, z);
      c.toArray(col, col.length);
    }
    if (i > 0) {
      const a = (i - 1) * 3;
      const b = i * 3;
      // hai dải (trái – giữa, giữa – phải), mặt hướng lên
      const quads = [[a, a + 1, b, b + 1], [a + 1, a + 2, b + 1, b + 2]];
      for (const [p0, p1, q0, q1] of quads) {
        if (ax) idx.push(p0, p1, q0, q0, p1, q1);
        else idx.push(p0, q0, p1, p1, q0, q1);
      }
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('aSway', new THREE.BufferAttribute(new Float32Array(p.length / 3), 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  // mặt hướng lên (thứ tự đỉnh có thể ngược theo hướng luống)
  const nor = g.getAttribute('normal');
  if (nor.count && nor.getY(0) < 0) {
    const ix = g.getIndex()!;
    for (let i = 0; i < ix.count; i += 3) {
      const t = ix.getX(i + 1);
      ix.setX(i + 1, ix.getX(i + 2));
      ix.setX(i + 2, t);
    }
    g.computeVertexNormals();
  }
  return g;
}

/** Hình cả đồi chè (toạ độ thế giới): bụi + gốc + rãnh đất, gộp một lưới. */
export function teaHillGeometry(rows: TeaRowSpec[], st: TeaStyle, groundY: GroundY = () => 0): { geometry: THREE.BufferGeometry; bushes: number } {
  setPalette(st);
  const rand = seededRandom(rows.length * 131 + 7);
  const parts: THREE.BufferGeometry[] = [];
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  let count = 0;
  for (const row of rows) {
    parts.push(soilGeometry(row, st, groundY, rand));
    for (const b of teaBushes(row, st)) {
      const jx = (rand() - 0.5) * 0.06;
      const x = b.alongX ? b.x + jx : b.x + (rand() - 0.5) * 0.05;
      const z = b.alongX ? b.z + (rand() - 0.5) * 0.05 : b.z + jx;
      const y = groundY(x, z) - SINK;
      const s = 0.92 + rand() * 0.14;
      const h = b.height * (0.95 + rand() * 0.08);
      const bush = teaBushGeometry(st.bush.length * s, b.width * (0.96 + rand() * 0.08), h + SINK, st, Math.floor(rand() * 1e6));
      q.setFromAxisAngle(up, (b.alongX ? 0 : Math.PI / 2) + (rand() - 0.5) * 0.25);
      m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1));
      parts.push(bush.applyMatrix4(m));
      const trunk = trunkGeometry(h, (rand() - 0.5) * 0.3);
      q.setFromAxisAngle(up, rand() * Math.PI);
      m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1));
      parts.push(trunk.applyMatrix4(m));
      count++;
    }
  }
  // mọi phần cùng có chỉ số (cầu hàn đỉnh có, trụ có, rãnh có)
  const geometry = mergeGeometries(parts.map((g) => (g.index ? g : mergeVertices(g))), false) ?? new THREE.BufferGeometry();
  for (const g of parts) g.dispose();
  return { geometry, bushes: count };
}

/**
 * Dựng mọi luống: một lưới gộp (1 draw call), hộp va chạm mỗi luống (thấp, không che camera — như lan can). `groundY`: chân
 * bụi / rãnh đất theo mặt đất. `segments` (đoạn ≤ `segment` m) giữ cho bướm / sương / chỗ học từ.
 */
export function addTeaRows(scene: THREE.Scene, colliders: Colliders, rows: TeaRowSpec[], st: TeaStyle, look: LookSpec, groundY: GroundY = () => 0): TeaRows {
  const segments = rows.flatMap((r) => teaSegments(r, st)).map((s) => ({ ...s, y: groundY(s.x, s.z) }));
  const mat = softMaterial(look.wrap, THREE.FrontSide, { amp: look.wind * st.wind, sway: true, world: true });
  const { geometry, bushes } = teaHillGeometry(rows, st, groundY);
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.name = 'doi-che';
  for (const r of rows) {
    const b = teaBox(r, st);
    colliders.add(b.x, b.z, b.w, b.d);
  }
  markDynamic(mesh); // có gió riêng (aSway) — không gộp vào khối tĩnh
  scene.add(mesh);
  return { mesh, segments, bushes };
}
