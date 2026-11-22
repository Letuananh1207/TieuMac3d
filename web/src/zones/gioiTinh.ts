/**
 * Nhân vật chính — giới tính Nam / Nữ (R-NV-1…4): chọn một lần, không đổi; người chơi cũ (đã có dữ liệu, chưa có giới tính) → Nam.
 * **Bản chép** của `app/lib/journey/nhan_vat.dart` (Dart là nguồn thật khi có Flutter — cầu nối `getProgress.gender` / `setGender`);
 * chạy ở ví thử khi không có Flutter (R-TIEN-7, `bridge/browserStore.ts`). **Đổi luật → sửa cả hai**, test cùng ví dụ sổ `NV.md`.
 * Thuần — không DOM, không three.
 */

export const GENDERS = ['nam', 'nu'] as const;
export type Gender = (typeof GENDERS)[number];

/** Đọc mã `'nam'` / `'nu'`; lạ → `null`. */
export function parseGender(v: unknown): Gender | null {
  return (GENDERS as readonly unknown[]).includes(v) ? (v as Gender) : null;
}

/** Giới tính lúc vào (R-NV-1, R-NV-3): đã lưu hợp lệ → giữ; chưa có mà đã có dữ liệu → Nam; máy mới → `null` (màn chọn). */
export function pickGender(saved: unknown, hasOldData: boolean): Gender | null {
  return parseGender(saved) ?? (hasOldData ? 'nam' : null);
}

/** Lý do từ chối `setGender` (docs/bridge.md) — như `GenderError.wire` ở Dart. */
export type GenderRefusal = 'da-chon' | 'bad';

export type GenderResult = { ok: true; gender: Gender } | { ok: false; reason: GenderRefusal; gender: Gender | null };

/** Chọn giới tính [want] khi đang lưu [saved] (R-NV-2): lạ → `bad`; đã có → `da-chon` (giữ giới cũ); chưa có → được. */
export function chooseGender(saved: Gender | null, want: unknown): GenderResult {
  const g = parseGender(want);
  if (!g) return { ok: false, reason: 'bad', gender: saved };
  if (saved) return { ok: false, reason: 'da-chon', gender: saved };
  return { ok: true, gender: g };
}

/** Câu trả lời `setGender` của Flutter; sai dạng → `null`. */
export function parseGenderReply(v: unknown): GenderResult | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const gender = parseGender(o.gender);
  if (o.ok === true) return gender ? { ok: true, gender } : null;
  return { ok: false, reason: o.reason === 'da-chon' ? 'da-chon' : 'bad', gender };
}

/** `?gioi=nam|nu` — ép giới cho lần chạy đó, không lưu (R-NV-4, thử trên trình duyệt); không có / lạ → `null`. */
export function genderFromUrl(search: string): Gender | null {
  return parseGender(new URLSearchParams(search).get('gioi'));
}

/**
 * Giới tính dùng khi vào cảnh không qua màn chọn: `?gioi=` ép → giới đó; đã có → giới đã có; chưa có → Nam (chỉ dùng khi không hỏi
 * được — máy mới thì `gioiTinh.ts` mở màn Chọn đệ tử, R-NV-1).
 */
export function enterGender(forced: Gender | null, saved: Gender | null): Gender {
  return forced ?? saved ?? 'nam';
}

/**
 * Giới vào cảnh sau màn chọn (R-NV-1/2): lưu được → giới đó; bị từ chối vì đã có (`da-chon`, máy khác vừa ghi) → giới đã lưu;
 * không lưu được (không có Flutter / lỗi / bản cũ — `null`) → vẫn vào với giới vừa chọn (lần mở sau hỏi lại).
 */
export function genderAfterChoice(want: Gender, r: GenderResult | null): Gender {
  return r?.ok ? r.gender : (r?.gender ?? want);
}
