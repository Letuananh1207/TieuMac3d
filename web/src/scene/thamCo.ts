import * as THREE from 'three';
import type { Heightfield } from '../collision/heightfield';
import { flowerGeometry, GRASS_TILE, softTuftGeometry } from './coHoa';
import { FLOWER_MESH, GRASS_MESH, inZone, noGrassZones, type NoGrassZone } from './coLoaiTru';
import type { LawnStyle, LookSpec } from './look';
import { softMaterial } from './materials';
import { seededRandom } from './random';
import type { SceneSpec } from './spec';
import { landSampler } from './terrainHeight';
import { finish } from './trees';

/**
 * Mặt cỏ địa hình (V-348 — mẫu so, chưa chốt; bật bằng `look.lawn.style`, Canvas 3D `?co=a|b|c`). Mặc định `cu` không đụng gì.
 *
 * - **A `tu-nhien`**: shader mặt đất (chỉ phần cỏ — trọng số `aCo` theo độ dốc) tô lại màu cỏ theo nhiễu thủ tục: mảng to
 *   tối / giữa / nắng ngả vàng (`look.lawn.tones`); sẫm sát viền đá, chân công trình (giả AO) và dưới tán cây — đọc từ một
 *   **mặt nạ nướng sẵn** (DataTexture 0,5 m / điểm, dựng một lần từ đặc tả: nền công trình `coLoaiTru` + cây sân).
 * - **B `ve-tay`**: A + vệt cỏ vẽ tay (nhiễu kéo dài theo hướng xoay chậm, mờ dần theo khoảng cách) + đốm hoa li ti;
 *   khóm cỏ thấp InstancedMesh dày quanh mép bồn và gốc cây (gió chung `softMaterial`).
 * - **C `diem-xuyet`**: B + rêu sẫm loang ở chân đèn đá / chân tường / nhà (kênh mặt nạ riêng), cỏ ba lá thành khoảnh, hoa
 *   dại tím / trắng / vàng gom cụm gần mép và gốc cây.
 *
 * Không texture tải ngoài, không shadow realtime, không hậu kỳ (luật 4) — shader riêng nằm trong `scene/` như nước / trời.
 */

const LEVEL: Record<LawnStyle, number> = { cu: 0, 'tu-nhien': 1, 've-tay': 2, 'diem-xuyet': 3 };

export const lawnLevel = (look: LookSpec): number => LEVEL[look.lawn.style] ?? 0;

/** Độ phân giải mặt nạ (m / điểm ảnh). */
const MASK_RES = 0.5;
/** Tầm sẫm mép (m): cỏ cách viền xa hơn thì không sẫm. */
const EDGE_REACH = 2.4;

export interface LawnMask {
  /** góc (x, z) của điểm ảnh đầu, cạnh vùng phủ (m), số điểm ảnh mỗi chiều */
  originX: number;
  originZ: number;
  size: number;
  n: number;
  /** RGBA 0…255: r = mở (255 xa mép, thấp dần sát mép / trong nền) · g = bóng tán cây · b = rêu (chân đèn / tường / nhà) · a = nền công trình */
  data: Uint8Array<ArrayBuffer>;
}

const masks = new WeakMap<Heightfield, LawnMask>();

/** Nhòe hộp tách hai chiều (bán kính `r` điểm ảnh) trên mảng 0…1. */
function blur(src: Float32Array, n: number, r: number): Float32Array {
  const tmp = new Float32Array(n * n);
  const out = new Float32Array(n * n);
  const w = 2 * r + 1;
  for (let j = 0; j < n; j++) {
    let acc = 0;
    for (let i = -r; i <= r; i++) acc += src[j * n + Math.min(n - 1, Math.max(0, i))];
    for (let i = 0; i < n; i++) {
      tmp[j * n + i] = acc / w;
      acc += src[j * n + Math.min(n - 1, i + r + 1)] - src[j * n + Math.max(0, i - r)];
    }
  }
  for (let i = 0; i < n; i++) {
    let acc = 0;
    for (let j = -r; j <= r; j++) acc += tmp[Math.min(n - 1, Math.max(0, j)) * n + i];
    for (let j = 0; j < n; j++) {
      out[j * n + i] = acc / w;
      acc += tmp[Math.min(n - 1, j + r + 1) * n + i] - tmp[Math.max(0, j - r) * n + i];
    }
  }
  return out;
}

/** Khung bao một vùng loại trừ (m). */
function zoneBox(z: NoGrassZone): [number, number, number, number] {
  const s = z.shape;
  const m = 0;
  if (s.kind === 'circle') return [s.x - s.r - m, s.z - s.r - m, s.x + s.r + m, s.z + s.r + m];
  if (s.kind === 'line') {
    const h = s.width / 2 + m;
    return [Math.min(s.from[0], s.to[0]) - h, Math.min(s.from[1], s.to[1]) - h, Math.max(s.from[0], s.to[0]) + h, Math.max(s.from[1], s.to[1]) + h];
  }
  const h = Math.hypot(s.w, s.d) / 2 + m;
  return [s.x - h, s.z - h, s.x + h, s.z + h];
}

/** Vẽ vùng (không lề) vào lưới `dst` (1 = trong). */
function raster(dst: Float32Array, mask: Pick<LawnMask, 'originX' | 'originZ' | 'n'>, zones: NoGrassZone[]): void {
  const { originX, originZ, n } = mask;
  for (const zn of zones) {
    const z0 = { ...zn, pad: 0 };
    const [x0, zA, x1, zB] = zoneBox(z0);
    const i0 = Math.max(0, Math.floor((x0 - originX) / MASK_RES));
    const i1 = Math.min(n - 1, Math.ceil((x1 - originX) / MASK_RES));
    const j0 = Math.max(0, Math.floor((zA - originZ) / MASK_RES));
    const j1 = Math.min(n - 1, Math.ceil((zB - originZ) / MASK_RES));
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        if (dst[j * n + i] >= 1) continue;
        if (inZone(z0, originX + (i + 0.5) * MASK_RES, originZ + (j + 0.5) * MASK_RES)) dst[j * n + i] = 1;
      }
    }
  }
}

/** Nguồn rêu: đồ trang trí (đèn đá, bia…), nhà, tường, hốc núi — chân của chúng ẩm, rêu bám. */
const MOSS_FROM = /^(props|nhà|alcoves|bàn chơi|giếng)/;

/** Mặt nạ cỏ của cảnh (nướng một lần, nhớ theo lưới độ cao). Thuần dữ liệu — test được không cần WebGL. */
export function lawnMask(spec: SceneSpec, hf: Heightfield): LawnMask {
  const hit = masks.get(hf);
  if (hit) return hit;
  const size = Math.max(hf.nx, hf.nz) * hf.cell;
  const n = Math.ceil(size / MASK_RES);
  const base = { originX: hf.originX, originZ: hf.originZ, n };
  const zones = noGrassZones(spec);
  const built = new Float32Array(n * n);
  raster(built, base, zones);
  // tường xây (không thuộc mặt nạ cỏ vì cỏ vốn không mọc sát tường cao — ở đây cần cho rêu / sẫm chân tường)
  const walls: NoGrassZone[] = spec.walls.enabled || spec.wallSegments.length
    ? spec.wallSegments.map((w, i) => ({ what: `tường [${i}]`, shape: { kind: 'line', from: w.from, to: w.to, width: spec.walls.thickness + 0.2 } }))
    : [];
  raster(built, base, walls);
  const reach = Math.max(1, Math.round(EDGE_REACH / MASK_RES / 2));
  const near = blur(blur(built, n, reach), n, reach); // ~0,5 sát mép → 0 cách mép ~EDGE_REACH
  const mossSrc = new Float32Array(n * n);
  raster(mossSrc, base, [...zones.filter((z) => MOSS_FROM.test(z.what)), ...walls]);
  const moss = blur(blur(mossSrc, n, 3), n, 3);
  const shade = new Float32Array(n * n);
  for (const t of spec.trees.yard) {
    const r = 2.4 * (t.scale ?? 1);
    // tán lệch về phía khuất nắng một chút (nắng từ `light.sunPosition`)
    const [sx, , sz] = spec.light.sunPosition;
    const sl = Math.hypot(sx, sz) || 1;
    const cx = t.x - (sx / sl) * r * 0.25;
    const cz = t.z - (sz / sl) * r * 0.25;
    const i0 = Math.max(0, Math.floor((cx - r - base.originX) / MASK_RES));
    const i1 = Math.min(n - 1, Math.ceil((cx + r - base.originX) / MASK_RES));
    const j0 = Math.max(0, Math.floor((cz - r - base.originZ) / MASK_RES));
    const j1 = Math.min(n - 1, Math.ceil((cz + r - base.originZ) / MASK_RES));
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const d = Math.hypot(base.originX + (i + 0.5) * MASK_RES - cx, base.originZ + (j + 0.5) * MASK_RES - cz) / r;
        if (d >= 1) continue;
        const v = 1 - d * d * (3 - 2 * d);
        shade[j * n + i] = Math.max(shade[j * n + i], v);
      }
    }
  }
  const data = new Uint8Array(n * n * 4);
  for (let k = 0; k < n * n; k++) {
    const open = built[k] >= 1 ? 0 : 1 - Math.min(1, near[k] * 2.2);
    data[k * 4] = Math.round(open * 255);
    data[k * 4 + 1] = Math.round(shade[k] * 255);
    data[k * 4 + 2] = Math.round(Math.min(1, moss[k] * 6) * 255);
    data[k * 4 + 3] = built[k] >= 1 ? 255 : 0;
  }
  const out: LawnMask = { ...base, size: n * MASK_RES, data };
  masks.set(hf, out);
  return out;
}

/** Đọc mặt nạ tại (x, z): mép (0 xa mép … 1 sát), bóng tán, rêu, có phải nền công trình. */
export function maskAt(m: LawnMask, x: number, z: number): { edge: number; shade: number; moss: number; built: boolean } {
  const i = Math.floor((x - m.originX) / MASK_RES);
  const j = Math.floor((z - m.originZ) / MASK_RES);
  if (i < 0 || j < 0 || i >= m.n || j >= m.n) return { edge: 0, shade: 0, moss: 0, built: false };
  const k = (j * m.n + i) * 4;
  return { edge: 1 - m.data[k] / 255, shade: m.data[k + 1] / 255, moss: m.data[k + 2] / 255, built: m.data[k + 3] > 0 };
}

/** Trọng số cỏ từng đỉnh (1 = cỏ, 0 = đất / đá) theo pháp tuyến — cùng ngưỡng chuyển ±5° như `terrainMem.groundColor`. */
export function lawnWeights(t: SceneSpec['terrain'], normals: Float32Array): Float32Array {
  const out = new Float32Array(normals.length / 3);
  const smooth = (a: number, b: number, v: number): number => {
    const k = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return k * k * (3 - 2 * k);
  };
  for (let v = 0; v < out.length; v++) {
    const slope = (Math.acos(Math.min(1, Math.max(-1, normals[v * 3 + 1]))) * 180) / Math.PI;
    out[v] = 1 - smooth(t.slopeDirt - 5, t.slopeDirt + 5, slope);
  }
  return out;
}

const NOISE_GLSL = /* glsl */ `
float lawnHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float lawnNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(lawnHash(i), lawnHash(i + vec2(1.0, 0.0)), u.x), mix(lawnHash(i + vec2(0.0, 1.0)), lawnHash(i + vec2(1.0, 1.0)), u.x), u.y);
}
`;

/**
 * Vật liệu mặt đất có mặt cỏ (thay `softMaterial(wrap)` của `terrain.ts` khi `look.lawn.style` khác `cu`). Cần thuộc tính
 * `aCo` (`lawnWeights`). Chi phí điểm ảnh thêm: A ≈ 2 nhiễu + 1 texture; B ≈ +3 nhiễu + 1 băm; C ≈ +1 nhiễu.
 */
export function lawnMaterial(look: LookSpec, mask: LawnMask): THREE.MeshLambertMaterial {
  const level = lawnLevel(look);
  const m = softMaterial(look.wrap);
  const base = m.onBeforeCompile;
  const tex = new THREE.DataTexture(mask.data, mask.n, mask.n, THREE.RGBAFormat);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  const L = look.lawn;
  const uniforms = {
    uLawnMask: { value: tex },
    uLawnBox: { value: new THREE.Vector3(mask.originX, mask.originZ, mask.size) },
    uLawnTones: { value: L.tones.map((c) => new THREE.Color(c)) },
    uLawnDots: { value: L.dots.map((c) => new THREE.Color(c)) },
    uLawnMoss: { value: new THREE.Color(L.moss) },
    uLawnK: { value: new THREE.Vector3(L.edge, L.shade, L.strokes) },
  };
  m.onBeforeCompile = (shader, r) => {
    base.call(m, shader, r);
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = `attribute float aCo;
varying float vCo;
varying vec3 vLawnW;
${shader.vertexShader.replace(
  '#include <begin_vertex>',
  `#include <begin_vertex>
  vCo = aCo;
  vLawnW = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
)}`;
    shader.fragmentShader = `#define LAWN ${level}
uniform sampler2D uLawnMask;
uniform vec3 uLawnBox;
uniform vec3 uLawnTones[3];
uniform vec3 uLawnDots[3];
uniform vec3 uLawnMoss;
uniform vec3 uLawnK;
varying float vCo;
varying vec3 vLawnW;
${NOISE_GLSL}
${shader.fragmentShader.replace(
  '#include <color_fragment>',
  `#include <color_fragment>
  if (vCo > 0.002) {
    vec2 p = vLawnW.xz;
    vec4 mk = texture2D(uLawnMask, (p - uLawnBox.xy) / uLawnBox.z);
    float big = lawnNoise(p * 0.06 + 3.1);
    float mid = lawnNoise(p * 0.21 - 7.3);
    vec3 c = mix(uLawnTones[0], uLawnTones[1], smoothstep(0.2, 0.7, big * 0.7 + mid * 0.3));
    c = mix(c, uLawnTones[2], smoothstep(0.55, 0.9, big * 0.45 + mid * 0.55) * 0.75);
#if LAWN >= 2
    float dist = length(vLawnW - cameraPosition);
    float near = 1.0 - smoothstep(14.0, 38.0, dist);
    float ang = lawnNoise(p * 0.08 + 11.0) * 3.2;
    vec2 q = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * p;
    float s1 = lawnNoise(vec2(q.x * 7.0, q.y * 1.3));
    float s2 = lawnNoise(vec2(q.x * 7.0 + 31.0, q.y * 1.3 + 17.0));
    c *= 1.0 + uLawnK.z * near * (0.16 * smoothstep(0.66, 0.86, s1) - 0.14 * smoothstep(0.64, 0.86, s2));
    // đốm hoa li ti: ô 0,55 m, ~2,5 % ô có một chấm
    vec2 cell = floor(p / 0.55);
    float h = lawnHash(cell + 41.0);
    if (h > 0.965) {
      vec2 ctr = (cell + 0.25 + 0.5 * vec2(lawnHash(cell + 3.0), lawnHash(cell + 9.0))) * 0.55;
      float d = length(p - ctr);
      float fw = fwidth(d) + 0.002;
      float dot1 = 1.0 - smoothstep(0.055 - fw, 0.055 + fw, d);
      vec3 dc = h > 0.99 ? uLawnDots[2] : (h > 0.98 ? uLawnDots[1] : uLawnDots[0]);
      c = mix(c, dc * 0.7, dot1 * smoothstep(0.15, 0.6, mk.r));
    }
#endif
#if LAWN >= 3
    float mz = smoothstep(0.45, 0.85, mk.b + (lawnNoise(p * 1.7) * 0.6 + lawnNoise(p * 0.6) * 0.4 - 0.5) * 0.7);
    c = mix(c, uLawnMoss, mz * 0.9);
#endif
    // giả AO: sẫm + hơi lạnh sát viền đá / chân công trình; dưới tán sẫm, bớt vàng
    float edge = 1.0 - mk.r;
    c *= 1.0 - uLawnK.x * edge * edge;
    c = mix(c, c * vec3(0.78, 0.86, 0.92), uLawnK.y * mk.g);
    c *= 1.0 - uLawnK.y * 0.45 * mk.g;
    diffuseColor.rgb = mix(diffuseColor.rgb, c, vCo);
  }`,
)}`;
  };
  m.customProgramCacheKey = () => `lawn-${level}-${look.wrap.toFixed(3)}`;
  return m;
}

/** Cỏ ba lá: 3 lá tròn (mỗi lá 3 tam giác quạt) quanh cuống, nằm gần mặt đất (cao 0,08 m). 9 tam giác. */
export function cloverGeometry(): THREE.BufferGeometry {
  const pos: number[] = [];
  const col: number[] = [];
  const y = 0.08;
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2;
    const cx = Math.cos(a) * 0.06;
    const cz = Math.sin(a) * 0.06;
    for (let s = 0; s < 3; s++) {
      const b0 = a - 1.4 + (s / 3) * 2.8;
      const b1 = a - 1.4 + ((s + 1) / 3) * 2.8;
      pos.push(0, y - 0.01, 0, cx + Math.cos(b1) * 0.06, y, cz + Math.sin(b1) * 0.06, cx + Math.cos(b0) * 0.06, y, cz + Math.sin(b0) * 0.06);
      col.push(0.8, 0.8, 0.8, 1.05, 1.05, 1.05, 1.05, 1.05, 1.05);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  return geo;
}

/** Tối đa (điện thoại): khóm cỏ thấp mép / gốc, cỏ ba lá, hoa dại. */
export const MAX_EDGE_TUFTS = 4000;
export const MAX_CLOVER = 900;
export const MAX_WILD = 500;

type Item = { m: THREE.Matrix4; c: THREE.Color };

function tiled(scene: THREE.Scene, items: Item[], geo: THREE.BufferGeometry, mat: THREE.Material, name: string): number {
  const tiles = new Map<string, Item[]>();
  const p = new THREE.Vector3();
  for (const it of items) {
    p.setFromMatrixPosition(it.m);
    const key = `${Math.floor(p.x / GRASS_TILE)},${Math.floor(p.z / GRASS_TILE)}`;
    const list = tiles.get(key) ?? [];
    list.push(it);
    tiles.set(key, list);
  }
  const meshes = [...tiles.values()].map((list) => {
    const mesh = new THREE.InstancedMesh(geo, mat, list.length);
    mesh.name = name;
    list.forEach((it, i) => {
      mesh.setMatrixAt(i, it.m);
      mesh.setColorAt(i, it.c);
    });
    return mesh;
  });
  if (meshes.length) finish(scene, meshes);
  return meshes.length;
}

/**
 * Vật rải thêm của mặt cỏ B / C (gọi sau cỏ mềm `coHoa.ts`): khóm cỏ thấp dày ở dải mép bồn + gốc cây (B); cỏ ba lá thành
 * khoảnh, hoa dại gom cụm gần mép / gốc (C). Chỉ trên đất cỏ thoải, ngoài nền công trình (mặt nạ `coLoaiTru` — R-VA-7).
 * Trả số tam giác / draw call thêm (đo cho báo cáo).
 */
export function addLawnExtras(
  scene: THREE.Scene,
  spec: SceneSpec,
  hf: Heightfield,
  detail: number,
  blocked?: (x: number, z: number) => boolean,
): { tris: number; draws: number } {
  const level = lawnLevel(spec.look);
  if (level < 2) return { tris: 0, draws: 0 };
  const t = spec.terrain;
  const L = spec.look.lawn;
  const mask = lawnMask(spec, hf);
  const land = landSampler(t, 2);
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const pv = new THREE.Vector3();
  const sv = new THREE.Vector3();
  const ok = (x: number, z: number): number | null => {
    const y = hf.heightAt(x, z);
    if (!Number.isFinite(y) || y < -1 || hf.slopeAt(x, z) > 25 || blocked?.(x, z)) return null;
    return y;
  };
  let tris = 0;
  let draws = 0;
  const tones = L.tones.map((c) => new THREE.Color(c));

  // B: khóm cỏ thấp — chỉ nhận điểm ở dải mép (sát nền) hoặc dưới tán; xác suất theo mức mép / bóng
  const rand = seededRandom(t.noise.seed * 53 + 29);
  // `tufts` khóm / 100 m² dải mép + gốc cây (diện tích dải đếm trên mặt nạ)
  let band = 0;
  for (let k = 0; k < mask.n * mask.n; k++) if (!mask.data[k * 4 + 3] && Math.max((255 - mask.data[k * 4]) * 1.4, mask.data[k * 4 + 1] * 0.8) >= 90) band++;
  const want = Math.min(MAX_EDGE_TUFTS, Math.round((L.tufts * band * MASK_RES * MASK_RES * detail) / 100));
  const tufts: Item[] = [];
  for (let tries = 0; tries < want * 40 && tufts.length < want; tries++) {
    const [x, z] = land.sample(rand);
    const mk = maskAt(mask, x, z);
    const w = Math.max(mk.edge * 1.4, mk.shade * 0.8);
    if (w < 0.35 || rand() > w) continue;
    const y = ok(x, z);
    if (y === null) continue;
    const s = 0.4 + rand() * 0.3;
    const c = tones[1].clone().lerp(tones[2], rand() * 0.6).multiplyScalar(1.1 + rand() * 0.25);
    tufts.push({ m: new THREE.Matrix4().compose(pv.set(x, y - 0.02, z), q.setFromEuler(e.set(0, rand() * Math.PI * 2, 0)), sv.set(s, s * (0.7 + rand() * 0.5), s)), c });
  }
  if (tufts.length) {
    const geo = softTuftGeometry();
    draws += tiled(scene, tufts, geo, softMaterial(spec.look.wrap, THREE.DoubleSide, { amp: spec.look.wind * 1.5, tip: 0.5 }), GRASS_MESH);
    tris += tufts.length * 4;
  }
  if (level < 3) return { tris, draws };

  // C: cỏ ba lá — khoảnh 15–40 lá quanh tâm khoảnh (bán kính 0,5–1,1 m), tâm ưu tiên nửa mép / bóng
  const r2 = seededRandom(t.noise.seed * 61 + 7);
  const clover: Item[] = [];
  const cloverC = new THREE.Color(L.clover);
  const wantC = Math.round(MAX_CLOVER * detail);
  for (let tries = 0; tries < 4000 && clover.length < wantC; tries++) {
    const [x0, z0] = land.sample(r2);
    const mk = maskAt(mask, x0, z0);
    if (mk.built || mk.edge < 0.08 || ok(x0, z0) === null) continue;
    const count = 15 + Math.floor(r2() * 25);
    const rad = 0.5 + r2() * 0.6;
    for (let k = 0; k < count && clover.length < wantC; k++) {
      const a = r2() * Math.PI * 2;
      const d = Math.sqrt(r2()) * rad;
      const x = x0 + Math.cos(a) * d;
      const z = z0 + Math.sin(a) * d;
      const y = ok(x, z);
      if (y === null) continue;
      const s = 0.8 + r2() * 0.6;
      clover.push({ m: new THREE.Matrix4().compose(pv.set(x, y, z), q.setFromEuler(e.set(0, r2() * Math.PI * 2, 0)), sv.set(s, s, s)), c: cloverC.clone().multiplyScalar(0.9 + r2() * 0.25) });
    }
  }
  if (clover.length) {
    draws += tiled(scene, clover, cloverGeometry(), softMaterial(spec.look.wrap, THREE.DoubleSide), GRASS_MESH);
    tris += clover.length * 9;
  }

  // C: hoa dại gom cụm — mỗi cụm một màu (tím / trắng / vàng), 10–24 bông sát nhau, chỉ ở mép / gốc cây
  const r3 = seededRandom(t.noise.seed * 67 + 3);
  const wild: Item[] = [];
  const wildC = L.wild.map((c) => new THREE.Color(c));
  const wantW = Math.round(MAX_WILD * detail);
  for (let tries = 0; tries < 3000 && wild.length < wantW; tries++) {
    const [x0, z0] = land.sample(r3);
    const mk = maskAt(mask, x0, z0);
    if (mk.built || Math.max(mk.edge, mk.shade * 0.7) < 0.2 || ok(x0, z0) === null) continue;
    const kind = Math.floor(r3() * wildC.length);
    const count = 10 + Math.floor(r3() * 15);
    for (let k = 0; k < count && wild.length < wantW; k++) {
      const a = r3() * Math.PI * 2;
      const d = Math.sqrt(r3()) * 0.6;
      const x = x0 + Math.cos(a) * d;
      const z = z0 + Math.sin(a) * d;
      const y = ok(x, z);
      if (y === null) continue;
      const s = 0.35 + r3() * 0.25;
      wild.push({
        m: new THREE.Matrix4().compose(pv.set(x, y, z), q.setFromEuler(e.set((r3() - 0.5) * 0.4, r3() * Math.PI * 2, (r3() - 0.5) * 0.4)), sv.set(s, s * (0.6 + r3() * 0.6), s)),
        c: wildC[kind].clone(),
      });
    }
  }
  if (wild.length) {
    draws += tiled(scene, wild, flowerGeometry(), softMaterial(spec.look.wrap, THREE.DoubleSide, { amp: spec.look.wind }), FLOWER_MESH);
    tris += wild.length * 5;
  }
  return { tris, draws };
}
