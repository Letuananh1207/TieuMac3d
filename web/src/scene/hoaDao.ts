/**
 * Hoa đào sân nhà (`trees.yard[].kind: "hoa-dao"`, V-187 — ảnh concept `design/concept/gia-vien-moi/san-nha.png`, cây đào hai
 * góc sân): thân cổ thụ cong gốc loe, 6 cành hai khúc + nhánh con, tán hoa hồng **nhiều cụm** bồng bềnh (mỗi cụm sáng trên
 * tối dưới, mép sáng gần trắng), chấm hoa trắng + nụ đậm rải mặt tán, cánh đọng trên cỏ dưới gốc — một hình (`softMaterial`)
 * + hình thô cho LOD xa, đặt bằng `chumKind` (cayChum.ts) như các cây tán chùm.
 *
 * Hiệu ứng (rẻ — luật 4 / decisions/0005, không shader riêng):
 * - **tán lay gió**: gió chung của `softMaterial` (`windChunk`, theo độ cao — gốc đứng yên, ngọn tán lay) — cùng cách cây
 *   tán chùm đang dùng, không thêm shader cho cây;
 * - **cánh rơi**: 1 InstancedMesh cánh hai mặt Lambert, ma trận tính CPU mỗi khung (≤ 60 cánh / cây — `hoaDaoCanh.ts`),
 *   xoáy nhẹ + gió đẩy, chạm đất thu nhỏ dần tới mất; cây xa camera quá `fadeDist` → tắt;
 * - **lấp lánh**: 6 đốm sáng / cây nhấp nháy (cỡ theo sin) — mức Thấp bỏ;
 * - **ánh hồng dưới gốc**: đĩa mờ màu đỉnh có alpha (nướng sẵn, không đèn), 1 InstancedMesh.
 * Tổng 2 cây: tán 2 draw call (gần / xa) + cánh 1 + lấp lánh 1 + đĩa 1.
 */
import * as THREE from 'three';
import { chumKind, type XYZ } from './cayChum';
import { mergeParts, softCrown, softLimb, type Lobe } from './khoiMem';
import type { LookSpec } from './look';
import { softMaterial } from './materials';
import { PetalRain, petalsPerTree, type PetalTree } from './hoaDaoCanh';
import { seededRandom } from './random';
import type { SceneSpec } from './spec';
import type { Placed } from './cayTrenNen';

type Blossom = SceneSpec['trees']['blossom'];
const v = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);

/** Tán hình mẫu (scale 1): bán kính ngang, đáy, đỉnh (m) — cánh rơi sinh trong khoảng này. */
export const HOA_DAO_CROWN = { r: 2.4, bottom: 2.2, top: 4.7 } as const;
/** đốm lấp lánh mỗi cây */
export const SPARKLES = 6;

const flat = (g: THREE.BufferGeometry): THREE.BufferGeometry => {
  if (!g.index) return g;
  const out = g.toNonIndexed();
  g.dispose();
  return out;
};

/**
 * Thân / cành **liền một ống** (TubeGeometry theo đường cong mượt qua `ctrl`, bán kính nội suy theo `radii`) — không hở khe
 * ở chỗ nối như ghép nhiều đoạn trụ. Màu tối dần về ngọn (`ao`), như `softLimb`.
 */
function limb(ctrl: THREE.Vector3[], radii: number[], tubular: number, color: string, ao: number, sides: number): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(ctrl, false, 'centripetal');
  const g = new THREE.TubeGeometry(curve, tubular, 1, sides, false);
  g.deleteAttribute('uv');
  const pos = g.getAttribute('position');
  const base = new THREE.Color(color);
  const col = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  const p = new THREE.Vector3();
  const ring = sides + 1;
  for (let i = 0; i <= tubular; i++) {
    const u = i / tubular;
    const center = curve.getPointAt(u);
    const t = u * (radii.length - 1);
    const k = Math.min(radii.length - 2, Math.floor(t));
    const r = radii[k] + (radii[k + 1] - radii[k]) * (t - k);
    c.copy(base).multiplyScalar(1 - ao * u);
    for (let j = 0; j < ring; j++) {
      const idx = i * ring + j;
      p.fromBufferAttribute(pos, idx).sub(center).multiplyScalar(r).add(center);
      pos.setXYZ(idx, p.x, p.y, p.z);
      col.set([c.r, c.g, c.b], idx * 3);
    }
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

/** Hạt cầu nhỏ một màu (nụ, chấm hoa) — dẹt theo `squash`, pháp tuyến hướng ra. */
function dot(at: THREE.Vector3, r: number, color: THREE.Color, squash = 1): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(r, 4, 2);
  g.deleteAttribute('uv');
  g.scale(1, squash, 1).translate(at.x, at.y, at.z);
  const n = g.getAttribute('position').count;
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) col.set([color.r, color.g, color.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

/** Cánh đọng trên cỏ quanh gốc: hình thoi nằm phẳng (2 tam giác, pháp tuyến lên), cách gốc 0,35 … 0,9 tán. */
function groundPetals(count: number, colors: readonly [string, string], seed: number): THREE.BufferGeometry {
  const rand = seededRandom(seed);
  const pos: number[] = [];
  const col: number[] = [];
  const nrm: number[] = [];
  const cs = colors.map((c) => new THREE.Color(c));
  for (let k = 0; k < count; k++) {
    const a = rand() * Math.PI * 2;
    const d = 0.4 + Math.sqrt(rand()) * (HOA_DAO_CROWN.r * 0.95 - 0.4);
    const cx = Math.cos(a) * d;
    const cz = Math.sin(a) * d;
    const rot = rand() * Math.PI;
    const L = 0.08 + rand() * 0.03;
    const W = 0.055;
    const ax = Math.cos(rot);
    const az = Math.sin(rot);
    const y = 0.035;
    const quad = [
      [cx + ax * L, cz + az * L],
      [cx - az * W, cz + ax * W],
      [cx - ax * L * 0.8, cz - az * L * 0.8],
      [cx + az * W, cz - ax * W],
    ];
    const c = cs[k % 2];
    for (const idx of [0, 2, 1, 0, 3, 2]) {
      pos.push(quad[idx][0], y, quad[idx][1]);
      nrm.push(0, 1, 0);
      col.push(c.r, c.g, c.b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}

/**
 * Hình cây đào (scale 1, cao ~4,5 m, tán ~4 m): `far` = bậc xa (thân một khúc + 2 cành, 6 cụm thô, không chấm / nụ).
 * `ground` = số cánh đọng dưới gốc (cả hai bậc — nhìn từ trên vẫn thấy).
 */
export function hoaDaoGeometry(b: Blossom, far: boolean, ground = b.ground): THREE.BufferGeometry {
  const rand = seededRandom(2027);
  const parts: THREE.BufferGeometry[] = [];
  // thân cong chữ S, gốc loe — điểm dọc thân để cành mọc ra
  const spine = [v(0, -0.1, 0), v(0.04, 0.3, 0.02), v(0.4, 1.0, 0.12), v(0.2, 1.7, 0.02), v(-0.12, 2.3, -0.06), v(-0.04, 2.85, 0)];
  const at = (y: number): THREE.Vector3 => {
    for (let i = 1; i < spine.length; i++) {
      if (spine[i].y >= y) return spine[i - 1].clone().lerp(spine[i], (y - spine[i - 1].y) / (spine[i].y - spine[i - 1].y));
    }
    return spine[spine.length - 1].clone();
  };
  if (far) parts.push(softLimb([spine[0], spine[2], spine[4]], [0.4, 0.24, 0.14], b.trunk, 0.35, 5));
  else {
    parts.push(limb(spine, [0.46, 0.34, 0.27, 0.22, 0.16, 0.1], 12, b.trunk, 0.35, 8));
    // rễ nổi loe ra quanh gốc
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + 0.7;
      parts.push(limb([v(Math.cos(a) * 0.1, 0.45, Math.sin(a) * 0.1), v(Math.cos(a) * 0.38, 0.1, Math.sin(a) * 0.38), v(Math.cos(a) * 0.7, -0.06, Math.sin(a) * 0.7)], [0.16, 0.1, 0.04], 4, b.trunk, 0.05, 5));
    }
  }
  const [deep, mid, light] = b.flower;
  const lobes: Lobe[] = [];
  const BR = 6;
  for (let k = 0; k < BR; k++) {
    const a = (k / BR) * Math.PI * 2 + 0.5 + (rand() - 0.5) * 0.3;
    const from = at(1.5 + (k % 3) * 0.3);
    const out = 0.75 + rand() * 0.15;
    const knee = from.clone().add(v(Math.cos(a) * out, 0.42 + rand() * 0.12, Math.sin(a) * out));
    const tip = knee.clone().add(v(Math.cos(a + 0.35) * 0.65, 0.3 + rand() * 0.12, Math.sin(a + 0.35) * 0.65));
    const big = 0.88 + rand() * 0.14;
    if (far) {
      if (k % 3 === 0) parts.push(softLimb([from, tip], [0.1, 0.04], b.trunk, 0.2, 4));
      lobes.push({ x: tip.x, y: tip.y + 0.3, z: tip.z, rx: big * 1.15, ry: big * 0.8, rz: big * 1.1 });
      continue;
    }
    parts.push(limb([from, knee, tip], [0.13, 0.08, 0.035], 5, b.trunk, 0.25, 5));
    const twig = knee.clone().add(v(Math.cos(a - 0.7) * 0.5, 0.22, Math.sin(a - 0.7) * 0.5));
    parts.push(limb([knee, knee.clone().lerp(twig, 0.5).add(v(0, 0.06, 0)), twig], [0.05, 0.035, 0.015], 3, b.trunk, 0.15, 4));
    // mỗi cành một chùm 3 cụm (to ở ngọn + 2 cụm phụ lệch ra ngoài / lên) + cụm nhỏ ở nhánh con — tán "bồng bềnh" nhiều chùm
    const ox = Math.cos(a);
    const oz = Math.sin(a);
    lobes.push({ x: tip.x, y: tip.y + 0.25, z: tip.z, rx: big, ry: big * 0.72, rz: big * 0.95 });
    lobes.push({ x: tip.x + ox * 0.55 - oz * 0.3, y: tip.y + 0.05, z: tip.z + oz * 0.55 + ox * 0.3, rx: 0.62, ry: 0.5, rz: 0.6 });
    lobes.push({ x: tip.x - ox * 0.15 + oz * 0.45, y: tip.y + 0.62, z: tip.z - oz * 0.15 - ox * 0.45, rx: 0.66, ry: 0.52, rz: 0.62 });
    lobes.push({ x: twig.x, y: twig.y + 0.1, z: twig.z, rx: 0.58, ry: 0.45, rz: 0.55 });
  }
  // lõi tán (che cành trong) + chóp
  lobes.push({ x: 0.05, y: 3.25, z: 0, rx: 1.5, ry: 0.95, rz: 1.45 });
  lobes.push({ x: -0.05, y: 4.0, z: 0.05, rx: 1.05, ry: 0.75, rz: 1.0 });
  if (!far) {
    lobes.push({ x: 0.6, y: 3.8, z: -0.55, rx: 0.8, ry: 0.6, rz: 0.76 });
    lobes.push({ x: -0.7, y: 3.75, z: 0.5, rx: 0.78, ry: 0.58, rz: 0.74 });
  }
  const crown = softCrown({
    lobes,
    colors: [deep, mid, light],
    seg: far ? [7, 4] : [11, 5],
    flat: -0.45,
    normalBlend: 0.5,
    lobeShade: 0.5,
    coreAo: 0.28,
    rim: '#fff3f6',
    rimAmount: 0.45,
    noise: 0.14,
  });
  parts.push(crown);
  if (!far) {
    // chấm hoa trắng + nụ đậm rải trên nửa trên các cụm
    const white = new THREE.Color(light).lerp(new THREE.Color('#ffffff'), 0.6);
    const bud = new THREE.Color(b.bud);
    for (let k = 0; k < 40; k++) {
      const l = lobes[k % lobes.length];
      const a = rand() * Math.PI * 2;
      const up = 0.15 + rand() * 0.75; // chỉ nửa trên / sườn
      const h = Math.sqrt(1 - up * up);
      const p = v(l.x + Math.cos(a) * h * l.rx * 0.98, l.y + up * l.ry * 0.98, l.z + Math.sin(a) * h * l.rz * 0.98);
      parts.push(k % 5 < 2 ? dot(p, 0.075, bud, 1.1) : dot(p, 0.09, white, 0.55));
    }
  }
  if (ground > 0) parts.push(groundPetals(Math.round(ground), b.petal, 4111));
  return mergeParts(parts.map(flat));
}

/** Đĩa ánh hồng dưới tán: 3 vòng, alpha 0,3 (giữa) → 0 (mép) — màu đỉnh RGBA, không texture. */
function glowDisc(color: string, seg = 20): THREE.BufferGeometry {
  const c = new THREE.Color(color);
  const rings: [number, number][] = [
    [0, 0.3],
    [0.55, 0.2],
    [1, 0],
  ];
  const pos: number[] = [];
  const col: number[] = [];
  const nrm: number[] = [];
  const push = (r: number, a: number, k: number): void => {
    const t = (k / seg) * Math.PI * 2;
    pos.push(Math.cos(t) * r, 0, Math.sin(t) * r);
    col.push(c.r, c.g, c.b, a);
    nrm.push(0, 1, 0);
  };
  for (let i = 0; i < rings.length - 1; i++) {
    const [r0, a0] = rings[i];
    const [r1, a1] = rings[i + 1];
    for (let k = 0; k < seg; k++) {
      push(r0, a0, k);
      push(r1, a1, k + 1);
      push(r1, a1, k);
      if (r0 > 0) {
        push(r0, a0, k);
        push(r0, a0, k + 1);
        push(r1, a1, k + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
  return g;
}

/** Cánh rơi: hình thoi dài 0,2 m (2 tam giác), hai mặt. */
function petalGeometry(): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.11, 0.07, 0, 0, 0, 0, 0.09, -0.07, 0, 0], 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  g.setIndex([0, 2, 1, 0, 3, 2]);
  return g;
}

export type HoaDaoUpdate = (dt: number, focus?: XYZ, eye?: XYZ) => void;

/** Thông tin đo (test, Canvas 3D). */
export interface HoaDaoParts {
  update: HoaDaoUpdate;
  rain: PetalRain;
  petals: THREE.InstancedMesh;
  sparkles: THREE.InstancedMesh | null;
  glow: THREE.InstancedMesh;
  meshes: THREE.Object3D[];
}

/**
 * Dựng mọi cây `hoa-dao` của cảnh. `detail` (`quality.ts` `detailOf`): < 1 = cánh rơi thưa một nửa, không lấp lánh.
 * Không có cây → null.
 */
export function addHoaDao(scene: THREE.Scene, trees: SceneSpec['trees'], list: Placed[], look: LookSpec | undefined, detail = 1): HoaDaoParts | null {
  if (!list.length) return null;
  const b = trees.blossom;
  const mat = look ? softMaterial(look.wrap, THREE.FrontSide, { amp: look.wind * 0.5, tip: 2.6 }) : softMaterial(0.35);
  const kind = chumKind(scene, hoaDaoGeometry(b, false), hoaDaoGeometry(b, true), mat, list, trees.seed * 9173 + 53, trees.lodDistance, 0.05);
  const meshes: THREE.Object3D[] = [kind.near, kind.far];

  // ánh hồng dưới tán
  const glow = new THREE.InstancedMesh(
    glowDisc(b.glow),
    new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    list.length,
  );
  const m = new THREE.Matrix4();
  list.forEach((t, i) => {
    const r = HOA_DAO_CROWN.r * 1.15 * t.scale;
    glow.setMatrixAt(i, m.compose(v(t.x, (t.y ?? 0) + 0.03, t.z), new THREE.Quaternion(), v(r, 1, r)));
  });
  glow.renderOrder = 1;
  glow.userData.roi = true; // đĩa sáng trên đất, không phải thân / tán (R-VA-8)
  glow.computeBoundingSphere();
  scene.add(glow);
  meshes.push(glow);

  // cánh rơi
  const ptrees: PetalTree[] = list.map((t) => ({
    x: t.x,
    y: t.y ?? 0,
    z: t.z,
    r: HOA_DAO_CROWN.r * t.scale,
    bottom: (t.y ?? 0) + HOA_DAO_CROWN.bottom * t.scale,
    top: (t.y ?? 0) + HOA_DAO_CROWN.top * t.scale,
  }));
  const rain = new PetalRain(ptrees, petalsPerTree(b.petals, detail), b.drift, trees.seed);
  const petals = new THREE.InstancedMesh(petalGeometry(), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), Math.max(1, rain.count));
  petals.count = rain.count;
  const pc = b.petal.map((c) => new THREE.Color(c));
  const tint = new THREE.Color();
  const r0 = seededRandom(trees.seed * 31 + 5);
  for (let i = 0; i < rain.count; i++) petals.setColorAt(i, tint.copy(pc[i % 2]).multiplyScalar(0.94 + r0() * 0.12));
  petals.frustumCulled = false; // cánh bay khỏi khung bao ban đầu — ≤ 120 cánh, không đáng cắt
  petals.userData.cay = true; // camera bao quát ẩn cùng tán (V-191); ánh hồng dưới gốc giữ
  petals.userData.roi = true; // bay rời, không phải thân / tán (R-VA-8 — cayChoc.ts)
  scene.add(petals);
  meshes.push(petals);

  // lấp lánh: đốm sáng trên mặt tán (mức Thấp bỏ)
  const sparkles = detail >= 1 ? new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.06, 0), new THREE.MeshBasicMaterial({ color: '#fffafc' }), list.length * SPARKLES) : null;
  const spots: { p: THREE.Vector3; ph: number; tree: number }[] = [];
  if (sparkles) {
    const rs = seededRandom(trees.seed * 17 + 3);
    ptrees.forEach((t, k) => {
      for (let j = 0; j < SPARKLES; j++) {
        const a = rs() * Math.PI * 2;
        const d = (0.55 + rs() * 0.45) * t.r;
        spots.push({ p: v(t.x + Math.cos(a) * d, t.bottom + (0.35 + rs() * 0.55) * (t.top - t.bottom), t.z + Math.sin(a) * d), ph: rs() * Math.PI * 2, tree: k });
      }
    });
    sparkles.frustumCulled = false;
    sparkles.userData.cay = true;
    sparkles.userData.roi = true;
    scene.add(sparkles);
    meshes.push(sparkles);
  }

  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const p = v(0, 0, 0);
  const s = v(1, 1, 1);
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  let time = 0;
  let lodAcc = Infinity;
  let top: boolean | null = null;
  let activeAcc = Infinity;
  let anyOn = true;
  const update: HoaDaoUpdate = (dt, focus, eye) => {
    time += dt;
    // LOD như cây tán chùm: mỗi 0,5 s hoặc ngay khi đổi sang / khỏi nhìn từ trên
    lodAcc += dt;
    const nowTop = !!focus && !!eye && (eye.y ?? 0) - (focus.y ?? 0) > trees.lodDistance;
    if (lodAcc >= 0.5 || nowTop !== top) {
      lodAcc = 0;
      top = nowTop;
      kind.assign(focus, eye);
    }
    activeAcc += dt;
    if (activeAcc >= 0.25) {
      activeAcc = 0;
      anyOn = rain.setActive(eye, b.fadeDist) > 0;
      petals.visible = anyOn && rain.count > 0;
      if (sparkles) sparkles.visible = anyOn;
    }
    if (!anyOn) return;
    rain.step(dt);
    for (let i = 0; i < rain.count; i++) {
      const k = rain.size(i);
      if (k <= 0) {
        petals.setMatrixAt(i, ZERO);
        continue;
      }
      const [ax, ay] = rain.spin(i);
      q.setFromEuler(e.set(ax, ay, ax * 0.5));
      petals.setMatrixAt(i, m.compose(p.set(rain.x[i], rain.y[i], rain.z[i]), q, s.setScalar(k)));
    }
    petals.instanceMatrix.needsUpdate = true;
    if (sparkles) {
      spots.forEach((sp, i) => {
        const tw = rain.active[sp.tree] ? Math.max(0, Math.sin(time * 1.9 + sp.ph)) ** 6 : 0;
        sparkles.setMatrixAt(i, tw > 0.01 ? m.compose(sp.p, q.identity(), s.setScalar(tw)) : ZERO);
      });
      sparkles.instanceMatrix.needsUpdate = true;
    }
  };
  update(0);
  return { update, rain, petals, sparkles, glow, meshes };
}
