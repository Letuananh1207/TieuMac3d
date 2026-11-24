/**
 * Câu cá — Câu Cá Mang Chữ (R-TRO-6, V-262): cá bơi ngang theo 3 làn trong khung 844 × 390 (V-268: làn nước sâu dưới mặt biển
 * như ảnh mẫu `TroCungNgoc-cau-ca-v2-ngang.png` thu nửa — thuyền Tiểu Mặc trên mặt nước, cá nhỏ hơn), tốc độ theo màn, chạm trúng cá
 * nào. Thuần (vị trí là hàm của thời gian), không DOM.
 */

/** Khung thiết kế (điểm ảnh CSS của ảnh mẫu ngang). */
export const KHUNG_W = 844;
export const KHUNG_H = 390;

/** Tâm y của 3 làn nước sâu (mặt nước y ≈ 122, thuyền trên mặt nước tới y 141). */
export const LAN_Y = [196, 266, 336] as const;

/** Vùng chạm quanh cá (rộng hơn hình cá ~118 × 64 cho ngón tay). */
export const CA_W = 128;
export const CA_H = 72;

/** Cá bơi qua lại giữa hai mép (luôn thấy đủ cá): tâm cá trong [X_MIN, X_MAX], chạm mép thì quay đầu. */
export const X_MIN = CA_W / 2 + 10;
export const X_MAX = KHUNG_W - X_MIN;
const L = X_MAX - X_MIN;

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
 * Xếp [so] cá cho một câu: mỗi làn ít nhất một cá (4 cá → một làn hai cá, ngược pha — gặp nhau giữa làn), hướng xen kẽ
 * theo làn, chỗ bắt đầu ngẫu nhiên.
 */
export function xepCa(so: number, man: number, rand: () => number): CaBoi[] {
  const daoLan = rand() < 0.5 ? 1 : -1;
  const lanCua = (i: number) => (i < LAN_Y.length ? i : Math.floor(rand() * LAN_Y.length));
  const lans = Array.from({ length: so }, (_, i) => lanCua(i));
  const theoLan = new Map<number, { goc: number; toc: number; thu: number }>();
  const base = tocDoCa(man);
  return lans.map((lan, i) => {
    let l = theoLan.get(lan);
    if (!l) theoLan.set(lan, (l = { goc: rand() * L, toc: base * (0.9 + rand() * 0.2), thu: 0 }));
    const huong = ((lan % 2 === 0 ? 1 : -1) * daoLan) as 1 | -1;
    const x0 = l.goc + l.thu * L; // cá thứ hai cùng làn: ngược pha nửa vòng
    l.thu++;
    return { phuongAn: i, lan, x0, huong, toc: l.toc, kieu: (i + lan) % 3 };
  });
}

/** Tâm + hướng bơi của cá [c] lúc [t] giây (qua lại giữa X_MIN … X_MAX). */
export function viTriCa(c: CaBoi, t: number): { x: number; y: number; huong: 1 | -1 } {
  const u = (((c.x0 + c.toc * t) % (2 * L)) + 2 * L) % (2 * L);
  const di = u < L ? 1 : -1;
  const d = u < L ? u : 2 * L - u;
  const huong = (di * c.huong) as 1 | -1;
  return { x: c.huong === 1 ? X_MIN + d : X_MAX - d, y: LAN_Y[c.lan] + Math.sin(t * 1.6 + c.x0) * 3, huong };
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
