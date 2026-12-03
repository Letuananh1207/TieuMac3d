/**
 * Mặt nước ao cá Nhà của ta (V-117, ảnh đích `design/concept/nong-trai-nha/ao-ca-dich.png`): xanh ngọc trong — giữa ao `water`
 * → sát bờ `waterEdge`, lờ mờ đáy (vệt sáng tối lớn), vân sáng lăn tăn (caustic giả: hiệu hai lớp nhiễu trôi chậm), mép sáng
 * quanh đá, **bóng cá** và **gợn tròn** (phao, một lá súng) vẽ ngay trong shader theo uniform — không thêm hình, không trong
 * suốt, không phản chiếu, không hậu kỳ (decisions/0005: shader nước được phép trong `scene/`). Cá bơi tính trên CPU (`FishSchool`, `caBoi.ts`).
 */
import * as THREE from 'three';
import { WIND_TIME } from './materials';

/** Số bóng cá tối đa (độ dài mảng uniform). */
export const MAX_FISH = 6;

const VERT = /* glsl */ `
varying vec3 vWorld;
#include <fog_pars_vertex>
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vec4 mvPosition = viewMatrix * world;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;

const FRAG = /* glsl */ `
uniform vec3 uDeep;
uniform vec3 uShallow;
uniform vec3 uFoam;
uniform vec3 uSky;
uniform vec2 uC;
uniform float uR;
uniform float uTime;
uniform float uRich;
uniform vec3 uKoi;
uniform float uKoiOn;
uniform vec4 uFish[${MAX_FISH}];
uniform vec4 uRip[2];
varying vec3 vWorld;
#include <common>
#include <fog_pars_fragment>
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), f.x), mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
  vec2 p = vWorld.xz;
  vec2 d = p - uC;
  float edge = uR - length(d);
  vec3 col = mix(uShallow, uDeep, smoothstep(0.0, uR * 0.6, edge));
  col *= 0.9 + 0.13 * vnoise(p * 0.8 + 3.1); // lờ mờ đáy
  // bóng cá dưới nước (mặt nước lăn tăn làm méo nhẹ)
  vec2 q = p + 0.03 * uRich * vec2(sin(p.y * 5.0 + uTime * 1.3), cos(p.x * 5.0 + uTime * 1.1));
  float sh = 0.0;
  for (int i = 0; i < ${MAX_FISH}; i++) {
    vec4 f = uFish[i];
    if (f.w <= 0.0) continue;
    vec2 l = q - f.xy;
    float c = cos(f.z);
    float s = sin(f.z);
    vec2 u = vec2(c * l.x + s * l.y, -s * l.x + c * l.y) / f.w;
    float hw = 0.19 - 0.08 * clamp(-u.x * 2.0, 0.0, 1.0);
    float body = 1.0 - smoothstep(0.55, 1.05, length(vec2(u.x / 0.5, u.y / hw)));
    float tx = (-u.x - 0.4) / 0.3;
    float tail = step(0.0, tx) * step(tx, 1.0) * (1.0 - smoothstep(tx * 0.17, tx * 0.17 + 0.04, abs(u.y)));
    sh = max(sh, max(body, tail * 0.85));
  }
  // bóng cá: tối theo màu nước (đêm tự tối theo) · cá koi (V-177, ao sân nhà): thân màu uKoi lờ dưới nước
  col = mix(col * (1.0 - sh * 0.3), mix(col, uKoi, sh * 0.8), uKoiOn);
  // vân sáng lăn tăn
  if (uRich > 0.5) {
    vec2 cp = p * 2.3;
    float a = vnoise(cp + vec2(uTime * 0.17, uTime * 0.11));
    float b = vnoise(cp * 1.37 - vec2(uTime * 0.12, -uTime * 0.08) + 7.0);
    col += (1.0 - smoothstep(0.0, 0.06, abs(a - b))) * 0.11 * uShallow; // theo màu nước: đêm tự tối
  }
  // gợn tròn lan ra (phao, lá súng)
  for (int i = 0; i < 2; i++) {
    vec4 r = uRip[i];
    if (r.z <= 0.0) continue;
    float dd = length(p - r.xy);
    float wave = smoothstep(0.35, 1.0, sin(dd * 22.0 - uTime * r.w));
    col = mix(col, uFoam, wave * r.z * (1.0 - smoothstep(0.15, 0.75, dd)) * smoothstep(0.08, 0.15, dd) * 0.85);
  }
  // mép sáng quanh đá
  float rimw = 0.16 + 0.05 * sin(uTime * 1.2 + atan(d.y, d.x) * 7.0);
  col = mix(col, uFoam, (1.0 - smoothstep(0.0, rimw, edge)) * 0.6);
  vec3 V = normalize(cameraPosition - vWorld);
  col = mix(col, uSky, pow(1.0 - clamp(V.y, 0.0, 1.0), 3.0) * 0.3);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;

export interface PondWaterLook {
  deep: string;
  edge: string;
  sky: THREE.ColorRepresentation;
  /** false = mức đồ hoạ thấp: không vân sáng (R-HIEU-1) */
  rich: boolean;
  /** màu thân cá koi (V-177 — ao sân nhà); thiếu / rỗng = cá chỉ là bóng tối (như cũ) */
  koi?: string;
}

/**
 * Màu nước không chịu sáng → số đưa vào shader để mắt thấy đúng mã hex ở cả hai đường màu (đường cũ ColorManagement tắt:
 * Color giữ số sRGB thô, đầu ra lại mã hoá sRGB → nhạt; tự đổi về tuyến tính — như `apGio.ts`).
 */
const shown = (hex: THREE.ColorRepresentation): THREE.Color => (THREE.ColorManagement.enabled ? new THREE.Color(hex) : new THREE.Color(hex).convertSRGBToLinear());

/** Vật liệu nước ao (tên uniform màu như `waterShader.ts` → ngày đêm `apGio.ts` tự nhuộm): tâm (cx, cz), nước thấy được tới bán kính `r` (chân đá). */
export function pondWaterMaterial(cx: number, cz: number, r: number, look: PondWaterLook): THREE.ShaderMaterial {
  const m = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    fog: true,
    uniforms: THREE.UniformsUtils.merge([
      THREE.UniformsLib.fog,
      {
        uDeep: { value: shown(look.deep) },
        uShallow: { value: shown(look.edge) },
        uFoam: { value: shown('#e4f3ee') },
        uSky: { value: shown(look.sky) },
        uC: { value: new THREE.Vector2(cx, cz) },
        uR: { value: r },
        uRich: { value: look.rich ? 1 : 0 },
        uKoi: { value: shown(look.koi || '#000000') },
        uKoiOn: { value: look.koi ? 1 : 0 },
      },
    ]),
  });
  // gắn sau merge (merge chép giá trị): đồng hồ chung với gió, mảng cá / gợn do `FishSchool` / phao ghi từng khung
  m.uniforms.uTime = WIND_TIME;
  m.uniforms.uFish = { value: Array.from({ length: MAX_FISH }, () => new THREE.Vector4(0, 0, 0, 0)) }; // w = cỡ, 0 = không có cá
  m.uniforms.uRip = { value: [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)] };
  return m;
}

export { FishSchool, MAX_TURN, type FishSwim } from './caBoi';
