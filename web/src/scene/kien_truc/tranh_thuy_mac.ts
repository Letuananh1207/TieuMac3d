/**
 * Tranh thuỷ mặc vẽ bằng code (V-307 vòng 2): MỘT ảnh canvas 1024 × 768 chứa 4 tranh đứng (núi – mây – thông · cành mai ·
 * khóm trúc · thác núi) + 2 tranh ngang (dãy núi mây · hồ sen) — mảng màu mềm, nét mực nhạt, viền lụa bồi; không chữ, không
 * ấn có chữ (R-HUD-4). Mọi tranh trong cảnh dùng chung một vật liệu Lambert có ảnh → `mergeStatic` gộp 1 draw call; đêm vẫn
 * nhận ánh vàng trong nhà như vách. Không có `document` / canvas giả (test Node) → vật liệu giấy trơn.
 */
import * as THREE from 'three';
import { lambert } from '../materials';
import { makeCanvasTex } from '../textures';

/** Ô tranh: 0…3 tranh đứng, 4…5 tranh ngang. */
export type Motif = 0 | 1 | 2 | 3 | 4 | 5;

const W = 1024;
const H = 768;
const SILK = '#c9cbb8';
const SILK_EDGE = '#8f8f7c';
const PAPER = '#efe4c8';

/** Ô (px) của từng tranh trên ảnh chung. */
const CELLS: Record<Motif, [number, number, number, number]> = {
  0: [0, 0, 256, 512],
  1: [256, 0, 256, 512],
  2: [512, 0, 256, 512],
  3: [768, 0, 256, 512],
  4: [0, 512, 512, 256],
  5: [512, 512, 512, 256],
};

type Ctx = CanvasRenderingContext2D;

/** Nền giấy + viền lụa bồi quanh tranh. */
function mount(g: Ctx, w: number, h: number): void {
  g.fillStyle = SILK;
  g.fillRect(0, 0, w, h);
  g.fillStyle = SILK_EDGE;
  g.fillRect(0, 0, w, 4);
  g.fillRect(0, h - 4, w, 4);
  const m = Math.round(Math.min(w, h) * 0.07);
  const grad = g.createLinearGradient(0, m, 0, h - m);
  grad.addColorStop(0, '#f1e7cf');
  grad.addColorStop(1, '#e6d8b8');
  g.fillStyle = grad;
  g.fillRect(m, m, w - 2 * m, h - 2 * m);
}

/** Một dãy núi mực loang: đỉnh nhọn mềm, đậm trên nhạt dần xuống chân (sương). */
function peaks(g: Ctx, x0: number, x1: number, base: number, tops: [number, number][], ink: string, alpha: number): void {
  const grad = g.createLinearGradient(0, Math.min(...tops.map((t) => t[1])), 0, base);
  grad.addColorStop(0, ink);
  grad.addColorStop(1, 'rgba(240,232,210,0)');
  g.globalAlpha = alpha;
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(x0, base);
  let px = x0;
  for (const [tx, ty] of tops) {
    g.quadraticCurveTo((px + tx) / 2, ty + (base - ty) * 0.35, tx, ty);
    px = tx;
  }
  g.quadraticCurveTo((px + x1) / 2, base - (base - tops[tops.length - 1][1]) * 0.3, x1, base);
  g.closePath();
  g.fill();
  g.globalAlpha = 1;
}

/** Dải mây trắng mờ. */
function mist(g: Ctx, cx: number, cy: number, rx: number, ry: number): void {
  g.globalAlpha = 0.75;
  g.fillStyle = '#f4eedc';
  g.beginPath();
  g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 1;
}

/** Nét cọ: đường cong dày `w`. */
function stroke(g: Ctx, pts: [number, number][], w: number, color: string): void {
  g.strokeStyle = color;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
  const last = pts[pts.length - 1];
  g.lineTo(last[0], last[1]);
  g.stroke();
}

function blob(g: Ctx, x: number, y: number, rx: number, ry: number, color: string, a = 1): void {
  g.globalAlpha = a;
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
  g.globalAlpha = 1;
}

/** Núi – mây – thông (đứng). */
function nuiThong(g: Ctx, w: number, h: number): void {
  peaks(g, 20, w - 20, h * 0.55, [[70, h * 0.2], [150, h * 0.12], [220, h * 0.3]], '#5d6f66', 0.85);
  mist(g, w * 0.5, h * 0.5, w * 0.45, 22);
  peaks(g, 20, w - 20, h * 0.82, [[60, h * 0.5], [130, h * 0.6], [210, h * 0.45]], '#7d8f84', 0.8);
  mist(g, w * 0.4, h * 0.78, w * 0.4, 16);
  // cây thông nghiêng góc dưới trái
  stroke(g, [[50, h * 0.92], [70, h * 0.8], [62, h * 0.7], [90, h * 0.6]], 7, '#4a3528');
  for (const [x, y, r] of [[90, h * 0.6, 26], [64, h * 0.68, 22], [108, h * 0.7, 20], [80, h * 0.56, 18]] as const) blob(g, x, y, r, r * 0.45, '#3f5a46', 0.9);
}

/** Cành mai (đứng): nhánh mực nghiêng, hoa hồng đỏ chấm. */
function mai(g: Ctx, w: number, h: number): void {
  stroke(g, [[w * 0.15, h * 0.95], [w * 0.35, h * 0.7], [w * 0.3, h * 0.5], [w * 0.55, h * 0.3], [w * 0.75, h * 0.18]], 9, '#3e2e24');
  stroke(g, [[w * 0.32, h * 0.55], [w * 0.6, h * 0.55], [w * 0.8, h * 0.45]], 5, '#3e2e24');
  stroke(g, [[w * 0.5, h * 0.36], [w * 0.4, h * 0.22]], 4, '#3e2e24');
  const flowers: [number, number][] = [[0.75, 0.18], [0.7, 0.22], [0.55, 0.3], [0.8, 0.45], [0.62, 0.54], [0.4, 0.22], [0.36, 0.6], [0.48, 0.42], [0.66, 0.4]];
  for (const [fx, fy] of flowers) {
    blob(g, fx * w, fy * h, 9, 9, '#d9606a', 0.9);
    blob(g, fx * w, fy * h, 3, 3, '#f4d06a');
  }
  blob(g, w * 0.72, h * 0.12, 40, 30, '#e8c9c4', 0.35); // trăng mờ
}

/** Khóm trúc (đứng): ba thân lục có đốt, lá nét nhọn. */
function truc(g: Ctx, w: number, h: number): void {
  const stems: [number, number][] = [[0.35, 0.08], [0.55, 0.2], [0.72, 0.3]];
  for (const [sx, top] of stems) {
    g.fillStyle = '#5f8f5a';
    g.fillRect(sx * w - 5, top * h, 10, h * (0.9 - top));
    for (let y = top * h + 40; y < h * 0.88; y += 48) {
      g.fillStyle = '#3f6a3e';
      g.fillRect(sx * w - 7, y, 14, 4);
    }
  }
  const leaf = (x: number, y: number, a: number): void => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.fillStyle = '#3f6a3e';
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(18, -6, 46, 0);
    g.quadraticCurveTo(18, 6, 0, 0);
    g.fill();
    g.restore();
  };
  for (const [x, y, a] of [[0.35, 0.18, -0.5], [0.35, 0.2, 2.6], [0.55, 0.3, -0.3], [0.55, 0.34, 3.4], [0.72, 0.4, -0.6], [0.72, 0.42, 2.9], [0.55, 0.5, 0.4], [0.35, 0.45, 2.4]] as const) leaf(x * w, y * h, a);
  blob(g, w * 0.5, h * 0.92, w * 0.4, 14, '#7d8f84', 0.5); // đất
}

/** Thác núi (đứng): vách núi hai bên, dải thác trắng giữa, hồ dưới. */
function thac(g: Ctx, w: number, h: number): void {
  peaks(g, 10, w * 0.5, h * 0.85, [[40, h * 0.15], [110, h * 0.25]], '#5d6f66', 0.85);
  peaks(g, w * 0.5, w - 10, h * 0.85, [[160, h * 0.22], [230, h * 0.1]], '#6d7f76', 0.85);
  g.fillStyle = '#f6f2e4';
  g.fillRect(w * 0.47, h * 0.25, 14, h * 0.55);
  mist(g, w * 0.5, h * 0.82, w * 0.38, 20);
  blob(g, w * 0.5, h * 0.9, w * 0.35, 12, '#9fb7b4', 0.6);
  for (const [x, y] of [[0.2, 0.75], [0.8, 0.7]] as const) blob(g, x * w, y * h, 22, 10, '#3f5a46', 0.85);
}

/** Dãy núi mây (ngang). */
function nuiNgang(g: Ctx, w: number, h: number): void {
  peaks(g, 20, w - 20, h * 0.7, [[80, h * 0.3], [170, h * 0.18], [260, h * 0.36], [360, h * 0.22], [460, h * 0.4]], '#6d7f76', 0.8);
  mist(g, w * 0.45, h * 0.62, w * 0.42, 18);
  peaks(g, 20, w - 20, h * 0.88, [[60, h * 0.6], [200, h * 0.5], [330, h * 0.66], [450, h * 0.55]], '#5d6f66', 0.85);
  blob(g, w * 0.82, h * 0.2, 18, 18, '#d98a5a', 0.7); // mặt trời son nhạt
  stroke(g, [[w * 0.3, h * 0.8], [w * 0.36, h * 0.78]], 3, '#3e2e24'); // thuyền nhỏ
}

/** Hồ sen (ngang): lá sen tròn lục, hoa hồng. */
function sen(g: Ctx, w: number, h: number): void {
  blob(g, w * 0.5, h * 0.75, w * 0.45, h * 0.15, '#b7c9c0', 0.5);
  for (const [x, y, r] of [[0.2, 0.7, 34], [0.38, 0.62, 28], [0.62, 0.72, 38], [0.8, 0.6, 26], [0.48, 0.8, 24]] as const) {
    blob(g, x * w, y * h, r, r * 0.5, '#4f7a4a', 0.9);
    stroke(g, [[x * w, y * h], [x * w + 4, h * 0.95]], 3, '#3f5a3e');
  }
  for (const [x, y] of [[0.3, 0.42], [0.7, 0.38]] as const) {
    stroke(g, [[x * w, y * h + 20], [x * w + 6, h * 0.9]], 3, '#3f5a3e');
    blob(g, x * w, y * h, 16, 20, '#e48a96', 0.95);
    blob(g, x * w, y * h + 6, 10, 12, '#f2b8be');
  }
}

const DRAW: Record<Motif, (g: Ctx, w: number, h: number) => void> = { 0: nuiThong, 1: mai, 2: truc, 3: thac, 4: nuiNgang, 5: sen };

let mat: THREE.MeshLambertMaterial | null = null;

/** Vật liệu chung của mọi tranh (dựng ảnh lần đầu gọi). */
export function paintingMaterial(): THREE.MeshLambertMaterial {
  if (mat) return mat;
  if (typeof document === 'undefined') return (mat = lambert(PAPER));
  let tex: THREE.CanvasTexture;
  try {
    tex = makeCanvasTex(W, H, (g) => {
      for (const k of Object.keys(CELLS).map(Number) as Motif[]) {
        const [x, y, w, h] = CELLS[k];
        g.save();
        g.translate(x, y);
        g.beginPath();
        g.rect(0, 0, w, h);
        g.clip();
        mount(g, w, h);
        const m = Math.round(Math.min(w, h) * 0.07);
        g.translate(m, m);
        DRAW[k](g, w - 2 * m, h - 2 * m);
        g.restore();
      }
    });
  } catch {
    return lambert(PAPER); // canvas giả (test) thiếu hàm vẽ — giấy trơn, không giữ lại
  }
  return (mat = lambert('#ffffff', { map: tex }));
}

/** Tấm tranh `w` × `h` m (mặt nhìn +z) mang ô `motif`. */
export function paintingPlane(w: number, h: number, motif: Motif): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(w, h);
  const [x, y, cw, ch] = CELLS[motif];
  const uv = geo.getAttribute('uv') as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (x + uv.getX(i) * cw) / W, 1 - (y + (1 - uv.getY(i)) * ch) / H);
  }
  return new THREE.Mesh(geo, paintingMaterial());
}
