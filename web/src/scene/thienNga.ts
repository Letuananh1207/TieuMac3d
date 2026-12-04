/**
 * Đôi thiên nga trên ao (V-326, prop `ngong` — thay con ngỗng khối cũ): dáng cách điệu mềm — cổ cong chữ S thanh, đầu nhỏ, mỏ cam
 * gốc đen, cánh khép ôm thân ba lớp lông xếp, đuôi vểnh nhẹ, trắng ấm có bóng nướng xám nhạt (màu đỉnh, vật liệu cảnh mềm Lambert).
 * Cả đôi một InstancedMesh (1 draw call, không bóng thật): cổ / cánh / vệt nước chữ V sau thân uốn trong vertex shader theo
 * dáng từng con (`aPose`, CPU ghi mỗi khung). Cách bơi (`SwanPair`): lướt chậm có vệt chữ V, có lúc dừng trôi ngó quanh, rỉa
 * lông cánh, chúi đầu kiếm ăn (đuôi vểnh), thỉnh thoảng vươn cổ duỗi cánh; con sau bơi kèm con đầu; quay mượt (giới hạn tốc
 * độ + gia tốc quay), ở trong vùng bơi elip quanh gốc vật, tránh nhau.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { softMaterial } from './materials';
import { markDynamic } from './merge';

/** mặt nước cao hơn nền 0,06 m (`water.ts` — `waterSurfaceAt`) */
const MAT_NUOC = 0.06;
/** vùng bơi: elip bán trục (m) quanh gốc vật — như vòng bơi 1,5 m của ngỗng cũ, không ra khỏi chỗ cũ */
export const ROAM_X = 1.7;
export const ROAM_Z = 1.35;
/** tốc độ quay tối đa (rad/s), gia tốc quay (rad/s²) */
export const SWAN_TURN = 0.7;
const SWAN_TURN_ACC = 1.5;
const SWIM = 0.16;
/** khoảng cách tối thiểu giữa hai con (m) */
const GAP = 0.85;

const WHITE = '#f8f3e8';
const GREY = '#bcbdb9';
const BEAK = '#e5782a';
const BLACK = '#1d1a19';
const WAKE = '#8c9ea6'; // màu gốc đã trừ ánh nắng (mặt phẳng ngửa lên được chiếu sáng ~1,45 lần)
/** màu nước ao ban ngày (gần đúng) — gợn nhạt dần về màu này cho mềm, vật liệu đục không có độ trong */
const WATER_TONE = '#68848e';
const ONE = new THREE.Vector3(1, 1, 1);

export type SwanAct = 'boi' | 'troi' | 'ria' | 'kiem' | 'vuon';

export interface Swan {
  x: number;
  z: number;
  a: number;
  w: number;
  v: number;
  act: SwanAct;
  t: number;
  len: number;
  tx: number;
  tz: number;
  side: 1 | -1;
  ph: number;
  /** dáng: cổ gập (rad, + = cúi tới trước), cổ xoay (rad), cánh mở 0–1, vệt nước 0–1, thân chúi (rad, + = đầu xuống đuôi vểnh) */
  pitch: number;
  yaw: number;
  wing: number;
  wake: number;
  body: number;
}

/** việc, trọng số, giây tối thiểu, thêm ngẫu nhiên */
const ACTS: [SwanAct, number, number, number][] = [
  ['boi', 0.45, 6, 6],
  ['troi', 0.2, 3, 3],
  ['ria', 0.15, 3, 2],
  ['kiem', 0.14, 2.5, 1.5],
  ['vuon', 0.06, 2.8, 0],
];

const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
const ease = (v: number, to: number, rate: number, dt: number): number => v + (to - v) * (1 - Math.exp(-rate * dt));

/** Cách bơi đôi thiên nga trong elip (`rx`, `rz`) quanh gốc — toạ độ cục bộ của vật. */
export class SwanPair {
  readonly swans: Swan[];
  private seed: number;
  private time = 0;

  constructor(
    seed: number,
    private readonly rx = ROAM_X,
    private readonly rz = ROAM_Z,
  ) {
    this.seed = Math.max(1, Math.floor(Math.abs(seed * 7919)) % 2147483646);
    this.swans = [0, 1].map((i) => {
      const a = this.rand() * Math.PI * 2;
      const x = Math.cos(a) * rx * 0.4 + i * 0.7;
      const z = Math.sin(a) * rz * 0.4;
      return { x, z, a: this.rand() * Math.PI * 2, w: 0, v: 0.05, act: 'boi' as SwanAct, t: 0, len: 4 + i * 2, tx: x, tz: z, side: i ? 1 : -1, ph: this.rand() * 6, pitch: 0.1, yaw: 0, wing: 0, wake: 0, body: 0 };
    });
    this.swans.forEach((s) => this.pickTarget(s, this.swans.indexOf(s)));
  }

  private rand(): number {
    this.seed = (this.seed * 16807) % 2147483647;
    return this.seed / 2147483647;
  }

  private pickTarget(s: Swan, i: number): void {
    if (i === 1) {
      // con sau: bơi kèm bên cạnh, lùi sau con đầu
      const l = this.swans[0];
      const off = 0.95;
      s.tx = l.x - Math.cos(l.a) * off * 0.6 - Math.sin(l.a) * off * s.side;
      s.tz = l.z - Math.sin(l.a) * off * 0.6 + Math.cos(l.a) * off * s.side;
    } else {
      const a = this.rand() * Math.PI * 2;
      const r = 0.35 + Math.sqrt(this.rand()) * 0.5;
      s.tx = Math.cos(a) * this.rx * r;
      s.tz = Math.sin(a) * this.rz * r;
    }
  }

  private nextAct(s: Swan, i: number): void {
    const far = i === 1 && Math.hypot(s.x - this.swans[0].x, s.z - this.swans[0].z) > 1.6;
    let r = this.rand();
    let pick = ACTS[0];
    if (!far && s.act === 'boi')
      for (const a of ACTS.slice(1)) {
        r -= a[1] / (1 - ACTS[0][1]);
        pick = a;
        if (r <= 0) break;
      }
    else if (!far && r > 0.75) pick = ACTS[1];
    s.act = pick[0];
    s.len = pick[2] + this.rand() * pick[3];
    s.t = 0;
    if (s.act === 'ria' || s.act === 'troi') s.side = this.rand() < 0.5 ? 1 : -1;
    if (s.act === 'boi') this.pickTarget(s, i);
  }

  update(dt: number): void {
    let left = dt;
    while (left > 1e-9) {
      const h = Math.min(1 / 20, left);
      this.time += h;
      this.swans.forEach((s, i) => this.step(s, i, h));
      left -= h;
    }
  }

  private step(s: Swan, i: number, dt: number): void {
    s.t += dt;
    if (s.t >= s.len) this.nextAct(s, i);
    const swim = s.act === 'boi';
    if (swim && (i === 1 || Math.hypot(s.tx - s.x, s.tz - s.z) < 0.3)) this.pickTarget(s, i);
    // hướng muốn: tới đích (đứng yên: giữ hướng) + vào trong khi sắp ra mép elip + tránh con kia
    const [dx, dz] = [s.tx - s.x, s.tz - s.z];
    const d = Math.hypot(dx, dz) || 1;
    let ux = swim ? dx / d : Math.cos(s.a) * 0.2;
    let uz = swim ? dz / d : Math.sin(s.a) * 0.2;
    const look = 0.35 + s.v * 2.5;
    const [px, pz] = [s.x + Math.cos(s.a) * look, s.z + Math.sin(s.a) * look];
    const e = Math.hypot(px / this.rx, pz / this.rz);
    if (e > 0.8) {
      const k = Math.min(2.5, (e - 0.8) * 6);
      ux -= (px / (e * this.rx)) * k;
      uz -= (pz / (e * this.rz)) * k;
    }
    const o = this.swans[1 - i];
    const od = Math.hypot(s.x - o.x, s.z - o.z);
    if (od < GAP * 1.4 && od > 1e-6) {
      const k = (1 - od / (GAP * 1.4)) * 3;
      ux += ((s.x - o.x) / od) * k;
      uz += ((s.z - o.z) / od) * k;
    }
    const err = wrap(Math.atan2(uz, ux) - s.a);
    const want = clamp(err * 1.5, -SWAN_TURN, SWAN_TURN) * (swim ? 1 : 0.4);
    const acc = SWAN_TURN_ACC * dt;
    s.w = clamp(s.w + clamp(want - s.w, -acc, acc), -SWAN_TURN, SWAN_TURN);
    s.a = wrap(s.a + s.w * dt);
    const vWant = swim ? SWIM * (0.5 + 0.5 * Math.max(0, Math.cos(err))) * (i === 1 ? clamp(d / 0.8, 0.6, 1.4) : 1) : s.act === 'troi' ? 0.025 : 0.008;
    s.v += clamp(vWant - s.v, -0.05 * dt, 0.08 * dt); // lướt: tăng / giảm tốc rất chậm
    s.x += Math.cos(s.a) * s.v * dt;
    s.z += Math.sin(s.a) * s.v * dt;
    const r = Math.hypot(s.x / this.rx, s.z / this.rz);
    if (r > 1) {
      s.x /= r;
      s.z /= r;
    }
    // dáng theo việc
    const t = this.time + s.ph;
    let pitch = 0.1 + 0.05 * Math.sin(t * 0.6);
    let yaw = 0.15 * Math.sin(t * 0.37);
    let wing = 0;
    let body = 0;
    if (s.act === 'troi') yaw = s.side * 0.45 * Math.sin(t * 0.3) + 0.1 * Math.sin(t * 1.3);
    else if (s.act === 'ria') {
      // cổ ngả ra sau, đầu vùi vào lớp lông cánh một bên, mỏ rỉa rung nhẹ
      pitch = -1.5 + 0.07 * Math.sin(t * 7);
      yaw = s.side * 0.6 + 0.12 * Math.sin(t * 9);
    } else if (s.act === 'kiem') {
      const k = s.t < s.len - 0.6 ? 1 : 0; // ngóc lên trước khi hết
      pitch = 0.1 + 1.55 * k;
      body = 0.5 * k;
    } else if (s.act === 'vuon') {
      pitch = -0.3;
      wing = s.t < s.len * 0.7 ? 1 : 0;
      body = -0.08;
    }
    const fast = s.act === 'ria' || s.act === 'kiem' ? 3 : 1.8;
    s.pitch = ease(s.pitch, pitch, fast, dt);
    s.yaw = ease(s.yaw, yaw, fast * 0.8, dt);
    s.wing = ease(s.wing, wing, 2.5, dt);
    s.body = ease(s.body, body, 2.2, dt);
    s.wake = ease(s.wake, clamp((s.v - 0.03) / (SWIM - 0.03), 0, 1), 2, dt);
  }
}

type Rig = [number, number, number]; // [cổ 0–1, cánh ±1 (bên), vệt nước]
type Paint = (x: number, y: number, z: number) => string | THREE.Color;

/** Ống cổ chữ S thuôn dần (gốc to → ngọn nhỏ), trọng số cổ = vị trí dọc ống. */
function neck(): [THREE.BufferGeometry, number[]] {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.1, 0.17),
    new THREE.Vector3(0, 0.22, 0.27),
    new THREE.Vector3(0, 0.36, 0.25),
    new THREE.Vector3(0, 0.47, 0.14),
    new THREE.Vector3(0, 0.565, 0.15),
    new THREE.Vector3(0, 0.61, 0.23),
  ]);
  const N = 16;
  const R = 8;
  const pos: number[] = [];
  const w: number[] = [];
  const idx: number[] = [];
  const side = new THREE.Vector3(1, 0, 0);
  const up = new THREE.Vector3();
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const c = curve.getPointAt(u);
    up.crossVectors(curve.getTangentAt(u), side).normalize();
    const r = 0.066 * (1 - u) + 0.03 * u + 0.012 * Math.max(0, 1 - u * 5); // gốc cổ nở vào ngực
    for (let j = 0; j <= R; j++) {
      const t = (j / R) * Math.PI * 2;
      pos.push(c.x + Math.cos(t) * r, c.y + up.y * Math.sin(t) * r, c.z + up.z * Math.sin(t) * r);
      w.push(u);
    }
  }
  for (let i = 0; i < N; i++)
    for (let j = 0; j < R; j++) {
      const a = i * (R + 1) + j;
      const b = a + R + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aW', new THREE.Float32BufferAttribute(w, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  const flat = g.toNonIndexed();
  const wa = flat.getAttribute('aW');
  const ws = Array.from({ length: wa.count }, (_, k) => wa.getX(k));
  flat.deleteAttribute('aW');
  return [flat, ws];
}

/** Dải phẳng mặt nước từ a tới b, rộng `w` (pháp tuyến hướng lên). */
function strip(ax: number, az: number, bx: number, bz: number, w: number): THREE.BufferGeometry {
  const l = Math.hypot(bx - ax, bz - az);
  const nx = (-(bz - az) / l) * (w / 2);
  const nz = ((bx - ax) / l) * (w / 2);
  const y = 0.004;
  let [a1, a2, b1, b2] = [[ax + nx, y, az + nz], [ax - nx, y, az - nz], [bx + nx, y, bz + nz], [bx - nx, y, bz - nz]];
  // mặt trước quay lên (+y): pháp tuyến hình học của (a1, a2, b1) phải hướng lên, không thì đổi hai mép
  if ((a2[2] - a1[2]) * (b1[0] - a1[0]) - (a2[0] - a1[0]) * (b1[2] - a1[2]) < 0) [a1, a2, b1, b2] = [a2, a1, b2, b1];
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([...a1, ...a2, ...b1, ...b1, ...a2, ...b2], 3));
  return g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
}

function bare(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const out = g.index ? g.toNonIndexed() : g;
  for (const name of Object.keys(out.attributes)) if (name !== 'position' && name !== 'normal') out.deleteAttribute(name);
  return out;
}

/** Lưới một con thiên nga (đầu +z, gốc = mặt nước dưới giữa thân), màu đỉnh + `aRig`. */
export function swanGeometry(): THREE.BufferGeometry {
  const parts: { g: THREE.BufferGeometry; paint: Paint; rig: (i: number, x: number) => Rig }[] = [];
  const white = new THREE.Color(WHITE);
  const grey = new THREE.Color(GREY);
  const c = new THREE.Color();
  // trắng ấm, bóng nướng: dưới thấp + sát nước xám nhạt, mặt trên sáng
  const shade = (y: number, k = 1): THREE.Color => c.copy(white).lerp(grey, THREE.MathUtils.clamp((0.1 - y) / 0.16, 0, 1) * 0.75).multiplyScalar(k);
  // thân thuyền: ngực tròn đầy, đuôi thuôn vểnh lên
  const prof: [number, number][] = [[0, -0.4], [0.07, -0.37], [0.14, -0.28], [0.185, -0.14], [0.2, 0], [0.19, 0.12], [0.15, 0.21], [0.08, 0.27], [0, 0.29]];
  const body = bare(new THREE.LatheGeometry(prof.map(([r, z]) => new THREE.Vector2(r, z)), 14).rotateX(Math.PI / 2).scale(1, 0.62, 1).translate(0, 0.05, 0));
  const bp = body.getAttribute('position');
  for (let i = 0; i < bp.count; i++) {
    const z = bp.getZ(i);
    if (z < -0.15 && bp.getY(i) > 0) bp.setY(i, bp.getY(i) + Math.pow((-0.15 - z) / 0.25, 1.5) * 0.11);
  }
  body.computeVertexNormals();
  parts.push({ g: body, paint: (_x, y) => shade(y), rig: () => [0, 0, 0] });
  // cánh khép: ba lớp lông xếp mỗi bên, lớp sau nhỏ dần, vểnh dần về đuôi
  const layers: [number, number, number, number, number, number, number, number, number][] = [
    // cỡ x, y, z · nghiêng sau · nghiêng trong · vị trí x, y, z · độ sáng
    [0.11, 0.065, 0.25, 0.18, 0.35, 0.105, 0.135, -0.04, 1],
    [0.095, 0.055, 0.2, 0.32, 0.3, 0.115, 0.15, -0.15, 0.95],
    [0.072, 0.044, 0.16, 0.48, 0.25, 0.085, 0.19, -0.27, 0.9],
  ];
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  for (const s of [1, -1])
    for (const [sx, sy, sz, rx, rz, px, py, pz, k] of layers) {
      q.setFromEuler(new THREE.Euler(rx, 0, s * rz, 'ZXY'));
      m.compose(new THREE.Vector3(s * px, py, pz), q, new THREE.Vector3(sx, sy, sz));
      const g = bare(new THREE.SphereGeometry(1, 12, 7).applyMatrix4(m));
      parts.push({ g, paint: (_x, y) => shade(y, k), rig: () => [0, s, 0] });
    }
  // đuôi: chùm lông nhọn vểnh
  parts.push({ g: bare(new THREE.ConeGeometry(0.055, 0.15, 6).rotateX(-0.88).translate(0, 0.19, -0.41)), paint: (_x, y) => shade(y, 0.96), rig: () => [0, 0, 0] });
  // cổ chữ S, đầu nhỏ, mỏ cam, gốc mỏ + mắt đen
  const [ng, nw] = neck();
  parts.push({ g: ng, paint: (_x, y) => shade(y + 0.1), rig: (i) => [nw[i], 0, 0] });
  parts.push({ g: bare(new THREE.SphereGeometry(1, 10, 8).scale(0.038, 0.04, 0.072).rotateX(0.25).translate(0, 0.615, 0.27)), paint: () => shade(0.3), rig: () => [1, 0, 0] });
  parts.push({ g: bare(new THREE.ConeGeometry(0.024, 0.1, 6).rotateX(Math.PI / 2 + 0.3).translate(0, 0.585, 0.38)), paint: (_x, _y, z) => c.set(BEAK).multiplyScalar(z > 0.41 ? 0.85 : 1), rig: () => [1, 0, 0] });
  parts.push({ g: bare(new THREE.SphereGeometry(0.024, 6, 5).scale(0.8, 1, 1).translate(0, 0.612, 0.318)), paint: () => BLACK, rig: () => [1, 0, 0] });
  for (const s of [1, -1]) parts.push({ g: bare(new THREE.SphereGeometry(0.0075, 5, 4).translate(s * 0.036, 0.625, 0.292)), paint: () => BLACK, rig: () => [1, 0, 0] });
  // gợn nước sau thân (V-326 vòng 2): 3 gợn chữ V cong mảnh, gợn sau rộng dần và nhạt dần vào màu nước, hai đầu gợn hoà hẳn vào
  // nước — gợn mềm chứ không phải nét vệt tốc độ (co về 0 khi đứng yên)
  const wakeC = new THREE.Color(WAKE);
  const waterC = new THREE.Color(WATER_TONE);
  for (let k = 0; k < 3; k++) {
    const z0 = -0.36 - k * 0.2;
    const spread = 0.16 + k * 0.13;
    for (const s of [1, -1]) {
      const pts: [number, number][] = Array.from({ length: 5 }, (_, j) => {
        const u = j / 4;
        return [s * spread * u, z0 - (0.1 + k * 0.05) * Math.pow(u, 0.8) + 0.03 * Math.sin(u * Math.PI)];
      });
      for (let j = 0; j < 4; j++) {
        const g = strip(pts[j][0], pts[j][1], pts[j + 1][0], pts[j + 1][1], 0.04 - k * 0.006);
        parts.push({ g, paint: (x) => c.copy(wakeC).lerp(waterC, Math.min(0.97, 0.42 + k * 0.2 + (Math.abs(x) / spread) * 0.55)), rig: () => [0, 0, 1] });
      }
    }
  }
  const col: number[] = [];
  const rig: number[] = [];
  for (const p of parts) {
    const pos = p.g.getAttribute('position');
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const v = p.paint(x, pos.getY(i), pos.getZ(i));
      col.push(...(typeof v === 'string' ? new THREE.Color(v) : v).toArray());
      rig.push(...p.rig(i, x));
    }
  }
  const g = mergeGeometries(parts.map((p) => p.g))!;
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('aRig', new THREE.Float32BufferAttribute(rig, 3));
  return g;
}

const VERT_HEAD = /* glsl */ `attribute vec3 aRig;
attribute vec4 aPose;
mat3 swRotX(float a) { float c = cos(a); float s = sin(a); return mat3(1.0, 0.0, 0.0, 0.0, c, s, 0.0, -s, c); }
mat3 swRotY(float a) { float c = cos(a); float s = sin(a); return mat3(c, 0.0, -s, 0.0, 1.0, 0.0, s, 0.0, c); }
mat3 swRotZ(float a) { float c = cos(a); float s = sin(a); return mat3(c, s, 0.0, -s, c, 0.0, 0.0, 0.0, 1.0); }
`;

/** Cổ gập / xoay quanh gốc cổ (gập dần theo trọng số dọc cổ → cong mềm), cánh mở quanh vai; pháp tuyến xoay theo. */
const RIG_NORMAL = /* glsl */ `#include <beginnormal_vertex>
  mat3 rigR = mat3(1.0);
  vec3 rigP = vec3(0.0);
  if (aRig.x > 0.0) {
    rigR = swRotY(aPose.y * aRig.x) * swRotX(aPose.x * aRig.x);
    rigP = vec3(0.0, 0.11, 0.17);
  } else if (aRig.y != 0.0) {
    rigR = swRotZ(aRig.y * aPose.z * 1.1);
    rigP = vec3(aRig.y * 0.1, 0.16, 0.02);
  }
  objectNormal = rigR * objectNormal;`;

const RIG_VERTEX = /* glsl */ `#include <begin_vertex>
  transformed = rigP + rigR * (transformed - rigP);
  if (aRig.z > 0.0) transformed = vec3(0.0, 0.0, -0.2) + (transformed - vec3(0.0, 0.0, -0.2)) * vec3(aPose.w, 1.0, aPose.w);`;

function swanMaterial(): THREE.MeshLambertMaterial {
  const m = softMaterial(0.5);
  const prev = m.onBeforeCompile.bind(m);
  m.onBeforeCompile = (shader, r) => {
    prev(shader, r);
    shader.vertexShader = VERT_HEAD + shader.vertexShader.replace('#include <beginnormal_vertex>', RIG_NORMAL).replace('#include <begin_vertex>', RIG_VERTEX);
  };
  m.customProgramCacheKey = () => 'thien-nga-v326';
  return m;
}

/** Dựng đôi thiên nga vào `g` (gốc vật trên mặt nền ao); trả về hàm cập nhật mỗi khung. */
export function addThienNga(g: THREE.Group, seed: number): (dt: number) => void {
  const geo = swanGeometry();
  const pose = new THREE.InstancedBufferAttribute(new Float32Array(8), 4).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aPose', pose);
  const mesh = new THREE.InstancedMesh(geo, swanMaterial(), 2);
  mesh.frustumCulled = false; // bơi quanh gốc — hộp bao tính một lần sẽ sai
  markDynamic(mesh);
  g.add(mesh);
  const pair = new SwanPair(seed);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler(0, 0, 0, 'YXZ');
  const p = new THREE.Vector3();
  let time = 0;
  const update = (dt: number): void => {
    time += dt;
    pair.update(dt);
    pair.swans.forEach((s, i) => {
      const bob = Math.sin(time * 1.4 + i * 2) * 0.006;
      e.set(s.body + Math.sin(time * 1.1 + i) * 0.015, Math.PI / 2 - s.a, -s.w * 0.1 + Math.sin(time * 0.9 + i) * 0.012);
      q.setFromEuler(e);
      mesh.setMatrixAt(i, m4.compose(p.set(s.x, MAT_NUOC + bob, s.z), q, ONE));
      pose.setXYZW(i, s.pitch, s.yaw, s.wing, s.wake);
    });
    mesh.instanceMatrix.needsUpdate = true;
    pose.needsUpdate = true;
  };
  update(0);
  return update;
}
