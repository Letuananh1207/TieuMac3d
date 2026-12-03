/**
 * Lão Canh đi tuần (V-292, R-NPC-7): phần dáng riêng cộng lên dáng đi `DongTac` (tính cách `gia`). Model (`go-mo.glb`, ảnh
 * `design/models/anh/go-mo-truoc.png`): **tay phải cầm mõ ống** (nâu, có khe), **tay trái cầm dùi** (gỗ vàng). Tay mõ đánh
 * ngược pha chân như thường, tay dùi đung đưa ít (giữ dùi hơi trước bụng); **mỗi `buocMoiTieng` bước gõ mõ một cái** theo
 * nhịp chân: tay mõ đưa lên trước bụng, dùi nhấc lên rồi bổ xuống có lực đúng lúc chân chạm đất, nảy nhẹ rồi thả
 * về; hông lắc nhẹ sang chân trụ, đầu gật nhẹ mỗi bước. Mỗi cú gõ khi đi kêu một tiếng "cốc" nhỏ, chỉ nghe khi gần (V-300 —
 * đếm bằng `soTiengGoDi`, âm lượng `zones/moGo.ts` `goDiVolume`). Thuần. Quy ước góc
 * như `dongTac.ts` (tay `x` âm = ra trước; tay trái `z` âm = khép vào thân, tay phải ngược dấu; đầu `x` dương = cúi).
 */
import type { Pose, Tinh } from './dongTac';

export const GO_MO_DI = {
  /** gõ một tiếng mỗi chừng này bước (một bước = π rad pha) */
  buocMoiTieng: 4,
  /** phần vung tay giữ lại ở tay cầm dùi (tay mõ vung đủ) */
  duiVung: 0.35,
  /** tay dùi đưa ra trước / khuỷu gập sẵn khi đi (rad) */
  duiTruoc: 0.18,
  duiKhuyu: 0.35,
  /** tay dùi khép nhẹ vào thân khi đi (rad) */
  khepDui: 0.15,
  /** lúc gõ hai tay gom trước bụng (tay chibi ngắn — vai cách nhau 0,65 m: phải khép sâu + xoay cẳng tay vào thì mõ và dùi
   *  mới gặp nhau): cánh tay ra trước, khép, khuỷu gập, cẳng tay xoay vào (rad) */
  dua: 0.5,
  khep: 0.9,
  cang: 0.8,
  xoay: 0.6,
  /** nhấc dùi thêm trước cú gõ (rad) — bàn tay vẫn thấp hơn cổ (tay áo không giơ cao) */
  nhacTay: 0.35,
  nhacKhuyu: 0.5,
  /** cúi nhẹ theo cú gõ (rad, ngực / đầu) */
  cuiGo: 0.05,
  /** lắc hông sang chân trụ, gật đầu mỗi bước (rad) */
  lacHong: 0.05,
  gatDau: 0.06,
};

const muot = (x: number): number => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

/** Một nhịp gõ theo pha bước [phase] (rad): `nhac` 0…1 dùi nhấc, `mo` 0…1 tay mõ đưa lên, `luc` 0…1 lực lúc chạm (gật theo). */
export function nhipGoDi(phase: number): { nhac: number; mo: number; luc: number } {
  const n = GO_MO_DI.buocMoiTieng;
  // số bước trong chu kỳ gõ, tính từ lúc chân chạm đất (pha π/2 — chân dang rộng nhất); chạm mõ ở u = 0 (= n)
  const u = ((((phase - Math.PI / 2) / Math.PI) % n) + n) % n;
  // nhấc dần từ bước n−1 tới n−0,2, rồi bổ xuống nhanh (0,2 bước) chạm ở u = n; sau chạm nảy nhẹ rồi thả
  let nhac = 0;
  if (u >= n - 1 && u < n - 0.2) nhac = muot((u - (n - 1)) / 0.8);
  else if (u >= n - 0.2) nhac = 1 - ((u - (n - 0.2)) / 0.2) ** 2;
  else if (u < 0.5) nhac = 0.18 * Math.sin((Math.PI * u) / 0.5);
  const mo = u >= n - 1.2 ? muot((u - (n - 1.2)) / 0.4) : 1 - muot(u / 0.7);
  const luc = u < 0.35 ? 1 - u / 0.35 : 0;
  return { nhac, mo, luc };
}

/** Số cú gõ (dùi chạm mõ — `nhipGoDi` u = 0) khi pha bước đi từ [a] tới [b] (rad, b ≥ a) — để phát tiếng gõ nhỏ khi đi (V-300). */
export function soTiengGoDi(a: number, b: number): number {
  if (!(b > a)) return 0;
  const k = GO_MO_DI.buocMoiTieng * Math.PI;
  return Math.floor((b - Math.PI / 2) / k) - Math.floor((a - Math.PI / 2) / k);
}

/** Cộng dáng đi tuần của Lão Canh vào [pose] (đã dựng bởi `DongTac` với tính cách [t]); [m] = cường độ bước 0…1. */
export function tronGoMoDi(pose: Pose, phase: number, m: number, t: Tinh): void {
  if (!(m > 0)) return;
  const g = GO_MO_DI;
  const j = pose.j;
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  const { nhac, mo, luc } = nhipGoDi(phase);
  const vung = t.vungTay * m * s; // DongTac: armL x = −tayTruoc − vung, armR x = −tayTruoc + vung
  const di = 1 - mo;
  // tay trái (dùi): đi — bỏ phần lớn vung, giữ dùi trước bụng; gõ — gom vào giữa, nhấc rồi bổ
  j.armL[0] += vung * (1 - g.duiVung * di) - (g.duiTruoc * di + g.dua * mo + g.nhacTay * nhac) * m;
  j.armL[2] += -(g.khepDui * di + g.khep * mo) * m;
  j.foreL[0] += -(g.duiKhuyu * di + g.cang * mo + g.nhacKhuyu * nhac) * m;
  j.foreL[1] += g.xoay * mo * m;
  // tay phải (mõ): đi — vung ngược pha chân như thường; gõ — thôi vung, đưa mõ vào giữa trước bụng đón dùi
  j.armR[0] += -vung * mo - g.dua * mo * m;
  j.armR[2] += g.khep * mo * m;
  j.foreR[0] += -g.cang * mo * m;
  j.foreR[1] += -g.xoay * mo * m;
  // hông lắc sang chân trụ, lưng bù lại; đầu gật mỗi lần chân chạm đất (chân dang rộng nhất — |cos| nhỏ) + theo cú gõ
  j.hips[2] += g.lacHong * s * m;
  j.spine[2] += -0.6 * g.lacHong * s * m;
  j.chest[0] += g.cuiGo * luc * m;
  j.head[0] += (g.gatDau * (1 - Math.abs(c)) ** 2 + g.cuiGo * luc) * m;
}
