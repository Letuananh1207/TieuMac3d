/**
 * Hoành phi (横匾) — biển tên công trình (thiết kế 2026-11-22.3, V-188, `design/concept/bien-ten/a-hoanh-phi.png`): tấm gỗ
 * sơn son dày, bo góc, viền chạm mây vàng nổi, hai tai mây hai đầu, ô giữa kem trơn ghi tên tiếng Việt (R-HUD-4).
 *
 * Hình tấm cắt từ chính ảnh concept (`hoanh-phi.webp`, cắt lại bằng `tool/cat_hoanh_phi.py`), vẽ vào ảnh biển chung
 * (`signAtlas`) cùng chữ → mặt biển + khối dày sau mặt dùng chung vật liệu ảnh biển, `mergeStatic` gộp hết vào draw call
 * biển sẵn có (không thêm draw call). Phần ngoài viền mây trong suốt (alphaTest của ảnh chung).
 * Ảnh chưa giải mã (test, nạp lỗi) → vẽ tạm khung son viền vàng ô kem bằng canvas.
 */
import * as THREE from 'three';
import type { SceneSpec } from '../spec';
import { fitUv, signCell } from '../signAtlas';
import { SIGN_FONT } from '../textures';

type Plaque = SceneSpec['buildingStyle']['plaque'];

/** Ô kem giữa (tỉ lệ ảnh cắt, `tool/cat_hoanh_phi.py` in ra): chữ nằm trong ô này. */
const HOANH_PHI_O = { x0: 0.17, x1: 0.824, y0: 0.244, y1: 0.77 };
/** Điểm gỗ son trơn trên viền trên (tỉ lệ ảnh, y từ trên) — màu cạnh dày của tấm. */
const GO_SON = { x: 0.5, y: 0.12 };
/** Phần thân tấm (không tính tai mây hai đầu) theo bề ngang — khối dày chỉ phủ phần này. */
const THAN = 0.86;
/** Điểm ảnh ô biển trên mỗi mét bề ngang (chữ nét ở khoảng cách chơi, ô không quá to trên ảnh chung 2048²). */
const PX_PER_M = 260;

let anh: HTMLImageElement | null = null;
let napAnh: Promise<void> | null = null;

/** Giải mã sẵn ảnh hoành phi trước khi dựng cảnh (gọi cùng lúc nạp font — `main.ts`, `designPreview.ts`). */
export function preloadHoanhPhi(): Promise<void> {
  if (napAnh) return napAnh;
  if (typeof Image === 'undefined') return (napAnh = Promise.resolve());
  const img = new Image();
  // địa chỉ tính lúc nạp (không ở đầu module): kiểm đặc tả (`check-scene.mjs`) chạy bản gộp trong Node, `import.meta.url` là data:
  img.src = new URL('./hoanh-phi.webp', import.meta.url).href;
  napAnh = img
    .decode()
    .then(() => void (anh = img))
    .catch(() => console.warn('hoành phi: không nạp được ảnh — vẽ khung tạm'));
  return napAnh;
}

/** Khung tạm khi chưa có ảnh: son bo góc, viền vàng, ô kem. */
function veTam(g: CanvasRenderingContext2D, w: number, h: number): void {
  const r = h * 0.18;
  g.fillStyle = '#9c3a2c';
  g.beginPath();
  g.roundRect(w * 0.03, 0, w * 0.94, h, r);
  g.fill();
  g.strokeStyle = '#d4a64a';
  g.lineWidth = h * 0.05;
  g.beginPath();
  g.roundRect(w * 0.08, h * 0.1, w * 0.84, h * 0.8, r * 0.7);
  g.stroke();
  const o = HOANH_PHI_O;
  g.fillStyle = '#efdcb0';
  g.beginPath();
  g.roundRect(w * o.x0, h * o.y0, w * (o.x1 - o.x0), h * (o.y1 - o.y0), h * 0.06);
  g.fill();
}

/** Vẽ hoành phi + tên `text` (màu `ink`) vào khung `w` × `h` của canvas `g`. */
export function drawHoanhPhi(g: CanvasRenderingContext2D, w: number, h: number, text: string, ink: string): void {
  g.clearRect(0, 0, w, h);
  if (anh) g.drawImage(anh, 0, 0, w, h);
  else veTam(g, w, h);
  const o = HOANH_PHI_O;
  const ow = w * (o.x1 - o.x0);
  const oh = h * (o.y1 - o.y0);
  g.fillStyle = ink;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  // chữ cao 0,66 ô kem; tên dài → co cỡ tới 60 % trước, còn dài mới ép hẹp (maxWidth)
  const size = oh * 0.66;
  g.font = `700 ${Math.round(size)}px ${SIGN_FONT}`;
  const k = Math.max(0.6, Math.min(1, (ow * 0.86) / g.measureText(text).width));
  if (k < 1) g.font = `700 ${Math.round(size * k)}px ${SIGN_FONT}`;
  g.fillText(text, w * ((o.x0 + o.x1) / 2), h * ((o.y0 + o.y1) / 2) + oh * 0.04, ow * 0.9);
}

/** Cỡ hoành phi (m) cho bề ngang `w`: [rộng, cao]. */
export const hoanhPhiSize = (w: number, p: Plaque): [number, number] => [w, w * p.aspect];

/**
 * Hoành phi rộng `w` m mang tên `text`: mặt trước ở z = `depth` (nhìn +z), khối dày son phía sau từ z = 0 — đặt nhóm sát mặt
 * tường / xà là biển nổi đúng độ dày. Tâm mặt ở gốc (x, y).
 */
export function hoanhPhi(text: string, w: number, p: Plaque): THREE.Group {
  const [, h] = hoanhPhiSize(w, p);
  const pw = Math.max(160, Math.round(w * PX_PER_M));
  const ph = Math.round(pw * p.aspect);
  const cell = signCell(pw, ph, (c, cw, ch) => drawHoanhPhi(c, cw, ch, text, p.ink));
  const grp = new THREE.Group();
  const faceGeo = new THREE.PlaneGeometry(w, h);
  fitUv(faceGeo, cell);
  const face = new THREE.Mesh(faceGeo, cell.mat);
  face.position.z = p.depth;
  grp.add(face);
  if (p.depth > 0) {
    // khối dày: mọi mặt lấy một điểm gỗ son trên ảnh (uv dồn về một điểm) — cùng vật liệu ảnh chung
    const body = new THREE.BoxGeometry(w * THAN, h * 0.94, p.depth);
    const u = cell.u0 + GO_SON.x * (cell.u1 - cell.u0);
    const v = cell.v1 - GO_SON.y * (cell.v1 - cell.v0);
    const uv = body.getAttribute('uv') as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u, v);
    const m = new THREE.Mesh(body, cell.mat);
    m.position.z = p.depth / 2 - 0.002; // mặt trước khối lùi sau mặt biển — không chớp
    grp.add(m);
  }
  return grp;
}
