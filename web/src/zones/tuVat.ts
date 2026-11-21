/**
 * Học từ vựng từ vật xung quanh (R-VAT-1…7, V-148 — thiết kế 2026-11-21.3): bảng **loại vật → từ HSK 1–2**, trạng thái lưu (từ
 * đã nhặt, đã nói được, lượt "nghe rồi tìm" hôm nay) và luật nhặt / nói / nhận / tìm. **Một nguồn luật ở Dart**
 * (`app/lib/journey/tu_vat.dart`) — bản này chép cho ví thử trình duyệt (R-TIEN-7); đổi luật → sửa cả hai, test cùng ví dụ sổ.
 * Thuần (không three, không DOM). Chỗ gắn từ (toạ độ) do `scene/vatTu.ts` tính từ đặc tả; giao diện `ui/`, ghép `web/src/tuVat.ts`.
 */
import { tuTheoMa, type Tu } from './tuVung/tu';

/**
 * Loại vật → mã từ (R-VAT-1). Chỉ từ có trong sổ HSK 1–2 — cây 树, hoa 花, gà 鸡, bò 牛, núi 山, đèn 灯 không có nên không gắn
 * (gà → ổ trứng 鸡蛋, bò → 牛奶). Mã loại trùng `VAT_KINDS` ở `scene/vatTu.ts` (test gốc `tuVat.test.ts`).
 */
export const VAT_TU = {
  nuoc: '水',
  ca: '鱼',
  cua: '门',
  nha: '家',
  tra: '茶',
  sach: '书',
  'cua-hang': '商店',
  trung: '鸡蛋',
  sua: '牛奶',
  rau: '菜',
  thuyen: '船',
  meo: '猫',
  cho: '狗',
  ban: '桌子',
  chu: '字',
} as const;
export type VatKind = keyof typeof VAT_TU;

/** Mọi từ gắn vật (không trùng, theo thứ tự bảng) — mẫu số "n/N" của Sổ từ (R-VAT-6). Trùng `tuVatWords` ở Dart. */
export const VAT_WORDS: readonly string[] = [...new Set(Object.values(VAT_TU))];

/** Từ của loại vật; loại lạ → `undefined`. */
export const tuCuaVat = (kind: string): Tu | undefined => {
  const id = (VAT_TU as Record<string, string>)[kind];
  return id ? tuTheoMa(id) : undefined;
};

/** Thưởng nhặt từ lần đầu (R-VAT-3) và xong lượt nghe rồi tìm (R-VAT-5) — Văn tiền, không tính trần trò chơi. */
export const NHAT_THUONG = 2;
export const TIM_THUONG = 10;
/** Số dòng một lượt nghe rồi tìm (R-VAT-5). */
export const TIM_SO_TU = 3;

/** Lượt nghe rồi tìm của một ngày giờ VN. */
export interface LuotTim {
  day: number;
  words: string[];
  found: string[];
  paid: boolean;
}

export interface TuVatState {
  /** từ đã nhặt (thứ tự nhặt) */
  nhat: string[];
  /** từ đã "Giống rồi" (sao) */
  noi: string[];
  /** lượt nghe rồi tìm (chỉ của hôm nay — sang ngày khác bỏ) */
  tim: LuotTim | null;
}

export const freshTuVat = (): TuVatState => ({ nhat: [], noi: [], tim: null });

/** Sang ngày [today]: lượt của ngày khác bỏ (R-VAT-5). */
export const tuVatOn = (s: TuVatState, today: number): TuVatState => (s.tim && s.tim.day !== today ? { ...s, tim: null } : s);

const isWord = (x: unknown): x is string => typeof x === 'string' && VAT_WORDS.includes(x);
const uniqWords = (v: unknown): string[] => [...new Set(Array.isArray(v) ? v.filter(isWord) : [])];

/** Đọc bản đã lưu / trả về từ Flutter; sai dạng → trống. Mã lạ bỏ. */
export function parseTuVat(v: unknown): TuVatState {
  if (!v || typeof v !== 'object') return freshTuVat();
  const o = v as Record<string, unknown>;
  let tim: LuotTim | null = null;
  const t = o.tim as Record<string, unknown> | null | undefined;
  if (t && typeof t === 'object' && typeof t.day === 'number' && Number.isInteger(t.day)) {
    const words = uniqWords(t.words).slice(0, TIM_SO_TU);
    if (words.length) tim = { day: t.day, words, found: uniqWords(t.found).filter((w) => words.includes(w)), paid: t.paid === true };
  }
  return { nhat: uniqWords(o.nhat), noi: uniqWords(o.noi), tim };
}

/** Thao tác `tuVatAct` (docs/bridge.md). */
export type TuVatAct = { act: 'nhat'; id: string } | { act: 'noi'; id: string } | { act: 'nhan'; words: string[] } | { act: 'tim'; id: string };
export type TuVatError = 'da-nhan' | 'khong-co' | 'bad';
export type TuVatResult = { ok: true; tuVat: TuVatState; amount: number } | { ok: false; reason: TuVatError };

/**
 * Một thao tác lúc ngày VN [today] (R-VAT-3/4/5): `nhat` lần đầu +2; `noi` thêm sao (chưa nhặt thì nhặt luôn, không thưởng
 * thêm); `nhan` lượt mới (1…3 từ khác nhau; đã có lượt hôm nay → `da-nhan`); `tim` đánh dấu từ của lượt (không có lượt /
 * không thuộc lượt → `khong-co`), đủ cả → +10 một lần.
 */
export function tuVatAct(s0: TuVatState, a: TuVatAct, today: number): TuVatResult {
  const s = tuVatOn(s0, today);
  switch (a.act) {
    case 'nhat': {
      if (!isWord(a.id)) return { ok: false, reason: 'bad' };
      if (s.nhat.includes(a.id)) return { ok: true, tuVat: s, amount: 0 };
      return { ok: true, tuVat: { ...s, nhat: [...s.nhat, a.id] }, amount: NHAT_THUONG };
    }
    case 'noi': {
      if (!isWord(a.id)) return { ok: false, reason: 'bad' };
      const nhat = s.nhat.includes(a.id) ? s.nhat : [...s.nhat, a.id];
      const noi = s.noi.includes(a.id) ? s.noi : [...s.noi, a.id];
      return { ok: true, tuVat: { ...s, nhat, noi }, amount: 0 };
    }
    case 'nhan': {
      const words = [...new Set(a.words)];
      if (words.length < 1 || words.length > TIM_SO_TU || words.length !== a.words.length || !words.every(isWord)) return { ok: false, reason: 'bad' };
      if (s.tim) return { ok: false, reason: 'da-nhan' };
      return { ok: true, tuVat: { ...s, tim: { day: today, words, found: [], paid: false } }, amount: 0 };
    }
    case 'tim': {
      const t = s.tim;
      if (!t || !t.words.includes(a.id)) return { ok: false, reason: 'khong-co' };
      if (t.found.includes(a.id)) return { ok: true, tuVat: s, amount: 0 };
      const found = [...t.found, a.id];
      const done = found.length === t.words.length && !t.paid;
      return { ok: true, tuVat: { ...s, tim: { ...t, found, paid: t.paid || done } }, amount: done ? TIM_THUONG : 0 };
    }
  }
}

/** Câu trả lời `tuVatAct` của Flutter; sai dạng → `null` (không làm gì). */
export function parseTuVatReply(v: unknown): (TuVatResult & { balance: number }) | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const balance = typeof o.balance === 'number' && Number.isFinite(o.balance) && o.balance >= 0 ? o.balance : null;
  if (balance === null) return null;
  if (o.ok === true) return { ok: true, tuVat: parseTuVat(o.tuVat), amount: typeof o.amount === 'number' && Number.isFinite(o.amount) ? o.amount : 0, balance };
  const reasons: TuVatError[] = ['da-nhan', 'khong-co', 'bad'];
  if (o.ok === false && reasons.includes(o.reason as TuVatError)) return { ok: false, reason: o.reason as TuVatError, balance };
  return null;
}

/** Nhãn ví (R-TIEN-5): "+2 · Nhặt từ", "+10 · Nghe rồi tìm". */
export const nhatLabel = (amount: number): string => `+${amount} · Nhặt từ`;
export const timLabel = (amount: number): string => `+${amount} · Nghe rồi tìm`;
