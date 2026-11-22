/**
 * Đá tự nhiên của hốc núi (V-246, `alcoves[].rocky`): phủ lên các khối vách / mái của `hocNui.ts` — chỉ là hình, vật cản và tấm
 * đi giữ nguyên. Gồm: mặt đá nhiều mặt lệch (lưới chia ô, đỉnh trong đẩy ra ngẫu nhiên, mép giữ phẳng để liền khối) loang 4
 * tông xám ấm, rêu ở mặt ngửa / mép miệng hốc; cửa vòm đá ở mép mái (hai trụ nửa nổi trên vách, góc vòm cong, xà đá có đường
 * chạm mây, gờ mái); thạch nhũ + đá rủ ở trần; đá tảng bo cạnh miệng hốc cho vách liền mặt núi; dây leo; đèn đá treo vách
 * (lòng đèn tự sáng — không đèn thật, rule 4).
 *
 * Ngân sách: mọi khối đá / rêu là Lambert đứng yên → cảnh mềm gộp chung một khối (bóng nướng màu đỉnh: trần tối ấm); lòng đèn
 * dùng chung MỘT vật liệu tự sáng → +1 draw call. Độ gồ vách ≤ `amp` (≤ 0,45 m < bán kính người 0,5) → không lấn lối đi.
 */
import * as THREE from 'three';
import { lambert } from './materials';
import { DEFAULT_ALCOVE_ROCKY, type AlcoveRockySpec, type AlcoveSpec } from './spec';
import type { AlcoveLayout } from './hocNui';

type V3 = [number, number, number];

/** cỡ ô lưới mặt đá (m) */
const CELL = 1.3;
/** mặt đá nổi tối thiểu trên mặt khối (chống chớp) */
const LIFT = 0.03;
/** cỡ mảng loang màu (m) */
const PATCH = 2.5;
/** tỉ lệ pha ánh ấm vào đá lòng hốc */
const WARM_MIX = 0.3;
/** bán kính góc vòm cửa (m), độ nổi trụ cổng trên vách (m) */
const ARCH_R = 1.8;
const PILLAR_OUT = 0.45;
/** xà cổng: dưới đáy mái bao nhiêu, cao, nhô ra trước mép mái */
const BEAM_DROP = 0.7;
const BEAM_H = 1.7;
const BEAM_OUT = 0.5;

function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** băm 3 số nguyên → 0…1 (mảng loang màu ổn định) */
function hash3(a: number, b: number, c: number): number {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

function geoFrom(points: number[]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((points.length / 3) * 2).fill(0), 2));
  g.computeVertexNormals(); // không chỉ mục → mỗi mặt một pháp tuyến (low-poly)
  return g;
}

/** Gom tam giác theo màu → mỗi màu một khối (cảnh mềm gộp hết về một draw call). */
class Buckets {
  private by = new Map<string, number[]>();
  push(color: string, tri: number[]): void {
    const list = this.by.get(color) ?? [];
    list.push(...tri);
    this.by.set(color, list);
  }
  flush(group: THREE.Group): void {
    for (const [color, pts] of this.by) group.add(new THREE.Mesh(geoFrom(pts), lambert(color)));
  }
}

interface Face {
  o: V3;
  u: V3;
  v: V3;
  ul: number;
  vl: number;
  /** pháp tuyến ra ngoài (u × v hoặc ngược — tự đảo vòng tam giác cho khớp) */
  n: V3;
  amp: number;
  /** màu một tam giác: tâm (s, t ∈ 0…1), ny pháp tuyến thật, ô loang */
  color: (s: number, t: number, ny: number, patch: number) => string;
}

/** Mặt đá gồ ghề phủ lên một mặt khối: mép giữ sát mặt khối (liền với khối bên cạnh), đỉnh trong đẩy ra 20–100 % `amp`. */
function rockFace(f: Face, rnd: () => number, out: Buckets, id: number): void {
  const nu = Math.max(1, Math.round(f.ul / CELL));
  const nv = Math.max(1, Math.round(f.vl / CELL));
  const pts: V3[][] = [];
  for (let i = 0; i <= nu; i++) {
    pts.push([]);
    for (let j = 0; j <= nv; j++) {
      const edge = i === 0 || j === 0 || i === nu || j === nv;
      const ju = edge ? 0 : (rnd() - 0.5) * 0.5 * (f.ul / nu);
      const jv = edge ? 0 : (rnd() - 0.5) * 0.5 * (f.vl / nv);
      const off = edge ? LIFT : LIFT + f.amp * (0.2 + 0.8 * rnd());
      pts[i].push(add(add(add(f.o, f.u, (i / nu) * f.ul + ju), f.v, (j / nv) * f.vl + jv), f.n, off));
    }
  }
  const tri = (a: V3, b: V3, c: V3, s: number, t: number): void => {
    const e1 = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const e2 = new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
    const nrm = e1.cross(e2).normalize();
    const flip = nrm.x * f.n[0] + nrm.y * f.n[1] + nrm.z * f.n[2] < 0;
    const ny = flip ? -nrm.y : nrm.y;
    const patch = hash3(Math.floor((s * f.ul) / PATCH), Math.floor((t * f.vl) / PATCH), id);
    out.push(f.color(s, t, ny, patch), flip ? [...a, ...c, ...b] : [...a, ...b, ...c]);
  };
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) {
      const [a, b, c, d] = [pts[i][j], pts[i + 1][j], pts[i + 1][j + 1], pts[i][j + 1]];
      const s = (i + 0.5) / nu;
      const t = (j + 0.5) / nv;
      if ((i + j) % 2) {
        tri(a, b, c, s, t);
        tri(a, c, d, s, t);
      } else {
        tri(a, b, d, s, t);
        tri(b, c, d, s, t);
      }
    }
  }
}

/** Tảng đá nhiều mặt (khối 20 mặt méo), đặt tâm (x, y, z), cỡ (sx, sy, sz). */
function boulder(color: string, x: number, y: number, z: number, sx: number, sy: number, sz: number, rnd: () => number): THREE.Mesh {
  const g = new THREE.IcosahedronGeometry(1, 0);
  const pos = g.getAttribute('position');
  const moved = new Map<string, V3>();
  for (let i = 0; i < pos.count; i++) {
    const key = `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`;
    let p = moved.get(key);
    if (!p) {
      const k = 0.75 + 0.4 * rnd();
      p = [pos.getX(i) * k, pos.getY(i) * k, pos.getZ(i) * k];
      moved.set(key, p);
    }
    pos.setXYZ(i, p[0], p[1], p[2]);
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, lambert(color));
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  m.rotation.set((rnd() - 0.5) * 0.6, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.6);
  return m;
}

function block(color: string, w: number, h: number, d: number, x: number, y: number, z: number, mat?: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat ?? lambert(color));
  m.position.set(x, y, z);
  return m;
}

/** Góc vòm cửa: miếng đá lấp góc giữa mặt trụ (s = 0) và đáy xà (y = R), mép cong cung tròn; `dir` = ±1 hướng vào lòng cửa. */
function archCorner(color: string, dir: 1 | -1, depth: number): THREE.Mesh {
  const R = ARCH_R;
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(0, R);
  s.lineTo(dir * R, R);
  if (dir > 0) s.absarc(R, 0, R, Math.PI / 2, Math.PI, false);
  else s.absarc(-R, 0, R, Math.PI / 2, 0, true);
  return new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 6 }), lambert(color));
}

/** Một cụm mây chạm nổi trên mặt xà (3 đĩa chồng + đuôi), mặt nhìn +z. */
function cloud(group: THREE.Group, color: string, x: number, y: number, z: number, flip: number): void {
  const discs: [number, number, number][] = [
    [-0.32, -0.04, 0.26],
    [0, 0.06, 0.34],
    [0.3, -0.05, 0.24],
  ];
  for (const [dx, dy, r] of discs) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.1, 10), lambert(color));
    m.rotation.x = Math.PI / 2;
    m.position.set(x + dx * flip, y + dy, z + 0.05);
    group.add(m);
  }
  const tail = block(color, 0.75, 0.1, 0.08, x + 0.62 * flip, y - 0.2, z + 0.04);
  tail.rotation.z = -0.25 * flip;
  group.add(tail);
}

/** Dây leo rủ từ (x, yTop, z) dài `len`, sát mặt có pháp tuyến (nx, nz). */
function vine(group: THREE.Group, colors: [string, string], x: number, yTop: number, z: number, len: number, nx: number, nz: number, rnd: () => number): void {
  const n = Math.max(3, Math.round(len / 0.32));
  const phase = rnd() * 6;
  for (let i = 0; i < n; i++) {
    const wig = Math.sin(phase + i * 0.7) * 0.18;
    const leaf = block(colors[i % 2], 0.3, 0.24, 0.07, x + wig * Math.abs(nz) + nx * 0.07, yTop - i * 0.32, z + wig * Math.abs(nx) + nz * 0.07);
    leaf.rotation.set(rnd() - 0.5, Math.atan2(nx, nz) + (rnd() - 0.5) * 0.8, rnd() - 0.5);
    group.add(leaf);
  }
}

/** Đèn đá treo vách: tay đỡ + thân đá + lòng đèn tự sáng + mũ; mặt nhìn theo (nx, nz). */
function wallLamp(group: THREE.Group, gate: string, glow: THREE.Material, x: number, y: number, z: number, nx: number, nz: number): void {
  const along = (d: number): [number, number] => [x + nx * d, z + nz * d];
  const [ax, az] = along(0.25);
  group.add(block(gate, nx ? 0.5 : 0.16, 0.16, nz ? 0.5 : 0.16, ax, y - 0.45, az)); // tay đỡ
  const [bx, bz] = along(0.5);
  group.add(block(gate, 0.6, 0.12, 0.6, bx, y - 0.32, bz)); // đế
  group.add(block(gate, 0.44, 0.46, 0.44, bx, y, bz, glow)); // lòng đèn sáng
  for (const [px, pz] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    group.add(block(gate, 0.08, 0.5, 0.08, bx + px * 0.24, y, bz + pz * 0.24)); // bốn cột đá ôm lòng đèn
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.36, 4), lambert(gate));
  cap.rotation.y = Math.PI / 4;
  cap.position.set(bx, y + 0.42, bz);
  group.add(cap);
}

/** Dựng đá tự nhiên cho một hốc (mọi khối thêm vào `group`; gọi trước khi gộp cảnh). */
export function addRockyAlcove(group: THREE.Group, a: AlcoveSpec, L: AlcoveLayout): void {
  const R: AlcoveRockySpec = { ...DEFAULT_ALCOVE_ROCKY, ...a.rocky };
  const rnd = rng(R.seed);
  const out = new Buckets();
  const warm = R.tones.map((t) => '#' + new THREE.Color(t).lerp(new THREE.Color(R.warm), WARM_MIX).getHexString());
  const tone = (list: string[], p: number): string => list[Math.min(list.length - 1, Math.floor(p * list.length))];

  const { x0, x1, z0, z1 } = L.inner;
  const w = L.roof.x0 < x0 ? x0 - L.roof.x0 : 0;
  const zb = L.roof.z0;
  const { floorY: fy, ceilY: cy, roofTo: rz } = a;
  const top = L.blocks[0].y1;
  const y0 = fy - 0.1;
  const amp = Math.min(0.45, R.amp);

  // màu: lòng hốc pha ấm; mặt ngửa (ny > 0,45) → rêu; mép miệng hốc (gần z1 / đỉnh) điểm rêu
  const inner = (_s: number, _t: number, ny: number, p: number): string => (ny > 0.45 ? R.moss[0] : tone(warm, p));
  const mouth =
    (mossFrom: number) =>
    (_s: number, t: number, ny: number, p: number): string =>
      ny > 0.55 || (t > mossFrom && p > 0.72) ? R.moss[p > 0.86 ? 1 : 0] : tone(R.tones, p);
  const plain = (_s: number, _t: number, ny: number, p: number): string => (ny > 0.5 ? R.moss[1] : tone(R.tones, p));

  const X: V3 = [1, 0, 0];
  const Y: V3 = [0, 1, 0];
  const Z: V3 = [0, 0, 1];
  const faces: Face[] = [
    // vách hai bên trong lòng (dưới mái) + phần nhô ra trước mép mái (cao tới mặt sân trên)
    { o: [x0, y0, z0], u: Z, v: Y, ul: rz - z0, vl: cy - y0, n: [1, 0, 0], amp, color: inner },
    { o: [x1, y0, z0], u: Z, v: Y, ul: rz - z0, vl: cy - y0, n: [-1, 0, 0], amp, color: inner },
    { o: [x0, y0, rz], u: Z, v: Y, ul: z1 - rz, vl: top - y0, n: [1, 0, 0], amp, color: mouth(0.82) },
    { o: [x1, y0, rz], u: Z, v: Y, ul: z1 - rz, vl: top - y0, n: [-1, 0, 0], amp, color: mouth(0.82) },
    // vách sau, trần (đá gồ hơn), mặt trước mái trên xà
    { o: [x0, y0, z0], u: X, v: Y, ul: x1 - x0, vl: cy - y0, n: [0, 0, 1], amp, color: inner },
    { o: [x0, cy, z0], u: X, v: Z, ul: x1 - x0, vl: rz - z0, n: [0, -1, 0], amp: amp * 1.3, color: inner },
    { o: [x0, cy, rz], u: X, v: Y, ul: x1 - x0, vl: top - cy, n: [0, 0, 1], amp, color: mouth(0.75) },
    // mặt trước hai vách (miệng hốc) + mặt ngoài hai vách + đỉnh hai vách trước mép mái (rêu)
    { o: [x0 - w, y0, z1], u: X, v: Y, ul: w, vl: top - y0, n: [0, 0, 1], amp, color: mouth(0.8) },
    { o: [x1, y0, z1], u: X, v: Y, ul: w, vl: top - y0, n: [0, 0, 1], amp, color: mouth(0.8) },
    { o: [x0 - w, y0, zb], u: Z, v: Y, ul: z1 - zb, vl: top - y0, n: [-1, 0, 0], amp, color: plain },
    { o: [x1 + w, y0, zb], u: Z, v: Y, ul: z1 - zb, vl: top - y0, n: [1, 0, 0], amp, color: plain },
    { o: [x0 - w, top, rz], u: X, v: Z, ul: w, vl: z1 - rz, n: [0, 1, 0], amp: 0.15, color: plain },
    { o: [x1, top, rz], u: X, v: Z, ul: w, vl: z1 - rz, n: [0, 1, 0], amp: 0.15, color: plain },
  ];
  faces.forEach((f, i) => rockFace(f, rnd, out, i));
  out.flush(group);

  // tảng đá bo hai cạnh đứng ngoài miệng hốc + mép đỉnh — vách liền mặt núi, không thấy góc hộp
  for (const side of [-1, 1]) {
    const xe = side < 0 ? x0 - w : x1 + w;
    for (let y = fy + 1; y < top; y += 1.7) {
      group.add(boulder(tone(R.tones, rnd()), xe, y, z1 - 0.4, 0.6 + 0.15 * rnd(), 0.8 + 0.3 * rnd(), 0.55, rnd));
    }
    for (let x = 0; x <= 1; x += 0.34) {
      const xx = side < 0 ? x0 - w + x * w : x1 + x * w;
      const mossy = rnd() > 0.4;
      group.add(boulder(mossy ? R.moss[0] : tone(R.tones, rnd()), xx, top + 0.15, z1 - 0.45, 0.6, 0.35 + 0.2 * rnd(), 0.55, rnd));
      group.add(boulder(tone(R.tones, rnd()), side < 0 ? x0 + 0.1 : x1 - 0.1, top + 0.1, rz + 0.6 + x * (z1 - rz - 1.2), 0.45, 0.4, 0.6, rnd));
    }
  }

  // trần: thạch nhũ ngắn sát vách + đá rủ
  const drips: [number, number][] = [];
  for (let i = 0; i < 6; i++) {
    const t = (i + 0.5) / 6;
    drips.push([x0 + 0.9 + rnd() * 1.3, z0 + t * (rz - z0)], [x1 - 0.9 - rnd() * 1.3, z0 + t * (rz - z0)]);
  }
  for (let i = 0; i < 5; i++) drips.push([x0 + ((i + 0.5) / 5) * (x1 - x0), z0 + 0.8 + rnd() * 1.2]);
  for (const [x, z] of drips) {
    const h = 0.6 + rnd() * 1.1;
    const r = 0.22 + rnd() * 0.2;
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), lambert(tone(warm, rnd())));
    c.rotation.set(Math.PI + (rnd() - 0.5) * 0.25, rnd() * 3, (rnd() - 0.5) * 0.25);
    c.position.set(x, cy - h / 2 + 0.1, z);
    group.add(c);
  }
  for (let i = 0; i < 7; i++) {
    const x = x0 + 1.5 + rnd() * (x1 - x0 - 3);
    const z = z0 + 1 + rnd() * (rz - z0 - 2);
    group.add(boulder(tone(warm, rnd()), x, cy + 0.1, z, 0.7 + rnd() * 0.5, 0.45 + rnd() * 0.25, 0.6 + rnd() * 0.4, rnd));
  }

  // cửa vòm đá ở mép mái: hai trụ nửa nổi trên vách, góc vòm cong, xà chạm mây, gờ mái
  const g = R.gate;
  const beamY0 = cy - BEAM_DROP;
  for (const side of [-1, 1] as const) {
    const face = side < 0 ? x0 : x1;
    const cx = face - side * (PILLAR_OUT - 0.4) / 2; // trụ từ trong vách 0,4 m ra tới PILLAR_OUT
    const pw = PILLAR_OUT + 0.4;
    group.add(block(g, pw, beamY0 - fy, 1.3, cx, (fy + beamY0) / 2, rz)); // thân trụ
    group.add(block(g, pw + 0.02, 0.55, 1.6, cx, fy + 0.27, rz)); // chân tảng
    group.add(block(g, pw + 0.02, 0.4, 1.6, cx, beamY0 - 0.2, rz)); // đầu trụ
    group.add(block(R.carve, 0.04, beamY0 - fy - 1.6, 0.7, face - side * (PILLAR_OUT + 0.01), (fy + beamY0) / 2, rz)); // rãnh chạm thân trụ
    const corner = archCorner(g, side < 0 ? 1 : -1, 1.0);
    corner.position.set(face - side * PILLAR_OUT, beamY0 - ARCH_R, rz - 0.5);
    group.add(corner);
  }
  const bw = x1 - x0 + 1.2;
  group.add(block(g, bw, BEAM_H, 0.8 + BEAM_OUT, (x0 + x1) / 2, beamY0 + BEAM_H / 2, rz - 0.4 + BEAM_OUT / 2)); // xà
  group.add(block(g, bw + 0.6, 0.28, 1.1 + BEAM_OUT, (x0 + x1) / 2, beamY0 + BEAM_H + 0.14, rz - 0.4 + BEAM_OUT / 2 + 0.1)); // gờ mái
  const zf = rz + BEAM_OUT;
  const ym = beamY0 + BEAM_H / 2;
  group.add(block(R.carve, 2.4, 0.08, 0.08, (x0 + x1) / 2, beamY0 + BEAM_H - 0.18, zf + 0.04)); // chỉ viền trên
  group.add(block(R.carve, bw - 0.6, 0.08, 0.08, (x0 + x1) / 2, beamY0 + 0.18, zf + 0.04)); // chỉ viền dưới
  group.add(block(g, 2.2, 0.9, 0.1, (x0 + x1) / 2, ym, zf + 0.05)); // ô trơn giữa (không chữ)
  const span = (x1 - x0) / 2;
  for (const k of [0.32, 0.66]) {
    cloud(group, R.carve, (x0 + x1) / 2 - span * k, ym, zf, -1);
    cloud(group, R.carve, (x0 + x1) / 2 + span * k, ym, zf, 1);
  }
  // rêu trên gờ mái hai đầu + dây leo rủ
  for (const side of [-1, 1]) {
    const xe = side < 0 ? x0 + 0.6 : x1 - 0.6;
    group.add(boulder(R.moss[0], xe, beamY0 + BEAM_H + 0.3, zf - 0.1, 0.9, 0.18, 0.45, rnd));
    vine(group, R.moss, xe + side * -0.3, beamY0 + BEAM_H, zf + 0.15, 1.6 + rnd(), 0, 1, rnd);
    vine(group, R.moss, side < 0 ? x0 - w + 0.5 : x1 + w - 0.5, top, z1 + amp + 0.1, 4 + rnd() * 2, 0, 1, rnd);
    vine(group, R.moss, side < 0 ? x0 - 0.6 : x1 + 0.6, top, z1 + amp + 0.1, 2.5 + rnd() * 1.5, 0, 1, rnd);
    vine(group, R.moss, side < 0 ? x0 + 1.5 : x1 - 1.5, top - 0.1, rz + amp + 0.1, 2.2 + rnd(), 0, 1, rnd);
  }

  // đèn đá treo vách trong hốc (lòng đèn chung một vật liệu tự sáng → 1 draw call)
  const glow = lambert(R.lamp, { emissive: R.lamp, emissiveIntensity: 0.6 });
  const ly = fy + 3.4;
  const lz = z0 + (rz - z0) * 0.45;
  wallLamp(group, g, glow, x0, ly, lz, 1, 0);
  wallLamp(group, g, glow, x1, ly, lz, -1, 0);
  wallLamp(group, g, glow, x0 + (x1 - x0) * 0.22, ly, z0, 0, 1);
  wallLamp(group, g, glow, x1 - (x1 - x0) * 0.22, ly, z0, 0, 1);
}
