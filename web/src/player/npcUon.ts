/**
 * Chi tiết cử động cho model tĩnh Long Cung (V-266, R-NPC-12): uốn **phần nhỏ** (râu tôm, chùm lông mũ cua, đuôi rồng, râu
 * bạc) bằng vài xương do code tạo — đỉnh trong hộp của phần, trọng số tăng mềm theo khoảng cách từ gốc phần (gốc đứng yên →
 * không xé, thân không méo). Skin dựng sẵn của three (không shader riêng — luật CLAUDE.md 4), cùng một lưới → +0 draw call.
 * Khung toạ độ = model đã chuẩn hoá (`loadGlbModel`): chân y = 0, tâm x / z = 0, mặt trước +z, cao `GLB_HEIGHT`.
 * Phần thuần (trọng số, góc) test ở `npcUon.test.ts`; `uonModel` dựng SkinnedMesh.
 */
import * as THREE from 'three';

/** Một phần uốn của model. */
export interface PhanUon {
  /** gốc phần (m) — tâm xoay của xương */
  goc: readonly [number, number, number];
  /** hộp chọn đỉnh (m): min x, y, z, max x, y, z — ngoài hộp trọng số 0 */
  hop: readonly [number, number, number, number, number, number];
  /** trọng số theo khoảng cách tới gốc: 0 ở `mem[0]` m, 1 từ `mem[1]` m (mềm dần — chỗ nối không gãy) */
  mem: readonly [number, number];
  /** trục xoay (khung model) — sẽ chuẩn hoá */
  truc: readonly [number, number, number];
  /** biên độ (rad) */
  bienDo: number;
  /** nhịp (Hz) */
  nhip: number;
  /** lệch pha (rad) — hai râu không lắc cùng nhịp */
  pha?: number;
  /**
   * `'noi'` = chỉ uốn khi NPC đang thoại (râu bạc rung khi nói); `'gan'` = nghiêng hẳn một góc `bienDo` theo độ "người chơi
   * tới gần" (lông mày bạc nhướn — V-272), rung khẽ; thiếu = luôn đung đưa
   */
  khi?: 'noi' | 'gan';
  /** lọc thêm theo màu texture tại đỉnh (0…1): sáng ít nhất `sang`, độ rực (max − min kênh) nhiều nhất `ruc` — râu bạc giữa áo lam */
  mau?: { sang: number; ruc: number };
}

const smooth = (a: number, b: number, v: number): number => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Màu (r, g, b 0–255) có qua bộ lọc màu của [p] không (không lọc → luôn qua). Thuần. */
export function hopMau(p: PhanUon, rgb?: readonly number[]): boolean {
  if (!p.mau) return true;
  if (!rgb) return false;
  const [r, g, b] = rgb;
  const sang = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return sang >= p.mau.sang && (Math.max(r, g, b) - Math.min(r, g, b)) / 255 <= p.mau.ruc;
}

/** Trọng số của đỉnh (x, y, z) màu [rgb] (texture, 0–255) theo phần [p] (0…1). Thuần. */
export function trongSo(p: PhanUon, x: number, y: number, z: number, rgb?: readonly number[]): number {
  const h = p.hop;
  if (x < h[0] || y < h[1] || z < h[2] || x > h[3] || y > h[4] || z > h[5]) return 0;
  if (!hopMau(p, rgb)) return 0;
  const d = Math.hypot(x - p.goc[0], y - p.goc[1], z - p.goc[2]);
  return smooth(p.mem[0], p.mem[1], d);
}

/**
 * Góc xương của phần [p] lúc [t] (s); `noi` 0…1 = độ "đang nói" (đã làm mượt) — phần `khi: 'noi'` nhân theo nó; `gan` 0…1 =
 * độ nhướn — phần `khi: 'gan'`. Hai nhịp sin lệch nhau → không lặp đều. Thuần.
 */
export function gocUon(p: PhanUon, t: number, noi = 0, gan = 0): number {
  const w = 2 * Math.PI * p.nhip;
  const ph = p.pha ?? 0;
  if (p.khi === 'gan') return p.bienDo * Math.min(1, Math.max(0, gan)) * (1 + 0.08 * Math.sin(w * t + ph));
  const g = p.bienDo * (0.8 * Math.sin(w * t + ph) + 0.2 * Math.sin(w * 2.3 * t + ph * 1.7));
  return p.khi === 'noi' ? g * Math.min(1, Math.max(0, noi)) : g;
}

/**
 * Phần uốn theo mã NPC — đo trên model chuẩn hoá (ảnh điểm trước / bên lưới 0,1 m, V-266). Model không có mục → không uốn.
 * Con nào uốn ra méo / xé thì bỏ khỏi bảng (ghi lý do).
 */
export const NPC_UON: Readonly<Record<string, readonly PhanUon[]>> = {
  // râu bạc dưới cằm (cằm ≈ y 1,2, trước ngực z ≈ 0,47) — chỉ rung khi đang nói
  'quy-thua-tuong': [
    { goc: [0, 1.2, 0.47], hop: [-0.16, 0.6, 0.36, 0.14, 1.19, 0.75], mem: [0.04, 0.35], truc: [1, 0, 0.6], bienDo: 0.07, nhip: 3, khi: 'noi', mau: { sang: 0.62, ruc: 0.07 } },
    // lông mày bạc rậm trên mắt híp (y ≈ 1,5–1,66, mặt trước z 0,26–0,53): xoay quanh trục x tâm sau trán → nhướn lên khi
    // người chơi tới gần (V-272 — mắt vẽ híp, không có con ngươi / mí để biểu cảm)
    { goc: [-0.24, 1.56, 0.05], hop: [-0.4, 1.49, 0.2, -0.08, 1.7, 0.6], mem: [0.12, 0.2], truc: [1, 0, 0], bienDo: -0.09, nhip: 0.5, khi: 'gan', mau: { sang: 0.62, ruc: 0.1 } },
    { goc: [0.24, 1.56, 0.05], hop: [0.08, 1.49, 0.2, 0.4, 1.7, 0.6], mem: [0.12, 0.2], truc: [1, 0, 0], bienDo: -0.09, nhip: 0.5, pha: 1.3, khi: 'gan', mau: { sang: 0.62, ruc: 0.1 } },
  ],
  // chùm lông đỏ trên chóp mũ trụ (gốc y ≈ 1,86), xoè ra sau – phải
  'cua-tuong': [{ goc: [0, 1.86, -0.05], hop: [-0.4, 1.86, -0.8, 0.8, 2.2, 0.4], mem: [0.04, 0.4], truc: [1, 0, 0.5], bienDo: 0.14, nhip: 0.7 }],
  // hai râu dài mọc trước mũ (gốc y ≈ 1,7), cong lên tới 2,1 — lắc lệch nhịp
  'tom-binh': [
    { goc: [-0.19, 1.7, 0.4], hop: [-0.9, 1.76, -0.6, -0.1, 2.2, 0.8], mem: [0.08, 0.45], truc: [0, 0, 1], bienDo: 0.12, nhip: 0.6 },
    { goc: [0.18, 1.7, 0.4], hop: [0.1, 1.76, -0.6, 0.9, 2.2, 0.8], mem: [0.08, 0.45], truc: [0, 0, 1], bienDo: 0.12, nhip: 0.55, pha: 1.9 },
  ],
  // đuôi rồng ló sau vạt áo bên phải (gốc ≈ x 0,3, y 0,2), cong lên tới ngọn x 0,78 y 0,6 — vẫy ngang
  'long-nu': [{ goc: [0.3, 0.2, -0.25], hop: [0.32, 0.05, -0.8, 1.0, 0.75, -0.08], mem: [0.05, 0.45], truc: [0, 1, 0], bienDo: 0.18, nhip: 0.45 }],
};

/** Bản sao geometry Float32 (file nén meshopt lượng tử hoá — biến đổi trên kiểu nguyên bị cắt cụt; như `autoRig.ts`). */
function toFloat(src: THREE.BufferGeometry): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  for (const [name, attr] of Object.entries(src.attributes)) {
    const a = attr as THREE.BufferAttribute;
    const out = new Float32Array(a.count * a.itemSize);
    for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) out[i * a.itemSize + c] = a.getComponent(i, c);
    geo.setAttribute(name, new THREE.Float32BufferAttribute(out, a.itemSize));
  }
  if (src.index) geo.setIndex(src.index.clone());
  return geo;
}

/**
 * Đọc màu texture màu của [mat] tại UV (glTF: v tính từ mép trên) — một lần lúc dựng, qua canvas. Không đọc được (không có
 * texture, không có DOM) → `null` (phần có lọc màu bỏ qua — không uốn, không lỗi).
 */
function docMau(mat: THREE.Material | THREE.Material[]): ((u: number, v: number) => number[]) | null {
  const m = (Array.isArray(mat) ? mat[0] : mat) as THREE.MeshBasicMaterial;
  const img = m?.map?.image as CanvasImageSource & { width: number; height: number } | undefined;
  if (!img?.width || typeof document === 'undefined') return null;
  try {
    const cv = document.createElement('canvas');
    cv.width = img.width;
    cv.height = img.height;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
    const flip = m.map!.flipY; // GLTFLoader: false — v từ mép trên
    return (u, v) => {
      const x = Math.min(cv.width - 1, Math.max(0, Math.floor(u * cv.width)));
      const y = Math.min(cv.height - 1, Math.max(0, Math.floor((flip ? 1 - v : v) * cv.height)));
      const o = (y * cv.width + x) * 4;
      return [d[o], d[o + 1], d[o + 2]];
    };
  } catch {
    return null;
  }
}

/** Model đã gắn xương uốn. */
export interface ModelUon {
  /** thay `model` trong cây cảnh (chứa SkinnedMesh + xương + `khung`) */
  readonly group: THREE.Group;
  /** khung của file gốc (cùng biến đổi chuẩn hoá như `model`) — gắn mí mắt (số dò theo khung file) */
  readonly khung: THREE.Object3D;
  /** mỗi khung hình: `t` giây, `noi` 0…1, `gan` 0…1 (nhướn) */
  update(t: number, noi: number, gan?: number): void;
}

/**
 * Gắn xương uốn cho [model] (đã chuẩn hoá cỡ, chưa có cha) theo [phan]. Mỗi đỉnh: xương gốc + xương của phần có trọng số lớn
 * nhất (đỉnh trong hai hộp chồng nhau lấy phần mạnh hơn). Không có đỉnh nào trúng → `null` (dùng model như cũ).
 */
export function uonModel(model: THREE.Object3D, phan: readonly PhanUon[]): ModelUon | null {
  if (!phan.length) return null;
  model.updateMatrixWorld(true);
  const meshes: THREE.Mesh[] = [];
  model.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
  });
  const goc = new THREE.Bone();
  goc.name = 'uon-goc';
  const xuong = phan.map((p, i) => {
    const b = new THREE.Bone();
    b.name = `uon-${i}`;
    b.position.set(p.goc[0], p.goc[1], p.goc[2]);
    goc.add(b);
    return b;
  });
  const group = new THREE.Group();
  group.add(goc);
  group.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton([goc, ...xuong]);
  const v = new THREE.Vector3();
  let trung = 0;
  for (const m of meshes) {
    const geo = toFloat(m.geometry);
    geo.applyMatrix4(m.matrixWorld);
    const pos = geo.getAttribute('position');
    const uv = geo.getAttribute('uv');
    const mau = uv && phan.some((p) => p.mau) ? docMau(m.material) : null;
    const n = pos.count;
    const si = new Uint16Array(n * 4);
    const sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
      v.fromBufferAttribute(pos, i);
      const rgb = mau ? mau(uv.getX(i), uv.getY(i)) : undefined;
      let best = 0;
      let bi = 0;
      phan.forEach((p, k) => {
        const w = trongSo(p, v.x, v.y, v.z, rgb);
        if (w > best) {
          best = w;
          bi = k + 1;
        }
      });
      if (best > 0) trung++;
      si[i * 4] = 0;
      sw[i * 4] = 1 - best;
      si[i * 4 + 1] = bi;
      sw[i * 4 + 1] = best;
    }
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
    geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    const skinned = new THREE.SkinnedMesh(geo, m.material);
    skinned.name = m.name;
    group.add(skinned);
    skinned.bind(skeleton);
    geo.computeBoundingSphere();
    skinned.boundingSphere = geo.boundingSphere!.clone();
    skinned.boundingSphere.radius *= 1.15; // phần uốn lệch ít — nới khung cắt bỏ một chút
  }
  if (!trung) return null;
  const khung = new THREE.Object3D();
  khung.position.copy(model.position);
  khung.quaternion.copy(model.quaternion);
  khung.scale.copy(model.scale);
  group.add(khung);
  const truc = phan.map((p) => new THREE.Vector3(...p.truc).normalize());
  return {
    group,
    khung,
    update(t, noi, gan = 0) {
      phan.forEach((p, k) => xuong[k].quaternion.setFromAxisAngle(truc[k], gocUon(p, t, noi, gan)));
    },
  };
}
