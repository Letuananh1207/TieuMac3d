/**
 * Dò con ngươi vẽ sẵn để làm **con ngươi động** (R-MAT-3, V-272) trên ảnh mặt trước `chupMat` — thuần, chạy ở
 * `scripts/mat-do.mjs`. Kết quả (`ConNguoi`, khung elip mắt chuẩn hoá) app đọc ở `miMat.ts`: miếng vá tô màu lấy ngay ngoài
 * mép (che con ngươi + đốm sáng vẽ chết), con ngươi mới đi trong vùng `khung`.
 * - `trang` (Cua Tướng, Tôm Binh): con ngươi = cụm tối lớn nhất nằm trọn trong mắt (lông mày / vành mũ tối chạm mép elip bị
 *   loại); khung = lòng trắng dò theo tia từ tâm (tia gặp vành mũ / da thì dừng).
 * - `mong` (Long Nữ, mắt anime): mống = cụm xanh ngọc lớn nhất trong mắt; vá phần trong mống (con ngươi + đốm sáng), giữ
 *   vành mống; con ngươi mới = màu tối nhất trong mống; khung = elip mống.
 */
import { luma, type AnhMat, type Elip } from './matDo';
import type { ConNguoi } from './matLuoi';

/** Số hướng màu mép vá / bán kính khung. */
export const VONG_VA = 12;
export const KHUNG_N = 16;
/** Vá phủ con ngươi vẽ sẵn (phần bán kính cụm, mắt `trang`) / phần trong của mống (mắt `mong`). */
const VA_TRANG = 1.45; // rộng — lớp vá nổi trên mặt, nhìn chếch không hở mép con ngươi cũ
const VA_MONG = 0.84;
/** Tối (con ngươi mắt `trang`) dưới mức này; lòng trắng sáng từ mức này, lệch kênh không quá `TRANG_RUC`. */
const TOI = 80;
const TRANG_SANG = 150;
const TRANG_RUC = 70;

const hex = (c: readonly number[]): string =>
  `#${c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')}`;
const r4 = (v: number): number => Math.round(v * 1e4) / 1e4;
const trungVi = (cs: number[][]): number[] => [0, 1, 2].map((c) => cs.map((x) => x[c]).sort((a, b) => a - b)[cs.length >> 1]);

/** Dò con ngươi của mắt [e] (điểm ảnh) kiểu [kieu]; không thấy → `null` (mắt đó giữ con ngươi vẽ chết). */
export function doConNguoi(img: AnhMat, e: Elip, kieu: ConNguoi['kieu']): ConNguoi | null {
  const { w, h, rgb, z } = img;
  const mau = (x: number, y: number): number[] | null => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    if (xi < 0 || yi < 0 || xi >= w || yi >= h) return null;
    const k = yi * w + xi;
    if (!(z[k] > -Infinity)) return null;
    return [rgb[k * 3], rgb[k * 3 + 1], rgb[k * 3 + 2]];
  };
  const chuan = (x: number, y: number): [number, number] => [(x + 0.5 - e.cx) / e.rx, (y + 0.5 - e.cy) / e.ry];
  // điểm ảnh trong elip mắt
  const x0 = Math.max(0, Math.floor(e.cx - e.rx));
  const x1 = Math.min(w - 1, Math.ceil(e.cx + e.rx));
  const y0 = Math.max(0, Math.floor(e.cy - e.ry));
  const y1 = Math.min(h - 1, Math.ceil(e.cy + e.ry));
  const trong = (x: number, y: number): number => Math.hypot(...chuan(x, y));
  const thuoc = kieu === 'trang'
    ? (c: number[]): boolean => luma(c[0], c[1], c[2]) < TOI
    : (c: number[]): boolean => c[1] - c[0] > 25 && c[2] - c[0] > 0; // xanh ngọc: lục, lam vượt đỏ
  // cụm 4-láng-giềng trong elip; giữ cụm lớn nhất không chạm mép (`trang`: lông mày / vành mũ chạm mép elip)
  const nhan = new Int32Array(w * h);
  let tot: { px: number[]; cham: boolean } | null = null;
  let so = 0;
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const k = y * w + x;
      if (nhan[k] || trong(x, y) > 1) continue;
      const c = mau(x, y);
      if (!c || !thuoc(c)) continue;
      so++;
      const cum = { px: [] as number[], cham: false };
      const st = [k];
      nhan[k] = so;
      while (st.length) {
        const q = st.pop()!;
        cum.px.push(q);
        const qx = q % w;
        const qy = (q - qx) / w;
        if (trong(qx, qy) > 0.92) cum.cham = true;
        for (const [nx, ny] of [[qx - 1, qy], [qx + 1, qy], [qx, qy - 1], [qx, qy + 1]]) {
          if (nx < x0 || nx > x1 || ny < y0 || ny > y1) continue;
          const m = ny * w + nx;
          if (nhan[m] || trong(nx, ny) > 1) continue;
          const cm = mau(nx, ny);
          if (!cm || !thuoc(cm)) continue;
          nhan[m] = so;
          st.push(m);
        }
      }
      if ((kieu === 'mong' || !cum.cham) && (!tot || cum.px.length > tot.px.length)) tot = cum;
    }
  if (!tot || tot.px.length < 8) return null;
  const xs = tot.px.map((k) => k % w);
  const ys = tot.px.map((k) => Math.floor(k / w));
  const bx0 = Math.min(...xs);
  const bx1 = Math.max(...xs) + 1;
  const by0 = Math.min(...ys);
  const by1 = Math.max(...ys) + 1;
  // cụm (điểm ảnh) → elip chuẩn hoá
  const cum: [number, number, number, number] = [((bx0 + bx1) / 2 - e.cx) / e.rx, ((by0 + by1) / 2 - e.cy) / e.ry, (bx1 - bx0) / 2 / e.rx, (by1 - by0) / 2 / e.ry];
  const mauCum = tot.px.map((k) => [rgb[k * 3], rgb[k * 3 + 1], rgb[k * 3 + 2]]);
  let va: [number, number, number, number];
  let nguoi: [number, number, number, number];
  let mauNguoi: number[];
  let kt: [number, number];
  const khung: number[] = [];
  const mepVa = (c: number[]): boolean => (kieu === 'trang' ? luma(c[0], c[1], c[2]) >= TRANG_SANG - 20 : thuoc(c) && luma(c[0], c[1], c[2]) < 200);
  if (kieu === 'trang') {
    // vá = con ngươi ×1,45 (+1 điểm ảnh) — phủ cả viền mờ + đốm sáng trong con ngươi
    va = [cum[0], cum[1], cum[2] * VA_TRANG + 1 / e.rx, cum[3] * VA_TRANG + 1 / e.ry];
    nguoi = cum;
    mauNguoi = trungVi(mauCum);
    kt = [0, 0];
    // lòng trắng theo tia từ tâm mắt: qua con ngươi / đốm sáng thì đi tiếp, gặp màu khác sau khi đã thấy trắng thì dừng
    const laCum = new Set(tot.px);
    for (let i = 0; i < KHUNG_N; i++) {
      const t = (2 * Math.PI * i) / KHUNG_N;
      let thay = false;
      let R = 0;
      for (let r = 0; r <= 1.3; r += 0.01) {
        const x = e.cx + r * e.rx * Math.cos(t);
        const y = e.cy + r * e.ry * Math.sin(t);
        const c = mau(x - 0.5, y - 0.5);
        const k = Math.round(y - 0.5) * w + Math.round(x - 0.5);
        if (c && luma(c[0], c[1], c[2]) >= TRANG_SANG && Math.max(...c) - Math.min(...c) <= TRANG_RUC) {
          thay = true;
          R = r;
        } else if (laCum.has(k) || r < 0.15 || (Math.hypot((r * Math.cos(t) - va[0]) / va[2], (r * Math.sin(t) - va[1]) / va[3]) <= 1)) continue;
        else if (thay) break;
      }
      khung.push(r4(Math.min(R, 1.1))); // lưới bề mặt chỉ phủ tới ≈ 1,15 bán kính mắt
    }
  } else {
    // mống: giữ vành, vá phần trong (con ngươi tối + đốm sáng); khung = elip mống
    va = [cum[0], cum[1], cum[2] * VA_MONG, cum[3] * VA_MONG];
    kt = [cum[0], cum[1]];
    for (let i = 0; i < KHUNG_N; i++) {
      const t = (2 * Math.PI * i) / KHUNG_N;
      khung.push(r4(1 / Math.hypot(Math.cos(t) / cum[2], Math.sin(t) / cum[3])));
    }
    // con ngươi vẽ sẵn = 25 % điểm tối nhất trong vá
    const toi = tot.px
      .filter((k) => Math.hypot(...((p) => [(p[0] - va[0]) / va[2], (p[1] - va[1]) / va[3]])(chuan(k % w, Math.floor(k / w)))) <= 1)
      .sort((p, q) => luma(rgb[p * 3], rgb[p * 3 + 1], rgb[p * 3 + 2]) - luma(rgb[q * 3], rgb[q * 3 + 1], rgb[q * 3 + 2]));
    const n = toi.slice(0, Math.max(4, Math.ceil(toi.length * 0.25)));
    const nx = n.map((k) => k % w);
    const ny = n.map((k) => Math.floor(k / w));
    const mx = nx.reduce((s, v) => s + v, 0) / n.length + 0.5;
    const my = ny.reduce((s, v) => s + v, 0) / n.length + 0.5;
    nguoi = [(mx - e.cx) / e.rx, (my - e.cy) / e.ry, cum[2] * 0.46, cum[3] * 0.46];
    mauNguoi = trungVi(n.map((k) => [rgb[k * 3], rgb[k * 3 + 1], rgb[k * 3 + 2]]));
  }
  // màu mép vá: ngay ngoài vá theo từng hướng (mép miếng vá liền với ảnh)
  const vong: (number[] | null)[] = [];
  const ca: number[][] = [];
  for (let i = 0; i < VONG_VA; i++) {
    const t = (2 * Math.PI * i) / VONG_VA;
    const cs: number[][] = [];
    for (let r = 1.04; r <= 1.2; r += 0.04) {
      const c = mau(e.cx + (va[0] + r * va[2] * Math.cos(t)) * e.rx - 0.5, e.cy + (va[1] + r * va[3] * Math.sin(t)) * e.ry - 0.5);
      if (c && mepVa(c)) cs.push(c);
    }
    ca.push(...cs);
    vong.push(cs.length ? trungVi(cs) : null);
  }
  if (!ca.length) return null;
  const tb = trungVi(ca);
  const vaVong = vong.map((c) => c ?? tb);
  const tam = [0, 1, 2].map((c) => vaVong.reduce((s, v) => s + v[c], 0) / vaVong.length);
  return {
    kieu,
    va: va.map(r4) as ConNguoi['va'],
    vaVong: vaVong.map(hex),
    vaTam: hex(tam),
    nguoi: nguoi.map(r4) as ConNguoi['nguoi'],
    mauNguoi: hex(mauNguoi),
    kt: kt.map(r4) as ConNguoi['kt'],
    khung,
  };
}
