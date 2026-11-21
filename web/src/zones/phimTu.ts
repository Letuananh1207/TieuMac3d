/**
 * Phím học từ trên bản máy tính (R-DIEU-9, R-VAT-3, R-VAT-6 — người dùng 2026-11-21: "không muốn mở các thẻ bằng chuột … dùng
 * keyboard"): bong bóng gần nhất được chọn sẵn, **F** mở, **Tab** / Shift+Tab đổi; phím trong thẻ từ, trang từ, lưới Sổ từ. Phần
 * tính thuần (không DOM) — nơi ghép `tuVat.ts` gọi; test `phimTu.test.ts`. Tên phím = `KeyboardEvent.key` chữ thường.
 */

/** Phím đi / hành động của nhân vật — thẻ / sổ đang mở thì nuốt (không lọt sang điều khiển). */
const PHIM_NHAN_VAT = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'f', 'c', 'e', 'enter', 'n', 'tab', 'backspace', ...'0123456789']);

/** Bong bóng đang chọn bằng phím: `tay` = người chơi đã Tab (giữ lựa chọn còn thấy được); không thì theo bong bóng gần nhất. */
export interface ChonBong {
  word: string | null;
  tay: boolean;
}

export const CHUA_CHON: ChonBong = { word: null, tay: false };

/** Mỗi khung: [words] = bong bóng đang hiện, gần trước. Chọn tay còn hiện → giữ; còn lại → gần nhất. */
export function capNhatChon(c: ChonBong, words: readonly string[]): ChonBong {
  if (c.tay && c.word && words.includes(c.word)) return c;
  return { word: words[0] ?? null, tay: false };
}

/** Tab ([buoc] = 1) / Shift+Tab ([buoc] = −1): bong bóng kế theo khoảng cách, vòng lại. */
export function buocChon(c: ChonBong, words: readonly string[], buoc: 1 | -1): ChonBong {
  if (!words.length) return CHUA_CHON;
  const i = c.word ? words.indexOf(c.word) : -1;
  const j = i < 0 ? (buoc > 0 ? 0 : words.length - 1) : (i + buoc + words.length) % words.length;
  return { word: words[j], tay: true };
}

export type PhimBong = 'mo' | 'ke' | 'truoc';

/** Phím với bong bóng (không thẻ / sổ nào mở): F mở, Tab kế, Shift+Tab ngược. */
export function phimBong(key: string, shift: boolean): PhimBong | null {
  if (key === 'f') return 'mo';
  if (key === 'tab') return shift ? 'truoc' : 'ke';
  return null;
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

