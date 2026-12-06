/**
 * Vòng học theo vùng (R-VONG-1…7, V-353): mỗi bài của thầy vùng = nghe giảng → trò 1 → trò 2 → thử thách 10 câu; đạt lần đầu =
 * dấu ấn + 10 Văn; Sổ tiến độ HSK. **Bản TS chép luật của `app/lib/journey/course.dart`** (vòng học: `loopStep`, `playLoopGame`,
 * `submitChallenge`) — chế độ thử trình duyệt chạy bản này (R-VONG-7); test hai phía cùng ví dụ sổ `docs/testing/quy_tac/VONG.md`
 * (`vongHoc.test.ts` ↔ `app/test/rules/vong_hoc_test.dart`). Thuần — không three, không DOM, không lưu. Chỉ nhập kiểu từ
 * `lopHoc.ts` (lopHoc nhập giá trị từ đây — tránh vòng nhập).
 */
import { baiHsk12, baiHsk12TheoMa } from './giaoTrinh/hsk12';
import type { CourseResult, KhoaLuu } from './lopHoc';

/** Hai trò của vòng học (R-TRO-20): trò 1 ghép đôi · trò 2 nghe → chữ — `loopGames` ở Dart. */
export const VONG_TRO = ['mang-gio', 'gio-truc'] as const;
export type VongTro = (typeof VONG_TRO)[number];
/** Tên trò (người dùng chốt 2026-12-06 — R-TRO-20) + đơn vị quỹ điểm (R-DIEM-1). */
export const TEN_TRO: Readonly<Record<VongTro, string>> = { 'mang-gio': 'Măng về giỏ', 'gio-truc': 'Gió qua rừng trúc' };
export const DON_VI_TRO: Readonly<Record<VongTro, string>> = { 'mang-gio': 'Măng non', 'gio-truc': 'Lá trúc' };

/** Thử thách cuối bài (R-VONG-2/3): số câu · đạt · thưởng lần đầu — `challengeSize`, `challengePass`, `challengeCoins` ở Dart. */
export const SO_CAU_THU_THACH = 10;
export const DAT_THU_THACH = 8;
export const THUONG_THU_THACH = 10;

/** Tên dấu ấn của thầy Thung Trúc (R-VONG-3, chữ Việt — R-HUD-4). */
export const TEN_DAU_AN = 'Ấn trúc';

/** Cấp [cap] học theo vòng học (có giáo trình bài — hôm nay HSK 1, 2 của thầy Thung Trúc). */
export const coVongHoc = (cap: number): boolean => baiHsk12(cap).length > 0;

/** Bài [id] thuộc vòng học (`h1-03`). */
export const laBaiVong = (id: string): boolean => !!baiHsk12TheoMa(id);

/** Bài có dấu ấn của khoá đã lưu. */
export const dauAnCua = (k: KhoaLuu): readonly string[] => k.stamps ?? [];

/** Bước của bài (R-VONG-1): `giang` chưa nghe giảng · `tro` chưa chơi đủ 2 trò · `thu-thach` · `xong` có dấu ấn. */
export type BuocBai = 'giang' | 'tro' | 'thu-thach' | 'xong';

export function buocBai(k: KhoaLuu, lessons: readonly string[], id: string): BuocBai {
  if (dauAnCua(k).includes(id)) return 'xong';
  if (!lessons.includes(id)) return 'giang';
  const g = k.played?.[id] ?? [];
  return VONG_TRO.every((t) => g.includes(t)) ? 'thu-thach' : 'tro';
}

const no = (reason: 'bad' | 'chua-den' | 'chua-xong'): CourseResult => ({ ok: false, reason });

/** Hết một ván trò [game] của bài [id] (R-VONG-1, R-TRO-20): ghi trò đã chơi (sao bao nhiêu cũng được). Chưa nghe giảng → `chua-den`. */
export function choiTro(k: KhoaLuu, lessons: readonly string[], id: string, game: string): CourseResult {
  if (!laBaiVong(id) || !(VONG_TRO as readonly string[]).includes(game)) return no('bad');
  if (!lessons.includes(id)) return no('chua-den');
  const g = k.played?.[id] ?? [];
  if (g.includes(game)) return { ok: true, khoa: k, amount: 0 };
  return { ok: true, khoa: { ...k, played: { ...(k.played ?? {}), [id]: [...g, game] } }, amount: 0 };
}

/**
 * Nộp thử thách bài [id] (R-VONG-2/3): [correct] / [total] (= 10), đạt ≥ 8. Đạt lần đầu → dấu ấn + 10 (`stamp`); đã có dấu ấn → chấm,
 * không thưởng; trượt → không đổi (làm lại ngay, không lưu từ sai — V-206). Chưa nghe giảng → `chua-den`; chưa đủ 2 trò → `chua-xong`.
 */
export function nopThuThach(k: KhoaLuu, lessons: readonly string[], a: { lesson: string; correct: number; total: number }): CourseResult {
  const { lesson, correct, total } = a;
  if (!laBaiVong(lesson) || total !== SO_CAU_THU_THACH || !Number.isInteger(correct) || correct < 0 || correct > total) return no('bad');
  const passed = correct >= DAT_THU_THACH;
  const buoc = buocBai(k, lessons, lesson);
  if (buoc === 'xong') return { ok: true, khoa: k, amount: 0, passed };
  if (buoc === 'giang') return no('chua-den');
  if (buoc === 'tro') return no('chua-xong');
  if (!passed) return { ok: true, khoa: k, amount: 0, passed: false };
  return { ok: true, khoa: { ...k, stamps: [...dauAnCua(k), lesson] }, amount: THUONG_THU_THACH, passed: true, stamp: lesson };
}

/** Sổ tiến độ một cấp (R-VONG-4). `thi` = chứng chỉ (ngày đạt + điểm) hoặc `null` chưa đạt. */
export interface SoTienDo {
  cap: number;
  /** từ của cấp đã gặp / tổng từ của cấp */
  gap: number;
  tong: number;
  /** bài xong (có dấu ấn) / số bài */
  baiXong: number;
  soBai: number;
  dauAn: number;
  thi: { passDay: number; best: number } | null;
}

/**
 * Sổ tiến độ cấp [cap] (R-VONG-4): [daGap] = từ đã gặp (từ đã học — gồm bài cũ, R-VONG-6 — ∪ từ nhặt qua thẻ vật); chỉ đếm từ thuộc
 * giáo trình của cấp. Bài = bài có dấu ấn.
 */
export function soTienDo(k: KhoaLuu, cap: number, daGap: ReadonlySet<string>): SoTienDo {
  const bai = baiHsk12(cap);
  const tu = bai.flatMap((b) => b.tu);
  const dau = new Set(dauAnCua(k));
  const xong = bai.filter((b) => dau.has(b.id)).length;
  const t = k.exams[String(cap)];
  return {
    cap,
    gap: tu.filter((w) => daGap.has(w)).length,
    tong: tu.length,
    baiXong: xong,
    soBai: bai.length,
    dauAn: xong,
    thi: t && t.passDay >= 0 ? { passDay: t.passDay, best: t.best } : null,
  };
}
