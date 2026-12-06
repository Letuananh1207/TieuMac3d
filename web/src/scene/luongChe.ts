/**
 * Luống chè (V-46; V-341 dùng bụi chè thật): mỗi luống là hàng bụi chè đặt khít nhau (`teaBushes`) để tán chạm thành hàng
 * liền như luống chè xén. Hình bụi `design/models/thuc-vat/bui-che.glb` — biến thể nhẹ của cây chè nông trại `cay-tra.glb`
 * (Tripo; bỏ ụ đất, ~1 190 tam giác, bỏ cành trơ, màu đỉnh — `web/scripts/model-bui-che.mjs`). Mọi bụi một `InstancedMesh` (1 draw call):
 * kéo dài theo trục luống cho tán chạm liền, xoay 0 / 180° ± 11°, lệch cỡ ±10 %, ép dẹt (mặt hái). Màu tô lại theo độ cao từ đặc tả
 * (`teaStyle.colors`: chân tối — bóng nướng → sườn → mặt hái) nhân độ sáng gốc của lá, đọt non vàng chanh lốm đốm mặt trên;
 * gốc nâu giữ màu model. Gió: vật liệu mềm, chỉ ngọn lay, pha theo toạ độ đỉnh. Hình nạp sau (Vite gói file — offline);
 * va chạm đăng ký ngay lúc dựng (một hộp thấp mỗi luống — như cũ).
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import type { Colliders } from '../collision/colliders';
import type { LookSpec } from './look';
import { teaBox, teaBushes, teaSegments, type TeaSegment } from './luongCheLayout';
import { softMaterial } from './materials';
import { markDynamic } from './merge';
import { seededRandom } from './random';
import type { TeaRowSpec, TeaStyle } from './spec';
import { bakeTransforms } from './staticModel';
import type { GroundY } from './terrainHeight';

const MODELS = import.meta.glob('../../../design/models/thuc-vat/*.glb', { query: '?url', import: 'default', eager: true }) as Record<string, string>;
const MODEL_URL = MODELS['../../../design/models/thuc-vat/bui-che.glb'] ?? null;

/** chìm chân bụi xuống đất một chút để không hở trên đất hơi gồ */
const SINK = 0.04;
/** trần tam giác mỗi bụi (bui-che.glb 1 189) — ngân sách cả đồi ≤ 60k */
/** ép dẹt: bụi cao bằng bao nhiêu phần chiều cao luống (mặt hái xén) */
const FLAT = 0.85;
export const BUSH_TRIS = 1200;

export interface TeaRows {
  mesh: THREE.InstancedMesh;
  segments: (TeaSegment & { y: number })[];
}

/** băm 0…1 theo vị trí đỉnh (đỉnh trùng chỗ cùng số) */
function hash(x: number, y: number, z: number): number {
  const v = Math.sin(Math.round(x * 701) * 12.9898 + Math.round(y * 709) * 78.233 + Math.round(z * 719) * 37.719) * 43758.5453;
  return v - Math.floor(v);
}

/**
 * Chuẩn hoá hình bụi: ngang 1 × 1 (tâm trục đứng), cao 1, chân y = 0; tô màu theo độ cao × độ sáng gốc của lá (±25 %),
 * đọt non `bush.shoot` lốm đốm mặt trên (tỉ lệ `bush.shoots`); đỉnh nâu thấp (gốc) giữ màu model.
 */
export function shapeTeaBush(src: THREE.BufferGeometry, st: TeaStyle): THREE.BufferGeometry {
  const geo = src.clone();
  geo.computeBoundingBox();
  const box = geo.boundingBox!;
  const size = box.getSize(new THREE.Vector3());
  const c = box.getCenter(new THREE.Vector3());
  geo.translate(-c.x, -box.min.y, -c.z);
  geo.scale(1 / (size.x || 1), 1 / (size.y || 1), 1 / (size.z || 1));
  if (geo.getAttribute('normal')) geo.deleteAttribute('normal');
  geo.computeVertexNormals();
  const pos = geo.getAttribute('position');
  const nor = geo.getAttribute('normal');
  const old = geo.getAttribute('color');
  const lum = Array.from({ length: pos.count }, (_, i) => (old ? (old.getX(i) + old.getY(i) + old.getZ(i)) / 3 : 1));
  const mean = lum.reduce((a, b) => a + b, 0) / (lum.length || 1) || 1;
  const [foot, side, top] = st.colors.map((h) => new THREE.Color(h));
  const shoot = new THREE.Color(st.bush.shoot);
  const out = new Float32Array(pos.count * 3);
  const col = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const up = nor.getY(i);
    if (old && old.getX(i) > old.getY(i) * 1.1 && y < 0.45) {
      col.setRGB(old.getX(i), old.getY(i), old.getZ(i)); // gốc nâu
    } else {
      const t = Math.min(1, y * 0.8 + Math.max(0, up) * 0.35);
      if (t < 0.5) col.copy(foot).lerp(side, t / 0.5);
      else col.copy(side).lerp(top, (t - 0.5) / 0.5);
      col.multiplyScalar(Math.min(1.25, Math.max(0.75, lum[i] / mean)));
      if (y > 0.7 && up > 0.3 && hash(pos.getX(i), y, pos.getZ(i)) < st.bush.shoots) col.lerp(shoot, 0.55 + 0.35 * hash(y, pos.getZ(i), pos.getX(i)));
    }
    col.toArray(out, i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(out, 3));
  return geo;
}

/** Hình dự phòng khi thiếu / chưa nạp model: khối 20 mặt chia một lần (đúng chỗ, đúng màu). */
export function fallbackBush(st: TeaStyle): THREE.BufferGeometry {
  const g = new THREE.IcosahedronGeometry(0.5, 1);
  g.deleteAttribute('uv');
  return shapeTeaBush(g, st);
}

async function loadBush(url: string, st: TeaStyle): Promise<THREE.BufferGeometry> {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(url);
  const meshes = bakeTransforms(gltf.scene);
  if (!meshes.length) throw new Error('bui-che.glb: không có lưới');
  return shapeTeaBush(meshes[0].geometry, st);
}

/** Đặt từng bụi: vị trí lệch nhẹ, kéo dài theo luống, xoay 0 / 180° ± 11°, cỡ ±10 %, dẹt (mặt hái). */
export function teaBushMatrices(rows: TeaRowSpec[], st: TeaStyle, groundY: GroundY = () => 0): { matrices: THREE.Matrix4[]; tints: number[] } {
  const rand = seededRandom(rows.length * 131 + 7);
  const matrices: THREE.Matrix4[] = [];
  const tints: number[] = [];
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  for (const row of rows)
    for (const b of teaBushes(row, st)) {
      const j = (rand() - 0.5) * 0.06;
      const x = b.x + (b.alongX ? j : (rand() - 0.5) * 0.05);
      const z = b.z + (b.alongX ? (rand() - 0.5) * 0.05 : j);
      const s = 0.9 + rand() * 0.2;
      // kéo dài theo trục luống (tán bụi kề chạm nhau thành luống liền), ép dẹt mặt hái; xoay 0 / 180° ± 11° quanh trục đứng
      const l = st.bush.length * s;
      const w = b.width * 1.15 * s;
      const h = b.height * FLAT * (0.95 + rand() * 0.1) + SINK;
      q.setFromAxisAngle(up, (b.alongX ? 0 : Math.PI / 2) + (rand() < 0.5 ? 0 : Math.PI) + (rand() - 0.5) * 0.4);
      matrices.push(new THREE.Matrix4().compose(new THREE.Vector3(x, groundY(x, z) - SINK, z), q, new THREE.Vector3(l, h, w)));
      tints.push(0.92 + rand() * 0.14);
    }
  return { matrices, tints };
}

/**
 * Dựng mọi luống: một InstancedMesh bụi chè, hộp va chạm mỗi luống (thấp, không che camera — như lan can). `groundY`: chân
 * bụi theo mặt đất. `segments` (đoạn ≤ `segment` m) giữ cho bướm / sương / chỗ học từ.
 */
export function addTeaRows(scene: THREE.Scene, colliders: Colliders, rows: TeaRowSpec[], st: TeaStyle, look: LookSpec, groundY: GroundY = () => 0): TeaRows {
  const segments = rows.flatMap((r) => teaSegments(r, st)).map((s) => ({ ...s, y: groundY(s.x, s.z) }));
  // lá model là tấm mỏng một mặt → hai mặt (như cây vườn Tripo / Kenney — `cayTrong.ts`)
  const mat = softMaterial(look.wrap, THREE.DoubleSide, { amp: look.wind * st.wind, tip: 1, world: true });
  const { matrices, tints } = teaBushMatrices(rows, st, groundY);
  const mesh = new THREE.InstancedMesh(new THREE.BufferGeometry(), mat, matrices.length);
  mesh.name = 'doi-che';
  const tint = new THREE.Color();
  matrices.forEach((m, i) => {
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, tint.setScalar(tints[i]));
  });
  for (const r of rows) {
    const b = teaBox(r, st);
    colliders.add(b.x, b.z, b.w, b.d);
  }
  markDynamic(mesh); // hình nạp sau — không gộp
  scene.add(mesh);
  const use = (g: THREE.BufferGeometry): void => {
    mesh.geometry.dispose();
    mesh.geometry = g;
    mesh.computeBoundingSphere();
  };
  if (!MODEL_URL) use(fallbackBush(st));
  else if (typeof window !== 'undefined')
    loadBush(MODEL_URL, st)
      .then(use)
      .catch((e: unknown) => {
        console.warn('luống chè: nạp design/models/thuc-vat/bui-che.glb lỗi — dùng hình dự phòng', e);
        use(fallbackBush(st));
      });
  return { mesh, segments };
}
