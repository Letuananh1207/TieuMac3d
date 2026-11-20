// Phần thuần (không đọc / ghi file) của model:xoa-mat-sau — test: xoa-mat-sau-lib.test.mjs.
// Tripo đôi khi chiếu texture mặt trước ra sau lưng → 2 chấm đen (mắt) trên lưng con vật. Ở đây:
//   tam giác quay ra SAU (pháp tuyến · hướng trước < -0,25) + ở phần trên thân → vùng UV của chúng (mặt nạ);
//   trong mặt nạ tìm chấm tối nhỏ, tròn (tối hơn hẳn nền quanh) → tô bằng trung vị màu vòng quanh, viền mềm.
// Không đổi hình khối / UV: chỉ sửa điểm ảnh texture.

/** Hướng trước → vectơ. */
export const HUONG = { '+z': [0, 0, 1], '-z': [0, 0, -1], '+x': [1, 0, 0], '-x': [-1, 0, 0] };

/** Độ sáng 0..255 của điểm ảnh RGBA. */
const sang = (d, i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];

/**
 * Phân loại tam giác theo hướng: trả về mảng nhãn (1 = sau + trên thân, 2 = trước, 0 = còn lại) + số mỗi loại.
 * @param {{pos: Float32Array, index: ArrayLike<number>}} m toạ độ đã ra thế giới (mỗi đỉnh 3 số)
 */
export function phanLoai(m, truoc, { nguong = 0.25, tuCao = 0.4 } = {}) {
  const { pos, index } = m;
  let minY = Infinity, maxY = -Infinity;
  for (let i = 1; i < pos.length; i += 3) { minY = Math.min(minY, pos[i]); maxY = Math.max(maxY, pos[i]); }
  const yCat = minY + tuCao * (maxY - minY);
  const nTri = index.length / 3;
  const nhan = new Uint8Array(nTri);
  let sau = 0, truocN = 0;
  for (let t = 0; t < nTri; t++) {
    const a = index[3 * t] * 3, b = index[3 * t + 1] * 3, c = index[3 * t + 2] * 3;
    const e1 = [pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]];
    const e2 = [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]];
    const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    const len = Math.hypot(...n) || 1;
    const dot = (n[0] * truoc[0] + n[1] * truoc[1] + n[2] * truoc[2]) / len;
    const y = (pos[a + 1] + pos[b + 1] + pos[c + 1]) / 3;
    if (dot < -nguong && y >= yCat) { nhan[t] = 1; sau++; }
    else if (dot > nguong) { nhan[t] = 2; truocN++; }
  }
  return { nhan, sau, truoc: truocN };
}

/** Tô tam giác UV lên mặt nạ w × h (giá trị `v`), quét điểm ảnh có tâm trong tam giác (nới 0,5 px). */
function toTamGiac(mask, w, h, p, v) {
  const [x0, y0, x1, y1, x2, y2] = p;
  const minX = Math.max(0, Math.floor(Math.min(x0, x1, x2) - 1)), maxX = Math.min(w - 1, Math.ceil(Math.max(x0, x1, x2) + 1));
  const minY = Math.max(0, Math.floor(Math.min(y0, y1, y2) - 1)), maxY = Math.min(h - 1, Math.ceil(Math.max(y0, y1, y2) + 1));
  const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
  if (Math.abs(area) < 1e-9) return;
  const s = Math.sign(area);
  const e = (ax, ay, bx, by, px, py) => ((bx - ax) * (py - ay) - (by - ay) * (px - ax)) * s / Math.hypot(bx - ax, by - ay);
  for (let y = minY; y <= maxY; y++)
    for (let x = minX; x <= maxX; x++) {
      const px = x + 0.5, py = y + 0.5;
      if (e(x0, y0, x1, y1, px, py) >= -0.5 && e(x1, y1, x2, y2, px, py) >= -0.5 && e(x2, y2, x0, y0, px, py) >= -0.5) mask[y * w + x] = v;
    }
}

/**
 * Mặt nạ texture: 1 = điểm ảnh thuộc tam giác "sau" (không thuộc tam giác "trước" nào), 0 = còn lại.
 * UV glTF: (0,0) góc trên trái ảnh. Có lặp (wrap) → lấy phần lẻ.
 */
export function matNa(m, nhan, w, h) {
  const { uv, index } = m;
  const sauM = new Uint8Array(w * h), truocM = new Uint8Array(w * h);
  const fr = (v) => v - Math.floor(v);
  for (let t = 0; t < nhan.length; t++) {
    if (!nhan[t]) continue;
    const p = [];
    for (let k = 0; k < 3; k++) {
      const i = index[3 * t + k] * 2;
      p.push(uv[i] * w, uv[i + 1] * h);
    }
    if (p.some((v, i) => (i % 2 ? v > h || v < 0 : v > w || v < 0))) for (let i = 0; i < 6; i++) p[i] = fr(p[i] / (i % 2 ? h : w)) * (i % 2 ? h : w);
    toTamGiac(nhan[t] === 1 ? sauM : truocM, w, h, p, 1);
  }
  for (let i = 0; i < w * h; i++) if (truocM[i]) sauM[i] = 0;
  return sauM;
}

/** Trung bình có mặt nạ trong cửa sổ (2r+1)² — ảnh tích phân. */
function nenTrungBinh(L, mask, w, h, r) {
  const S = new Float64Array((w + 1) * (h + 1)), C = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) {
    let s = 0, c = 0;
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (mask[i]) { s += L[i]; c++; }
      S[(y + 1) * (w + 1) + x + 1] = S[y * (w + 1) + x + 1] + s;
      C[(y + 1) * (w + 1) + x + 1] = C[y * (w + 1) + x + 1] + c;
    }
  }
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1), y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1);
      const q = (X, Y, A) => A[Y * (w + 1) + X];
      const s = q(x1, y1, S) - q(x0, y1, S) - q(x1, y0, S) + q(x0, y0, S);
      const c = q(x1, y1, C) - q(x0, y1, C) - q(x1, y0, C) + q(x0, y0, C);
      out[y * w + x] = c ? s / c : 255;
    }
  return out;
}

/**
 * Tìm chấm tối (mắt) trong mặt nạ. Tham số theo ảnh 1024 (tự co giãn theo cỡ ảnh):
 *   chênh: tối hơn nền ít nhất (0..255); tiLe: độ sáng ≤ tiLe × nền; toiDa: độ sáng trung bình chấm tối đa (mắt đen / đậm —\n *   loại mào đỏ, vệt bóng); dienTich: [min, max] điểm ảnh; tron: lấp đầy hộp bao tối thiểu; keoDai: cạnh dài / cạnh ngắn tối đa.
 * @returns {{x:number,y:number,r:number,dienTich:number,sang:number,nen:number}[]}
 */
export function timCham(tex, mask, { chenh = 45, tiLe = 0.6, toiDa = 80, dienTich = [20, 1600], tron = 0.35, keoDai = 3 } = {}) {
  const { w, h, data } = tex;
  const k = (w * h) / (1024 * 1024);
  const [aMin, aMax] = [Math.max(2, dienTich[0] * k), dienTich[1] * k];
  const L = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) L[i] = sang(data, i * 4);
  const nen = nenTrungBinh(L, mask, w, h, Math.max(6, Math.round(w / 40)));
  const toi = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) if (mask[i] && nen[i] - L[i] >= chenh && L[i] <= tiLe * nen[i]) toi[i] = 1;
  const seen = new Uint8Array(w * h), ra = [];
  const st = [];
  for (let s = 0; s < w * h; s++) {
    if (!toi[s] || seen[s]) continue;
    st.length = 0; st.push(s); seen[s] = 1;
    let n = 0, sx = 0, sy = 0, minX = w, maxX = 0, minY = h, maxY = 0, sl = 0, sn = 0;
    while (st.length) {
      const i = st.pop(), x = i % w, y = (i / w) | 0;
      n++; sx += x; sy += y; sl += L[i]; sn += nen[i];
      minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const X = x + dx, Y = y + dy;
          if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
          const j = Y * w + X;
          if (toi[j] && !seen[j]) { seen[j] = 1; st.push(j); }
        }
    }
    const bw = maxX - minX + 1, bh = maxY - minY + 1;
    if (n < aMin || n > aMax) continue;
    if (n / (bw * bh) < tron || Math.max(bw, bh) / Math.min(bw, bh) > keoDai || sl / n > toiDa) continue;
    ra.push({ x: sx / n, y: sy / n, r: Math.max(bw, bh) / 2, dienTich: n, sang: sl / n, nen: sn / n, hop: [minX, minY, maxX, maxY] });
  }
  return ra;
}

/**
 * Tô chấm: vùng = chấm nở thêm `no` px (viền mềm thêm `mem` px); màu = trung vị (từng kênh) vòng quanh rộng `vong` px
 * nằm trong mặt nạ mở rộng và không tối. Sửa `tex.data` tại chỗ.
 */
export function toCham(tex, mask, cham, { no = 3, mem = 2, vong = 6 } = {}) {
  const { w, h, data } = tex;
  for (const c of cham) {
    const R = c.r + no, R2 = R + mem, Rv = R2 + vong;
    const x0 = Math.max(0, Math.floor(c.x - Rv)), x1 = Math.min(w - 1, Math.ceil(c.x + Rv));
    const y0 = Math.max(0, Math.floor(c.y - Rv)), y1 = Math.min(h - 1, Math.ceil(c.y + Rv));
    const ch = [[], [], []];
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const d = Math.hypot(x - c.x, y - c.y), i = y * w + x;
        if (d > R2 && d <= Rv && mask[i] && sang(data, i * 4) > c.sang + 0.5 * (c.nen - c.sang))
          for (let k = 0; k < 3; k++) ch[k].push(data[i * 4 + k]);
      }
    if (ch[0].length < 4) { c.boQua = true; continue; }
    const tv = ch.map((a) => a.sort((p, q) => p - q)[a.length >> 1]);
    c.mau = tv;
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const d = Math.hypot(x - c.x, y - c.y);
        if (d > R2) continue;
        const a = d <= R ? 1 : 1 - (d - R) / mem;
        const i = (y * w + x) * 4;
        for (let k = 0; k < 3; k++) data[i + k] = Math.round(data[i + k] * (1 - a) + tv[k] * a);
      }
  }
  return cham.filter((c) => !c.boQua);
}

/** Nở mặt nạ `r` px (vuông) — để tô tràn qua đường nối UV. */
export function noMatNa(mask, w, h, r) {
  let a = mask;
  for (let s = 0; s < r; s++) {
    const b = new Uint8Array(a);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        if (!a[y * w + x] && ((x > 0 && a[y * w + x - 1]) || (x < w - 1 && a[y * w + x + 1]) || (y > 0 && a[(y - 1) * w + x]) || (y < h - 1 && a[(y + 1) * w + x]))) b[y * w + x] = 1;
    a = b;
  }
  return a;
}

/**
 * Cả quy trình trên một bộ lưới + texture. `tex.data` RGBA bị sửa tại chỗ (trừ khi thu).
 * @returns {{cham: object[], sau: number, truoc: number, matNaPx: number}}
 */
export function xoaMatSau(m, tex, truoc, opt = {}) {
  const { nhan, sau, truoc: tn } = phanLoai(m, truoc, opt);
  const mask = matNa(m, nhan, tex.w, tex.h);
  let px = 0;
  for (const v of mask) px += v;
  const cham = timCham(tex, mask, opt.cham);
  // chấm tối ở mặt trước (mắt thật): 0 chấm trước mà có chấm sau → nhiều khả năng --truoc sai (model nhìn hướng khác)
  const truocM = new Uint8Array(nhan.length);
  for (let t = 0; t < nhan.length; t++) if (nhan[t] === 2) truocM[t] = 1;
  const chamTruoc = timCham(tex, matNa(m, truocM, tex.w, tex.h), opt.cham);
  const da = opt.thu ? cham : toCham(tex, noMatNa(mask, tex.w, tex.h, 2), cham, opt.to);
  return { cham: da, chamTruoc, sau, truoc: tn, matNaPx: px, mask };
}

/**
 * Đoán hướng trước: hướng có (chấm tối mặt trước − chấm tối mặt sau-trên) lớn nhất — mặt thật có mắt + mũi + miệng, lưng chỉ
 * có mắt chiếu lỗi (nếu có). Chỉ xét ±z (model Tripo nhìn dọc z; xét cả ±x thì mắt hai bên đầu làm đoán sai — gà ra −x).\n * Hoà → −z (con vật Tripo: bò con, gà đều nhìn −z). CHỈ GỢI Ý: in điểm để soát.
 */
export function doanTruoc(m, tex, opt = {}) {
  const diem = {};
  for (const ten of ['-z', '+z']) {
    const t = { w: tex.w, h: tex.h, data: tex.data };
    const kq = xoaMatSau(m, t, HUONG[ten], { ...opt, thu: true });
    diem[ten] = kq.chamTruoc.length - kq.cham.length;
  }
  const ten = Object.entries(diem).sort((a, b) => b[1] - a[1])[0][0];
  return { ten, diem };
}
/**
 * Ảnh soát: chiếu thẳng (trực giao) model nhìn từ 4 phía +z, +x, −z, −x (S × S mỗi ô, nền xám), màu texture không-sáng.
 * @returns {Uint8Array} RGBA (4S) × S
 */
export function chup4Goc(m, tex, S = 256) {
  const { pos, uv, index } = m;
  const W = 4 * S, out = new Uint8Array(W * S * 4).fill(221);
  for (let i = 3; i < out.length; i += 4) out[i] = 255;
  let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < pos.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], pos[i + k]); hi[k] = Math.max(hi[k], pos[i + k]); }
  const c = lo.map((v, k) => (v + hi[k]) / 2), s = (0.9 * S) / Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]);
  // [ngang ảnh, độ sâu (lớn = gần máy)] cho từng phía nhìn
  const views = [(x, z) => [x, z], (x, z) => [-z, x], (x, z) => [-x, -z], (x, z) => [z, -x]];
  const fr = (v) => v - Math.floor(v);
  views.forEach((f, col) => {
    const zb = new Float32Array(S * S).fill(-Infinity);
    for (let t = 0; t < index.length; t += 3) {
      const P = [0, 1, 2].map((k) => {
        const i = index[t + k];
        const [u, d] = f(pos[3 * i] - c[0], pos[3 * i + 2] - c[2]);
        return [S / 2 + u * s, S / 2 - (pos[3 * i + 1] - c[1]) * s, d, uv[2 * i], uv[2 * i + 1]];
      });
      const area = (P[1][0] - P[0][0]) * (P[2][1] - P[0][1]) - (P[2][0] - P[0][0]) * (P[1][1] - P[0][1]);
      if (Math.abs(area) < 1e-9) continue;
      const x0 = Math.max(0, Math.floor(Math.min(P[0][0], P[1][0], P[2][0]))), x1 = Math.min(S - 1, Math.ceil(Math.max(P[0][0], P[1][0], P[2][0])));
      const y0 = Math.max(0, Math.floor(Math.min(P[0][1], P[1][1], P[2][1]))), y1 = Math.min(S - 1, Math.ceil(Math.max(P[0][1], P[1][1], P[2][1])));
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5, py = y + 0.5;
          const w0 = ((P[1][0] - px) * (P[2][1] - py) - (P[2][0] - px) * (P[1][1] - py)) / area;
          const w1 = ((P[2][0] - px) * (P[0][1] - py) - (P[0][0] - px) * (P[2][1] - py)) / area;
          const w2 = 1 - w0 - w1;
          if (w0 < 0 || w1 < 0 || w2 < 0) continue;
          const d = w0 * P[0][2] + w1 * P[1][2] + w2 * P[2][2];
          if (d <= zb[y * S + x]) continue;
          zb[y * S + x] = d;
          const tx = Math.min(tex.w - 1, Math.floor(fr(w0 * P[0][3] + w1 * P[1][3] + w2 * P[2][3]) * tex.w));
          const ty = Math.min(tex.h - 1, Math.floor(fr(w0 * P[0][4] + w1 * P[1][4] + w2 * P[2][4]) * tex.h));
          const si = (ty * tex.w + tx) * 4, oi = (y * W + col * S + x) * 4;
          out[oi] = tex.data[si]; out[oi + 1] = tex.data[si + 1]; out[oi + 2] = tex.data[si + 2];
        }
    }
  });
  return out;
}
