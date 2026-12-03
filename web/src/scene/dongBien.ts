/**
 * Vật động đáy biển (V-110): bong bóng bay lên theo cột, đàn cá cảnh lượn (V-310) — mỗi thứ một InstancedMesh (1 draw call), cập nhật
 * ma trận mỗi khung. Không chịu gộp (`markDynamic`).
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { FishSchoolSpec, SeaFloorSpec } from './cungNgocSpec';
import { instMaterial, plain } from './hinhBien';
import type { LookSpec } from './look';
import { markDynamic } from './merge';
import { seededRandom } from './random';
import type { GroundY } from './terrainHeight';

export function addBubbles(scene: THREE.Scene, f: SeaFloorSpec, groundY: GroundY): (dt: number) => void {
  const total = f.bubbles.reduce((a, b) => a + b.count, 0);
  if (!total) return () => {};
  const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: f.colors.bubble, transparent: true, opacity: 0.55, depthWrite: false }), total); // V-278: 20 tam giác (bóng ≤ 0,25 m — nhiều cột bóng hơn)
  markDynamic(mesh);
  const rand = seededRandom(f.seed + 29);
  const RISE = 16;
  const items = f.bubbles.flatMap((b) =>
    Array.from({ length: b.count }, () => ({
      x: b.x + (rand() - 0.5) * (b.spread ?? 0.6),
      z: b.z + (rand() - 0.5) * (b.spread ?? 0.6),
      y: groundY(b.x, b.z),
      u: rand(),
      speed: (0.7 + rand() * 0.6) / RISE,
      size: 0.05 + rand() * rand() * 0.2,
      ph: rand() * 6,
    })),
  );
  const m = new THREE.Matrix4();
  let time = 0;
  const update = (dt: number): void => {
    time += dt;
    items.forEach((b, i) => {
      b.u = (b.u + b.speed * dt) % 1;
      const wob = Math.sin(time * 2 + b.ph) * 0.18 * b.u;
      const s = b.size * (0.8 + b.u * 0.6);
      m.makeScale(s, s, s).setPosition(b.x + wob, b.y + 0.3 + b.u * RISE, b.z + Math.cos(time * 1.7 + b.ph) * 0.12 * b.u);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
  update(0);
  mesh.frustumCulled = false; // bóng bay khắp cột — hộp bao tính một lần sẽ sai
  scene.add(mesh);
  return update;
}

type RGB = [number, number, number];
type Part = 'body' | 'fin' | 'eye' | 'glint';

/** Bảng màu một loài (đã đổi sang màu tuyến tính) — `fishKinds` rỗng thì dựng loài trơn từ `colors.fish` (như cũ). */
interface Kind {
  back: THREE.Color;
  belly: THREE.Color;
  stripe: THREE.Color;
  fin: THREE.Color;
  eye: THREE.Color;
  glint: THREE.Color;
  koi: boolean;
}

function fishKinds(f: SeaFloorSpec): Kind[] {
  const c = (h: string): THREE.Color => new THREE.Color(h);
  const list = f.fishKinds.length
    ? f.fishKinds
    : f.colors.fish.map((h) => ({ back: h, belly: h, stripe: h, fin: h, eye: '#1c1a22', glint: '#ffffff', pattern: 'soc' as const }));
  return list.slice(0, 3).map((k) => ({ back: c(k.back), belly: c(k.belly), stripe: c(k.stripe), fin: c(k.fin), eye: c(k.eye), glint: c(k.glint), koi: k.pattern === 'koi' }));
}

/** Màu đỉnh theo loài: bụng nhạt → lưng đậm, sọc vảy / mảng loang trên lưng, vây nhạt dần ra mép, mắt + chấm sáng. */
function paint(k: Kind, part: Part, x: number, y: number, z: number): RGB {
  const out = new THREE.Color();
  if (part === 'eye') out.copy(k.eye);
  else if (part === 'glint') out.copy(k.glint);
  else if (part === 'fin') out.copy(k.fin).lerp(k.belly, THREE.MathUtils.clamp((-0.3 - z) * 2.5, 0, 1) * 0.5); // nhạt dần ra mép
  else {
    const t = THREE.MathUtils.smoothstep((y + 0.16) / 0.34, 0.25, 0.85); // 0 bụng … 1 lưng
    out.copy(k.belly).lerp(k.back, t);
    if (k.koi) {
      // cá chép đỏ – trắng: mảng loang đỏ trên lưng, chóp đầu đỏ, phần còn lại trắng ngà
      const patch = Math.sin(z * 13 + 1.1) + 0.7 * Math.sin(z * 29 + x * 20 + 2) > 0.35 || z > 0.3;
      if (!patch && t > 0.3) out.copy(k.belly).lerp(k.stripe, 0.6);
    } else if (t > 0.35 && Math.sin(z * 26) > 0.35) out.lerp(k.stripe, 0.75); // sọc vảy ngang lưng
  }
  return [out.r, out.g, out.b];
}

/**
 * Cá cảnh cách điệu (V-310, 140 tam giác): thân thoi tròn (xoay tròn 8 cạnh × 6 khúc = 96, ép dẹt ngang), đuôi xoè 2 thuỳ, vây lưng,
 * vây ngực, vây hậu môn (10 tấm × 2 mặt), mắt tròn + chấm sáng (24). Đầu +z, đuôi −z. Màu đỉnh 3 loài ở `color` / `aColB` / `aColC`
 * (shader chọn theo `aKind` từng con — cả đàn một draw call). `aBend` = trọng số uốn thân (0 đầu → 1 chóp đuôi).
 */
function fishGeometry(kinds: Kind[]): THREE.BufferGeometry {
  const prof: [number, number][] = [[0, -0.34], [0.05, -0.3], [0.11, -0.18], [0.16, 0.04], [0.135, 0.24], [0.075, 0.36], [0, 0.42]];
  const body = new THREE.LatheGeometry(prof.map(([r, z]) => new THREE.Vector2(r, z)), 8).rotateX(Math.PI / 2).scale(0.62, 1.12, 1);
  const parts: [THREE.BufferGeometry, Part][] = [[plain(body), 'body']];
  // tấm vây mỏng: dựng cả hai mặt (vật liệu một mặt), pháp tuyến hướng lên — vây sáng như lưng, không tối khi nắng chiếu ngang
  const tris = (pts: number[][]): THREE.BufferGeometry => {
    const both: number[][] = [];
    for (let i = 0; i < pts.length; i += 3) both.push(pts[i], pts[i + 1], pts[i + 2], pts[i], pts[i + 2], pts[i + 1]);
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(both.flat(), 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(both.flatMap(() => [0, 1, 0]), 3));
    return g;
  };
  // đuôi xoè 2 thuỳ (mặt phẳng x = 0)
  const P0 = [0, 0.05, -0.29], P1 = [0, -0.05, -0.29], U = [0, 0.27, -0.66], U2 = [0, 0.12, -0.7], N = [0, 0.01, -0.52], L2 = [0, -0.1, -0.68], L = [0, -0.23, -0.63];
  parts.push([tris([P0, U, U2, P0, U2, N, P0, N, P1, P1, N, L2, P1, L2, L]), 'fin']);
  // vây lưng, vây hậu môn
  parts.push([tris([[0, 0.17, 0.14], [0, 0.33, -0.03], [0, 0.15, -0.1], [0, 0.15, -0.1], [0, 0.33, -0.03], [0, 0.2, -0.2]]), 'fin']);
  parts.push([tris([[0, -0.12, -0.08], [0, -0.13, -0.2], [0, -0.24, -0.2]]), 'fin']);
  // vây ngực hai bên
  for (const s of [1, -1]) parts.push([tris([[s * 0.08, -0.08, 0.17], [s * 0.21, -0.15, 0.03], [s * 0.09, -0.1, 0.05]]), 'fin']);
  // mắt tròn đen + chấm sáng
  for (const s of [1, -1]) {
    parts.push([plain(new THREE.OctahedronGeometry(0.036, 0).translate(s * 0.075, 0.045, 0.27)), 'eye']);
    parts.push([plain(new THREE.TetrahedronGeometry(0.016, 0).translate(s * 0.104, 0.062, 0.284)), 'glint']);
  }
  const cols = [[], [], []] as number[][];
  const bend: number[] = [];
  for (const [g, part] of parts) {
    const pos = g.getAttribute('position');
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      for (let k = 0; k < 3; k++) cols[k].push(...paint(kinds[Math.min(k, kinds.length - 1)], part, x, y, z));
      bend.push(Math.max(0, Math.min(1, (0.25 - z) / 0.95)));
    }
  }
  const g = mergeGeometries(parts.map(([p]) => p))!;
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols[0], 3));
  g.setAttribute('aColB', new THREE.Float32BufferAttribute(cols[1], 3));
  g.setAttribute('aColC', new THREE.Float32BufferAttribute(cols[2], 3));
  g.setAttribute('aBend', new THREE.Float32BufferAttribute(bend, 1));
  return g;
}

/**
 * Vật liệu cá: vật liệu cảnh chung + vertex shader uốn thân theo sóng chạy từ đầu ra đuôi
 * (đuôi vẫy mạnh nhất), pha / nhịp từng con ở `aSwim` (x = pha, y = nhịp quẫy), màu đỉnh chọn theo loài `aKind`.
 */
function fishMaterial(look: LookSpec, time: { value: number }): THREE.MeshLambertMaterial {
  const m = instMaterial(look);
  const prev = m.onBeforeCompile.bind(m);
  const prevKey = m.customProgramCacheKey.bind(m);
  m.onBeforeCompile = (shader, r) => {
    prev(shader, r);
    shader.uniforms.uSwim = time;
    shader.vertexShader = `uniform float uSwim;
attribute float aKind;
attribute float aBend;
attribute vec2 aSwim;
attribute vec3 aColB;
attribute vec3 aColC;
${shader.vertexShader}`
      .replace(
        '#include <color_vertex>',
        `#include <color_vertex>
  vColor = aKind < 0.5 ? color : (aKind < 1.5 ? aColB : aColC);
#ifdef USE_INSTANCING_COLOR
  vColor *= instanceColor;
#endif`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
  float sw = uSwim * aSwim.y + aSwim.x - position.z * 5.5;
  transformed.x += sin(sw) * (0.012 + 0.11 * aBend * aBend);
  transformed.y += cos(sw * 0.5) * 0.012 * aBend;`,
      );
  };
  m.customProgramCacheKey = () => `${prevKey()}-ca`;
  return m;
}

/** Tiện: điểm trên quỹ đạo lượn của đàn tại thời điểm `t` (vòng tròn phập phồng nhẹ, lên xuống chậm). */
function schoolPath(s: FishSchoolSpec, t: number, out: THREE.Vector3): THREE.Vector3 {
  const a = (s.speed / s.r) * t;
  const r = s.r * (1 + 0.05 * Math.sin(a * 2 + s.x));
  return out.set(s.x + Math.sin(a) * r, s.y + Math.sin(a * 1.5 + s.z) * 0.25, s.z + Math.cos(a) * r);
}

/**
 * Đàn cá (V-310): mỗi con theo quỹ đạo lượn của đàn, trễ một nhịp sau con đầu, lệch chỗ riêng trôi chậm (Lissajous — đàn
 * co giãn, không đi thành hàng), nhịp bơi lúc nhanh lúc chậm; hướng đầu + ngóc / chúi theo vận tốc thật (đổi hướng mượt).
 * Lệch ngang ≤ ±0,8 m như trước — vẫn trong chỗ bơi cũ. Cả đàn một InstancedMesh; thêm bọt khí nhỏ từ miệng vài con
 * (InstancedMesh thứ hai) — tổng 2 draw call.
 */
export function addFish(scene: THREE.Scene, f: SeaFloorSpec, look: LookSpec, groundY: GroundY): (dt: number) => void {
  const total = f.fish.reduce((a, s) => a + s.count, 0);
  if (!total) return () => {};
  const kinds = fishKinds(f);
  const time = { value: 0 };
  const geo = fishGeometry(kinds);
  const rand = seededRandom(f.seed + 41);
  const fish = f.fish.flatMap((s, si) =>
    Array.from({ length: s.count }, (_, j) => ({
      s,
      base: groundY(s.x, s.z),
      lag: j * 0.35 + rand() * 0.2,
      ox: (rand() - 0.5) * 1.4,
      oy: (rand() - 0.5) * 0.9,
      oz: (rand() - 0.5) * 1.4,
      size: (0.9 + rand() * 0.45) * 1.3, // V-311: to hơn ~30 %
      ph: rand() * 6.28,
      kind: (si + j) % kinds.length,
      head: 0,
      pitch: 0,
    })),
  );
  const kindAttr = new THREE.InstancedBufferAttribute(new Float32Array(fish.map((fi) => fi.kind)), 1);
  const swimAttr = new THREE.InstancedBufferAttribute(new Float32Array(fish.flatMap((fi) => [fi.ph, 7.5 + rand() * 3])), 2);
  geo.setAttribute('aKind', kindAttr);
  geo.setAttribute('aSwim', swimAttr);
  const mesh = new THREE.InstancedMesh(geo, fishMaterial(look, time), total);
  markDynamic(mesh);
  const color = new THREE.Color();
  fish.forEach((_, i) => mesh.setColorAt(i, color.setScalar(0.92 + rand() * 0.12)));

  // bọt khí nhỏ: mỗi đàn 3 bọt nhả từ miệng một con, nổi lên ~2 m rồi tan
  const bubbleMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: f.colors.bubble, transparent: true, opacity: 0.6, depthWrite: false }), f.fish.length * 3);
  markDynamic(bubbleMesh);
  let first = 0;
  const bubbles = f.fish.flatMap((s, si) => {
    const from = first;
    first += s.count;
    return [0, 1, 2].map((k) => ({ fish: from + ((k * 2) % s.count), u: (k + rand()) / 3, speed: 0.28 + rand() * 0.15, x: 0, y: 0, z: 0, ph: rand() * 6 + si }));
  });

  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler(0, 0, 0, 'YXZ');
  const p = new THREE.Vector3();
  const p2 = new THREE.Vector3();
  const at = new THREE.Vector3();
  const pos = fish.map(() => new THREE.Vector3());
  const place = (fi: (typeof fish)[number], t: number, out: THREE.Vector3): THREE.Vector3 => {
    const tt = t - fi.lag + 0.35 * Math.sin(t * 0.5 + fi.ph); // nhịp bơi lúc nhanh lúc chậm
    schoolPath(fi.s, tt, out);
    return out.set(out.x + fi.ox * Math.sin(t * 0.21 + fi.ph), fi.base + out.y + fi.oy + Math.sin(t * 0.9 + fi.ph) * 0.12, out.z + fi.oz * Math.cos(t * 0.17 + fi.ph));
  };
  const update = (dt: number): void => {
    time.value += dt;
    const t = time.value;
    const k = 1 - Math.exp(-dt * 4);
    fish.forEach((fi, i) => {
      place(fi, t, p);
      place(fi, t + 0.1, p2);
      const dx = p2.x - p.x, dy = p2.y - p.y, dz = p2.z - p.z;
      const head = Math.atan2(dx, dz);
      const pitch = -Math.atan2(dy, Math.hypot(dx, dz)) * 0.8;
      if (dt === 0) fi.head = head;
      fi.head += Math.atan2(Math.sin(head - fi.head), Math.cos(head - fi.head)) * (dt === 0 ? 1 : k);
      fi.pitch += (pitch - fi.pitch) * (dt === 0 ? 1 : k);
      q.setFromEuler(e.set(fi.pitch, fi.head, Math.sin(t * 1.3 + fi.ph) * 0.08));
      m.compose(p, q, at.setScalar(fi.size));
      mesh.setMatrixAt(i, m);
      pos[i].copy(p).add(at.set(Math.sin(fi.head), 0, Math.cos(fi.head)).multiplyScalar(0.42 * fi.size)); // miệng
    });
    mesh.instanceMatrix.needsUpdate = true;
    bubbles.forEach((b, i) => {
      const prevU = b.u;
      b.u = (b.u + b.speed * dt) % 1;
      if (b.u < prevU || dt === 0) {
        b.x = pos[b.fish].x;
        b.y = pos[b.fish].y;
        b.z = pos[b.fish].z;
      }
      const s = b.u < 0.08 ? 0 : 0.025 + b.u * 0.035;
      m.makeScale(s, s, s).setPosition(b.x + Math.sin(t * 3 + b.ph) * 0.06 * b.u, b.y + b.u * 2.2, b.z + Math.cos(t * 2.6 + b.ph) * 0.06 * b.u);
      bubbleMesh.setMatrixAt(i, m);
    });
    bubbleMesh.instanceMatrix.needsUpdate = true;
  };
  update(0);
  mesh.frustumCulled = false;
  bubbleMesh.frustumCulled = false;
  scene.add(mesh, bubbleMesh);
  return update;
}
