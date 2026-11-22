/**
 * Chia lưới nhân vật xương Mixamo (model Tripo) thành vùng theo xương (trang phục — kế hoạch `docs/tasks/2026-11-22-trang-phuc.md`
 * mục A, cách (c)): mỗi tam giác thuộc vùng của xương có tổng trọng số lớn nhất trên 3 đỉnh.
 * - `dau` Đầu: `Head` (+ mắt, hàm, đỉnh đầu) — cả cổ da (Tripo cho cổ bám `Head`), tóc, búi. Luôn là lưới gốc (mí mắt, nhận diện).
 * - `tay` Tay: cánh tay, cẳng tay, bàn tay, ngón.
 * - `than` Thân: hông, lưng, ngực, đòn, `Neck` (cổ áo) + phần đùi / cẳng **trên** mức `chanY` (vạt áo dài).
 * - `chan` Chân: bàn chân, ngón + phần đùi / cẳng **dưới** `chanY` (giày / ủng).
 * `chanY` tự dò (`mucChan`): khe thưa đỉnh nhất giữa cổ chân và gối — chỗ gấu áo tách khỏi cổ giày.
 * Dùng chung: lúc chạy (`trangPhucRig.ts` — ẩn vùng gốc bằng khoảng vẽ, không thêm draw call) và lúc cắt món
 * (`web/scripts/model-tach.mjs`). Thuần — không three, không DOM.
 */

export type Vung = 'tay' | 'than' | 'dau' | 'chan';
/** Thứ tự vùng trong bộ chỉ số sau khi xếp (`xepVung`): `dau` luôn hiện nằm giữa → ẩn (Tay + Thân) / Chân / cả ba vẫn vẽ một khoảng liền. */
export const THU_TU_VUNG: readonly Vung[] = ['tay', 'than', 'dau', 'chan'];

/** Tên xương không tiền tố `mixamorig:` (như `boneBaseName` của `mixamoRig.ts`). */
const goc = (name: string): string => name.replace(/^mixamorig[:_]?/i, '');

/** Vùng của một xương; `dui` = đùi / cẳng — chia theo độ cao `chanY`. */
export function vungXuong(name: string): Vung | 'dui' {
  const n = goc(name);
  if (/^(Head|HeadTop_End|LeftEye|RightEye|Jaw)$/.test(n)) return 'dau';
  if (/^(Left|Right)(Arm|ForeArm|Hand.*)$/.test(n)) return 'tay';
  if (/^(Left|Right)(Foot|ToeBase|Toe_End)$/.test(n)) return 'chan';
  if (/^(Left|Right)(UpLeg|Leg)$/.test(n)) return 'dui';
  return 'than';
}

/** Lưới đã ở tư thế gốc, khung model (y lên): 3 số / đỉnh vị trí, 4 số / đỉnh xương + trọng số, 3 chỉ số / tam giác. */
export interface LuoiXuong {
  pos: ArrayLike<number>;
  joints: ArrayLike<number>;
  weights: ArrayLike<number>;
  index: ArrayLike<number>;
}

/**
 * Mức cắt Chân / Thân (khung model): trong khoảng cổ chân [footY] → gối [kneeY], độ cao có ít đỉnh bám đùi / cẳng / bàn chân
 * nhất (khe giữa gấu áo và cổ giày — đo `nhan-vat.glb`, `ao-giao-linh`: ~0,08 trên 0,98). Chia [buoc] ngăn; trong đoạn có đỉnh,
 * lấy giữa dải ngăn ít đỉnh nhất dài nhất (hoà → dải thấp hơn).
 */
export function mucChan(luoi: LuoiXuong, names: readonly string[], footY: number, kneeY: number, buoc = 24): number {
  const leg = names.map((n) => {
    const v = vungXuong(n);
    return v === 'dui' || v === 'chan';
  });
  const dem = new Array<number>(buoc).fill(0);
  const h = (kneeY - footY) / buoc;
  const n = Math.floor(luoi.pos.length / 3);
  for (let i = 0; i < n; i++) {
    const k = Math.floor((luoi.pos[i * 3 + 1] - footY) / h);
    if (k < 0 || k >= buoc) continue;
    let w = 0;
    for (let j = 0; j < 4; j++) if (leg[luoi.joints[i * 4 + j]]) w += luoi.weights[i * 4 + j];
    if (w >= 0.5) dem[k]++;
  }
  // trong đoạn có đỉnh: dải ngăn ít đỉnh nhất dài nhất (hoà → dải thấp hơn), lấy giữa dải
  const lo = dem.findIndex((c) => c > 0);
  const hi = buoc - 1 - [...dem].reverse().findIndex((c) => c > 0);
  if (lo < 0) return (footY + kneeY) / 2;
  const min = Math.min(...dem.slice(lo, hi + 1));
  let best: [number, number] = [lo, 0];
  for (let k = lo; k <= hi; k++) {
    if (dem[k] !== min) continue;
    let e = k;
    while (e + 1 <= hi && dem[e + 1] === min) e++;
    if (e - k + 1 > best[1]) best = [k, e - k + 1];
    k = e;
  }
  return footY + (best[0] + best[1] / 2) * h;
}

/** Vùng (chỉ số trong `THU_TU_VUNG`) của từng tam giác. */
export function chiaVung(luoi: LuoiXuong, names: readonly string[], chanY: number): Uint8Array {
  const loai = names.map(vungXuong);
  const nTri = Math.floor(luoi.index.length / 3);
  const out = new Uint8Array(nTri);
  const sum = new Map<number, number>();
  for (let t = 0; t < nTri; t++) {
    sum.clear();
    let y = 0;
    for (let c = 0; c < 3; c++) {
      const v = luoi.index[t * 3 + c];
      y += luoi.pos[v * 3 + 1] / 3;
      for (let j = 0; j < 4; j++) {
        const w = luoi.weights[v * 4 + j];
        if (w > 0) sum.set(luoi.joints[v * 4 + j], (sum.get(luoi.joints[v * 4 + j]) ?? 0) + w);
      }
    }
    let bone = -1;
    let bw = -1;
    for (const [b, w] of sum) if (w > bw) [bone, bw] = [b, w];
    const l = loai[bone] ?? 'than';
    const v: Vung = l === 'dui' ? (y < chanY ? 'chan' : 'than') : l;
    out[t] = THU_TU_VUNG.indexOf(v);
  }
  return out;
}

/** Xếp lại bộ chỉ số theo vùng (`THU_TU_VUNG`), giữ thứ tự tam giác trong mỗi vùng; `dem` = số tam giác mỗi vùng. */
export function xepVung(index: ArrayLike<number>, vung: Uint8Array): { index: Uint32Array; dem: number[] } {
  const dem = THU_TU_VUNG.map(() => 0);
  for (const v of vung) dem[v]++;
  const start = dem.map((_, i) => dem.slice(0, i).reduce((a, b) => a + b, 0) * 3);
  const out = new Uint32Array(vung.length * 3);
  vung.forEach((v, t) => {
    for (let c = 0; c < 3; c++) out[start[v]++] = index[t * 3 + c];
  });
  return { index: out, dem };
}

/** Các khoảng chỉ số cần vẽ ([bắt đầu, số chỉ số]) khi ẩn vùng [an]; vùng hiện kề nhau gộp một khoảng. */
export function khoangVe(dem: readonly number[], an: ReadonlySet<Vung>): [number, number][] {
  const out: [number, number][] = [];
  let at = 0;
  THU_TU_VUNG.forEach((v, i) => {
    const n = dem[i] * 3;
    if (n && !an.has(v)) {
      const last = out[out.length - 1];
      if (last && last[0] + last[1] === at) last[1] += n;
      else out.push([at, n]);
    }
    at += n;
  });
  return out;
}

/**
 * Tam giác giữ lại khi cắt một món (`model-tach.mjs`): vùng thuộc [giu], nới thêm [chong] vòng tam giác kề (chung đỉnh) để
 * mép món chồng lên lưới gốc (che khe mối nối).
 */
export function chonTamGiac(index: ArrayLike<number>, vung: Uint8Array, giu: readonly Vung[], chong = 0): Uint8Array {
  const keep = new Uint8Array(vung.length);
  const ids = giu.map((v) => THU_TU_VUNG.indexOf(v));
  vung.forEach((v, t) => (keep[t] = ids.includes(v) ? 1 : 0));
  for (let r = 0; r < chong; r++) {
    const dinh = new Set<number>();
    keep.forEach((k, t) => {
      if (k) for (let c = 0; c < 3; c++) dinh.add(index[t * 3 + c]);
    });
    keep.forEach((k, t) => {
      if (!k && [0, 1, 2].some((c) => dinh.has(index[t * 3 + c]))) keep[t] = 2;
    });
    keep.forEach((k, t) => (keep[t] = k ? 1 : 0));
  }
  return keep;
}
