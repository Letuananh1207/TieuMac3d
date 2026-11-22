/**
 * Tách hình từ tranh bản đồ truyền tống (V-241 — hiệu ứng trỏ): tranh là một ảnh phẳng, nên hình biểu tượng / nhãn tên
 * của một nơi và mảng vùng đất của nó được tìm bằng điểm ảnh lúc trỏ lần đầu (nhớ lại, không tính mỗi khung).
 * - `cutShape`: trong một khung, loang từ mép khung qua các điểm ảnh liền màu (nền giấy, mảng màu vùng) → phần còn lại
 *   là hình vẽ (biểu tượng có nét viền) → ảnh rời (giữ màu) + bóng hình (trắng) để vẽ nổi / viền / bóng đổ.
 * - `regionOutline`: loang từ màu nền quanh nơi (ở độ phân giải 1/4) → đường bao ngoài của mảng vùng (toạ độ px tranh).
 */

export interface Pixels {
  w: number;
  h: number;
  data: Uint8ClampedArray;
}

export interface CutShape {
  /** khung đã cắt (px tranh) */
  x: number;
  y: number;
  w: number;
  h: number;
  /** hình vẽ giữ màu, nền trong suốt */
  sprite: HTMLCanvasElement;
  /** bóng hình trắng đặc (tô màu bằng `source-in`) */
  sil: HTMLCanvasElement;
  /** khung bao phần hình (px tranh); không có hình → `null` */
  box: { x: number; y: number; w: number; h: number } | null;
}

/** Đọc điểm ảnh của tranh (một lần, cỡ giấy). */
export function readPixels(img: CanvasImageSource, w: number, h: number): Pixels {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(img, 0, 0, w, h);
  return { w, h, data: g.getImageData(0, 0, w, h).data };
}

const diff = (d: Uint8ClampedArray, i: number, j: number): number =>
  Math.abs(d[i] - d[j]) + Math.abs(d[i + 1] - d[j + 1]) + Math.abs(d[i + 2] - d[j + 2]);

/** Nở (`grow`) / co mặt nạ nhị phân w × h theo ô vuông bán kính `rad`. */
function morph(src: Uint8Array, w: number, h: number, grow: boolean, rad: number): Uint8Array {
  const want = grow ? 1 : 0;
  const out = new Uint8Array(w * h);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      let v = 1 - want;
      for (let dj = -rad; dj <= rad && v !== want; dj++) {
        const jj = Math.min(h - 1, Math.max(0, j + dj));
        for (let di = -rad; di <= rad; di++) {
          if (src[jj * w + Math.min(w - 1, Math.max(0, i + di))] === want) {
            v = want;
            break;
          }
        }
      }
      out[j * w + i] = v;
    }
  return out;
}

/** Loang 4 hướng từ `seeds` qua các ô `pass(from, to)` cho phép → mặt nạ đã tới. */
function flood(seeds: number[], w: number, h: number, pass: (from: number, to: number) => boolean): Uint8Array {
  const seen = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let qn = 0;
  for (const k of seeds)
    if (!seen[k]) {
      seen[k] = 1;
      queue[qn++] = k;
    }
  for (let q = 0; q < qn; q++) {
    const i = queue[q];
    const x = i % w;
    for (const n of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
      if (n < 0 || n >= w * h || seen[n] || !pass(i, n)) continue;
      seen[n] = 1;
      queue[qn++] = n;
    }
  }
  return seen;
}

/**
 * Cắt hình vẽ trong khung (x, y, w, h): loang nền từ mép khung qua bước liền màu < `step` (tổng |ΔR|+|ΔG|+|ΔB|).
 * `center` (px tranh) → cắt biểu tượng: đóng khe, lấp lỗ, bỏ nét mảnh (đường đi, nét đứt), chỉ giữ mảng chạm tâm;
 * không có → cắt chữ (giữ nét mảnh).
 */
export function cutShape(px: Pixels, x0: number, y0: number, w0: number, h0: number, center?: { x: number; y: number; r: number }, step = 16): CutShape {
  const x = Math.max(0, Math.floor(x0));
  const y = Math.max(0, Math.floor(y0));
  const w = Math.min(px.w, Math.ceil(x0 + w0)) - x;
  const h = Math.min(px.h, Math.ceil(y0 + h0)) - y;
  const at = (i: number): number => ((y + Math.floor(i / w)) * px.w + x + (i % w)) * 4;
  const border: number[] = [];
  for (let i = 0; i < w; i++) border.push(i, (h - 1) * w + i);
  for (let j = 0; j < h; j++) border.push(j * w, j * w + w - 1);
  const bg = flood(border, w, h, (a, b) => diff(px.data, at(a), at(b)) < step);
  let fg: Uint8Array = new Uint8Array(w * h);
  for (let k = 0; k < w * h; k++) fg[k] = 1 - bg[k];
  if (center) {
    fg = morph(morph(fg, w, h, true, 3), w, h, false, 3); // đóng khe nét viền
    const out = flood(border.filter((k) => !fg[k]), w, h, (_a, b) => !fg[b]); // lấp lỗ trong hình
    for (let k = 0; k < w * h; k++) fg[k] = 1 - out[k];
    fg = morph(morph(fg, w, h, false, 5), w, h, true, 5); // bỏ nét mảnh
    const seeds: number[] = [];
    const rr = center.r * 0.3;
    for (let k = 0; k < w * h; k++) if (fg[k] && Math.hypot(x + (k % w) - center.x, y + Math.floor(k / w) - center.y) < rr) seeds.push(k);
    fg = flood(seeds, w, h, (_a, b) => fg[b] === 1);
    fg = morph(fg, w, h, true, 1);
  } else {
    // bỏ đốm nhỏ lẻ (vết bút, hạt cát): điểm hình có < 3 hàng xóm hình → nền
    const keep = new Uint8Array(w * h);
    for (let j = 1; j < h - 1; j++)
      for (let i = 1; i < w - 1; i++) {
        const k = j * w + i;
        if (fg[k] && fg[k - 1] + fg[k + 1] + fg[k - w] + fg[k + w] + fg[k - w - 1] + fg[k - w + 1] + fg[k + w - 1] + fg[k + w + 1] >= 3) keep[k] = 1;
      }
    fg = keep;
  }
  const sprite = document.createElement('canvas');
  sprite.width = w;
  sprite.height = h;
  const sil = document.createElement('canvas');
  sil.width = w;
  sil.height = h;
  const sd = new ImageData(w, h);
  const ld = new ImageData(w, h);
  let bx0 = w;
  let by0 = h;
  let bx1 = -1;
  let by1 = -1;
  for (let k = 0; k < w * h; k++) {
    if (!fg[k]) continue;
    const a = at(k);
    const o = k * 4;
    sd.data[o] = px.data[a];
    sd.data[o + 1] = px.data[a + 1];
    sd.data[o + 2] = px.data[a + 2];
    sd.data[o + 3] = 255;
    ld.data[o] = ld.data[o + 1] = ld.data[o + 2] = ld.data[o + 3] = 255;
    const i = k % w;
    const j = (k - i) / w;
    if (i < bx0) bx0 = i;
    if (i > bx1) bx1 = i;
    if (j < by0) by0 = j;
    if (j > by1) by1 = j;
  }
  sprite.getContext('2d')!.putImageData(sd, 0, 0);
  sil.getContext('2d')!.putImageData(ld, 0, 0);
  const box = bx1 < 0 ? null : { x: x + bx0, y: y + by0, w: bx1 - bx0 + 1, h: by1 - by0 + 1 };
  return { x, y, w, h, sprite, sil, box };
}

const DIRS = [
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
  [0, -1],
  [1, -1],
] as const;

/**
 * Đường bao mảng vùng đất quanh nơi (cx, cy) bán kính r: màu nền = màu nhiều nhất trong vành r..1,5r, loang những điểm
 * gần màu đó (độ phân giải 1/4), đóng lỗ nhỏ, dò đường bao ngoài (Moore) → làm mượt. Không tìm được → `null`.
 */
export function regionOutline(px: Pixels, cx: number, cy: number, r: number): Array<[number, number]> | null {
  // màu các vùng trên tranh gần nhau (phấn nhạt): thử chặt trước, nới dần; mảng phải 2–30 % tranh
  for (const tol of [30, 40]) {
    const poly = outlineAt(px, cx, cy, r, tol);
    if (poly) return poly;
  }
  return null;
}

function outlineAt(px: Pixels, cx: number, cy: number, r: number, tol: number): Array<[number, number]> | null {
  const S = 4;
  const w = Math.floor(px.w / S);
  const h = Math.floor(px.h / S);
  const col = new Float32Array(w * h * 3);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const a = ((j * S + 2) * px.w + i * S + 2) * 4;
      const o = (j * w + i) * 3;
      col[o] = px.data[a];
      col[o + 1] = px.data[a + 1];
      col[o + 2] = px.data[a + 2];
    }
  // màu nền: ô màu (>> 4) nhiều nhất trong vành
  const count = new Map<number, number>();
  let seed = -1;
  let best = 0;
  const qc = (k: number): number => ((col[k * 3] >> 4) << 8) | ((col[k * 3 + 1] >> 4) << 4) | (col[k * 3 + 2] >> 4);
  for (let j = Math.max(0, Math.floor((cy - 1.5 * r) / S)); j < Math.min(h, (cy + 1.5 * r) / S); j++)
    for (let i = Math.max(0, Math.floor((cx - 1.5 * r) / S)); i < Math.min(w, (cx + 1.5 * r) / S); i++) {
      const d = Math.hypot(i * S - cx, j * S - cy);
      if (d < r || d > 1.5 * r) continue;
      const k = j * w + i;
      const q = qc(k);
      const n = (count.get(q) ?? 0) + 1;
      count.set(q, n);
      if (n > best) {
        best = n;
        seed = k;
      }
    }
  if (seed < 0) return null;
  const sr = col[seed * 3];
  const sg = col[seed * 3 + 1];
  const sb = col[seed * 3 + 2];
  const near = (k: number): boolean => Math.abs(col[k * 3] - sr) + Math.abs(col[k * 3 + 1] - sg) + Math.abs(col[k * 3 + 2] - sb) < tol;
  const inR = new Uint8Array(w * h);
  for (let k = 0; k < w * h; k++) if (near(k)) inR[k] = 1;
  // đóng lỗ: nở 2 rồi co 2
  const mask = morph(morph(inR, w, h, true, 2), w, h, false, 2);
  // mảng liền chứa điểm gốc
  const comp = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let qn = 0;
  if (!mask[seed]) return null;
  comp[seed] = 1;
  queue[qn++] = seed;
  let top = seed;
  for (let k = 0; k < qn; k++) {
    const i = queue[k];
    if (i < top) top = i;
    const x = i % w;
    for (const n of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
      if (n < 0 || n >= w * h || comp[n] || !mask[n]) continue;
      comp[n] = 1;
      queue[qn++] = n;
    }
  }
  if (qn < w * h * 0.02 || qn > w * h * 0.3) return null; // quá nhỏ / tràn sang vùng khác → bỏ
  // dò đường bao ngoài (Moore) từ điểm trên cùng bên trái
  const isIn = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < w && y < h && comp[y * w + x] === 1;
  const sx = top % w;
  const sy = (top - sx) / w;
  const pts: Array<[number, number]> = [[sx, sy]];
  let x = sx;
  let y = sy;
  let back = 4; // hướng từ điểm đang đứng về điểm nền vừa xét (tây)
  for (let guard = 0; guard < 40000; guard++) {
    let moved = false;
    for (let s = 1; s <= 8; s++) {
      const d = (back + s) % 8;
      const nx = x + DIRS[d][0];
      const ny = y + DIRS[d][1];
      if (!isIn(nx, ny)) continue;
      const pd = (back + s - 1) % 8; // ô nền xét ngay trước
      const bx = x + DIRS[pd][0] - nx;
      const by = y + DIRS[pd][1] - ny;
      back = DIRS.findIndex(([a, b]) => a === bx && b === by);
      x = nx;
      y = ny;
      moved = true;
      break;
    }
    if (!moved || (x === sx && y === sy)) break;
    pts.push([x, y]);
  }
  if (pts.length < 8) return null;
  // thưa điểm rồi làm mượt (Chaikin ×2), đổi về px tranh
  let poly: Array<[number, number]> = pts.filter((_, i) => i % 3 === 0).map(([a, b]) => [a * S + S / 2, b * S + S / 2]);
  for (let it = 0; it < 2; it++) {
    const out: Array<[number, number]> = [];
    for (let i = 0; i < poly.length; i++) {
      const [ax, ay] = poly[i];
      const [bx, by] = poly[(i + 1) % poly.length];
      out.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25], [ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]);
    }
    poly = out;
  }
  return poly;
}
