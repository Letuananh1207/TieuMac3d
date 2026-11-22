/**
 * Phím học từ trên bản máy tính (R-DIEU-9, R-VAT-3, R-VAT-6 — người dùng 2026-11-21: "không muốn mở các thẻ bằng chuột … dùng
 * keyboard"): bong bóng đánh số 1, 2, 3… gần → xa, **phím số** mở (V-20261122-215 — trước là F / Tab); phím trong thẻ từ, trang từ, lưới Sổ từ. Phần
 * tính thuần (không DOM) — nơi ghép `tuVat.ts` gọi; test `phimTu.test.ts`. Tên phím = `KeyboardEvent.key` chữ thường.
 */

/** Phím đi / hành động của nhân vật — thẻ / sổ đang mở thì nuốt (không lọt sang điều khiển). */
const PHIM_NHAN_VAT = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'f', 'c', 'e', 'enter', 'n', 'tab', 'backspace', ...'0123456789']);

/** Số phím bong bóng tối đa (1…9). */
export const SO_TOI_DA = 9;
/** Bong bóng số sau gần hơn bong bóng số trước quá bấy nhiêu m → sắp số lại (không nhảy số khi đứng yên / nhích nhẹ). */
export const DOI_SO_M = 1;

/**
 * Thứ tự số của bong bóng (R-DIEU-9, V-20261122-215): [truoc] = thứ tự khung trước (từ, số = vị trí + 1), [bubbles] = bong bóng
 * đang hiện kèm khoảng cách tới mép vật. Cùng tập từ và không cặp nào ngược quá `DOI_SO_M` → giữ thứ tự cũ; còn lại → gần → xa.
 * Tối đa `SO_TOI_DA`.
 */
export function danhSo(truoc: readonly string[], bubbles: readonly { word: string; dist: number }[]): string[] {
  const gan = [...bubbles].sort((a, b) => a.dist - b.dist).slice(0, SO_TOI_DA);
  const words = gan.map((b) => b.word);
  if (truoc.length !== words.length || !words.every((w) => truoc.includes(w))) return words;
  const d = new Map(gan.map((b) => [b.word, b.dist]));
  for (let i = 0; i < truoc.length; i++) {
    for (let j = i + 1; j < truoc.length; j++) if ((d.get(truoc[i]) ?? 0) - (d.get(truoc[j]) ?? 0) > DOI_SO_M) return words;
  }
  return [...truoc];
}

/** Phím số mở bong bóng: `KeyboardEvent.code` Digit1…9 / Numpad1…9 (hoặc `key` "1"…"9") → số; khác → `null`. */
export function phimSo(key: string, code = ''): number | null {
  const m = /^(?:Digit|Numpad)([1-9])$/.exec(code);
  if (m) return Number(m[1]);
  return /^[1-9]$/.test(key) ? Number(key) : null;
}

/** `nuot` = phím của nhân vật — bỏ, không làm gì. */
export type PhimThe = 'nghe' | 'noi' | 'giong' | 'chua' | 'so' | 'dong' | 'nuot';

/** Phím trong thẻ từ đang mở: Space nghe lại, R Nói theo, 1 Giống rồi, 2 Chưa giống, S Sổ từ, Esc / F đóng. */
export function phimThe(key: string): PhimThe | null {
  const k = (
    { ' ': 'nghe', r: 'noi', '1': 'giong', '2': 'chua', s: 'so', escape: 'dong', f: 'dong' } as Record<string, PhimThe>
  )[key];
  return k ?? (PHIM_NHAN_VAT.has(key) ? 'nuot' : null);
}

export type PhimTrang = 'ngheTu' | 'ngheCau' | 'noi' | 'giong' | 'chua' | 'lai' | 'truoc' | 'sau' | 'dong' | 'nuot';

/** Phím trên trang từ của Sổ từ: Space nghe từ, Shift+Space nghe câu, R Nói theo, 1 / 2 tự chấm, ← / → từ trước / sau, Backspace về lưới, Esc đóng. */
export function phimTrang(key: string, shift: boolean): PhimTrang | null {
  if (key === ' ') return shift ? 'ngheCau' : 'ngheTu';
  const k = ({ r: 'noi', '1': 'giong', '2': 'chua', arrowleft: 'truoc', arrowright: 'sau', backspace: 'lai', escape: 'dong' } as Record<string, PhimTrang>)[key];
  return k ?? (PHIM_NHAN_VAT.has(key) ? 'nuot' : null);
}

export type PhimLuoi = 'trai' | 'phai' | 'len' | 'xuong' | 'mo' | 'matTruoc' | 'matSau' | 'tabTruoc' | 'tabSau' | 'dong' | 'nuot';

/** Phím ở lưới Sổ từ: ← / → (và PageUp / PageDown) lật mặt, ↑ / ↓ chọn ô (qua cuối mặt sang mặt kế), Enter mở, Q / E đổi tab cấp HSK, Esc đóng. */
export function phimLuoi(key: string): PhimLuoi | null {
  const k = (
    {
      arrowleft: 'matTruoc',
      arrowright: 'matSau',
      arrowup: 'len',
      arrowdown: 'xuong',
      enter: 'mo',
      pageup: 'matTruoc',
      pagedown: 'matSau',
      q: 'tabTruoc',
      e: 'tabSau',
      escape: 'dong',
    } as Record<string, PhimLuoi>
  )[key];
  return k ?? (PHIM_NHAN_VAT.has(key) ? 'nuot' : null);
}

/** Số cột mỗi trang lưới Sổ từ (`soTu.css`: 3 cột; ngang 2 trang × 4 hàng, dọc 1 trang × 6 hàng). */
const COT = 3;

/**
 * Ô chọn bằng mũi tên trên một mặt lưới [per] ô ([doc] = màn dọc một trang; ngang hai trang cạnh nhau, ô 0…per/2−1 trang trái),
 * mặt có [n] ô thật. Sang phải ở cột cuối → mặt sau (`mat` = 1, ô cột đầu cùng hàng); sang trái ở cột đầu → mặt trước (`mat` = −1).
 * Xuống ở hàng cuối → trang kế (hết mặt → mặt sau, hàng đầu cùng cột); lên ở hàng đầu → trang trước (hết mặt → mặt trước, hàng cuối).
 * Bàn phím Sổ từ dùng ↑ / ↓ (← / → lật mặt); trái / phải còn lại cho nơi gọi khác.
 */
export function diO(i: number, huong: 'trai' | 'phai' | 'len' | 'xuong', per: number, doc: boolean, n: number): { i: number; mat: -1 | 0 | 1 } {
  const trang = doc ? per : per / 2;
  const hang = trang / COT;
  const soCot = doc ? COT : COT * 2;
  const cur = Math.max(0, Math.min(i, n - 1));
  let gc = Math.floor(cur / trang) * COT + (cur % COT);
  let r = Math.floor((cur % trang) / COT);
  let mat: -1 | 0 | 1 = 0;
  if (huong === 'trai') {
    if (gc === 0) {
      mat = -1;
      gc = soCot - 1;
    } else gc--;
  } else if (huong === 'phai') {
    if (gc === soCot - 1) {
      mat = 1;
      gc = 0;
    } else gc++;
  } else {
    // ↑ / ↓: hết cột của trang này thì sang trang kế (ngang: trái → phải → mặt sau; dọc: mặt sau) — cùng cột, hàng đầu / cuối
    const pg = Math.floor(cur / trang);
    const col = cur % COT;
    const soTrang = doc ? 1 : 2;
    if (huong === 'xuong' && r === hang - 1) {
      if (pg < soTrang - 1) return { i: Math.min((pg + 1) * trang + col, n - 1), mat: 0 };
      return { i: col, mat: 1 };
    }
    if (huong === 'len' && r === 0) {
      const cuoi = (hang - 1) * COT + col;
      if (pg > 0) return { i: (pg - 1) * trang + cuoi, mat: 0 };
      return { i: (soTrang - 1) * trang + cuoi, mat: -1 };
    }
    r += huong === 'xuong' ? 1 : -1;
  }
  const j = Math.floor(gc / COT) * trang + r * COT + (gc % COT);
  return { i: mat ? j : Math.max(0, Math.min(j, n - 1)), mat };
}


/** Phím ở màn lớp học (R-DIEU-9, thiết kế 2026-11-22.19): Esc đóng · Enter nút son chính · Q / E đổi tab cấp · ← câu trước · ⌫ về lộ trình · 1–4 chọn phương án (0…3). */
export type PhimLop = 'dong' | 'chinh' | 'tabTruoc' | 'tabSau' | 'truoc' | 'lai' | 0 | 1 | 2 | 3;

export function phimLop(key: string): PhimLop | null {
  const so = ['1', '2', '3', '4'].indexOf(key);
  if (so >= 0) return so as 0 | 1 | 2 | 3;
  return ({ escape: 'dong', enter: 'chinh', q: 'tabTruoc', e: 'tabSau', arrowleft: 'truoc', backspace: 'lai' } as Record<string, PhimLop>)[key] ?? null;
}

/** Phím trong buổi giảng / bài kiểm tra trên bảng (R-LOP-8, R-DIEU-9): Space tạm dừng ↔ tiếp tục · R nghe lại · 1–4 ô trên bảng · ← / → câu
 * trước / sau · Esc đóng. [key] = `KeyboardEvent.key` chữ thường. */
export type PhimGiang = 'tamDung' | 'ngheLai' | 'truoc' | 'sau' | 'dong' | '1' | '2' | '3' | '4';

export function phimGiang(key: string): PhimGiang | null {
  if (['1', '2', '3', '4'].includes(key)) return key as PhimGiang;
  return ({ ' ': 'tamDung', r: 'ngheLai', arrowleft: 'truoc', arrowright: 'sau', escape: 'dong' } as Record<string, PhimGiang>)[key] ?? null;
}
