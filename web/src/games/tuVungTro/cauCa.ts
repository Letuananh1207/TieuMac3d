/**
 * Câu cá — Câu Cá Mang Chữ (R-TRO-6, V-262): cá bơi ngang theo 3 làn trong khung 844 × 390 (toạ độ như ảnh mẫu
 * `TroCungNgoc-cau-ca-ngang.png` thu nửa), tốc độ theo màn, chạm trúng cá nào. Thuần (vị trí là hàm của thời gian), không DOM.
 */

/** Khung thiết kế (điểm ảnh CSS của ảnh mẫu ngang). */
export const KHUNG_W = 844;
export const KHUNG_H = 390;

/** Tâm y của 3 làn nước (như 3 cá trong ảnh mẫu). */
export const LAN_Y = [149, 221, 300] as const;

/** Cỡ cá (thân, không kể vây) để chạm. */
export const CA_W = 160;
export const CA_H = 92;

/** Cá đi ra khỏi mép bao xa thì quay lại từ mép bên kia. */
const LE = 110;
const VONG = KHUNG_W + 2 * LE;

/** Tốc độ cá (px khung / giây) ở màn [man]: chậm ở màn 1, tăng đều tới màn 60 rồi giữ (R-TRO-6). */
export function tocDoCa(man: number): number {
  const m = Math.min(60, Math.max(1, man));
  return 38 + ((m - 1) * (92 - 38)) / 59;
}

/** Một cá đang bơi: mang phương án [phuongAn], ở làn [lan], lúc t = 0 tâm ở [x0], đi về [huong] (1 = sang phải). */
export interface CaBoi {
  phuongAn: number;
  lan: number;
  x0: number;
  huong: 1 | -1;
  toc: number;
  /** kiểu hình 0…2 (ca-1 / ca-2 / ca-3) */
  kieu: number;
}

/**
 * Xếp [so] cá cho một câu: mỗi làn ít nhất một cá (4 cá → một làn hai cá, cách nhau nửa vòng), hướng xen kẽ theo làn,
 * chỗ bắt đầu ngẫu nhiên nhưng trong khung.
 */
export function xepCa(so: number, man: number, rand: () => number): CaBoi[] {
  const lans: number[] = [];
  for (let i = 0; i < so; i++) lans.push(i < LAN_Y.length ? i : Math.floor(rand() * LAN_Y.length));
  const daoLan = rand() < 0.5 ? 1 : -1;
  const toc = tocDoCa(man);
  const daCo = new Map<number, number>();
  return lans.map((lan, i) => {
    const thu = daCo.get(lan) ?? 0;
    daCo.set(lan, thu + 1);
    const huong = ((lan % 2 === 0 ? 1 : -1) * daoLan) as 1 | -1;
    const goc = 120 + rand() * (KHUNG_W - 240);
    return { phuongAn: i, lan, x0: goc + thu * (VONG / 2), huong, toc: toc * (0.9 + rand() * 0.2), kieu: (i + lan) % 3 };
  });
}

/** Đưa x về trong vòng [−LE, KHUNG_W + LE). */
const vong = (x: number): number => ((((x + LE) % VONG) + VONG) % VONG) - LE;

/** Tâm cá [c] lúc [t] giây. */
export function viTriCa(c: CaBoi, t: number): { x: number; y: number } {
  return { x: vong(c.x0 + c.huong * c.toc * t), y: LAN_Y[c.lan] + Math.sin(t * 1.6 + c.x0) * 3 };
}

/** Cá nào (chỉ số trong [ca]) ở điểm chạm (x, y) lúc [t]; bỏ cá trong [bo]; trúng nhiều → cá gần tâm nhất. */
export function caTaiDiem(ca: readonly CaBoi[], t: number, x: number, y: number, bo: ReadonlySet<number> = new Set()): number | null {
  let best: number | null = null;
  let bestD = 1;
  ca.forEach((c, i) => {
    if (bo.has(c.phuongAn)) return;
    const p = viTriCa(c, t);
    const d = ((x - p.x) / (CA_W / 2)) ** 2 + ((y - p.y) / (CA_H / 2)) ** 2;
    if (d <= bestD) {
      bestD = d;
      best = i;
    }
  });
  return best;
}
