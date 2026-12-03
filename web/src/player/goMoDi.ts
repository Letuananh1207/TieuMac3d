/**
 * Lão Canh đi tuần + gõ mõ (V-292 → V-302, R-NPC-7 / R-NPC-8): phần dáng riêng cộng lên dáng đi `DongTac` (tính cách
 * `tuan-canh`). Model (`go-mo.glb`, ảnh `design/models/anh/go-mo-truoc.png`): **tay phải cầm mõ ống**, **tay trái cầm dùi**.
 * Theo hồ sơ `docs/tham_khao/go-mo-tuan-canh.md` (người tuần canh thật): hai tay **giữ mõ + dùi trước bụng** suốt lúc đi (tay
 * cầm đồ không vung), dùi lơ lửng trên mõ; **mỗi 6 bước gõ một cặp "cốc — cốc"** bằng **cổ tay + cẳng tay** (không vung cả
 * cánh tay): nhấc dùi, bổ nhanh chạm mõ, nảy lên nửa chừng, chạm tiếng thứ hai, rồi về nghỉ; tay mõ đưa lên đón, đầu hơi
 * ngẩng như rao; **khựng bước** quanh cú gõ (`tocGoDi` — nơi ghép đưa vào `RouteWalker`, bù lại giữa hai lần gõ nên vẫn đúng
 * giờ). Gõ đầu giờ (R-NPC-8) dùng cùng động tác tay (`tayGo`). Mỗi cú chạm kêu một tiếng "cốc" nhỏ (V-300 — `soTiengGoDi`).
 * Thuần. Quy ước góc như `dongTac.ts` (tay `x` âm = ra trước; tay trái `z` âm = khép vào thân, tay phải ngược dấu).
 */
import type { Euler3, Pose } from './dongTac';

/** góc một tay: vai, khuỷu [x, y] (z = 0), cổ tay */
interface Khop {
  arm: Euler3;
  fore: [number, number];
  hand: Euler3;
}

export const GO_MO_DI = {
  /** một cặp tiếng gõ mỗi chừng này bước (một bước = π rad pha) */
  buocMoiCap: 6,
  /** tiếng thứ hai sau tiếng đầu chừng này bước (≈ 0,33 s ở 1,8 bước/s) */
  tiengHai: 0.6,
  /** tư thế cầm (V-305 — giải bằng số đo lưới mõ / dùi gắn trong tay của `go-mo.glb`, test `goMoDi.test.ts`): góc tuyệt đối
   *  vai [x, y, z], khuỷu [x, y], cổ tay [x, y, z] (rad). Tay mõ (phải) đưa **mõ chéo trước ngực** (đầu mõ chếch ra trước bên
   *  trái, cao ngang ngực — lộ rõ, không bị tay dùi che); tay dùi (trái) có ba tư thế: `cham` đầu dùi chạm giữa nửa ngoài thân
   *  mõ (từ trên xuống), `cho` dùi ngang cách mõ ≈ 13 cm, `nhac` dùi chếch lên ≈ 30–45° (V-305 — chỉnh theo ảnh Canvas 3D: bản giải số cũ
   *  ngửa cổ tay −0,22 đưa dùi gần thẳng đứng sát râu, nay 0,4 quãng `cho` → bản cũ), khuỷu ra ngoài — vai gần như yên */
  mo: { arm: [-1.812, 0.005, 0.959], fore: [-0.97, -2.008], hand: [-1.336, -1.297, 1.454] } as Khop,
  dui: {
    cham: { arm: [-1.298, 0.15, -0.85], fore: [-2.142, 1.658], hand: [1.252, 1.181, -0.916] } as Khop,
    cho: { arm: [-1.338, 0.145, -0.85], fore: [-2.356, 1.919], hand: [0.488, 0.831, -0.469] } as Khop,
    nhac: { arm: [-1.338, 0.163, -0.832], fore: [-2.322, 1.988], hand: [0.204, 0.781, -0.669] } as Khop,
  },
  /** dùi lúc chờ: `nhac` ở tư thế `cho` (0 chạm mõ … `duiNghi` chờ … 1 nhấc cao) */
  duiNghi: 0.3,
  /** tay mõ hạ chừng này khi không đón (rad ở vai — `mo` là lúc đón, đúng khung chạm) */
  moDon: 0.1,
  /** đầu ngẩng lúc gõ (như rao — rad) */
  ngangDau: 0.1,
  /** hông lắc sang chân trụ, gật đầu mỗi bước (rad) — nhỏ: người già thân trôi đều */
  lacHong: 0.05,
  gatDau: 0.025,
  /** tay cầm (mõ / dùi) đung đưa rất ít theo bước (rad ở vai) */
  dungDua: 0.035,
  /** khựng bước quanh cú gõ: độ sâu, nửa bề rộng (bước), tâm (bước sau tiếng đầu) — tốc độ thấp nhất ≈ 1 / (1 + 0,85 · sâu) */
  khungSau: 0.8,
  khungRong: 0.9,
  khungTam: 0.3,
};

const muot = (x: number): number => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

/** Số bước kể từ tiếng gõ đầu của cặp (0 … `buocMoiCap`), theo pha bước [phase]: tiếng đầu lúc chân chạm đất (pha π/2). */
function buocTuGo(phase: number): number {
  const n = GO_MO_DI.buocMoiCap;
  return ((((phase - Math.PI / 2) / Math.PI) % n) + n) % n;
}

/**
 * Một nhịp gõ theo pha bước [phase] (rad): `nhac` 0 (dùi chạm mõ) … 1 (nhấc cao), nghỉ = `duiNghi`; `don` 0…1 tay mõ đưa
 * lên đón + đầu ngẩng; `luc` 0…1 lực lúc chạm (1 = đúng khung chạm, tắt dần).
 */
export function nhipGoDi(phase: number): { nhac: number; don: number; luc: number } {
  const g = GO_MO_DI;
  const n = g.buocMoiCap;
  const h2 = g.tiengHai;
  const r = g.duiNghi;
  const u = buocTuGo(phase);
  let nhac = r;
  if (u >= n - 0.9 && u < n - 0.12) nhac = r + (1 - r) * muot((u - (n - 0.9)) / 0.78); // nhấc (cổ tay bẻ lên)
  else if (u >= n - 0.12) nhac = 1 - ((u - (n - 0.12)) / 0.12) ** 2; // bổ xuống nhanh, chạm ở u = n (= 0)
  else if (u < h2) nhac = 0.5 * Math.sin((Math.PI * u) / h2); // nảy lên nửa chừng rồi chạm tiếng hai
  else if (u < h2 + 0.6) nhac = r * muot((u - h2) / 0.6); // nảy nhẹ về chỗ nghỉ
  const don = u >= n - 0.9 ? muot((u - (n - 0.9)) / 0.5) : 1 - muot((u - h2 - 0.3) / 0.7);
  const luc = Math.max(u < 0.3 ? 1 - u / 0.3 : 0, u >= h2 && u < h2 + 0.3 ? 1 - (u - h2) / 0.3 : 0);
  return { nhac, don, luc };
}

/** Số cú gõ (dùi chạm mõ — tiếng đầu + tiếng hai của mỗi cặp) khi pha bước đi từ [a] tới [b] (rad, b ≥ a) — V-300. */
export function soTiengGoDi(a: number, b: number): number {
  if (!(b > a)) return 0;
  const k = GO_MO_DI.buocMoiCap * Math.PI;
  const dem = (p0: number): number => Math.floor((b - p0) / k) - Math.floor((a - p0) / k);
  return dem(Math.PI / 2) + dem(Math.PI / 2 + GO_MO_DI.tiengHai * Math.PI);
}

/**
 * Hệ số tốc độ đi theo pha bước (V-302 — khựng khi gõ): ≈ 0,6 quanh cặp tiếng gõ, nhỉnh hơn 1 chút giữa hai cặp; trung bình
 * **theo quãng** của 1 / hệ số = 1 → một vòng gõ mất đúng thời gian như đi đều (nơi ghép vẫn đúng chỗ theo giờ). Pha bước
 * tăng theo quãng nên chân không trượt khi chậm lại.
 */
export function tocGoDi(phase: number): number {
  const g = GO_MO_DI;
  const n = g.buocMoiCap;
  let d = buocTuGo(phase) - g.khungTam;
  d -= n * Math.round(d / n);
  const bu = Math.abs(d) < g.khungRong ? 0.5 * (1 + Math.cos((Math.PI * d) / g.khungRong)) : 0;
  return 1 / (1 + g.khungSau * (bu - g.khungRong / n));
}

function tron(e: Euler3, to: Euler3, w: number): void {
  for (let i = 0; i < 3; i++) e[i] += (to[i] - e[i]) * w;
}

const lerp3 = (a: readonly number[], b: readonly number[], k: number, n = 3): Euler3 => {
  const o: Euler3 = [0, 0, 0];
  for (let i = 0; i < n; i++) o[i] = a[i] + (b[i] - a[i]) * k;
  return o;
};

/** Tư thế tay dùi theo [nhac]: 0 `cham` … `duiNghi` `cho` … 1 `nhac` (nội suy từng đoạn). */
function tayDui(nhac: number): Khop {
  const { cham, cho, nhac: cao } = GO_MO_DI.dui;
  const r = GO_MO_DI.duiNghi;
  const [a, b, k] = nhac <= r ? [cham, cho, Math.max(0, nhac) / r] : [cho, cao, Math.min(1, (nhac - r) / (1 - r))];
  const fore = lerp3(a.fore, b.fore, k, 2);
  return { arm: lerp3(a.arm, b.arm, k), fore: [fore[0], fore[1]], hand: lerp3(a.hand, b.hand, k) };
}

/**
 * Tay cầm mõ + dùi (dùng chung cho đi tuần và gõ đầu giờ — R-NPC-8): tay phải đưa mõ chéo trước ngực (hạ chút khi không
 * đón — [don] 0…1), tay trái giữ dùi: [nhac] 0 đầu dùi chạm thân mõ … `duiNghi` chờ cách mõ … 1 giơ dùi chếch lên. Trộn về
 * dáng này theo [w]. [vung] = góc đung đưa nhỏ theo bước (rad, tay mõ ngược pha tay dùi).
 */
export function tayGo(pose: Pose, nhac: number, don: number, w: number, vung = 0): void {
  if (!(w > 0)) return;
  const g = GO_MO_DI;
  const j = pose.j;
  const d = tayDui(nhac);
  tron(j.armL, [d.arm[0] - vung, d.arm[1], d.arm[2]], w);
  tron(j.foreL, [d.fore[0], d.fore[1], 0], w);
  tron(j.handL, d.hand, w);
  const m = g.mo;
  tron(j.armR, [m.arm[0] + g.moDon * (1 - don) + vung, m.arm[1], m.arm[2]], w);
  tron(j.foreR, [m.fore[0], m.fore[1], 0], w);
  tron(j.handR, m.hand, w);
}

/** Cộng dáng đi tuần của Lão Canh vào [pose] (đã dựng bởi `DongTac`); [m] = cường độ bước 0…1. */
export function tronGoMoDi(pose: Pose, phase: number, m: number): void {
  if (!(m > 0)) return;
  const g = GO_MO_DI;
  const j = pose.j;
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  const { nhac, don, luc } = nhipGoDi(phase);
  tayGo(pose, nhac, don, m, g.dungDua * s * m * (1 - don));
  // hông lắc sang chân trụ, lưng bù lại; đầu gật nhẹ mỗi lần chân chạm đất; lúc gõ đầu ngẩng như rao, ngực nhấn theo cú chạm
  j.hips[2] += g.lacHong * s * m;
  j.spine[2] += -0.6 * g.lacHong * s * m;
  j.chest[0] += 0.03 * luc * m;
  j.head[0] += (g.gatDau * (1 - Math.abs(c)) ** 2 - g.ngangDau * don) * m;
}
