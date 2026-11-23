/**
 * Kịch bản buổi giảng (R-LOP-8, R-AM-6 — thiết kế 2026-11-22.25, V-243): sinh **tự động** từ dữ liệu từ (`sach/hsk30-*.ts` qua `tuVung/tu.ts`)
 * + giáo trình (`tuVung/bai.ts`) — không viết tay từng bài. Mỗi bước: bảng viết gì · thầy làm gì · âm phát (âm Trung của từ / câu ví
 * dụ R-AM-5, hoặc một câu lời giảng tiếng Việt) · nghỉ bao lâu. Lời Việt theo câu mẫu cố định; pinyin không để giọng Việt đọc (đọc
 * bằng âm Trung). **Cùng nguồn** cho công cụ tạo âm `web/scripts/am-giang.mjs` (mã câu = băm nội dung — `maLoi`). Thuần — không three,
 * không DOM.
 */
import { AM_GIANG } from './lopHocGiang.g';
import { buoiCua } from './lopHoc';
import type { DangCau } from './tuVung/cauHoi';
import type { BaiHoc } from './tuVung/bai';
import { tuCuaBai, type Tu } from './tuVung/tu';

/** Âm một bước: âm Trung của từ / câu ví dụ, hoặc một câu lời giảng tiếng Việt. */
export type Am = { k: 'zh'; tu: Tu; cau: boolean } | { k: 'vi'; text: string };

/** Phần đang đọc của bảng từ (gạch chân / mũi tên phấn vàng). */
export type PhanTu = 'han' | 'nghia' | 'cau' | 'nghiaCau';

/** Bảng đang ở: mở buổi · giảng từ thứ `i` (`hien` = tới phần nào đã viết) · câu hỏi thứ `q` (`lai` = đang giảng lại) · hết buổi. */
export type BangBuoc =
  | { k: 'mo' }
  | { k: 'tu'; i: number; hien: 'tu' | 'cau'; chi: PhanTu | null }
  | { k: 'hoi'; q: number; lai?: boolean }
  | { k: 'het' };

/** Động tác thầy: viết (quay vào bảng) · chỉ (đứng cạnh bảng, tay chỉ) · đứng (nhìn lớp). */
export type DongThay = 'viet' | 'chi' | 'dung';

export interface Buoc {
  bang: BangBuoc;
  am: Am | null;
  /** bước viết: chữ mới hiện dần ≈ `VIET_GIAY` */
  viet: boolean;
  dong: DongThay;
  /** nghỉ thêm sau âm (giây) */
  nghi: number;
  /** chờ người học (câu hỏi: chọn ô; hết buổi: học tiếp / đứng dậy) — không tự sang bước sau */
  cho?: boolean;
}

/** Chữ mới trên bảng hiện dần trong bao lâu (giây). */
export const VIET_GIAY = 1.2;
/** Câu hỏi sau từ thứ 2, 4, 6 (≤ 3 câu / buổi — người dùng duyệt). */
export const SAU_TU = [2, 4, 6] as const;
/** Dạng câu hỏi xen kẽ a (chữ → nghĩa) / d (nghĩa → chữ) — R-TU-2. */
export const DANG_HOI: readonly DangCau[] = ['chu-nghia', 'nghia-chu', 'chu-nghia'];

const THU = ['đầu tiên', 'thứ hai', 'thứ ba', 'thứ tư', 'thứ năm', 'thứ sáu', 'thứ bảy', 'thứ tám', 'thứ chín'];
const KHEN = ['Đúng rồi, giỏi lắm.', 'Đúng rồi. Cháu nhớ nhanh đấy.', 'Chính xác. Ta học tiếp nhé.'];
export const LOI_SAI = 'Chưa đúng rồi. Đáp án là';
export const LOI_HOI_NGHIA = 'nghĩa là gì? Cháu chạm vào đáp án trên bảng.';

/* ---------- câu mẫu tiếng Việt ---------- */

export const loiMo = (buoi: number, ten: string, k: number): string => `Buổi ${buoi}: ${ten}. Hôm nay mình học ${k} từ.`;
export const loiDauTu = (i: number): string => (i === 0 ? 'Từ đầu tiên, đọc là' : `Từ ${THU[i] ?? `thứ ${i + 1}`}, đọc là`);
export const loiNghia = (t: Tu): string => `nghĩa là ${t.meaning}.`;
export const loiNghiaCau = (t: Tu): string => `Câu này nghĩa là: ${t.example.meaning}`;
export const loiHoiChu = (t: Tu): string => `Chữ nào nghĩa là “${t.meaning}”?`;
export const loiKhen = (q: number): string => KHEN[q % KHEN.length];
/** Hết buổi: hỏi học tiếp buổi kế (cùng cấp) hoặc làm bài kiểm tra (buổi cuối cấp). */
export function loiHet(buoi: number, ke: BaiHoc | null): string {
  return ke ? `Hết buổi ${buoi}. Cháu học tiếp buổi ${buoi + 1}, ${ke.ten}, chứ?` : `Hết buổi ${buoi}. Cháu làm bài kiểm tra nhé?`;
}

/** Bài kế của [bai] trong cùng cấp (buổi n + 1); buổi cuối cấp → `null`. */
export function baiKe(bai: BaiHoc): BaiHoc | null {
  const ds = buoiCua(bai.cap);
  const i = ds.findIndex((b) => b.id === bai.id);
  return i >= 0 && i + 1 < ds.length ? ds[i + 1] : null;
}

/** Số thứ tự buổi của bài trong cấp (1…25); lạ → 1. */
export function buoiThu(bai: BaiHoc): number {
  const i = buoiCua(bai.cap).findIndex((b) => b.id === bai.id);
  return i >= 0 ? i + 1 : 1;
}

const vi = (text: string): Am => ({ k: 'vi', text });
const zh = (tu: Tu, cau = false): Am => ({ k: 'zh', tu, cau });

/**
 * Kịch bản một buổi (R-LOP-8): mở buổi → mỗi từ: viết → "Từ …, đọc là" → âm từ → "nghĩa là …" → viết câu ví dụ → âm câu → "Câu này
 * nghĩa là …" → nghỉ 1 s; sau từ 2, 4, 6 một câu hỏi (viết đề + 4 ô → đọc đề → **chờ chọn**); cuối: hết buổi (chờ học tiếp / đứng dậy).
 * [words] mặc định = từ của bài.
 */
export function kichBan(bai: BaiHoc, words: readonly Tu[] = tuCuaBai(bai)): Buoc[] {
  const out: Buoc[] = [{ bang: { k: 'mo' }, am: vi(loiMo(buoiThu(bai), bai.ten, words.length)), viet: true, dong: 'dung', nghi: 0.4 }];
  words.forEach((t, i) => {
    const tu = (hien: 'tu' | 'cau', chi: PhanTu | null): BangBuoc => ({ k: 'tu', i, hien, chi });
    out.push(
      { bang: tu('tu', null), am: null, viet: true, dong: 'viet', nghi: 0 },
      { bang: tu('tu', 'han'), am: vi(loiDauTu(i)), viet: false, dong: 'chi', nghi: 0 },
      { bang: tu('tu', 'han'), am: zh(t), viet: false, dong: 'chi', nghi: 0.2 },
      { bang: tu('tu', 'nghia'), am: vi(loiNghia(t)), viet: false, dong: 'chi', nghi: 0.3 },
      { bang: tu('cau', null), am: null, viet: true, dong: 'viet', nghi: 0 },
      { bang: tu('cau', 'cau'), am: zh(t, true), viet: false, dong: 'chi', nghi: 0.2 },
      { bang: tu('cau', 'nghiaCau'), am: vi(loiNghiaCau(t)), viet: false, dong: 'chi', nghi: 1 },
    );
    const q = SAU_TU.indexOf((i + 1) as (typeof SAU_TU)[number]);
    if (q >= 0) out.push(...buocHoi(q, t));
  });
  const ke = baiKe(bai);
  out.push({ bang: { k: 'het' }, am: vi(loiHet(buoiThu(bai), ke)), viet: true, dong: 'dung', nghi: 0, cho: true });
  return out;
}

/** Câu hỏi thứ [q] về từ [t]: viết đề + 4 ô → đọc đề (dạng a: âm từ + "nghĩa là gì?"; dạng d: "Chữ nào nghĩa là …?") → chờ chọn. */
export function buocHoi(q: number, t: Tu): Buoc[] {
  const bang: BangBuoc = { k: 'hoi', q };
  const viet: Buoc = { bang, am: null, viet: true, dong: 'viet', nghi: 0 };
  if (DANG_HOI[q % DANG_HOI.length] === 'nghia-chu') return [viet, { bang, am: vi(loiHoiChu(t)), viet: false, dong: 'chi', nghi: 0, cho: true }];
  return [viet, { bang, am: zh(t), viet: false, dong: 'chi', nghi: 0.1 }, { bang, am: vi(LOI_HOI_NGHIA), viet: false, dong: 'chi', nghi: 0, cho: true }];
}

/** Đọc lại đề câu hỏi (nút "Nghe lại" khi đang hỏi) — các bước đọc đề, bước cuối chờ chọn. */
export const docDe = (q: number, t: Tu): Buoc[] => buocHoi(q, t).slice(1);

/** Sau khi chọn ở câu hỏi [q]: đúng → thầy khen; sai → viết dòng đáp án + "Chưa đúng rồi. Đáp án là" + âm từ + "nghĩa là …". */
export function buocDapAn(q: number, t: Tu, dung: boolean): Buoc[] {
  if (dung) return [{ bang: { k: 'hoi', q }, am: vi(loiKhen(q)), viet: false, dong: 'chi', nghi: 0.6 }];
  const bang: BangBuoc = { k: 'hoi', q, lai: true };
  return [
    { bang, am: null, viet: true, dong: 'viet', nghi: 0 },
    { bang, am: vi(LOI_SAI), viet: false, dong: 'chi', nghi: 0 },
    { bang, am: zh(t), viet: false, dong: 'chi', nghi: 0.2 },
    { bang, am: vi(loiNghia(t)), viet: false, dong: 'chi', nghi: 0.8 },
  ];
}

/* ---------- âm giảng tiếng Việt (R-AM-6) ---------- */

/** Mã câu lời giảng: FNV-1a 32 bit của câu (chuẩn NFC), 8 chữ hex — tên tệp `am/giang/<mã>.mp3`. */
export function maLoi(text: string): string {
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(text.normalize('NFC'))) {
    h ^= b;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

const CO_AM: ReadonlySet<string> = new Set(AM_GIANG);
/** Câu lời giảng đã có file âm (đã tạo + đóng gói). */
export const coAmGiang = (text: string): boolean => CO_AM.has(maLoi(text));
export const amGiangPath = (text: string): string => `am/giang/${maLoi(text)}.mp3`;

/** Mọi câu lời giảng tiếng Việt của một bài (cả hai dạng câu hỏi mỗi từ, khen, sửa — bài kiểm tra dùng lại "Chữ nào nghĩa là …?"). */
export function loiVietBai(bai: BaiHoc): string[] {
  const words = tuCuaBai(bai);
  const out = new Set<string>();
  for (const b of kichBan(bai, words)) if (b.am?.k === 'vi') out.add(b.am.text);
  for (const t of words) {
    out.add(loiHoiChu(t));
    out.add(loiNghia(t));
  }
  out.add(LOI_HOI_NGHIA);
  out.add(LOI_SAI);
  for (const k of KHEN) out.add(k);
  return [...out];
}

/* ---------- nhịp ---------- */

/** Chữ / giây khi đọc thầm phần Việt chưa có âm (chữ vẫn trên bảng — R-AM-6). */
const CHU_GIAY = 14;

/**
 * Thời lượng ước của âm [a] khi **không** phát được file (chưa có âm): lời Việt theo độ dài chữ; âm Trung theo số chữ Hán. Có file →
 * người ghép đợi âm phát xong.
 */
export function thoiLuongUoc(a: Am): number {
  if (a.k === 'vi') return 0.35 + [...a.text].length / CHU_GIAY;
  const han = [...(a.cau ? a.tu.example.han : a.tu.han)].filter((c) => /\p{Script=Han}/u.test(c)).length;
  return a.cau ? 0.6 + 0.3 * han : 0.5 + 0.4 * han;
}
