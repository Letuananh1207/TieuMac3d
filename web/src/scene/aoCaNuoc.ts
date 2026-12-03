/**
 * Mặt nước ao cá Nhà của ta (V-117, ảnh đích `design/concept/nong-trai-nha/ao-ca-dich.png`): xanh ngọc trong — giữa ao `water`
 * → sát bờ `waterEdge`, lờ mờ đáy (vệt sáng tối lớn), vân sáng lăn tăn (caustic giả: hiệu hai lớp nhiễu trôi chậm), mép sáng
 * quanh đá, **bóng cá** và **gợn tròn** (phao, một lá súng) vẽ ngay trong shader theo uniform — không thêm hình, không trong
 * suốt, không phản chiếu, không hậu kỳ (decisions/0005: shader nước được phép trong `scene/`). Cá bơi tính trên CPU (`FishSchool`).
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

interface Fish {
  x: number;
  z: number;
  a: number;
  tx: number;
  tz: number;
  size: number;
  phase: number;
}

/**
 * Đàn cá bơi lượn chậm trong lòng ao (bán kính `radius` quanh tâm): mỗi con lượn về một đích ngẫu nhiên, quay đầu mềm (giới
 * hạn tốc độ quay), lắc đuôi; `attract` (phao đang thả) → nửa đàn đổi đích quanh phao, bơi chậm lại. Ghi `[x, z, hướng, cỡ]` vào `out`.
 */
export class FishSchool {
  attract: { x: number; z: number } | null = null;
  /** cả đàn tụ về `attract` và bơi nhanh tới (cho cá ăn — R-AO-1); thiếu = nửa đàn, bơi chậm lại (phao câu) */
  attractAll = false;
  private readonly fish: Fish[] = [];
  private seed: number;
  private t = 0;
  /** số con đang hiện (L-32: = số cá thật trong ao, tối đa [n] dựng sẵn) */
  private shown: number;

  constructor(
    n: number,
    private readonly cx: number,
    private readonly cz: number,
    private readonly radius: number,
    private readonly out: THREE.Vector4[],
    seed = 11,
  ) {
    this.seed = seed;
    this.shown = Math.min(n, out.length);
    for (let i = 0; i < this.shown; i++) {
      const p = this.pick();
      const q = this.pick();
      this.fish.push({ x: p.x, z: p.z, a: Math.atan2(q.z - p.z, q.x - p.x), tx: q.x, tz: q.z, size: 0.75 + this.rand() * 0.25, phase: this.rand() * 6.28 });
    }
    this.update(0);
  }

  private rand(): number {
    this.seed = (this.seed * 16807) % 2147483647;
    return this.seed / 2147483647;
  }

  private pick(): { x: number; z: number } {
    const a = this.rand() * Math.PI * 2;
    const r = Math.sqrt(this.rand()) * this.radius;
    return { x: this.cx + Math.cos(a) * r, z: this.cz + Math.sin(a) * r };
  }

  /** Đích quanh phao: vòng 0,45–1,05 m, vẫn trong lòng ao. */
  private near(at: { x: number; z: number }): { x: number; z: number } {
    const a = this.rand() * Math.PI * 2;
    const r = 0.45 + this.rand() * 0.6;
    const x = at.x + Math.cos(a) * r;
    const z = at.z + Math.sin(a) * r;
    const d = Math.hypot(x - this.cx, z - this.cz);
    const k = d > this.radius ? this.radius / d : 1;
    return { x: this.cx + (x - this.cx) * k, z: this.cz + (z - this.cz) * k };
  }

  /** Hiện đúng [n] con (số cá trong ao — R-NONG-10, L-32); con dư tắt (cỡ 0 = không có cá). */
  setCount(n: number): void {
    this.shown = Math.max(0, Math.min(n, this.fish.length));
    for (let i = this.shown; i < this.out.length; i++) this.out[i].w = 0;
  }

  update(dt: number): void {
    this.t += dt;
    this.fish.forEach((f, i) => {
      if (i >= this.shown) return;
      const lure = this.attractAll || i % 2 === 0 ? this.attract : null; // nửa đàn tụ về phao, nửa vẫn lượn (cho cá ăn: cả đàn)
      if (lure && Math.hypot(f.tx - lure.x, f.tz - lure.z) > 0.85) ({ x: f.tx, z: f.tz } = this.near(lure));
      const dx = f.tx - f.x;
      const dz = f.tz - f.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.35) ({ x: f.tx, z: f.tz } = lure ? this.near(lure) : this.pick());
      const want = Math.atan2(dz, dx);
      const turn = Math.atan2(Math.sin(want - f.a), Math.cos(want - f.a));
      f.a += Math.max(-1, Math.min(1, turn)) * Math.min(1, dt * (lure && this.attractAll ? 2.6 : 1.1));
      const speed = (lure ? (this.attractAll ? 0.75 : 0.18) : 0.3) * (0.6 + 0.4 * Math.max(0, Math.cos(turn)));
      f.x += Math.cos(f.a) * speed * dt;
      f.z += Math.sin(f.a) * speed * dt;
      // không ra khỏi lòng ao
      const r = Math.hypot(f.x - this.cx, f.z - this.cz);
      if (r > this.radius) {
        f.x = this.cx + ((f.x - this.cx) * this.radius) / r;
        f.z = this.cz + ((f.z - this.cz) * this.radius) / r;
      }
      const wag = Math.sin(this.t * 5 + f.phase) * 0.12;
      this.out[i].set(f.x, f.z, f.a + wag, f.size);
    });
  }

  /** Vị trí hiện tại (test / chụp). */
  positions(): { x: number; z: number }[] {
    return this.fish.slice(0, this.shown).map((f) => ({ x: f.x, z: f.z }));
  }
}
