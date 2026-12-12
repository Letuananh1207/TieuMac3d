/**
 * Tên nhân vật chính (R-NV-5…8, V-364): chuẩn hoá, kiểm (2–12 ký tự, chỉ chữ cái tiếng Việt, lọc từ xấu offline), đặt / đổi, gợi ý.
 * **Bản chép** của phần tên trong `app/lib/journey/nhan_vat.dart` (Dart là nguồn thật khi có Flutter — cầu nối `getProgress.name` /
 * `setName`); chạy ở ví thử khi không có Flutter (R-TIEN-7) và để bước Đặt tên báo lỗi ngay. **Đổi luật → sửa cả hai** (test đối
 * chiếu danh sách). Thuần — không DOM, không three.
 */

export const TEN_MIN = 2;
export const TEN_MAX = 12;

/** Chữ có dấu tiếng Việt (thường) → chữ gốc — như `_vnBase` ở Dart. */
const VN_BASE: Readonly<Record<string, string>> = {
  àáảãạăằắẳẵặâầấẩẫậ: 'a',
  èéẻẽẹêềếểễệ: 'e',
  ìíỉĩị: 'i',
  òóỏõọôồốổỗộơờớởỡợ: 'o',
  ùúủũụưừứửữự: 'u',
  ỳýỷỹỵ: 'y',
  đ: 'd',
};

const FOLD = new Map<string, string>(Object.entries(VN_BASE).flatMap(([cs, b]) => [...cs].map((c) => [c, b] as const)));

/** Từ xấu so **nguyên từ** (từng từ đã bỏ dấu + cả tên viết liền) — như `badWholeWords` ở Dart. */
export const TU_XAU_NGUYEN: readonly string[] = [
  'dm', 'dmm', 'dcm', 'dkm', 'dcmm', 'vl', 'vcl', 'vkl', 'cl', 'clm', 'cmm', 'cc', 'loz', 'lon', 'cac', 'buoi', 'dit', 'cho',
  'sex', 'gm',
];

/** Từ xấu so **chuỗi con** trong tên viết liền đã bỏ dấu — như `badParts` ở Dart. */
export const TU_XAU_TRONG: readonly string[] = [
  'fuck', 'fuk', 'shit', 'bitch', 'dick', 'pussy', 'cunt', 'porn', 'sexy', 'nigger', 'nigga', 'asshole', 'whore', 'slut',
  'hitler', 'rape', 'penis', 'vagina', 'boobs', 'dume', 'duma', 'dumme', 'dumay', 'ditme', 'ditmay', 'ditcon', 'concac',
  'conlon', 'occho', 'occac', 'nungloz', 'damdang', 'thangngu', 'admin', 'quantri', 'moderator',
];

/** Tên gợi ý an toàn (nút "Gợi ý tên" — R-NV-5) — như `nameSuggestions` ở Dart. */
export const TEN_GOI_Y: readonly string[] = [
  'An Nhiên', 'Minh Khang', 'Tiểu Vân', 'Gia Huy', 'Bảo An', 'Ngọc Lan', 'Thiên Ân', 'Khánh Linh', 'Hải Đăng', 'Mai Anh',
  'Tiểu Long', 'Như Ý', 'Phúc An', 'Tuệ Minh', 'Thanh Phong', 'Vân Khê',
];

/** Lý do tên không hợp lệ (`reason` trên cầu nối — R-NV-6), theo thứ tự xét. */
export const LOI_TEN = ['ky-tu', 'ngan', 'dai', 'xau'] as const;
export type LoiTen = (typeof LOI_TEN)[number];

/** Câu báo dưới ô nhập (tiếng Việt) — như `NameError.message`. */
export const CAU_LOI_TEN: Readonly<Record<LoiTen, string>> = {
  'ky-tu': 'Chỉ dùng chữ cái, không số hay ký hiệu.',
  ngan: 'Tên cần ít nhất 2 chữ.',
  dai: 'Tên tối đa 12 chữ.',
  xau: 'Tên này không dùng được, chọn tên khác nhé.',
};

/** Chuẩn hoá (R-NV-6): NFC, bỏ khoảng trắng đầu / cuối, gộp khoảng trắng giữa. Không phải chuỗi → `''`. */
export function chuanHoaTen(raw: unknown): string {
  return typeof raw === 'string' ? raw.normalize('NFC').trim().split(/\s+/).filter(Boolean).join(' ') : '';
}

/** Bỏ dấu + hạ thường; ký tự ngoài chữ cái tiếng Việt giữ nguyên. */
export function boDauTen(s: string): string {
  return [...s.toLowerCase()].map((c) => FOLD.get(c) ?? c).join('');
}

export type KiemTen = { ten: string; loi: LoiTen | null };

/** Kiểm tên [raw] (R-NV-6) theo thứ tự `ky-tu` → `ngan` → `dai` → `xau` — như `checkName`. */
export function kiemTen(raw: unknown): KiemTen {
  const ten = chuanHoaTen(raw);
  const bo = boDauTen(ten);
  if (!/^[a-z ]*$/.test(bo)) return { ten, loi: 'ky-tu' };
  const dai = [...ten].length;
  if (dai < TEN_MIN) return { ten, loi: 'ngan' };
  if (dai > TEN_MAX) return { ten, loi: 'dai' };
  const lien = bo.split(' ').join('');
  if ([...bo.split(' '), lien].some((w) => TU_XAU_NGUYEN.includes(w)) || TU_XAU_TRONG.some((p) => lien.includes(p))) {
    return { ten, loi: 'xau' };
  }
  return { ten, loi: null };
}

export type KetQuaTen = { ok: true; name: string } | { ok: false; reason: LoiTen; name: string | null };

/** Đặt / đổi tên [want] khi đang lưu [saved] (R-NV-5, R-NV-8): hợp lệ → được (đổi không giới hạn); lỗi → giữ tên cũ. */
export function chonTen(saved: string | null, want: unknown): KetQuaTen {
  const k = kiemTen(want);
  return k.loi ? { ok: false, reason: k.loi, name: saved } : { ok: true, name: k.ten };
}

/** Tên đã lưu còn hợp lệ → tên đó; chưa có / không còn hợp lệ → `null` (R-NV-8). */
export function docTen(saved: unknown): string | null {
  if (typeof saved !== 'string') return null;
  const k = kiemTen(saved);
  return k.loi ? null : k.ten;
}

/** Tên gợi ý thứ [seed] (vòng lại danh sách) — như `suggestName`. */
export function goiYTen(seed: number): string {
  const n = TEN_GOI_Y.length;
  return TEN_GOI_Y[Math.abs(Math.trunc(seed)) % n];
}

/** Câu trả lời `setName` của Flutter; sai dạng → `null`. */
export function parseTenReply(v: unknown): KetQuaTen | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const name = typeof o.name === 'string' ? o.name : null;
  if (o.ok === true) return name ? { ok: true, name } : null;
  const reason = (LOI_TEN as readonly unknown[]).includes(o.reason) ? (o.reason as LoiTen) : 'ky-tu';
  return { ok: false, reason, name };
}

/** `?ten=<tên>` — ép tên cho lần chạy (thử trên trình duyệt, không lưu — R-NV-5); không có / không hợp lệ → `null`. */
export function tenTuUrl(search: string): string | null {
  const v = new URLSearchParams(search).get('ten');
  return v === null ? null : docTen(v);
}

/** Ô nhập tên (thiết kế 2026-12-12.9): NFC, chặn từ ký tự thứ 13 (đếm theo ký tự, cả khoảng trắng — "n/12"). */
export function catTen(raw: string): { chu: string; dem: number; cat: boolean } {
  const cs = [...raw.normalize('NFC')];
  const cat = cs.length > TEN_MAX;
  const giu = cat ? cs.slice(0, TEN_MAX) : cs;
  return { chu: giu.join(''), dem: giu.length, cat };
}

/**
 * Lỗi báo ngay khi gõ (R-NV-6, một câu một lúc): ký tự lạ → `ky-tu`; vừa bị chặn chữ thứ 13 → `dai`. Ngắn / xấu chỉ báo khi bấm "Xong"
 * (`loiKhiXong`). Ô trống không báo lỗi.
 */
export function loiKhiGo(raw: string, cat: boolean): LoiTen | null {
  if (!chuanHoaTen(raw)) return null;
  if (kiemTen(raw).loi === 'ky-tu') return 'ky-tu';
  return cat ? 'dai' : null;
}

/** Bấm "Xong" / "Lưu tên": ô trống → `null` (không làm gì, không báo); còn lại = kết quả `kiemTen` (thứ tự ký tự → ngắn → dài → xấu). */
export function loiKhiXong(raw: string): KiemTen | null {
  return chuanHoaTen(raw) ? kiemTen(raw) : null;
}

/** Chữ trên nhãn tên đầu nhân vật (R-NV-7): có tên → tên; chưa có (`?gioi=` ép mà chưa đặt / Flutter lỗi) → giữ chữ [cu] đang có. */
export function chuNhanTen(ten: string | null, cu: string): string {
  return ten ?? cu;
}
