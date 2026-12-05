/**
 * Tầm phản ứng của NPC với người chơi — **một chỗ chung** cho mọi kiểu NPC (xương chuẩn `npcDung.ts`, model tĩnh Long Cung
 * `npcSong.ts`, khối `npc.ts`, NPC đi `npcDi.ts`, quay đầu `dongTac.ts`) — R-NPC-1, R-NPC-10, R-NPC-12, R-NPC-15 (V-339,
 * người dùng 2026-12-06: "phải lại rất gần thì NPC mới quay về phía tôi"). Thuần — test `tamNhin.test.ts`.
 */

/** Tầm (m): `liec` đầu + mắt bắt đầu nhìn theo; `quay` quay cả thân; `quayVe` quay về hướng đặc tả; `noi` nút "Nói chuyện" (R-NPC-2). */
export const TAM_NHIN = { liec: 8, quay: 5, quayVe: 6, noi: 2.5 } as const;

/** Trễ ra khỏi tầm liếc (m) — khỏi giật mắt / đầu ở mép tầm. */
export const LIEC_TRE = 1;

/** Có liếc (đầu + mắt nhìn theo) người chơi không: đang liếc → giữ tới khi xa từ `liec + LIEC_TRE`; chưa → khi gần dưới `liec`. */
export function coLiec(dangLiec: boolean, d: number, dangNoi = false): boolean {
  if (dangNoi) return true;
  return d < (dangLiec ? TAM_NHIN.liec + LIEC_TRE : TAM_NHIN.liec);
}

/** Góc cúi tối đa (rad, 25°) / ngẩng tối đa (rad, 15°) khi nhìn người chơi thấp / cao hơn. */
export const CUI_MAX = (25 * Math.PI) / 180;
export const NGANG_MAX = (15 * Math.PI) / 180;

/**
 * Góc cúi đầu (rad, dương = cúi xuống) để nhìn đầu người chơi: `atan(chênh cao / khoảng cách ngang)` — [dauNpc] cao mắt NPC,
 * [dauNguoi] cao mắt người chơi (m, toạ độ thế giới), [d] khoảng cách ngang (m). Kẹp −15° … 25°. Thuần.
 */
export function gocCui(dauNpc: number, dauNguoi: number, d: number): number {
  const g = Math.atan2(dauNpc - dauNguoi, Math.max(0.3, d));
  return Math.max(-NGANG_MAX, Math.min(CUI_MAX, g));
}

/** Cao mắt so với chân, theo phần chiều cao model (mắt các model chibi / Tripo ≈ 0,74 cao — đo `mat.json`). */
export const MAT_TREN_CAO = 0.74;
/** Cao mắt người chơi trên chân (m) — nhân vật chính cao 2,1. */
export const MAT_NGUOI_CHOI = MAT_TREN_CAO * 2.1;
