/**
 * Cử động NPC thế khối (R-NPC-15, V-276 đợt 3 — Măng bà bà `truc-ong`, chủ trò Long Cung khối dự phòng `npcLongCung.ts`): khối
 * gộp một lưới nên chỉ nghiêng / nhún **cả khối** — lắc lư + gật gù nhẹ liên tục (≤ `KHOI_NEN` rad), 2 động tác rảnh khối
 * (`RANH_KHOI`, lịch `LichRanh` 4–9 s), gật một nhịp khi sang câu thoại. Quay cả khối nhìn người chơi và nhún khi mở thoại dùng
 * chung hàm của Long Cung (`npcSong.ts`). Không mắt. Thuần — test `khoiCuDong.test.ts`.
 */
import type { KieuRanh } from './cuChi';
import type { Ranh } from './npcCuDong';

/** Biên độ cử động nền (rad) — lắc lư / gật gù luôn chạy. */
export const KHOI_NEN = 0.05;
/** Biên độ tối đa cộng dồn (rad) — kẹp cuối (khối nghiêng quá trông như sắp đổ). */
export const KHOI_MAX = 0.14;

/** Góc nghiêng của khối: `x` dương = cúi ra trước, `z` dương = nghiêng sang phải (khung hướng mặt của NPC). */
export interface GocKhoi {
  x: number;
  z: number;
}

/** Động tác rảnh khối: tên → góc theo độ `k` 0…1, phía `ben` ±1, giây `t`. */
export const RANH_KHOI: Readonly<Record<string, (k: number, ben: number, t: number) => GocKhoi>> = {
  'nghieng-than': (k, ben) => ({ x: 0.02 * k, z: 0.1 * ben * k }),
  'cui-gat': (k, _ben, t) => ({ x: (0.07 + 0.04 * Math.sin(t * 4.5)) * k, z: 0 }),
};

/** Lịch rảnh mặc định của khối (NPC có mục `CU_CHI` dành cho model — Long Cung — dùng bộ này khi thế khối). */
export const RANH_KHOI_MAC_DINH: readonly KieuRanh[] = [
  { ten: 'nghieng-than', dai: 2.6 },
  { ten: 'cui-gat', dai: 2.4 },
];

/** Bộ động tác khối của mục [ranh]: giữ kiểu có trong `RANH_KHOI`; không còn kiểu nào → mặc định. */
export const ranhKhoi = (ranh: readonly KieuRanh[]): readonly KieuRanh[] => {
  const co = ranh.filter((k) => k.ten in RANH_KHOI);
  return co.length ? co : RANH_KHOI_MAC_DINH;
};

const kep = (v: number): number => Math.max(-KHOI_MAX, Math.min(KHOI_MAX, v));

/**
 * Góc khối lúc [t] (s, đã lệch pha): nền lắc lư + gật gù, cộng động tác rảnh [r] (lặng dần theo [noi] 0…1 đang nói), cộng gật
 * [gat] 0…1. [im] = NPC trang trí: nền nửa biên độ, không rảnh. Thuần.
 */
export function gocKhoi(t: number, r: Ranh, noi: number, gat: number, im = false): GocKhoi {
  const a = im ? 0.5 : 1;
  let x = a * (0.4 * KHOI_NEN * Math.sin(t * 1.3 + 0.7) + 0.2 * KHOI_NEN);
  let z = a * KHOI_NEN * Math.sin(t * 0.9) * 0.8;
  const f = !im && r.ten ? RANH_KHOI[r.ten] : undefined;
  if (f) {
    const g = f(r.k * (1 - noi), r.ben, t);
    x += g.x;
    z += g.z;
  }
  x += 0.08 * gat;
  return { x: kep(x), z: kep(z) };
}
