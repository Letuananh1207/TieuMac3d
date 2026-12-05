/**
 * Dò mắt tròn trắng (V-266 — Cua Tướng, Tôm Binh: mắt lồi to lòng trắng, con ngươi đen) trên ảnh mặt trước `chupMat` — thuần,
 * chạy ở `scripts/mat-do.mjs`. `doMat` (theo lỗ trong vùng da) hỏng ở model mặt nướng sáng tối lệch hai bên; ở đây tìm thẳng
 * **cặp đốm trắng** có con ngươi tối bên trong, đối xứng qua trục mặt. Màu da = trung vị vòng ngay ngoài hai mắt.
 */
import { luma, type AnhMat, type Elip, type KetQuaDo } from './matDo';

/** Lòng trắng: sáng từ mức này (0–255), lệch kênh không quá `TRANG_RUC`. */
const TRANG_SANG = 170;
const TRANG_RUC = 60;
/** Con ngươi: tối dưới mức này, ít nhất `NGUOI_MIN` điểm ảnh trong khung đốm. */
const NGUOI_TOI = 80;
const NGUOI_MIN = 10;

interface Dom {
  n: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  cx: number;
  cy: number;
}

/** Ngưỡng riêng theo model (V-339 — Long Vương: lòng mắt xám xanh, con ngươi xám — không trắng / đen như Cua, Tôm). */
export interface NguongTrang {
  sang?: number;
  toi?: number;
  /** cỡ đốm nhỏ nhất (phần ảnh — mặc định 0,004): mắt nhỏ trên mặt to */
  n?: number;
}

/** Dò cặp mắt tròn trắng; `midX` = trục mặt (đơn vị model); [ng] ngưỡng riêng (thiếu = mặc định). Test `matTrang.test.ts`. */
export function doMatTrang(img: AnhMat, midX: number, ng: NguongTrang = {}): KetQuaDo {
  const sangMin = ng.sang ?? TRANG_SANG;
  const toiMax = ng.toi ?? NGUOI_TOI;
  const { w, h, rgb, z } = img;
  const N = w * h;
  const mid = (midX - img.x0) * img.s;
  const mau = (k: number): [number, number, number] => [rgb[k * 3], rgb[k * 3 + 1], rgb[k * 3 + 2]];
  const trang = (k: number): boolean => {
    if (!(z[k] > -Infinity)) return false;
    const c = mau(k);
    return luma(...c) >= sangMin && Math.max(...c) - Math.min(...c) <= TRANG_RUC;
  };
  const mat_na = new Uint8Array(N);
  const nhan = new Int32Array(N);
  const doms: Dom[] = [];
  for (let s = 0; s < N; s++) {
    if (nhan[s] || !trang(s)) continue;
    const d: Dom = { n: 0, minX: w, maxX: -1, minY: h, maxY: -1, cx: 0, cy: 0 };
    const st = [s];
    nhan[s] = doms.length + 1;
    while (st.length) {
      const k = st.pop()!;
      mat_na[k] = 1;
      const x = k % w;
      const y = (k - x) / w;
      d.n++;
      d.minX = Math.min(d.minX, x); d.maxX = Math.max(d.maxX, x);
      d.minY = Math.min(d.minY, y); d.maxY = Math.max(d.maxY, y);
      for (const m of [x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w]) {
        if (m < 0 || m >= N || nhan[m] || !trang(m)) continue;
        nhan[m] = doms.length + 1;
        st.push(m);
      }
    }
    d.cx = (d.minX + d.maxX + 1) / 2;
    d.cy = (d.minY + d.maxY + 1) / 2;
    doms.push(d);
  }
  const nguoi = (d: Dom): number => {
    let c = 0;
    for (let y = d.minY; y <= d.maxY; y++)
      for (let x = d.minX; x <= d.maxX; x++) {
        const k = y * w + x;
        if (z[k] > -Infinity && luma(...mau(k)) < toiMax) c++;
      }
    return c;
  };
  const ung = doms.filter((d) => d.n >= (ng.n ?? 0.004) * N && nguoi(d) >= NGUOI_MIN);
  let chon: [Dom, Dom] | null = null;
  let diem = 0;
  for (const a of ung)
    for (const b of ung) {
      if (!(a.cx < mid && b.cx > mid)) continue;
      const dy = Math.abs(a.cy - b.cy) / h;
      const lech = Math.abs(mid - a.cx - (b.cx - mid)) / w;
      const ti = Math.min(a.n, b.n) / Math.max(a.n, b.n);
      if (dy > 0.07 || lech > 0.12 || ti < 0.5) continue;
      if (a.n + b.n > diem) {
        diem = a.n + b.n;
        chon = [a, b];
      }
    }
  if (!chon) return { mat: null, da: [0, 0, 0], loi: 'không thấy cặp mắt trắng đối xứng', mat_na };
  const elip = (d: Dom): Elip => {
    const rx = (d.maxX - d.minX + 1) / 2;
    const ry = (d.maxY - d.minY + 1) / 2;
    return { cx: d.cx, cy: d.cy, rx, ry, may: d.minY - 1.6 * ry };
  };
  const mat: [Elip, Elip] = [elip(chon[0]), elip(chon[1])];
  // da: trung vị vòng ngay ngoài hai mắt (không lấy lòng trắng)
  const vong: number[][] = [];
  for (const e of mat)
    for (let a = 0; a < 32; a++)
      for (let r = 1.2; r <= 1.45; r += 0.05) {
        const x = Math.round(e.cx + r * e.rx * Math.cos((a * Math.PI) / 16));
        const y = Math.round(e.cy + r * e.ry * Math.sin((a * Math.PI) / 16));
        const k = y * w + x;
        if (x < 0 || y < 0 || x >= w || y >= h || !(z[k] > -Infinity) || mat_na[k]) continue;
        const c = mau(k);
        if (luma(...c) >= toiMax) vong.push(c);
      }
  if (!vong.length) return { mat: null, da: [0, 0, 0], loi: 'không thấy da quanh mắt', mat_na };
  const trungVi = (c: number): number => vong.map((v) => v[c]).sort((p, q) => p - q)[vong.length >> 1];
  return { mat, da: [trungVi(0), trungVi(1), trungVi(2)], mat_na };
}
