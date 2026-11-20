/**
 * Gà model `design/models/ga.glb` (V-20261120-133 — R-NONG-1): một model nạp một lần, mọi con dùng chung hình + texture qua
 * InstancedMesh (một draw call cho cả bầy). Thuộc tính instance: `aTint` (màu nhân vào vùng trắng của texture → gà nâu; trắng =
 * giữ nguyên, mào / mỏ / chân / mắt không đổi vì đậm màu hoặc tối) và `aStep` (góc bước chân). Thuộc tính đỉnh `aLeg` = trọng
 * số chân (`gaDang.ts`). Shader chỉ chèn thêm vào vật liệu gốc của model (không-sáng), không thêm vật liệu mới.
 */
import * as THREE from 'three';
import { henLegWeight, HEN_HIP_FRAC } from './gaDang';
import { bakeTransforms } from './staticModel';

export interface HenModel {
  meshes: THREE.InstancedMesh[];
  /** màu nhân vùng trắng của từng con (rgb, hệ màu tuyến tính) */
  tint: THREE.InstancedBufferAttribute;
  /** góc bước chân của từng con (rad) */
  step: THREE.InstancedBufferAttribute;
}

/** Độ "trắng" của một màu texture (tuyến tính): sáng + ít sắc → 1; mào đỏ, mỏ / chân cam, mắt đen → 0. Cùng công thức shader. */
export function whiteness(r: number, g: number, b: number): number {
  const mx = Math.max(r, g, b);
  const sat = (mx - Math.min(r, g, b)) / Math.max(mx, 1e-4);
  const sm = (a: number, c: number, v: number): number => {
    const k = Math.min(1, Math.max(0, (v - a) / (c - a)));
    return k * k * (3 - 2 * k);
  };
  return sm(0.18, 0.42, mx) * (1 - sm(0.18, 0.4, sat));
}

const TINT_GLSL = `{
  vec3 tc = diffuseColor.rgb;
  float mx = max(tc.r, max(tc.g, tc.b));
  float sat = (mx - min(tc.r, min(tc.g, tc.b))) / max(mx, 1e-4);
  float w = smoothstep(0.18, 0.42, mx) * (1.0 - smoothstep(0.18, 0.4, sat));
  diffuseColor.rgb = mix(tc, tc * vTint, w);
}`;

/**
 * Dựng bầy gà từ model đã nạp (`loadStaticModel`): co cao [height] m, xoay mặt về +z (file Tripo nhìn −z), [n] instance.
 * Ma trận instance do nơi gọi đặt.
 */
export function buildHenModel(model: THREE.Group, height: number, n: number): HenModel {
  const h = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3()).y || 1;
  model.scale.setScalar(height / h);
  model.rotation.y = Math.PI;
  const wrap = new THREE.Group();
  wrap.add(model);
  const src = bakeTransforms(wrap);
  const count = Math.max(1, n);
  const tint = new THREE.InstancedBufferAttribute(new Float32Array(count * 3).fill(1), 3);
  const step = new THREE.InstancedBufferAttribute(new Float32Array(count), 1);
  step.setUsage(THREE.DynamicDrawUsage);
  // khớp hông: độ cao cố định, z = giữa các đỉnh chân
  const weights = src.map((m) => {
    const pos = m.geometry.getAttribute('position');
    const w = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) w[i] = henLegWeight(pos.getX(i), pos.getY(i), height);
    return w;
  });
  let zs = 0;
  let zn = 0;
  src.forEach((m, k) => {
    const pos = m.geometry.getAttribute('position');
    weights[k].forEach((w, i) => {
      if (w !== 0) {
        zs += pos.getZ(i);
        zn++;
      }
    });
  });
  const hip = { value: new THREE.Vector2(HEN_HIP_FRAC * height, zn ? zs / zn : 0) };
  const meshes = src.map((m, k) => {
    const geo = m.geometry;
    geo.setAttribute('aLeg', new THREE.BufferAttribute(weights[k], 1));
    geo.setAttribute('aTint', tint);
    geo.setAttribute('aStep', step);
    const base = Array.isArray(m.material) ? m.material[0] : m.material;
    const mat = base.clone();
    mat.customProgramCacheKey = () => 'ga-model';
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uHenHip = hip;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aLeg;\nattribute float aStep;\nattribute vec3 aTint;\nvarying vec3 vTint;\nuniform vec2 uHenHip;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          vTint = aTint;
          {
            float a = aStep * aLeg;
            vec2 d = vec2(transformed.y - uHenHip.x, transformed.z - uHenHip.y);
            float c = cos(a);
            float s = sin(a);
            transformed.y = uHenHip.x + d.x * c - d.y * s;
            transformed.z = uHenHip.y + d.x * s + d.y * c;
          }`,
        );
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vTint;')
        .replace('#include <map_fragment>', `#include <map_fragment>\n${TINT_GLSL}`);
    };
    const im = new THREE.InstancedMesh(geo, mat, count);
    im.count = n;
    im.frustumCulled = false; // gà đi khắp sân — khối bao instance tính một lần sẽ sai
    return im;
  });
  return { meshes, tint, step };
}
