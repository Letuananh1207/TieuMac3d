/**
 * Nhạc nền vùng (R-NHAC-3/4, V-352): bộ 2–3 bài CC0 mỗi cảnh (đài phát theo đồng hồ thật như R-NHAC-1 — `radioAt`) +
 * âm lượng đích khi nhường trà lâu / đàn tranh / ngâm bia / trò chơi / màn che. Thuần — `nhacVung.ts` ở gốc phát + ghép.
 * Nguồn, giấy phép từng file: `web/src/nhac/LICENSES.md`; nghe thử / đổi bài: `design/am/nhac-vung-nghe.md`.
 */
import type { Track } from './music';

/** Âm lượng máy khi "đầy" (R-NHAC-3) — thấp hơn nhạc trò chơi (R-TRO-18, 0,35). */
export const NHAC_VUNG_VOL = 0.3;
/** Đang ngâm bia: nhạc vùng còn chừng này (R-NHAC-4). */
export const NHAC_VUNG_HA_NGAM = 1 / 3;

const bai = (ten: string, seconds: number, title: string): Track => ({ file: `vung/${ten}.mp3`, seconds, title });

const TRAN = [bai('tong-mon-1', 110, 'Orient Peace Valley — Tozan'), bai('tong-mon-2', 110, 'Tyhosi Sparrow — Tozan')];
const LANG = [bai('lang-que-1', 110, 'RpJian — Tozan'), bai('lang-que-2', 105.6, 'Bluebonnet — Kistol')];
const TRUC = [bai('rung-truc-1', 100.3, 'Asianoriental1 — Tozan'), bai('rung-truc-2', 110, 'Lapsy Koto — Tozan')];
const BIEN = [bai('bong-lai-1', 101.7, 'Underwater Theme II — Cleyton Kauffman'), bai('bong-lai-2', 110, 'Underwater — Cleyton Kauffman')];
const CHO = [bai('giang-nam-1', 98.9, 'Tyhosi Asian Sparrow 4 Kimono Market Zone — Tozan'), bai('giang-nam-2', 110, 'Asianoriental2 — Tozan')];

/** Mã cảnh → bộ bài. Vùng phụ: 1 bài riêng + 1 bài mượn bộ gần nhất (R-NHAC-3). */
export const NHAC_VUNG_BO: Readonly<Record<string, readonly Track[]>> = {
  'tong-mon': TRAN,
  'lang-que': LANG,
  'rung-truc': TRUC,
  'bong-lai': BIEN,
  'giang-nam': CHO,
  'tu-cam-thanh': [bai('tu-cam-thanh-1', 110, 'Meadow Thoughts — Écrivain'), TRUC[1]],
  'truong-thanh': [bai('truong-thanh-1', 110, 'Orient 5 — Tozan'), TRUC[0]],
  'to-lua': [bai('to-lua-1', 61, 'Desert Loop — iamoneabe'), CHO[1]],
};

/** Cảnh dùng chung bộ của cảnh khác: khu Nhà của ta → Thôn Hạnh Hoa (R-NHAC-3). */
const DUNG_CHUNG: Readonly<Record<string, string>> = { 'nha-ta': 'lang-que', 'nha-ta-trong': 'lang-que', 'nong-trai': 'lang-que' };

/** Bộ nhạc của cảnh [sceneId]; cảnh lạ → bộ Khởi Nguyên Trấn. */
export function boNhacVung(sceneId: string): readonly Track[] {
  return NHAC_VUNG_BO[sceneId] ?? NHAC_VUNG_BO[DUNG_CHUNG[sceneId] ?? ''] ?? TRAN;
}

export interface NhacVungCanh {
  /** màn che (bài học / ôn / bảng / sách / lớp học), màn tải, đang đổi vùng */
  che: boolean;
  /** đang mở trò chơi 2D / ngồi bàn cờ / Đàn cầm */
  tro: boolean;
  /** mức nhạc / tiếng tại chỗ đang nghe (0..1): lớn hơn giữa trà lâu (R-NHAC-1) và đàn tranh (R-AM-2) */
  nhuong: number;
  /** đang ngâm bia (R-AM-8) */
  ngam: boolean;
}

/** Âm lượng đích tương đối 0..1 (nhân `NHAC_VUNG_VOL` ra âm lượng máy) — R-NHAC-3/4. */
export function nhacVungDich(c: NhacVungCanh): number {
  if (c.che || c.tro) return 0;
  const v = 1 - Math.min(1, Math.max(0, c.nhuong));
  return c.ngam ? v * NHAC_VUNG_HA_NGAM : v;
}
