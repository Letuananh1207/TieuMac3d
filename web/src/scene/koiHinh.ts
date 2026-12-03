/**
 * Hình cá chép koi cách điệu (V-326) — một lưới cho cả đàn (InstancedMesh, 1 draw call): thân thoi dài, vây lưng dài thấp, vây
 * ngực xoè như cánh, đuôi bướm xoè mềm (nằm gần ngang — nhìn từ trên thấy rõ), râu nhỏ, mắt. Đầu +x, mặt nước cắt ngang thân.
 * Hoa văn vẽ trong fragment shader theo toạ độ thân (mảng loang nét rõ, không phụ thuộc mật độ đỉnh), màu từng con qua thuộc
 * tính instance (nền / mảng / chấm + trọng số các lớp hoa văn): kohaku đỏ – trắng, sanke, ogon vàng, đen – cam, tancho…
 * Thân uốn sóng, đuôi quẫy, vây ngực quạt trong vertex shader theo `aSwim` (CPU ghi mỗi khung). Vật liệu cảnh mềm (Lambert).
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { softMaterial } from './materials';

/** Một kiểu koi: màu nền, mảng, chấm (sRGB) + trọng số lớp hoa văn [mảng A, mảng B, chấm, đốm đỉnh đầu]. */
export interface KoiKind {
  base: string;
  patch: string;
  spot: string;
  sel: [number, number, number, number];
}

/** Bảng kiểu koi, con thứ i lấy kiểu i % độ dài. */
export const KOI_KINDS: readonly KoiKind[] = [
  { base: '#f7f3ea', patch: '#d9432b', spot: '#2a2522', sel: [1, 0, 0, 0] }, // kohaku đỏ – trắng
  { base: '#f2b23c', patch: '#fbd77e', spot: '#f2b23c', sel: [0, 0.7, 0, 0] }, // ogon vàng
  { base: '#f7f3ea', patch: '#d6452e', spot: '#2a2522', sel: [0, 1, 1, 0] }, // sanke trắng – đỏ – đen
  { base: '#2b2624', patch: '#ea742c', spot: '#f2ede2', sel: [0, 1, 0.8, 0] }, // đen – cam
  { base: '#f6f3ee', patch: '#d43a28', spot: '#2a2522', sel: [0, 0, 0, 1] }, // bạch, đốm đỏ đỉnh đầu
  { base: '#eb7c36', patch: '#f8ecdc', spot: '#eb7c36', sel: [0, 0.8, 0, 0] }, // cam – trắng
  { base: '#f7f3ea', patch: '#dd4f2e', spot: '#2a2522', sel: [0, 1, 0, 0] }, // kohaku mảng khác
  { base: '#302c2b', patch: '#f3efe8', spot: '#302c2b', sel: [1, 0, 0, 0] }, // đen – trắng
];

/** Màu nước phủ lên cá đang lặn (mờ đi). */
const WATER = '#4f8296';

type Part = 0 | 1 | 2 | 3; // thân · vây · mắt · râu

/** Tấm mỏng hai mặt (vật liệu một mặt), pháp tuyến hướng lên — vây sáng như lưng. */
function sheet(pts: number[][]): THREE.BufferGeometry {
  const both: number[][] = [];
  for (let i = 0; i < pts.length; i += 3) both.push(pts[i], pts[i + 1], pts[i + 2], pts[i], pts[i + 2], pts[i + 1]);
  const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(both.flat(), 3));
  return g.setAttribute('normal', new THREE.Float32BufferAttribute(both.flatMap(() => [0, 1, 0]), 3));
}

/** Quạt tam giác từ `c` qua các điểm viền `rim`. */
function fan(c: number[], rim: number[][]): THREE.BufferGeometry {
  const pts: number[][] = [];
  for (let i = 0; i < rim.length - 1; i++) pts.push(c, rim[i], rim[i + 1]);
  return sheet(pts);
}

function bare(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const out = g.index ? g.toNonIndexed() : g;
  for (const name of Object.keys(out.attributes)) if (name !== 'position' && name !== 'normal') out.deleteAttribute(name);
  return out;
}

/**
 * Lưới koi dài ≈ 0,95 (×cỡ từng con), đầu +x: dựng đầu +z rồi xoay. `aRig` = [uốn: 0 đầu → 1 chóp đuôi, quạt vây
 * ngực, phần: thân / vây / mắt / râu].
 */
export function koiGeometry(): THREE.BufferGeometry {
  const prof: [number, number][] = [[0, -0.31], [0.032, -0.29], [0.052, -0.2], [0.078, -0.08], [0.098, 0.04], [0.104, 0.13], [0.094, 0.22], [0.07, 0.29], [0.04, 0.335], [0, 0.355]];
  const body = new THREE.LatheGeometry(prof.map(([r, z]) => new THREE.Vector2(r, z)), 12).rotateX(Math.PI / 2).scale(0.95, 0.78, 1);
  const parts: [THREE.BufferGeometry, Part][] = [[bare(body), 0]];
  // đuôi bướm: hai thuỳ xoè, khía giữa, hơi nghiêng lên (nhìn từ trên rõ)
  const tailRim = [[0.04, 0.014, -0.27], [0.1, 0.03, -0.38], [0.155, 0.04, -0.5], [0.12, 0.035, -0.56], [0.06, 0.03, -0.5], [0, 0.025, -0.45], [-0.06, 0.03, -0.5], [-0.12, 0.035, -0.56], [-0.155, 0.04, -0.5], [-0.1, 0.03, -0.38], [-0.04, 0.014, -0.27]];
  parts.push([fan([0, 0.012, -0.22], tailRim), 1]);
  // vây lưng dài thấp (đứng)
  parts.push([sheet([[0, 0.075, 0.16], [0, 0.125, 0.06], [0, 0.08, -0.04], [0, 0.08, -0.04], [0, 0.125, 0.06], [0, 0.105, -0.12], [0, 0.08, -0.04], [0, 0.105, -0.12], [0, 0.05, -0.2]]), 1]);
  // vây ngực xoè như cánh (gần ngang), vây bụng nhỏ
  for (const s of [1, -1]) {
    parts.push([fan([s * 0.07, 0.0, 0.18], [[s * 0.08, 0.004, 0.22], [s * 0.17, 0.012, 0.19], [s * 0.21, 0.014, 0.11], [s * 0.17, 0.01, 0.05], [s * 0.08, 0.002, 0.11]]), 1]);
    parts.push([fan([s * 0.05, -0.02, -0.06], [[s * 0.06, -0.018, -0.03], [s * 0.12, -0.012, -0.08], [s * 0.1, -0.012, -0.13], [s * 0.05, -0.02, -0.11]]), 1]);
    // râu: sợi mảnh hai bên miệng
    parts.push([sheet([[s * 0.022, -0.01, 0.34], [s * 0.075, -0.016, 0.395], [s * 0.03, -0.012, 0.325]]), 3]);
    parts.push([bare(new THREE.SphereGeometry(0.011, 6, 4).translate(s * 0.062, 0.022, 0.29)), 2]);
  }
  const rig: number[] = []; // [uốn, quạt vây ngực, phần] — gộp một thuộc tính (máy yếu chỉ có 16 ô thuộc tính đỉnh)
  for (const [g, p] of parts) {
    const pos = g.getAttribute('position');
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      rig.push(THREE.MathUtils.clamp((0.18 - z) / 0.7, 0, 1), p === 1 && z > 0.04 ? THREE.MathUtils.clamp((Math.abs(x) - 0.07) / 0.14, 0, 1) : 0, p);
    }
  }
  const g = mergeGeometries(parts.map(([p]) => p))!;
  g.setAttribute('aRig', new THREE.Float32BufferAttribute(rig, 3));
  return g.rotateY(Math.PI / 2); // đầu +z → +x
}

const VERT_HEAD = /* glsl */ `attribute vec3 aRig;
attribute vec4 aSwim;
attribute vec3 aBase;
attribute vec3 aPatch;
attribute vec3 aSpot;
attribute vec4 aSel;
varying vec3 vKL;
varying float vPart;
varying float vDeep;
varying vec3 vBase;
varying vec3 vPatch;
varying vec3 vSpot;
varying vec4 vSel;
`;

/** Sóng uốn thân chạy từ đầu ra đuôi (đuôi quẫy mạnh nhất), thân cong theo vòng rẽ, vây ngực quạt. */
const VERT_BEND = /* glsl */ `#include <begin_vertex>
  vKL = position;
  vPart = aRig.z;
  vDeep = aSwim.w;
  vBase = aBase;
  vPatch = aPatch;
  vSpot = aSpot;
  vSel = aSel;
  float kb = aRig.x * aRig.x;
  transformed.z += sin(aSwim.x + position.x * 7.0) * aSwim.y * (0.12 + kb) + aSwim.z * kb;
  transformed.y += sin(aSwim.x * 0.55 + position.x * 4.0) * 0.028 * aRig.y; // vây ngực quạt chậm hơn nhịp đuôi`;

const FRAG_HEAD = /* glsl */ `uniform vec3 uWater;
varying vec3 vKL;
varying float vPart;
varying float vDeep;
varying vec3 vBase;
varying vec3 vPatch;
varying vec3 vSpot;
varying vec4 vSel;
float koiBlob(vec2 p, vec2 c, vec2 r) {
  float d = length((p - c) / r) + 0.1 * sin(p.x * 70.0 + p.y * 50.0);
  return 1.0 - smoothstep(0.86, 1.0, d);
}
vec3 koiColor() {
  vec2 p = vKL.xz;
  if (vPart > 1.5 && vPart < 2.5) return vec3(0.04, 0.035, 0.04);
  if (vPart > 2.5) return mix(vBase, vec3(0.55, 0.45, 0.4), 0.45);
  float mA = max(smoothstep(0.205, 0.225, p.x + 0.015 * sin(p.y * 80.0)), max(koiBlob(p, vec2(0.05, 0.025), vec2(0.11, 0.085)), koiBlob(p, vec2(-0.15, -0.02), vec2(0.09, 0.075))));
  float mB = max(koiBlob(p, vec2(0.17, -0.02), vec2(0.085, 0.09)), max(koiBlob(p, vec2(-0.03, 0.035), vec2(0.1, 0.085)), koiBlob(p, vec2(-0.21, 0.0), vec2(0.06, 0.06))));
  float mS = max(max(koiBlob(p, vec2(0.11, 0.05), vec2(0.028)), koiBlob(p, vec2(-0.01, -0.06), vec2(0.035))), max(koiBlob(p, vec2(-0.12, 0.05), vec2(0.03)), koiBlob(p, vec2(-0.22, -0.03), vec2(0.024))));
  float mH = koiBlob(p, vec2(0.25, 0.0), vec2(0.045, 0.045));
  if (vPart > 0.5) {
    vec3 fin = mix(vBase, vPatch, 0.3 * (vSel.x + vSel.y) * mB);
    return mix(fin, vec3(1.0, 0.98, 0.95), 0.3) * (0.92 + 0.08 * sin(vKL.x * 120.0)); // vây có gân mờ
  }
  float back = smoothstep(-0.06, 0.0, vKL.y); // hoa văn trên lưng / sườn, bụng để nền
  vec3 col = mix(vBase, vPatch, clamp(vSel.x * mA + vSel.y * mB + vSel.w * mH, 0.0, 1.0) * back);
  col = mix(col, vSpot, clamp(vSel.z * mS, 0.0, 1.0) * back);
  col = mix(col, mix(vBase, vec3(1.0), 0.55), (1.0 - back) * 0.6); // bụng nhạt
  col *= 1.0 - 0.1 * smoothstep(0.04, 0.08, vKL.y); // sống lưng đậm hơn
  col *= 1.0 + 0.05 * sin(vKL.x * 170.0) * sin(vKL.z * 170.0); // vảy lăn tăn
  return col;
}
`;

/** Vật liệu koi: cảnh mềm + uốn thân / quạt vây (vertex) + hoa văn từng con, lặn mờ dần vào màu nước (fragment). */
export function koiMaterial(): THREE.MeshLambertMaterial {
  const m = softMaterial(0.45);
  m.vertexColors = false; // màu tính trong shader — bớt một thuộc tính đỉnh
  const prev = m.onBeforeCompile.bind(m);
  const water = { value: new THREE.Color(WATER) };
  m.onBeforeCompile = (shader, r) => {
    prev(shader, r);
    shader.uniforms.uWater = water;
    shader.vertexShader = VERT_HEAD + shader.vertexShader.replace('#include <begin_vertex>', VERT_BEND);
    shader.fragmentShader = FRAG_HEAD + shader.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.rgb = mix(koiColor(), uWater, vDeep);');
  };
  m.customProgramCacheKey = () => 'koi-v326';
  return m;
}

/** Gắn thuộc tính instance (màu từng con theo `KOI_KINDS`) cho `n` con; trả về thuộc tính động `aSwim` = [pha đuôi, biên độ đuôi (m), cong thân theo vòng rẽ, mờ do lặn 0–1] ghi mỗi khung. */
export function koiInstances(g: THREE.BufferGeometry, n: number, offset = 0): THREE.InstancedBufferAttribute {
  const base: number[] = [];
  const patch: number[] = [];
  const spot: number[] = [];
  const sel: number[] = [];
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const k = KOI_KINDS[(i + offset) % KOI_KINDS.length];
    base.push(...c.set(k.base).toArray());
    patch.push(...c.set(k.patch).toArray());
    spot.push(...c.set(k.spot).toArray());
    sel.push(...k.sel);
  }
  g.setAttribute('aBase', new THREE.InstancedBufferAttribute(new Float32Array(base), 3));
  g.setAttribute('aPatch', new THREE.InstancedBufferAttribute(new Float32Array(patch), 3));
  g.setAttribute('aSpot', new THREE.InstancedBufferAttribute(new Float32Array(spot), 3));
  g.setAttribute('aSel', new THREE.InstancedBufferAttribute(new Float32Array(sel), 4));
  const swim = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('aSwim', swim);
  return swim;
}
