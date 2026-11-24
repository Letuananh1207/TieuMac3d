/**
 * Mí mắt bằng code (R-MAT-1, R-MAT-2 — kế hoạch docs/tasks/2026-11-16-chop-mat.md): hai miếng mí ôm mặt gắn vào xương
 * `Head`, dựng từ số dò sẵn `design/models/mat.json` (`npm run model:mat`). Mí trên khép xuống (chớp, lim dim, nhắm), mí dưới
 * đẩy lên (híp cong ^^). Màu đỉnh = màu da ngay quanh mắt (lấy từ texture model khi dò — mép mí liền với da), viền mi = màu
 * nét mi; vật liệu sao từ mặt (không-sáng — tối theo ngày đêm `apGio.ts` như mặt). Hai mắt một lưới, một vật liệu; mở hẳn →
 * ẩn (+0 draw call).
 * Dựng đồng bộ lúc nạp model (trước khi `ngoiMat.ts` gán lớp, `apGio.ts` quét vật liệu).
 */
import * as THREE from 'three';
import type { ConNguoi, MatModel, MatMot } from './matLuoi';
import { kep, viTriNguoi } from './conNguoi';

/** Số đo dò sẵn theo tên model (file sinh; thiếu file / thiếu mục → không chớp). */
const DATA = (Object.values(import.meta.glob('../../../design/models/mat.json', { eager: true, import: 'default' }))[0] ?? {}) as Record<
  string,
  MatModel | string
>;

/** Số cột mỗi mí (ngang mắt). */
const COT = 6;
/** Mí phủ ra ngoài elip mắt (phần bán kính): ngang, trên, dưới — kín nét mắt + viền mi vẽ trên texture. */
const PHU = { ngang: 1.12, tren: 1.12, duoi: 1.08 };
/** Viền mi tối ở mép mí trên: phần chiều cao mắt (đủ dày khi khép hẳn). */
const VIEN = 0.13;
/** Hình mí: siêu elip mũ 3 — góc mắt vẽ kiểu bo tròn vẫn được phủ. */
const MU = 3;
/** Hàng đỉnh mỗi cột: mí trên 4 (3 ô da) + viền 2 + mí dưới 3 (2 ô). */
const HANG = 9;

/**
 * Toạ độ (u, v) trong khung lưới của đỉnh hàng `j` cột `i` cho mí trên khép `tren`, mí dưới `duoi` (0…1, tổng ≤ 1).
 * u trái → phải, v trên → dưới. Thuần — test `miMat.test.ts`.
 */
export function miUv(e: MatMot['e'], i: number, j: number, tren: number, duoi: number): [number, number] {
  const [cu, cv, ru, rv] = e;
  const q = (2 * i) / COT - 1;
  const u = cu + q * ru * PHU.ngang;
  const hq = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(q), MU)), 1 / MU);
  const top = Math.max(0, cv - rv * PHU.tren * hq);
  const bot = Math.min(1, cv + rv * PHU.duoi * hq);
  const H = bot - top;
  const a = Math.min(1, Math.max(0, tren));
  const b = Math.min(1 - a, Math.max(0, duoi));
  const mep = top + a * H; // mép mí trên
  const vien = Math.min(a * H, VIEN * H * Math.min(1, a * 4));
  const mepDuoi = Math.max(mep, bot - b * H);
  let v: number;
  if (j <= 3) v = top + ((mep - vien - top) * j) / 3; // da mí trên
  else if (j === 4) v = mep - vien; // viền mi (2 hàng riêng — UV tối)
  else if (j === 5) v = mep;
  else v = mepDuoi + ((bot - mepDuoi) * (j - 6)) / 2; // mí dưới
  return [u, v];
}

/** "#rrggbb" sRGB (như texture) → màu tuyến tính cho màu đỉnh (shader giải mã texture sRGB về tuyến tính, màu đỉnh thì không). */
export function tuyenTinh(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number): number => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return [f((n >> 16) & 255), f((n >> 8) & 255), f(n & 255)];
}

/** Màu da cho đỉnh (u, v): nội suy giữa hai hướng quanh tâm elip gần nhất (`vong` — góc 0 phía phải, tăng theo chiều xuống). */
export function mauVong(vong: readonly (readonly number[])[], e: MatMot['e'], u: number, v: number): readonly number[] {
  const n = vong.length;
  const a = Math.atan2((v - e[1]) / e[3], (u - e[0]) / e[2]);
  const f = (((a / (2 * Math.PI)) * n) % n + n) % n;
  const i = Math.floor(f);
  const t = f - i;
  const p = vong[i];
  const q = vong[(i + 1) % n];
  return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
}

/** Đỉnh (u, v) → điểm trên lưới bề mặt (song tuyến), ghi vào `out[o..o+2]`. */
function diemLuoi(m: MatModel, g: readonly number[], u: number, v: number, out: Float32Array, o: number): void {
  const fx = Math.min(m.nu - 1.0001, Math.max(0, u * (m.nu - 1)));
  const fy = Math.min(m.nv - 1.0001, Math.max(0, v * (m.nv - 1)));
  const i = Math.floor(fx);
  const j = Math.floor(fy);
  const tx = fx - i;
  const ty = fy - j;
  for (let c = 0; c < 3; c++) {
    const at = (ii: number, jj: number): number => g[(jj * m.nu + ii) * 3 + c];
    out[o + c] = (at(i, j) * (1 - tx) + at(i + 1, j) * tx) * (1 - ty) + (at(i, j + 1) * (1 - tx) + at(i + 1, j + 1) * tx) * ty;
  }
}

/** Mí của một nhân vật. */
export interface MiMat {
  readonly mesh: THREE.Mesh;
  /** mí trên khép `tren`, mí dưới đẩy lên `duoi` (0…1); cả hai ~0 → ẩn */
  dat(tren: number, duoi: number): void;
  /**
   * Con ngươi động (R-MAT-3 — chỉ khi `mat.json` có `con` cho cả hai mắt): nhìn hướng (gx, gy) ∈ [−1, 1]² (phải / xuống
   * dương, theo khung mắt), mở to `to` 0…1. `truc` = tâm + trục trung bình hai mắt (khung của `mesh.parent`) để quy hướng nhìn.
   */
  readonly nguoi?: {
    nhin(gx: number, gy: number, to: number, khep?: number): void;
    readonly truc: { p: THREE.Vector3; u: THREE.Vector3; v: THREE.Vector3; n: THREE.Vector3 };
  };
}

/** Lớp con ngươi nhô khỏi mặt lưới theo pháp tuyến mắt (phần bề ngang mắt): vá · con ngươi · đốm sáng · mí — không lẫn độ sâu. */
const NHO = 0.012;
/**
 * Bậc nhô từng lớp (× `NHO`): cách nhau hơn độ võng dây cung của quạt tam giác trên mắt lồi (cua / tôm: quạt con ngươi ≈ 1,3
 * bậc, ô mí thưa ≈ 4 bậc) — lớp trên không bị lớp dưới đâm xuyên.
 */
const LOP = { va: 1, nguoi: 3, dom: 4, mi: 9 };
/** Đĩa (vá, con ngươi, đốm sáng): số đỉnh mỗi vòng × số vòng — vòng dày cho đĩa to để tam giác bám mặt cong của mắt lồi. */
const DIA = { va: [16, 3], nguoi: [16, 3], dom: [10, 1] } as const;
/** Hai đốm sáng mỗi mắt (`conNguoi.ts`). */
const SO_DOM = 2;
const dinhDia = ([n, r]: readonly [number, number]): number => 1 + n * r;
/** Đỉnh lớp con ngươi một mắt: vá + con ngươi + đốm sáng. */
const DINH_NGUOI = dinhDia(DIA.va) + dinhDia(DIA.nguoi) + SO_DOM * dinhDia(DIA.dom);

/** Tìm số đo của model: đúng số đỉnh, ưu tiên mục có tên nằm trong đường dẫn file. */
export function timMat(data: Readonly<Record<string, MatModel | string>>, url: string, dinh: number): MatModel | null {
  const hop = Object.entries(data).filter((e): e is [string, MatModel] => typeof e[1] === 'object' && e[1].dinh === dinh);
  const file = url.split(/[\\/]/).pop() ?? '';
  return (hop.find(([k]) => file.startsWith(`${k}.`) || file.startsWith(`${k}-`)) ?? hop[0])?.[1] ?? null;
}

/**
 * Dựng mí cho [model] (cây cảnh của file `.glb`) gắn vào [head]: xương `Head` (model xương chuẩn) hoặc khung của chính file
 * (model tĩnh không xương — V-266, số dò theo khung gltf.scene). Không có số đo / số đỉnh lệch (model đã thay mà chưa dò
 * lại) / không có lưới da → `null` (nhân vật không chớp, không lỗi).
 */
export function createMiMat(model: THREE.Object3D, head: THREE.Object3D, url: string, data: Readonly<Record<string, MatModel | string>> = DATA): MiMat | null {
  let skin: THREE.Mesh | null = null;
  let luoi: THREE.Mesh | null = null;
  model.traverse((o) => {
    if (!skin && (o as THREE.SkinnedMesh).isSkinnedMesh) skin = o as THREE.Mesh;
    if (!luoi && (o as THREE.Mesh).isMesh) luoi = o as THREE.Mesh;
  });
  const s = (skin ?? luoi) as THREE.Mesh | null;
  if (!s || Array.isArray(s.material)) return null;
  const m = timMat(data, url, s.geometry.getAttribute('position').count);
  if (!m || m.mat.length !== 2) return null;
  const nv = COT + 1;
  const perEye = nv * HANG;
  const cons = m.mat.every((e) => e.con) ? m.mat.map((e) => e.con as ConNguoi) : null;
  // con ngươi động: các đỉnh lớp con ngươi đứng trước, mí sau (vẽ sau, nhô cao hơn → mí che con ngươi khi chớp / híp)
  const goc = cons ? 2 * DINH_NGUOI : 0;
  const pos = new Float32Array((goc + perEye * 2) * 3);
  const col = new Float32Array((goc + perEye * 2) * 3);
  const vong = m.mat.map((e) => e.vong.map(tuyenTinh));
  const vien = m.mat.map((e) => tuyenTinh(e.mi));
  const idx: number[] = [];
  if (cons)
    for (let k = 0; k < 2; k++) {
      // đĩa: tâm → vòng 1 (quạt), vòng j → j+1 (dải)
      let o = k * DINH_NGUOI;
      for (const [n, r] of [DIA.va, DIA.nguoi, ...Array<readonly [number, number]>(SO_DOM).fill(DIA.dom)]) {
        for (let i = 0; i < n; i++) idx.push(o, o + 1 + i, o + 1 + ((i + 1) % n));
        for (let j = 0; j + 1 < r; j++)
          for (let i = 0; i < n; i++) {
            const a = o + 1 + j * n;
            const b = a + n;
            const i2 = (i + 1) % n;
            idx.push(a + i, b + i, b + i2, a + i, b + i2, a + i2);
          }
        o += 1 + n * r;
      }
    }
  const soNguoi = idx.length;
  m.mat.forEach((_e, k) => {
    const base = goc + k * perEye;
    // ô: (j, j+1) trừ chỗ nối da ↔ viền (3–4) và viền ↔ mí dưới (5–6) — đỉnh riêng, màu không loang
    for (let i = 0; i < COT; i++)
      for (const j of [0, 1, 2, 4, 6, 7]) {
        const a = base + i * HANG + j;
        const b = a + HANG;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
  });
  const geo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', posAttr);
  const colAttr = new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('color', colAttr);
  geo.setIndex(idx);
  // khối bao: cả lưới bề mặt (mọi độ khép nằm trong) — tính một lần
  const all = m.mat.flatMap((e) => e.g);
  geo.boundingSphere = new THREE.Sphere().setFromPoints(
    Array.from({ length: all.length / 3 }, (_, i) => new THREE.Vector3(all[i * 3], all[i * 3 + 1], all[i * 3 + 2])),
  );
  // khung từng mắt: tâm, trục u (phải), v (xuống), pháp tuyến (ra ngoài), bề ngang — nhô lớp + quy hướng nhìn
  const tmp = new Float32Array(3);
  const diem = (k: number, u: number, v: number): THREE.Vector3 => {
    diemLuoi(m, m.mat[k].g, u, v, tmp, 0);
    return new THREE.Vector3(tmp[0], tmp[1], tmp[2]);
  };
  const khung = m.mat.map((e, k) => {
    const [cu, cv, ru, rv] = e.e;
    const u = diem(k, cu + ru, cv).sub(diem(k, cu - ru, cv));
    const v = diem(k, cu, cv + rv).sub(diem(k, cu, cv - rv));
    const ngang = u.length();
    const n = new THREE.Vector3().crossVectors(v, u).normalize();
    return { p: diem(k, cu, cv), u: u.normalize(), v: v.normalize(), n, nho: NHO * ngang };
  });
  /** Đỉnh `o` = điểm (a, b) khung elip mắt `k` (chuẩn hoá), nhô `lop` bậc, màu `c`. */
  const datDinh = (k: number, o: number, a: number, b: number, lop: number, c: readonly number[]): void => {
    const [cu, cv, ru, rv] = m.mat[k].e;
    diemLuoi(m, m.mat[k].g, cu + a * ru, cv + b * rv, pos, o * 3);
    const n = khung[k].n;
    const d = khung[k].nho * lop;
    pos[o * 3] += n.x * d;
    pos[o * 3 + 1] += n.y * d;
    pos[o * 3 + 2] += n.z * d;
    col[o * 3] = c[0];
    col[o * 3 + 1] = c[1];
    col[o * 3 + 2] = c[2];
  };
  // vật liệu sao từ mặt: cùng màu / kiểu (không-sáng → `apGio.ts` tối theo đêm như mặt), màu đỉnh thay texture, nhích lên
  // trước mặt để không lẫn độ sâu
  const mat = (s.material as THREE.Material).clone() as THREE.MeshBasicMaterial;
  if ('map' in mat) mat.map = null;
  mat.vertexColors = true;
  mat.polygonOffset = true;
  mat.polygonOffsetFactor = -2;
  mat.polygonOffsetUnits = -4;
  mat.side = THREE.DoubleSide;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'mi-mat';
  // có con ngươi động: lưới luôn hiện (+1 draw call cả hai mắt), mí mở hẳn → cắt khỏi tầm vẽ; không có: mở hẳn → ẩn (+0)
  mesh.visible = !!cons;
  if (cons) geo.setDrawRange(0, soNguoi);
  head.add(mesh);
  // mí nhô trên lớp con ngươi — đủ xa để ô mí thưa (dây cung trên mắt lồi cua / tôm) không để con ngươi đâm xuyên
  const nhoMi = cons ? LOP.mi : 0;
  let last = -1;
  const mi: MiMat = {
    mesh,
    dat(tren, duoi) {
      const a = Math.min(1, Math.max(0, tren));
      const b = Math.min(1 - a, Math.max(0, duoi));
      const mo = a + b > 0.02;
      if (cons) geo.setDrawRange(0, mo ? Infinity : soNguoi);
      else mesh.visible = mo;
      if (!mo) return;
      const key = Math.round(a * 1000) * 1001 + Math.round(b * 1000);
      if (key === last) return;
      last = key;
      m.mat.forEach((e, k) => {
        for (let i = 0; i <= COT; i++)
          for (let j = 0; j < HANG; j++) {
            const [u, v] = miUv(e.e, i, j, a, b);
            const o = goc + k * perEye + i * HANG + j;
            const c = j === 4 || j === 5 ? vien[k] : mauVong(vong[k], e.e, u, v);
            datDinh(k, o, (u - e.e[0]) / e.e[2], (v - e.e[1]) / e.e[3], nhoMi, c);
          }
      });
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
    },
  };
  if (!cons) return mi;
  // con ngươi động (R-MAT-3): miếng vá đứng yên (dựng một lần) + con ngươi, đốm sáng theo hướng nhìn
  const mauVa = cons.map((c) => ({ vong: c.vaVong.map(tuyenTinh), tam: tuyenTinh(c.vaTam), nguoi: tuyenTinh(c.mauNguoi) }));
  const TRANG = tuyenTinh('#ffffff');
  const tron = (p: readonly number[], q: readonly number[], f: number): number[] => p.map((v, i) => v + (q[i] - v) * f);
  /** Đĩa tâm (q0, q1) bán kính (q2, q3) từ đỉnh `o`: màu `mau(f, t)` (f 0 tâm → 1 mép, t góc); `kepVao` = kẹp trong lòng trắng / mống. */
  const dia = (k: number, o: number, q: readonly number[], lop: number, [n, r]: readonly [number, number], mau: (f: number, t: number) => readonly number[], kepVao: boolean): void => {
    datDinh(k, o, q[0], q[1], lop, mau(0, 0));
    for (let j = 0; j < r; j++) {
      const f = (j + 1) / r;
      for (let i = 0; i < n; i++) {
        const t = (2 * Math.PI * i) / n;
        let a = q[0] + f * q[2] * Math.cos(t);
        let b = q[1] + f * q[3] * Math.sin(t);
        if (kepVao) [a, b] = kep(cons[k], a, b); // không lọt ra ngoài lòng trắng / mống
        datDinh(k, o + 1 + j * n + i, a, b, lop, mau(f, t));
      }
    }
  };
  // miếng vá: màu mép nội suy giữa các hướng đã dò (vòng tròn đơn vị quanh tâm vá), vào giữa hoà dần về màu giữa
  cons.forEach((c, k) =>
    dia(k, k * DINH_NGUOI, c.va, LOP.va, DIA.va, (f, t) => tron(mauVa[k].tam, mauVong(mauVa[k].vong, [0, 0, 1, 1], Math.cos(t), Math.sin(t)), f), false),
  );
  let lastNhin = '';
  const nhin = (gx: number, gy: number, to: number, khep = 0): void => {
    const key = `${gx.toFixed(3)},${gy.toFixed(3)},${to.toFixed(2)},${Math.min(1, khep).toFixed(2)}`;
    if (key === lastNhin) return;
    lastNhin = key;
    cons.forEach((c, k) => {
      const p = viTriNguoi(c, gx, gy, to, khep);
      const o = k * DINH_NGUOI + dinhDia(DIA.va);
      // con ngươi: giữa đậm, mép hoà nhẹ về màu vá (mống) — viền không gắt
      const mep = c.kieu === 'mong' ? tron(mauVa[k].nguoi, mauVa[k].tam, 0.3) : mauVa[k].nguoi;
      dia(k, o, [p.c[0], p.c[1], p.r[0], p.r[1]], LOP.nguoi, DIA.nguoi, (f) => (f < 1 ? mauVa[k].nguoi : mep), true);
      p.dom.forEach((d, j) => dia(k, o + dinhDia(DIA.nguoi) + j * dinhDia(DIA.dom), d, LOP.dom, DIA.dom, () => TRANG, true));
    });
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
  };
  nhin(0, 0, 0);
  const tb = (f: (x: (typeof khung)[number]) => THREE.Vector3): THREE.Vector3 => f(khung[0]).clone().add(f(khung[1])).multiplyScalar(0.5);
  return {
    ...mi,
    nguoi: { nhin, truc: { p: tb((x) => x.p), u: tb((x) => x.u).normalize(), v: tb((x) => x.v).normalize(), n: tb((x) => x.n).normalize() } },
  };
}
