/**
 * Sinh vật biển Long Cung (V-311): 7 loài khác dáng — cá thần tiên, cá hề, cá nóc, cá đuối, cá ngựa, rùa con, sứa — mỗi loài
 * dưới 200 tam giác, màu đỉnh nhiều tông, mắt có chấm sáng. Bơi đủ kiểu (`SeaCreatureAct`): lang thang có lúc dừng / ngoái,
 * cặp đôi, quanh quẩn san hô / đá, đứng dập dềnh, lượn vòng sát nền, nhấp nhô.
 * V-323: nhịp bơi – dừng (lơ lửng vẫn trôi, quạt vây ngực, đuôi lắc nhẹ, ngoái nhìn; bật đi bằng cú quẫy), thân quay theo vận
 * tốc có trần, nghiêng khi rẽ; cá ngựa đung đưa quanh điểm quấn đuôi; đuối có lúc nằm nền. Chỗ sống: `docs/tham_khao/ca-bien-hanh-vi.md`.
 *
 * Mỗi loài một InstancedMesh (`GROUPS`; có thể gộp nhiều loài một mesh: đỉnh mang `aSp` (loài), mỗi con mang `aKind` — shader
 * dồn đỉnh loài khác về 0). Con ở xa nhân vật hơn `creatureHideDist` không vẽ (dồn con gần lên đầu, `mesh.count` = số con hiện).
 */
import * as THREE from 'three';
import { SEA_CREATURE_KINDS, type SeaCreatureKind, type SeaCreatureSpec, type SeaFloorSpec } from './cungNgocSpec';
import { instMaterial, plain } from './hinhBien';
import type { LookSpec } from './look';
import { markDynamic } from './merge';
import { seededRandom } from './random';
import type { GroundY } from './terrainHeight';
import { pickTarget, steerRoam, type Roam, type RoamRule, type SwimWorld } from './vungBoi';

type V3 = [number, number, number];
type Paint = (p: THREE.Vector3, c: THREE.Vector3) => THREE.Color;
/** trọng số biến dạng một đỉnh: [uốn ngang (đuôi), vỗ dọc (cánh / chân chèo), co bóp (sứa), rung vây ngực / lưng (V-323)] */
type W4 = [number, number, number, number];
type Weights = (p: THREE.Vector3) => W4;

const NONE: Weights = () => [0, 0, 0, 0];
const sstep = THREE.MathUtils.smoothstep;
const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/** Hình một loài: đỉnh không chỉ mục + màu + trọng số biến dạng. Màu tô theo đỉnh và trọng tâm tam giác (sọc / đốm sắc nét). */
class Shape {
  pos: number[] = [];
  nor: number[] = [];
  col: number[] = [];
  w: number[] = [];

  add(g: THREE.BufferGeometry, paint: Paint, weights: Weights = NONE): this {
    const geo = plain(g);
    if (!geo.getAttribute('normal')) geo.computeVertexNormals();
    const p = geo.getAttribute('position');
    const n = geo.getAttribute('normal');
    const v = new THREE.Vector3();
    const c = new THREE.Vector3();
    for (let i = 0; i < p.count; i += 3) {
      c.set(0, 0, 0);
      for (let k = 0; k < 3; k++) c.add(v.fromBufferAttribute(p, i + k));
      c.multiplyScalar(1 / 3);
      for (let k = 0; k < 3; k++) {
        v.fromBufferAttribute(p, i + k);
        const col = paint(v, c);
        this.pos.push(v.x, v.y, v.z);
        this.nor.push(n.getX(i + k), n.getY(i + k), n.getZ(i + k));
        this.col.push(col.r, col.g, col.b);
        this.w.push(...weights(v));
      }
    }
    return this;
  }

  /** tấm mỏng hai mặt (vây, xúc tu), pháp tuyến hướng lên — sáng như lưng */
  panel(pts: V3[], paint: Paint, weights: Weights = NONE): this {
    const both: number[] = [];
    for (let i = 0; i < pts.length; i += 3) both.push(...pts[i], ...pts[i + 1], ...pts[i + 2], ...pts[i], ...pts[i + 2], ...pts[i + 1]);
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(both, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(both.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    return this.add(g, paint, weights);
  }

  /** hai mắt tròn đen + chấm sáng (x = ±ex) */
  eyes(ex: number, ey: number, ez: number, r: number, dark: THREE.Color, out = 1): this {
    const white = new THREE.Color('#ffffff');
    for (const s of [1, -1]) {
      this.add(new THREE.OctahedronGeometry(r, 0).translate(s * ex, ey, ez), () => dark);
      this.add(new THREE.TetrahedronGeometry(r * 0.45, 0).translate(s * (ex + r * 0.8 * out), ey + r * 0.45, ez + r * 0.45), () => white);
    }
    return this;
  }

  get count(): number {
    return this.pos.length / 3;
  }
}

/** Thân thoi xoay tròn quanh trục z (đầu +z): `prof` = [bán kính, z]. */
function lathe(prof: [number, number][], seg: number): THREE.BufferGeometry {
  return new THREE.LatheGeometry(prof.map(([r, z]) => new THREE.Vector2(r, z)), seg).rotateX(Math.PI / 2);
}

/** trọng số uốn thân kiểu cá: 0 ở `head`, mạnh dần ra chóp đuôi `tail` */
const fishBend = (head: number, tail: number, amp: number): Weights => (p) => {
  const b = clamp01((head - p.z) / (head - tail));
  return [amp * 0.12 + amp * b * b, 0, 0, 0];
};

function colors(f: SeaFloorSpec, kind: SeaCreatureKind): THREE.Color[] {
  const list = f.creatureColors[kind] ?? [];
  return [0, 1, 2, 3].map((i) => new THREE.Color(list[i] ?? list[0] ?? '#cccccc'));
}

const EYE = new THREE.Color('#1c1a22');

/* ---------- 7 dáng ---------- */

/** Cá thần tiên: thân dẹt cao, vây lưng / hậu môn dài vút ra sau, râu bụng mảnh, 3 sọc đứng sẫm. ≈ 130 tam giác. */
function thanTien(c: THREE.Color[]): Shape {
  const [body, stripe, fin, tip] = c;
  const out = new THREE.Color();
  const striped = (z: number): boolean => [0.12, -0.03, -0.16].some((zc) => Math.abs(z - zc) < 0.032);
  const s = new Shape();
  const bend = fishBend(0.15, -0.75, 0.07);
  s.add(lathe([[0, -0.2], [0.07, -0.17], [0.11, -0.08], [0.125, 0.02], [0.105, 0.12], [0.06, 0.2], [0, 0.25]], 8).scale(0.4, 2.3, 1), (p, ctr) =>
    striped(ctr.z) ? out.copy(stripe) : out.copy(body).lerp(tip, clamp01(-p.y * 2) * 0.35), bend);
  const finPaint: Paint = (p, ctr) => (striped(ctr.z) && Math.abs(p.y) < 0.4 ? out.copy(stripe) : out.copy(fin).lerp(tip, clamp01((Math.abs(p.y) - 0.3) * 2.2)));
  s.panel([[0, 0.25, 0.1], [0, 0.8, -0.34], [0, 0.22, -0.1], [0, 0.22, -0.1], [0, 0.8, -0.34], [0, 0.15, -0.19]], finPaint, bend); // vây lưng
  s.panel([[0, -0.25, 0.08], [0, -0.76, -0.32], [0, -0.21, -0.1], [0, -0.21, -0.1], [0, -0.76, -0.32], [0, -0.14, -0.19]], finPaint, bend); // vây hậu môn
  s.panel([[0, 0.05, -0.18], [0, 0.22, -0.44], [0, 0, -0.38], [0, 0.05, -0.18], [0, 0, -0.38], [0, -0.05, -0.18], [0, -0.05, -0.18], [0, 0, -0.38], [0, -0.22, -0.44]], () => out.copy(fin), bend); // đuôi
  for (const k of [1, -1]) s.panel([[k * 0.012, -0.2, 0.12], [k * 0.03, -0.68, -0.02], [k * 0.012, -0.21, 0.07]], () => out.copy(tip), bend); // râu bụng
  for (const k of [1, -1]) s.panel([[k * 0.05, -0.02, 0.1], [k * 0.16, -0.06, 0.0], [k * 0.06, -0.08, 0.04]], () => out.copy(fin).lerp(tip, 0.4), (p) => [0, 0, 0, 0.12 * clamp01((Math.abs(p.x) - 0.05) / 0.11)]); // vây ngực (V-323)
  return s.eyes(0.05, 0.09, 0.17, 0.034, EYE);
}

/** Cá hề: thân tròn trịa cam, 3 khoang trắng viền đen, vây tròn viền đen, mắt to. ≈ 160 tam giác. */
function caHe(c: THREE.Color[]): Shape {
  const [orange, white, black, fin] = c;
  const out = new THREE.Color();
  const bands: [number, number][] = [[-0.26, -0.19], [-0.045, 0.045], [0.15, 0.23]];
  const s = new Shape();
  const bend = fishBend(0.2, -0.52, 0.1);
  s.add(lathe([[0, -0.32], [0.07, -0.26], [0.11, -0.19], [0.145, -0.045], [0.15, 0.045], [0.125, 0.15], [0.09, 0.23], [0, 0.33]], 8).scale(0.78, 1.12, 1), (p, ctr) => {
    const bi = bands.findIndex(([a, b]) => ctr.z > a && ctr.z < b);
    if (bi >= 0) return out.copy(white);
    return out.copy(orange).lerp(white, clamp01(-p.y * 3) * 0.25).multiplyScalar(0.92 + clamp01(p.y * 4) * 0.08);
  }, bend);
  const rim: Paint = (_p, ctr) => out.copy(fin).lerp(black, sstep(Math.hypot(ctr.y, ctr.z + 0.05), 0.2, 0.34) * 0.9);
  s.panel([[0, 0.15, 0.12], [0, 0.28, 0.02], [0, 0.16, -0.06], [0, 0.16, -0.06], [0, 0.27, -0.11], [0, 0.13, -0.21]], rim, bend); // vây lưng
  s.panel([[0, -0.13, -0.04], [0, -0.25, -0.15], [0, -0.11, -0.21]], rim, bend); // vây hậu môn
  const tail: Paint = (p) => out.copy(fin).lerp(black, sstep(-p.z, 0.42, 0.5));
  s.panel([[0, 0.06, -0.3], [0, 0.21, -0.48], [0, 0, -0.53], [0, 0.06, -0.3], [0, 0, -0.53], [0, -0.06, -0.3], [0, -0.06, -0.3], [0, 0, -0.53], [0, -0.21, -0.48]], tail, bend);
  for (const k of [1, -1]) s.panel([[k * 0.1, -0.06, 0.12], [k * 0.22, -0.13, 0.03], [k * 0.12, -0.1, -0.02]], () => out.copy(fin), (p) => [0, 0, 0, 0.1 * clamp01((Math.abs(p.x) - 0.1) / 0.12)]); // vây ngực rung
  return s.eyes(0.085, 0.055, 0.215, 0.042, EYE);
}

/** Cá nóc: tròn vo, lưng vàng đất chấm nâu, bụng kem, mắt to tròn, miệng chúm, đuôi + vây nhỏ quạt. ≈ 140 tam giác. */
function caNoc(c: THREE.Color[]): Shape {
  const [back, belly, spot, fin] = c;
  const out = new THREE.Color();
  const s = new Shape();
  s.add(new THREE.IcosahedronGeometry(0.3, 1).scale(0.95, 0.88, 1.08), (p, ctr) => {
    const t = sstep(p.y, -0.12, 0.12);
    out.copy(belly).lerp(back, t);
    if (ctr.y > 0.02 && Math.sin(ctr.x * 31) + Math.sin(ctr.z * 27 + ctr.y * 19) > 1.05) out.copy(spot);
    return out;
  }, (p) => [p.z < -0.2 ? 0.02 : 0, 0, 0, 0]);
  const finW: Weights = (p) => [0.05 * clamp01((-0.26 - p.z) * 5), 0, 0, 0];
  s.panel([[0, 0.05, -0.29], [0, 0.17, -0.45], [0, -0.17, -0.45], [0, 0.05, -0.29], [0, -0.17, -0.45], [0, -0.05, -0.29]], () => out.copy(fin), finW);
  s.panel([[0, 0.25, -0.05], [0, 0.33, -0.17], [0, 0.22, -0.16]], () => out.copy(fin), finW);
  for (const k of [1, -1]) s.panel([[k * 0.27, -0.02, 0.04], [k * 0.38, 0.04, -0.06], [k * 0.36, -0.1, -0.05]], () => out.copy(fin).lerp(belly, 0.3), (p) => [0, 0, 0, 0.09 * clamp01((Math.abs(p.x) - 0.27) / 0.11)]); // vây ngực quạt liên tục
  s.add(new THREE.OctahedronGeometry(0.035, 0).scale(1, 0.8, 0.6).translate(0, -0.04, 0.32), () => out.copy(spot).multiplyScalar(0.7)); // miệng chúm
  return s.eyes(0.15, 0.09, 0.2, 0.055, EYE);
}

/** Cá đuối: đĩa dẹt hình thoi, lưng xanh đốm, bụng trắng, đuôi roi; hai cánh vỗ chậm (`aFlap`). ≈ 90 tam giác. */
function caDuoi(c: THREE.Color[]): Shape {
  const [top, belly, spot, rimC] = c;
  const out = new THREE.Color();
  const half: [number, number][] = [[0, 0.45], [0.18, 0.33], [0.4, 0.13], [0.63, -0.03], [0.42, -0.14], [0.2, -0.25]];
  const ring: [number, number][] = [...half, [0, -0.3], ...half.slice(1).reverse().map(([x, z]): [number, number] => [-x, z])];
  const n = ring.length;
  const v: number[] = [0, 0.1, 0.02];
  for (const [x, z] of ring) v.push(x * 0.5, 0.075, z * 0.5 + 0.01);
  for (const [x, z] of ring) v.push(x, 0, z);
  for (const [x, z] of ring) v.push(x * 0.5, -0.03, z * 0.5 + 0.01);
  v.push(0, -0.04, 0.02);
  const idx: number[] = [];
  const I = 1, O = 1 + n, B = 1 + 2 * n, C2 = 1 + 3 * n;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    idx.push(0, I + i, I + j, I + i, O + i, I + j, O + i, O + j, I + j); // mặt trên
    idx.push(C2, B + j, B + i, B + i, B + j, O + i, O + i, B + j, O + j); // mặt dưới
  }
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const flap: Weights = (p) => [0, 0.24 * Math.pow(Math.abs(p.x) / 0.63, 1.6), 0, 0];
  const s = new Shape();
  s.add(g, (_p, ctr) => {
    if (ctr.y < 0) return out.copy(belly);
    out.copy(top).lerp(rimC, sstep(Math.abs(ctr.x), 0.3, 0.55) * 0.7);
    if (Math.sin(ctr.x * 25 + 1) + Math.sin(ctr.z * 21) > 1.2) out.copy(spot);
    return out;
  }, flap);
  s.panel([[-0.03, 0.01, -0.28], [0.03, 0.01, -0.28], [0, 0.03, -0.95]], () => out.copy(top).multiplyScalar(0.8), (p) => [0.09 * clamp01((-0.28 - p.z) / 0.67), 0, 0, 0]);
  return s.eyes(0.08, 0.085, 0.24, 0.028, EYE);
}

/** Cá ngựa: thân đứng cong chữ S, đầu ngựa có mõm ống, bụng tròn, đuôi cuộn, vây lưng nhỏ quạt; khoang sáng ngang thân. ≈ 175 tam giác. */
function caNgua(c: THREE.Color[]): Shape {
  const [body, light, dark, fin] = c;
  const out = new THREE.Color();
  // tâm (y, z) + bán kính từng vòng: chỏm → đầu → cổ → ngực → bụng → đuôi cuộn
  const spine: [number, number, number][] = [
    [0.53, -0.02, 0.03], [0.47, 0, 0.08], [0.38, -0.03, 0.07], [0.27, 0.01, 0.1], [0.13, 0.03, 0.12], [0, -0.01, 0.1],
    [-0.12, -0.07, 0.07], [-0.22, -0.05, 0.05], [-0.29, 0.02, 0.038], [-0.27, 0.09, 0.028], [-0.21, 0.08, 0.014],
  ];
  const SIDES = 6;
  const v: number[] = [];
  for (let i = 0; i < spine.length; i++) {
    const a = spine[Math.max(0, i - 1)], b = spine[Math.min(spine.length - 1, i + 1)];
    let ty = b[0] - a[0], tz = b[1] - a[1];
    const l = Math.hypot(ty, tz) || 1;
    ty /= l;
    tz /= l;
    const [y, z, r] = spine[i];
    for (let k = 0; k < SIDES; k++) {
      const ang = (k / SIDES) * Math.PI * 2;
      v.push(Math.cos(ang) * r * 0.8, y + Math.sin(ang) * r * -tz, z + Math.sin(ang) * r * ty);
    }
  }
  v.push(0, 0.57, -0.02);
  const idx: number[] = [];
  for (let i = 0; i < spine.length - 1; i++)
    for (let k = 0; k < SIDES; k++) {
      const a = i * SIDES + k, b = i * SIDES + ((k + 1) % SIDES), c2 = a + SIDES, d = b + SIDES;
      idx.push(a, c2, b, b, c2, d);
    }
  const top = spine.length * SIDES;
  for (let k = 0; k < SIDES; k++) idx.push(top, k, (k + 1) % SIDES);
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const tailW: Weights = (p) => [0.05 * clamp01((-p.y - 0.02) / 0.27), 0, 0, 0];
  const s = new Shape();
  s.add(g, (p, ctr) => {
    out.copy(body).lerp(dark, clamp01(-p.z * 6) * 0.35);
    if (Math.sin(ctr.y * 62) > 0.55) out.lerp(light, 0.75);
    return out;
  }, tailW);
  // mõm ống
  s.add(new THREE.CylinderGeometry(0.022, 0.034, 0.17, 5, 1).rotateX(Math.PI / 2).translate(0, 0.43, 0.12), () => out.copy(body).lerp(light, 0.4));
  s.panel([[0, 0.12, -0.09], [0, 0.01, -0.17], [0, -0.04, -0.09], [0, 0.12, -0.09], [0, 0.07, -0.18], [0, 0.01, -0.17]], () => out.copy(fin), (p) => [0, 0, 0, 0.05 * clamp01((-p.z - 0.08) / 0.1)]); // vây lưng rung nhanh (V-323)
  s.panel([[0, 0.54, -0.03], [0, 0.62, -0.06], [0, 0.52, -0.08]], () => out.copy(dark)); // mào
  return s.eyes(0.055, 0.465, 0.045, 0.028, EYE);
}

/** Rùa con: mai vòm có mảng, viền mai, đầu tròn, 4 chân chèo vỗ (`aFlap`). ≈ 130 tam giác. */
function rua(c: THREE.Color[]): Shape {
  const [skin, shell, rimC, belly] = c;
  const out = new THREE.Color();
  const s = new Shape();
  s.add(new THREE.SphereGeometry(0.3, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.48, 1.2), (_p, ctr) => {
    if (ctr.y < 0.05) return out.copy(rimC);
    const a = Math.atan2(ctr.x, ctr.z);
    const plate = Math.sin(a * 3) * Math.sin(ctr.y * 30);
    return out.copy(shell).lerp(rimC, plate > 0.3 ? 0.35 : 0).lerp(belly, clamp01(ctr.y * 5 - 0.6) * 0.25);
  });
  s.add(new THREE.CircleGeometry(0.3, 8).rotateX(Math.PI / 2).scale(1, 1, 1.2), () => out.copy(belly));
  s.add(new THREE.IcosahedronGeometry(0.1, 0).scale(0.95, 0.85, 1.15).translate(0, 0.04, 0.42), (p) => out.copy(skin).lerp(belly, clamp01(-p.y * 12) * 0.5));
  const flap: Weights = (p) => [0, 0.16 * clamp01((Math.abs(p.x) - 0.15) / 0.4), 0, 0];
  for (const k of [1, -1]) {
    s.panel([[k * 0.2, 0, 0.2], [k * 0.58, -0.02, 0.04], [k * 0.24, 0, 0.04], [k * 0.24, 0, 0.04], [k * 0.58, -0.02, 0.04], [k * 0.5, -0.02, -0.02]], () => out.copy(skin), flap);
    s.panel([[k * 0.18, 0, -0.22], [k * 0.38, -0.02, -0.36], [k * 0.12, 0, -0.32]], () => out.copy(skin), (p) => [0, 0.06 * clamp01((Math.abs(p.x) - 0.12) / 0.26), 0, 0]);
  }
  s.panel([[-0.03, 0, -0.34], [0.03, 0, -0.34], [0, 0, -0.45]], () => out.copy(skin));
  return s.eyes(0.06, 0.075, 0.48, 0.022, EYE);
}

/** Sứa: chuông vòm trong suốt co bóp (`aPulse`), lõi sáng, 5 xúc tu dải mềm đung đưa. ≈ 115 tam giác. */
function sua(c: THREE.Color[]): Shape {
  const [bell, rimC, tent, core] = c;
  const out = new THREE.Color();
  const s = new Shape();
  const dome = new THREE.LatheGeometry([[0.27, -0.02], [0.28, 0.04], [0.24, 0.17], [0.14, 0.27], [0, 0.3]].map(([r, y]) => new THREE.Vector2(r, y)), 8);
  s.add(dome, (p) => out.copy(bell).lerp(rimC, clamp01((0.12 - p.y) * 5)), (p) => [0, 0, 0.16 * clamp01((0.28 - p.y) / 0.3), 0]);
  s.add(new THREE.IcosahedronGeometry(0.09, 0).scale(1, 0.7, 1).translate(0, 0.12, 0), () => out.copy(core));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    const r = 0.15 + (i % 2) * 0.06;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const tx = -Math.sin(a) * 0.025, tz = Math.cos(a) * 0.025;
    const pts: V3[] = [];
    const L = 0.55 + (i % 3) * 0.12;
    for (let k = 0; k < 3; k++) {
      const y0 = -k * (L / 3), y1 = -(k + 1) * (L / 3);
      const w0 = 1 - k * 0.3, w1 = 1 - (k + 1) * 0.3;
      pts.push([x + tx * w0, y0, z + tz * w0], [x - tx * w0, y0, z - tz * w0], [x + tx * w1, y1, z + tz * w1]);
      pts.push([x - tx * w0, y0, z - tz * w0], [x - tx * w1, y1, z - tz * w1], [x + tx * w1, y1, z + tz * w1]);
    }
    s.panel(pts, (p) => out.copy(tent).lerp(rimC, clamp01(-p.y * 1.5)), (p) => [0.08 * clamp01(-p.y / 0.7), 0, 0, 0]);
  }
  return s;
}

const BUILD: Record<SeaCreatureKind, (c: THREE.Color[]) => Shape> = { 'than-tien': thanTien, he: caHe, noc: caNoc, duoi: caDuoi, 'ca-ngua': caNgua, rua, sua };
/**
 * Loài → mesh. Mỗi loài một mesh (7 draw call, không tam giác suy biến) — đo ở góc trên xuống: gộp 3 mesh tốn thêm ~7k tam giác
 * suy biến, vượt trần 150k; tách loài chỉ thêm 4 draw call (còn xa trần 150). Muốn gộp lại thì ghi nhiều loài vào một nhóm.
 */
const GROUPS: SeaCreatureKind[][] = SEA_CREATURE_KINDS.map((k) => [k]);
/** cỡ (m / đơn vị hình) + nhịp vẫy (rad/s) từng loài */
export const CREATURE_SIZE: Record<SeaCreatureKind, number> = { 'than-tien': 1.1, he: 0.8, noc: 0.9, duoi: 1.95, 'ca-ngua': 1, rua: 1.55, sua: 1.3 }; // V-311: to hơn ~30 %
const BEAT: Record<SeaCreatureKind, number> = { 'than-tien': 6, he: 9.5, noc: 7, duoi: 3, 'ca-ngua': 5, rua: 2.6, sua: 4.2 };

/** Số tam giác của một hình loài (để test ngân sách). */
export function creatureTriangles(f: SeaFloorSpec, kind: SeaCreatureKind): number {
  return BUILD[kind](colors(f, kind)).count / 3;
}

function groupGeometry(f: SeaFloorSpec, kinds: SeaCreatureKind[]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], w: number[] = [], sp: number[] = [];
  kinds.forEach((k, i) => {
    const s = BUILD[k](colors(f, k));
    pos.push(...s.pos);
    nor.push(...s.nor);
    col.push(...s.col);
    w.push(...s.w);
    for (let j = 0; j < s.count; j++) sp.push(i);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('aWarp', new THREE.Float32BufferAttribute(w, 4));
  g.setAttribute('aSp', new THREE.Float32BufferAttribute(sp, 1));
  return g;
}

/** nhịp rung vây ngực / lưng (rad/s, V-323): cá không bao giờ đứng yên — vây quạt cả lúc lơ lửng (cá ngựa: vây lưng rung rất nhanh) */
const FIN_RATE: Record<SeaCreatureKind, number> = { 'than-tien': 7, he: 13, noc: 11, duoi: 0, 'ca-ngua': 34, rua: 0, sua: 0 };
/** tốc độ quay thân tối đa (rad/s, V-323) — hướng thân theo vận tốc nhưng không xoay giật */
export const TURN_MAX: Record<SeaCreatureKind, number> = { 'than-tien': 1.4, he: 2.4, noc: 1.8, duoi: 0.9, 'ca-ngua': 0.6, rua: 0.7, sua: 0.3 };
/** đuôi cá ngựa (điểm quấn) dưới tâm thân, theo đơn vị hình */
const SEAHORSE_TAIL = 0.29;
/** chu kỳ chung của pha đuôi (sin(tp), sin(tp/2), sin(0,35·tp) cùng lặp) — giữ số nhỏ cho shader float */
const TAIL_WRAP = Math.PI * 40;

/**
 * Vật liệu cảnh chung + shader: chỉ giữ đỉnh đúng loài, uốn thân (sóng đầu → đuôi, biên theo sức bơi), rung vây ngực / lưng,
 * vỗ cánh / chân chèo, co bóp chuông sứa. `aSwim` = (pha đuôi, biên đuôi, pha vây, biên vỗ) — tính ở CPU mỗi khung (V-323).
 */
function creatureMaterial(look: LookSpec, jelly: boolean): THREE.MeshLambertMaterial {
  const m = instMaterial(look, jelly ? THREE.DoubleSide : THREE.FrontSide);
  if (jelly) {
    m.userData.sua = true; // V-319: đêm tự sáng (vat_cung_ngoc.ts)
    m.transparent = true;
    m.opacity = 0.62;
    m.depthWrite = false;
    m.forceSinglePass = true; // hai mặt trong suốt: một lượt vẽ (không tách mặt sau / trước — thêm draw call)
  }
  const prev = m.onBeforeCompile.bind(m);
  const prevKey = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (shader, r) => {
    prev(shader, r);
    shader.vertexShader = `attribute float aKind;
attribute float aSp;
attribute vec4 aWarp;
attribute vec4 aSwim;
${shader.vertexShader}`.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
  if (abs(aSp - aKind) > 0.5) {
    transformed = vec3(0.0);
  } else {
    float tp = aSwim.x;
    transformed.x += sin(tp - (position.z + position.y * 0.6) * 5.5) * aWarp.x * aSwim.y;
    transformed.x += sin(aSwim.z - position.y * 3.0 - position.z * 4.0) * aWarp.w * (position.x < 0.0 ? -1.0 : 1.0);
    transformed.y += sin(tp * 0.5 - abs(position.x) * 2.0) * aWarp.y * aSwim.w;
    transformed.xz *= 1.0 - aWarp.z * max(0.0, sin(tp * 0.35));
  }`,
    );
  };
  m.customProgramCacheKey = () => `${prevKey()}-svb2${jelly ? 's' : ''}`;
  return m;
}

/** Một con đang bơi. `cx, cz` = tâm lượn — neo ở chỗ đặc tả, hoặc tự trôi trong vùng sống `roam` (V-331, `vungBoi.ts`). */
interface Creature extends Roam {
  kind: SeaCreatureKind;
  act: SeaCreatureSpec['act'];
  y: number;
  r: number;
  speed: number;
  /** pha ngẫu nhiên */
  p: [number, number, number, number];
  /** tham số đường đi (lang thang) / góc (quanh, lượn) */
  s: number;
  /** cặp đôi: −1 / +1 bên cạnh bạn; đứng: góc rải quanh tâm */
  side: number;
  size: number;
  beat: number;
  head: number;
  pitch: number;
  roll: number;
  /** hướng vẽ (đầu + ngoái nhìn) */
  yaw: number;
  /** vị trí tương đối nền (y trên mặt đất); cá ngựa: điểm quấn đuôi */
  at: THREE.Vector3;
  /** `at` khung trước (tính vận tốc) */
  last: THREE.Vector3;
  started: boolean;
  /** 0 … 1: lúc chậm (dừng lơ lửng) */
  slow: number;
  /** hướng đứng (rad) — kiểu `dung` */
  yaw0: number;
  /* --- nhịp bơi (V-323) --- */
  /** sức bơi hiện tại (0 … ~1,8; `quanh`: có dấu = chiều) */
  go: number;
  /** cú quẫy: 1 lúc bật đi, tắt dần */
  kick: number;
  /** đang dừng (lơ lửng / đuối nằm) */
  rest: boolean;
  /** giây còn lại của trạng thái */
  timer: number;
  /** chiều quanh (±1) */
  dir: number;
  /** đuối nằm nền 0 … 1 */
  lie: number;
  /** số ngẫu nhiên riêng (tất định) */
  rs: number;
  look: number;
  lookT: number;
  lookTimer: number;
  /** tốc độ quay hiện tại (rad/s) — nghiêng khi rẽ */
  turn: number;
  tailPh: number;
  tailAmp: number;
  finPh: number;
  flapAmp: number;
  /** cá ngựa: đang thả đuôi bơi sang chỗ quấn mới (V-331) */
  roaming: boolean;
}

/** tốc độ mặc định (m/s) khi đặc tả bỏ trống — cá ngựa (thả đuôi sang rong) và sứa (trôi theo dòng) rất chậm (V-331) */
const DEFAULT_SPEED: Record<SeaCreatureKind, number> = { 'than-tien': 0.7, he: 0.7, noc: 0.7, duoi: 0.9, 'ca-ngua': 0.15, rua: 0.35, sua: 0.15 };

/** Trải danh sách nhóm thành từng con (thuần — test dùng). */
export function spawnCreatures(list: SeaCreatureSpec[], seed: number): Creature[] {
  const rand = seededRandom(seed);
  const out: Creature[] = [];
  for (const sp of list) {
    const n = Math.max(1, sp.count ?? 1);
    for (let i = 0; i < n; i++) {
      const p: [number, number, number, number] = [rand() * 6.28, rand() * 6.28, rand() * 6.28, rand() * 6.28];
      const sides = sp.act === 'cap-doi' ? [-1, 1] : [((i + rand() * 0.5) / n) * Math.PI * 2];
      for (const side of sides) {
        const rs = 1 + Math.floor(rand() * 2147483645);
        out.push({
          kind: sp.kind,
          act: sp.act,
          hx: sp.x,
          hz: sp.z,
          roam: Math.max(0, sp.roam ?? 0),
          cx: sp.x,
          cz: sp.z,
          tx: sp.x,
          tz: sp.z,
          vx: 0,
          vz: 0,
          legs: 0,
          roaming: false,
          y: sp.y,
          r: Math.max(0.01, sp.r),
          speed: sp.speed ?? DEFAULT_SPEED[sp.kind],
          p,
          s: rand() * 20,
          side,
          size: CREATURE_SIZE[sp.kind] * (0.88 + rand() * 0.24),
          beat: BEAT[sp.kind] * (0.85 + rand() * 0.3),
          head: rand() * 6.28,
          pitch: 0,
          roll: 0,
          yaw: 0,
          at: new THREE.Vector3(),
          last: new THREE.Vector3(),
          started: false,
          slow: 0,
          yaw0: sp.rotY !== undefined ? (sp.rotY * Math.PI) / 180 : p[1] + side,
          go: 1,
          kick: 0,
          rest: false,
          timer: 1 + (rs % 1000) / 160, // lệch pha: mỗi con dừng lúc khác nhau
          dir: 1,
          lie: 0,
          rs,
          look: 0,
          lookT: 0,
          lookTimer: 0,
          turn: 0,
          tailPh: p[0],
          tailAmp: 1,
          finPh: p[2],
          flapAmp: 1,
        });
      }
    }
  }
  return out;
}

/** số ngẫu nhiên 0 … 1 riêng từng con (Park–Miller, tất định) */
function rnd(c: Creature): number {
  c.rs = (c.rs * 16807) % 2147483647;
  return (c.rs - 1) / 2147483646;
}

/**
 * Nhịp bơi – dừng (V-323): bơi vài giây → lướt chậm dần → lơ lửng (vẫn trôi, quạt vây) → bật đi bằng một cú quẫy (tăng tốc
 * nhanh, giảm dần). `quanh` đôi khi quay đầu đổi chiều lúc bật đi; đuối lúc dừng thì hạ xuống nằm nền.
 */
function pace(c: Creature, dt: number): void {
  c.timer -= dt;
  if (c.timer <= 0) {
    c.rest = !c.rest;
    // V-331: con tự trôi lơ lửng ít hơn (≈ 20 % thời gian thay vì ≈ 30 %), dừng ngắn hơn — nhìn sống, không như đứng yên
    const roams = c.roam > 0;
    if (c.rest) c.timer = c.act === 'luon' ? (roams ? 2.5 + rnd(c) * 3.5 : 4 + rnd(c) * 5) : roams ? 1.4 + rnd(c) * 1.8 : 1.2 + rnd(c) * 3;
    else {
      c.timer = c.act === 'luon' ? 7 + rnd(c) * 8 : roams ? 6 + rnd(c) * 7 : 3 + rnd(c) * 6;
      c.kick = 1;
      if (c.act === 'quanh' && rnd(c) < 0.3) c.dir = -c.dir;
    }
  }
  c.kick *= Math.exp(-dt * 2.2);
  const target = (c.act === 'quanh' ? c.dir : 1) * (c.rest ? (c.act === 'luon' ? 0 : 0.12) : 1 + (c.roam > 0 ? 1 : 0.8) * c.kick); // V-331: dừng ngắn → quẫy mạnh hơn cho rõ cú bật
  const rate = Math.abs(target) > Math.abs(c.go) && Math.sign(target) === Math.sign(c.go || target) ? 5 : c.roam > 0 ? 1.4 : 0.9; // quẫy nhanh, lướt chậm
  c.go += (target - c.go) * (1 - Math.exp(-dt * rate));
  c.slow = 1 - clamp01(Math.abs(c.go));
  if (c.act === 'luon') c.lie += ((c.rest ? 1 : 0) - c.lie) * (1 - Math.exp(-dt * 0.6));
}

const tmpB = new THREE.Vector3();

/** Đường lượn ngẫu nhiên mượt trong bán kính r (tổng sin lệch nhịp) — ra (dx, dy, dz) quanh tâm. */
function wander(c: Creature, s: number, out: THREE.Vector3): THREE.Vector3 {
  const [a, b, d, e] = c.p;
  const k = c.r * 0.7; // hai trục cùng chạm biên vẫn ≤ r
  return out.set(k * (0.62 * Math.sin(s + a) + 0.38 * Math.sin(1.73 * s + b)), 0.35 * Math.sin(0.7 * s + d), k * (0.6 * Math.cos(0.83 * s + d) + 0.4 * Math.sin(1.37 * s + e)));
}

/**
 * Chừa quanh tâm lượn khi chọn đường (V-331): tầm dao động quanh tâm theo kiểu bơi + nửa thân + độ trễ khi cua (tâm rẽ mượt nên
 * lệch khỏi đoạn thẳng đã kiểm ≈ 0,5 m). Cá hề: chặng ra xa rồi về sát hải quỳ; cá ngựa: san hô cây chỉ tính lõi.
 */
export function roamRule(c: Creature): RoamRule {
  const swing = c.act === 'luon' ? c.r * 1.15 : c.act === 'quanh' ? c.r * 1.18 : c.act === 'nhap-nho' ? c.r * 0.6 + 0.4 : c.act === 'dung' ? c.r * 0.8 : c.r + (c.act === 'cap-doi' ? 0.45 : 0);
  if (c.act === 'dung') return { y: c.y, pad: swing + 0.3, seahorse: true, far: 0.5 };
  return { y: c.y, pad: swing + 0.15 + c.size * 0.75 + 0.6, home: c.kind === 'he', far: c.kind === 'he' ? 0.75 : 0.3 };
}

/** tốc độ tâm lượn so với `speed` (phần còn lại là đường lượn quanh tâm) */
const ROAM_SHARE = 0.8;

/**
 * Tâm lượn tự trôi (V-331): lướt tới đích, tới nơi chọn đích mới trong vùng sống. Cá ngựa: quấn đuôi một lúc lâu, thỉnh
 * thoảng thả ra bơi chậm sang chỗ quấn mới (rong gần), rồi quấn lại.
 */
function roamStep(c: Creature, dt: number, world: SwimWorld | undefined): void {
  const rand = (): number => rnd(c);
  if (c.act === 'dung') {
    if (!c.roaming) {
      c.timer -= dt;
      if (c.timer > 0) return;
      pickTarget(c, rand, world, roamRule(c));
      c.roaming = Math.hypot(c.tx - c.cx, c.tz - c.cz) > 0.3;
      c.timer = 15 + rnd(c) * 15;
      return;
    }
    if (steerRoam(c, c.speed, dt, 0.5)) c.roaming = false;
    return;
  }
  const v = c.act === 'nhap-nho' ? c.speed : Math.abs(c.speed) * ROAM_SHARE * Math.max(0, Math.abs(c.go));
  if (steerRoam(c, v, dt)) pickTarget(c, rand, world, roamRule(c));
}

/**
 * Đặt vị trí con `c` ở thời điểm `t` (đã cộng `dt`) vào `c.at` (toạ độ tương đối nền: y tính trên mặt đất). `world`: vật chắn
 * cho con tự trôi chọn đường (bỏ trống = chỉ giới hạn trong vùng sống).
 */
export function stepCreature(c: Creature, t: number, dt: number, world?: SwimWorld): void {
  const [a, b, d, e] = c.p;
  if (c.act !== 'dung' && c.act !== 'nhap-nho') pace(c, dt);
  if (c.roam > 0 && dt > 0) roamStep(c, dt, world);
  // trôi theo dòng + dập dềnh: nhỏ, chậm, lệch pha — không bao giờ đứng yên tuyệt đối (V-323)
  const free = 1 - c.lie;
  const driftX = 0.1 * Math.sin(t * 0.37 + b) * free;
  const driftZ = 0.1 * Math.cos(t * 0.31 + d) * free;
  const bob = (0.07 * Math.sin(t * 1.05 + e) + 0.03 * Math.sin(t * 2.3 + a)) * free;
  switch (c.act) {
    case 'lang-thang':
    case 'cap-doi': {
      c.s += (c.speed / (c.r * 1.1)) * c.go * dt * (c.roam > 0 ? 1 - ROAM_SHARE * 0.6 : 1);
      wander(c, c.s, c.at);
      if (c.act === 'cap-doi') {
        // bạn đôi lệch nhau ~0,85 m, xoay chầm chậm quanh nhau (không lật bên khi đường lượn gấp khúc)
        const ang = t * 0.09 + a;
        const k = Math.min(0.42, c.r * 0.5);
        c.at.x += Math.cos(ang) * k * c.side;
        c.at.z += Math.sin(ang) * k * c.side;
        c.at.y += 0.12 * c.side + 0.06 * Math.sin(t * 1.3 + c.side);
      }
      c.at.x += c.cx + driftX;
      c.at.z += c.cz + driftZ;
      c.at.y += c.y + bob;
      break;
    }
    case 'quanh': {
      c.s += (c.speed / c.r) * c.go * dt;
      const rr = c.r * (1 + 0.18 * Math.sin(2 * c.s + b));
      c.at.set(c.cx + Math.sin(c.s) * rr + driftX, c.y + 0.3 * Math.sin(1.3 * c.s + d) + bob, c.cz + Math.cos(c.s) * rr + driftZ);
      break;
    }
    case 'dung': {
      // cá ngựa: điểm quấn đuôi cố định (rong / san hô) — thân đung đưa quanh nó (`orientCreature`)
      const rr = c.r * 0.8;
      c.at.set(c.cx + Math.cos(c.side) * rr, c.y - SEAHORSE_TAIL * c.size, c.cz + Math.sin(c.side) * rr);
      break;
    }
    case 'luon': {
      c.s += (c.speed / c.r) * c.go * dt;
      const rr = c.r * (1 + 0.15 * Math.sin(c.s * 0.5 + a));
      const fly = c.y + 0.15 * Math.sin(c.s * 2 + b) + bob;
      c.at.set(c.cx + Math.sin(c.s) * rr + driftX, fly + (0.12 - fly) * c.lie, c.cz + Math.cos(c.s) * rr + driftZ);
      break;
    }
    case 'nhap-nho': {
      const pp = (t * c.beat + a) * 0.35;
      c.at.set(c.cx + Math.cos(c.side) * c.r * 0.6 + 0.4 * Math.sin(t * 0.05 + b), c.y + 0.5 * Math.sin(t * 0.12 + d) + 0.12 * Math.sin(pp - 1.2), c.cz + Math.sin(c.side) * c.r * 0.6 + 0.4 * Math.cos(t * 0.06 + e));
      break;
    }
  }
}

/** góc về (−π, π] */
const wrapA = (x: number): number => Math.atan2(Math.sin(x), Math.cos(x));

/** Ngoái nhìn quanh theo nhịp ngẫu nhiên khi chậm (`amp` rad, `rate` độ mượt). */
function lookAround(c: Creature, dt: number, amp: number, gap: number, rate: number, on: number): void {
  c.lookTimer -= dt;
  if (c.lookTimer <= 0) {
    c.lookT = (rnd(c) - 0.5) * 2 * amp;
    c.lookTimer = gap * (0.5 + rnd(c));
  }
  c.look += (c.lookT * on - c.look) * (1 - Math.exp(-dt * rate));
}

/**
 * Hướng + nhịp vây con `c` sau `stepCreature` (thuần — test dùng): thân xoay theo vận tốc (giới hạn `TURN_MAX`), nghiêng khi rẽ,
 * lúc lơ lửng ngoái nhìn; pha / biên đuôi theo sức bơi (quẫy mạnh lúc bật đi), vây ngực quạt liên tục; cá ngựa đung đưa quanh
 * điểm quấn đuôi; đuối nằm thì cánh gần như yên. Ghi `c.yaw / pitch / roll`, `tailPh / tailAmp / finPh / flapAmp`.
 */
export function orientCreature(c: Creature, t: number, dt: number): void {
  const [a, b, d, e] = c.p;
  const k = 1 - Math.exp(-dt * 3);
  if (!c.started) {
    c.last.copy(c.at);
    c.started = true;
  }
  const dx = c.at.x - c.last.x, dy = c.at.y - c.last.y, dz = c.at.z - c.last.z;
  c.last.copy(c.at);
  const effort = clamp01(Math.abs(c.go));
  if (c.act === 'dung') {
    // đang thả đuôi bơi sang chỗ mới (V-331): mặt quay dần theo hướng đi
    if (c.roaming && Math.hypot(c.vx, c.vz) > 0.03) {
      const lim = TURN_MAX[c.kind] * dt;
      c.yaw0 = wrapA(c.yaw0 + Math.max(-lim, Math.min(lim, wrapA(Math.atan2(c.vx, c.vz) - c.yaw0) * k * 2)));
    }
    lookAround(c, dt, 0.6, 3.5, 0.8, 1);
    c.yaw = c.yaw0 + c.look;
    c.pitch = 0.1 * Math.sin(t * 0.47 + d) + 0.04 * Math.sin(t * 1.2 + e);
    c.roll = 0.13 * Math.sin(t * 0.55 + a) + 0.05 * Math.sin(t * 1.4 + b);
  } else if (c.act === 'nhap-nho') {
    c.yaw = c.p[1] + t * 0.15;
  } else {
    const h = Math.hypot(dx, dz);
    let turn = 0;
    if (dt === 0 && h > 1e-6) c.head = Math.atan2(dx, dz);
    else if (dt > 0 && h / dt > 0.03) {
      const lim = TURN_MAX[c.kind] * dt;
      turn = Math.max(-lim, Math.min(lim, wrapA(Math.atan2(dx, dz) - c.head) * k * 2));
      c.head = wrapA(c.head + turn);
      c.pitch += (Math.max(-0.45, Math.min(0.45, -Math.atan2(dy, h) * 0.7)) - c.pitch) * k;
    } else c.pitch *= 1 - k;
    if (dt > 0) c.turn += (turn / dt - c.turn) * k;
    lookAround(c, dt, 0.7, 1.8, 2.5, c.slow);
    c.yaw = c.head + c.look;
    const bank = Math.max(-0.4, Math.min(0.4, -c.turn * (c.kind === 'rua' ? 0.5 : 0.3)));
    c.roll += (bank - c.roll) * k;
  }
  // nhịp đuôi / vây
  const still = c.act === 'dung';
  c.tailAmp = still ? 0.6 : c.act === 'nhap-nho' ? 1 : 0.28 + 0.72 * effort + 0.7 * c.kick;
  const rate = c.kind === 'sua' || c.act === 'nhap-nho' ? 1 : still ? 0.4 : 0.3 + 0.7 * effort + 0.9 * c.kick;
  c.tailPh = (c.tailPh + dt * c.beat * rate) % TAIL_WRAP;
  c.finPh = (c.finPh + dt * FIN_RATE[c.kind] * (0.8 + 0.4 * c.slow)) % (Math.PI * 2);
  c.flapAmp = c.kind === 'duoi' ? 0.1 + 0.9 * (1 - c.lie) * (0.4 + 0.6 * effort) : c.kind === 'rua' ? 0.35 + 0.65 * effort : 1;
}

/**
 * Dựng sinh vật biển theo `f.creatures` (rỗng → không gì). Trả hàm cập nhật mỗi khung (dt, vị trí nhân vật để ẩn xa).
 * `world`: vật chắn để con tự trôi (V-331) chọn đường.
 */
export function addCreatures(scene: THREE.Scene, f: SeaFloorSpec, look: LookSpec, groundY: GroundY, world?: SwimWorld): (dt: number, player?: { x: number; z: number }) => void {
  const all = spawnCreatures(f.creatures, f.seed + 53);
  if (!all.length) return () => {};
  let time = 0;
  const rand = seededRandom(f.seed + 59);
  const meshes = GROUPS.map((kinds) => {
    const list = all.filter((c) => kinds.includes(c.kind));
    if (!list.length) return null;
    const geo = groupGeometry(f, kinds);
    const kindArr = new Float32Array(list.length);
    const swimArr = new Float32Array(list.length * 4);
    const kindAttr = new THREE.InstancedBufferAttribute(kindArr, 1).setUsage(THREE.DynamicDrawUsage);
    const swimAttr = new THREE.InstancedBufferAttribute(swimArr, 4).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aKind', kindAttr);
    geo.setAttribute('aSwim', swimAttr);
    const jelly = kinds.includes('sua');
    const mesh = new THREE.InstancedMesh(geo, creatureMaterial(look, jelly), list.length);
    markDynamic(mesh);
    mesh.frustumCulled = false;
    if (jelly) mesh.renderOrder = 3;
    const tint = list.map(() => 0.92 + rand() * 0.14);
    mesh.setColorAt(0, new THREE.Color(1, 1, 1));
    scene.add(mesh);
    return { mesh, list, kinds, kindAttr, swimAttr, tint };
  });
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler(0, 0, 0, 'YXZ');
  const sc = new THREE.Vector3();
  const col = new THREE.Color();
  const up = new THREE.Vector3();
  const hide = f.creatureHideDist;

  const update = (dt: number, player?: { x: number; z: number }): void => {
    time += dt;
    const t = time;
    for (const g of meshes) {
      if (!g) continue;
      let n = 0;
      g.list.forEach((c, i) => {
        stepCreature(c, t, dt, world);
        orientCreature(c, t, dt);
        const x = c.at.x, z = c.at.z;
        if (hide > 0 && player && Math.hypot(x - player.x, z - player.z) > hide) return;
        let s = c.size;
        if (c.kind === 'noc') s *= 1 + 0.32 * sstep(Math.sin(t * 0.21 + c.p[3]), 0.86, 0.97); // thỉnh thoảng phồng tròn
        q.setFromEuler(e.set(c.pitch, c.yaw, c.roll));
        const pos = tmpB.set(x, groundY(x, z) + c.at.y, z);
        if (c.act === 'dung') pos.add(up.set(0, SEAHORSE_TAIL * s, 0).applyQuaternion(q)); // thân quay quanh điểm quấn đuôi
        m.compose(pos, q, sc.setScalar(s));
        g.mesh.setMatrixAt(n, m);
        g.mesh.setColorAt(n, col.setScalar(g.tint[i]));
        g.kindAttr.array[n] = g.kinds.indexOf(c.kind);
        g.swimAttr.array[n * 4] = c.tailPh;
        g.swimAttr.array[n * 4 + 1] = c.tailAmp;
        g.swimAttr.array[n * 4 + 2] = c.finPh;
        g.swimAttr.array[n * 4 + 3] = c.flapAmp;
        n++;
      });
      g.mesh.count = n;
      g.mesh.instanceMatrix.needsUpdate = true;
      if (g.mesh.instanceColor) g.mesh.instanceColor.needsUpdate = true;
      g.kindAttr.needsUpdate = true;
      g.swimAttr.needsUpdate = true;
    }
  };
  update(0);
  return update;
}
