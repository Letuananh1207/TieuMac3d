/**
 * Gộp các **vật cứng** đang mặc (trang phục Đầu, Mặt, Cổ, Tay, Trang trí — `trangPhucRig.ts`) thành **một lưới, một draw call**
 * (kế hoạch `docs/tasks/2026-11-22-trang-phuc.md` nhiệm vụ 19, ngân sách nhân vật ≤ 6 draw call):
 * - lưới có xương **cứng**: mỗi đỉnh gán trọn một xương (trọng số 1) = xương gắn của món đó, vị trí đỉnh tính sẵn trong khung xương
 *   đó (`boneInverses` = đơn vị) → món theo xương y như khi là con của xương;
 * - một vật liệu: ảnh màu các món xếp lưới thành **một tờ ảnh** (canvas, có viền đệm chống lem), UV dời vào ô của món; món không ảnh
 *   → ô tô màu. Tờ ảnh dùng chung giữa các nhân vật mặc cùng tổ hợp món (nhân vật chính + thẻ nhân vật túi đồ), đếm tham chiếu.
 * - tra món từ tam giác trúng (chạm để cởi — V-254): `khoang` = tam giác cuối (không gồm) của từng vị trí theo thứ tự gộp.
 */
import * as THREE from 'three';

/** Một mảnh lưới của vật cứng, đỉnh đã ở khung xương gắn. */
export interface Manh {
  pos: Float32Array;
  /** UV gốc (0…1); `null` = không ảnh → ô màu */
  uv: Float32Array | null;
  index: Uint32Array;
  map: THREE.Texture | null;
  color: THREE.Color;
  mat: THREE.Material;
}

/** Vật cứng của một vị trí, sẵn để gộp. */
export interface PhanCung {
  slot: string;
  xuong: THREE.Bone;
  manh: Manh[];
}

/** Lưới gộp + khoảng tam giác của từng vị trí. */
export interface LuoiGop {
  mesh: THREE.SkinnedMesh;
  khoang: { slot: string; den: number }[];
  /** trả tờ ảnh (gọi khi bỏ lưới) */
  tra(): void;
}

/** Tách lưới của [scene] (file món) thành mảnh, đỉnh nhân [base] (khung file → khung xương gắn). */
export function tachManh(scene: THREE.Object3D, base: THREE.Matrix4): Manh[] {
  scene.updateMatrixWorld(true);
  const out: Manh[] = [];
  const m = new THREE.Matrix4();
  const v = new THREE.Vector3();
  scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const g = mesh.geometry;
    const p = g.getAttribute('position');
    if (!p) return;
    m.multiplyMatrices(base, mesh.matrixWorld);
    const pos = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) v.fromBufferAttribute(p, i).applyMatrix4(m).toArray(pos, i * 3);
    const mat = (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material) as THREE.Material & { map?: THREE.Texture | null; color?: THREE.Color };
    const map = mat.map ?? null;
    const t = g.getAttribute('uv');
    let uv: Float32Array | null = null;
    if (map && t) {
      uv = new Float32Array(p.count * 2);
      for (let i = 0; i < p.count; i++) {
        uv[i * 2] = THREE.MathUtils.clamp(t.getX(i), 0, 1);
        uv[i * 2 + 1] = THREE.MathUtils.clamp(t.getY(i), 0, 1);
      }
    }
    const index = g.index ? Uint32Array.from(g.index.array) : Uint32Array.from({ length: p.count }, (_, i) => i);
    out.push({ pos, uv, index, map: uv ? map : null, color: mat.color?.clone() ?? new THREE.Color(1, 1, 1), mat });
  });
  return out;
}

/* ---------- tờ ảnh chung ---------- */

const GUTTER = 8;
const O_MAU = 16;

interface Atlas {
  mat: THREE.Material;
  /** ô ảnh → [x, y, rộng, cao] (0…1) */
  rect: Map<string, readonly [number, number, number, number]>;
  refs: number;
  /** tờ ảnh tự tạo (giải phóng được) — không canvas thì dùng ảnh món, không giải phóng */
  own: boolean;
}
const atlases = new Map<string, Atlas>();

const oKey = (m: Manh): string => (m.map ? m.map.uuid : `#${m.color.getHexString()}`);

/** Số tờ ảnh gộp đang giữ (test rò bộ nhớ). */
export const soToAnh = (): number => atlases.size;

function taoAtlas(manh: readonly Manh[]): Atlas {
  const cells = [...new Map(manh.map((m) => [oKey(m), m])).values()];
  const first = manh[0].mat as THREE.Material & { map?: THREE.Texture | null; color?: THREE.Color };
  const mat = first.clone() as THREE.Material & { map?: THREE.Texture | null; color?: THREE.Color };
  const rect = new Map<string, readonly [number, number, number, number]>();
  const canvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  const ctx = canvas?.getContext('2d') ?? null;
  if (!canvas || !ctx) {
    // không có canvas (test Node): giữ vật liệu món đầu, UV giữ nguyên
    for (const c of cells) rect.set(oKey(c), [0, 0, 1, 1]);
    return { mat, rect, refs: 0, own: false };
  }
  const size = (c: Manh): [number, number] => {
    const img = c.map?.image as { width?: number; height?: number } | undefined;
    return c.map ? [img?.width || 512, img?.height || 512] : [O_MAU, O_MAU];
  };
  const cw = Math.max(...cells.map((c) => size(c)[0])) + GUTTER * 2;
  const ch = Math.max(...cells.map((c) => size(c)[1])) + GUTTER * 2;
  const cols = Math.ceil(Math.sqrt(cells.length));
  const rows = Math.ceil(cells.length / cols);
  canvas.width = cols * cw;
  canvas.height = rows * ch;
  cells.forEach((c, i) => {
    const x = (i % cols) * cw;
    const y = Math.floor(i / cols) * ch;
    const [w, h] = size(c);
    const img = c.map?.image as CanvasImageSource | undefined;
    if (img) {
      ctx.drawImage(img, x, y, w + GUTTER * 2, h + GUTTER * 2); // viền đệm: ảnh kéo giãn ra mép ô
      ctx.drawImage(img, x + GUTTER, y + GUTTER, w, h);
      if (c.color.getHex() !== 0xffffff) {
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = c.color.getStyle();
        ctx.fillRect(x, y, cw, ch);
        ctx.globalCompositeOperation = 'source-over';
      }
    } else {
      ctx.fillStyle = c.color.getStyle();
      ctx.fillRect(x, y, cw, ch);
    }
    rect.set(oKey(c), [(x + GUTTER) / canvas.width, (y + GUTTER) / canvas.height, w / canvas.width, h / canvas.height]);
  });
  const tex = new THREE.CanvasTexture(canvas);
  tex.flipY = false; // như ảnh glTF: v = 0 là hàng trên cùng
  tex.colorSpace = cells.find((c) => c.map)?.map?.colorSpace ?? THREE.SRGBColorSpace;
  tex.anisotropy = cells.find((c) => c.map)?.map?.anisotropy ?? 1;
  mat.map = tex;
  mat.color?.setRGB(1, 1, 1);
  return { mat, rect, refs: 0, own: true };
}

function layAtlas(manh: readonly Manh[]): { key: string; atlas: Atlas } {
  const key = [...new Set(manh.map(oKey))].join('|');
  let atlas = atlases.get(key);
  if (!atlas) atlases.set(key, (atlas = taoAtlas(manh)));
  atlas.refs++;
  return { key, atlas };
}

function traAtlas(key: string): void {
  const a = atlases.get(key);
  if (!a || --a.refs > 0) return;
  atlases.delete(key);
  if (a.own) (a.mat as THREE.MeshBasicMaterial).map?.dispose();
  a.mat.dispose();
}

/** Gộp [phan] (thứ tự giữ nguyên) thành một lưới có xương cứng; rỗng → `null`. */
export function gopCung(phan: readonly PhanCung[]): LuoiGop | null {
  const all = phan.flatMap((p) => p.manh);
  if (all.length === 0) return null;
  const { key, atlas } = layAtlas(all);
  const bones = [...new Set(phan.map((p) => p.xuong))];
  const nV = all.reduce((a, m) => a + m.pos.length / 3, 0);
  const nI = all.reduce((a, m) => a + m.index.length, 0);
  const pos = new Float32Array(nV * 3);
  const uv = new Float32Array(nV * 2);
  const si = new Uint16Array(nV * 4);
  const sw = new Float32Array(nV * 4);
  const index = nV > 65535 ? new Uint32Array(nI) : new Uint16Array(nI);
  const khoang: { slot: string; den: number }[] = [];
  let v0 = 0;
  let i0 = 0;
  for (const p of phan) {
    const b = bones.indexOf(p.xuong);
    for (const m of p.manh) {
      const n = m.pos.length / 3;
      pos.set(m.pos, v0 * 3);
      const [rx, ry, rw, rh] = atlas.rect.get(oKey(m))!;
      for (let i = 0; i < n; i++) {
        const k = v0 + i;
        uv[k * 2] = m.uv ? rx + m.uv[i * 2] * rw : rx + rw / 2;
        uv[k * 2 + 1] = m.uv ? ry + m.uv[i * 2 + 1] * rh : ry + rh / 2;
        si[k * 4] = b;
        sw[k * 4] = 1;
      }
      for (let i = 0; i < m.index.length; i++) index[i0 + i] = m.index[i] + v0;
      v0 += n;
      i0 += m.index.length;
    }
    khoang.push({ slot: p.slot, den: i0 / 3 });
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  g.setIndex(new THREE.BufferAttribute(index, 1));
  const mesh = new THREE.SkinnedMesh(g, atlas.mat);
  mesh.name = 'do-cung';
  // đỉnh ở khung xương gắn → `boneInverses` đơn vị, `bindMatrix` đơn vị (bindMode attached tự lấy nghịch đảo khung lưới)
  mesh.bind(new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4())), new THREE.Matrix4());
  let traRoi = false;
  return {
    mesh,
    khoang,
    tra: () => {
      if (traRoi) return;
      traRoi = true;
      mesh.removeFromParent();
      mesh.skeleton.dispose();
      g.dispose();
      traAtlas(key);
    },
  };
}

/** Vị trí của tam giác thứ [t] trong lưới gộp; ngoài khoảng → `null`. */
export function slotOfTri(khoang: readonly { slot: string; den: number }[], t: number): string | null {
  return khoang.find((k) => t < k.den)?.slot ?? null;
}
