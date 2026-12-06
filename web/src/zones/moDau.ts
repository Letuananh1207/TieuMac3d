/**
 * Mở đầu người chơi mới ở Thôn Hạnh Hoa (R-LANG-3/4, V-335): dấu **đã mở đầu**, chọn cảnh lúc vào. **Bản chép** của
 * `app/lib/journey/mo_dau.dart` (Dart là nguồn thật khi có Flutter — `getProgress.intro` / `setIntro`); chạy ở ví thử khi không có
 * Flutter (R-TIEN-7). **Đổi luật → sửa cả hai**, test cùng ví dụ sổ `LANG.md`. Thuần — không DOM, không three.
 */
import type { Gender } from './gioiTinh';
import { LOI_MO_DAU } from './langThoai';
import { xungHo } from './xungHo';

/** Mã cảnh làng (đặc tả `design/scene/lang-que.json` — chờ concept). */
export const LANG_QUE = 'lang-que';
/** Cảnh tỉnh dậy của người chơi mới: gian trong nhà mình (R-LANG-3). */
export const CANH_TINH_DAY = 'nha-ta-trong';

/** Đã mở đầu chưa (R-LANG-4): đã lưu `true` / `false` → giữ; chưa có mà đã có dữ liệu → `true`; máy mới → `false`. */
export function pickIntro(saved: unknown, hasOldData: boolean): boolean {
  return typeof saved === 'boolean' ? saved : hasOldData;
}

/** Đọc `getProgress.intro`: Flutter bản cũ không gửi / giá trị lạ → `true` (không ép người cũ vào mở đầu). */
export function parseIntro(v: Record<string, unknown>): boolean {
  return typeof v.intro === 'boolean' ? v.intro : true;
}

/** Câu trả lời `setIntro`: `{ok: true, intro: true}` → `true`; khác → `null` (không ghi được). */
export function parseIntroReply(v: unknown): boolean | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  return o.ok === true && o.intro === true ? true : null;
}

/** `?mo-dau` — ép chạy mở đầu một lần để thử (không lưu, R-LANG-4). */
export const moDauFromUrl = (search: string): boolean => new URLSearchParams(search).has('mo-dau');

/**
 * Cảnh vào lúc mở app (R-LANG-3): URL đã chọn cảnh (`?vung=`) → theo URL (`null`); chưa mở đầu (hoặc `?mo-dau`) **và làng đã có cảnh**
 * → gian trong nhà mình; còn lại → `null` (như hiện nay — Khởi Nguyên Trấn).
 */
export function canhLucVao(search: string, intro: boolean, langCoCanh: boolean): string | null {
  if (new URLSearchParams(search).has('vung')) return null;
  return langCoCanh && (!intro || moDauFromUrl(search)) ? CANH_TINH_DAY : null;
}

/* ---------- lời mở đầu + Trưởng làng chờ ngoài ngõ (R-LANG-3, ngoại lệ R-NPC-2 — thiết kế 2026-12-06.6) ---------- */

/** Mã NPC Trưởng làng (đặc tả `lang-que.json`). */
export const TRUONG_LANG = 'truong-lang';
/** Cảnh sân nhà mình: cổng ngõ ở đây dẫn ra làng. */
export const CANH_SAN_NHA = 'nha-ta';
/** Tới gần Trưởng làng dưới này (m) → tự mở lời giới thiệu. */
export const TU_MO_M = 3;
/** Trưởng làng chờ trước chỗ người chơi bước ra cổng ngõ (m theo hướng nhìn) + lệch sang phải (m, khỏi chắn giữa đường). */
const CHO_TRUOC_M = 3.6;
const CHO_LECH_M = 0.9;

/** Đang mở đầu (R-LANG-3): chưa ghi **đã mở đầu**, hoặc `?mo-dau` ép thử. */
export const moDauCho = (intro: boolean, search: string): boolean => !intro || moDauFromUrl(search);

/** Các trang lời Trưởng làng đã thay cách gọi theo giới (R-NPC-11 — "Công tử" / "Tiểu thư"). */
export const trangMoDau = (g: Gender): string[] => LOI_MO_DAU.map((t) => xungHo(t, g));

export type NutTrang = 'tiep' | 'bo-qua' | 'len-duong';

/** Nút của trang [i] / [tong] (ngoại lệ R-NPC-2): còn trang → "Tiếp" + "Bỏ qua"; trang cuối → chỉ "Lên đường". */
export const nutTrang = (i: number, tong: number): NutTrang[] => (i >= tong - 1 ? ['len-duong'] : ['tiep', 'bo-qua']);

/** Trang sau "Tiếp"; `null` = đã hết (trang cuối "Lên đường"). */
export const sauTiep = (i: number, tong: number): number | null => (i + 1 < tong ? i + 1 : null);

/** Kết thúc lời mở đầu — đọc hết hay "Bỏ qua" như nhau (R-LANG-3, người dùng chốt 2026-12-06). */
export function ketThucMoDau(cach: 'het' | 'bo-qua'): { ghiDaMoDau: true; theViecDau: true; chiCongLang: true } {
  void cach;
  return { ghiDaMoDau: true, theViecDau: true, chiCongLang: true };
}

interface NpcCho {
  id: string;
  x: number;
  z: number;
  rotY?: number;
}
interface CongCho {
  scene: string;
  arrive?: { at: [number, number]; rotY: number };
}

/**
 * NPC làng khi đang mở đầu: Trưởng làng dời ra **ngay ngoài cổng ngõ** — trước chỗ người chơi bước ra từ sân nhà (cổng sang `nha-ta`,
 * `arrive` + hướng nhìn), lệch phải một chút, quay mặt về cổng. Không có cổng ngõ → như cũ. Trả mảng mới, không sửa đặc tả.
 */
export function choTruongLang<T extends NpcCho>(npcs: readonly T[], portals: readonly CongCho[]): T[] {
  const ra = portals.find((p) => p.scene === CANH_SAN_NHA)?.arrive;
  if (!ra) return [...npcs];
  const a = (ra.rotY * Math.PI) / 180;
  const [fx, fz] = [Math.sin(a), Math.cos(a)];
  const x = ra.at[0] + fx * CHO_TRUOC_M - fz * CHO_LECH_M;
  const z = ra.at[1] + fz * CHO_TRUOC_M + fx * CHO_LECH_M;
  const r = (v: number): number => Math.round(v * 100) / 100;
  return npcs.map((n) => (n.id === TRUONG_LANG ? { ...n, x: r(x), z: r(z), rotY: (ra.rotY + 180) % 360 } : n));
}
