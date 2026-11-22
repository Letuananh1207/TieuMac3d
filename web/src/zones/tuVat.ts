/**
 * Học từ vựng từ vật xung quanh (R-VAT-1…7, V-148 — thiết kế 2026-11-21.3): bảng **loại vật → từ HSK 1–2**, trạng thái lưu (từ
 * đã nhặt, đã nói được, lượt "nghe rồi tìm" hôm nay) và luật nhặt / nói / nhận / tìm. **Một nguồn luật ở Dart**
 * (`app/lib/journey/tu_vat.dart`) — bản này chép cho ví thử trình duyệt (R-TIEN-7); đổi luật → sửa cả hai, test cùng ví dụ sổ.
 * Thuần (không three, không DOM). Chỗ gắn từ (toạ độ) do `scene/vatTu.ts` tính từ đặc tả; giao diện `ui/`, ghép `web/src/tuVat.ts`.
 */
import { tuTheoMa, type Tu } from './tuVung/tu';

/**
 * Loại vật → mã từ (R-VAT-1). Từ của sổ HSK 1–2; vật sổ HSK không có từ → sổ "Quanh ta" (cấp 0 — gà 鸡, cây 树, đèn 灯…;
 * chuồng gà vẫn 鸡蛋, chuồng bò 牛奶). Mã loại trùng `VAT_KINDS` ở `scene/vatTu.ts` (test gốc `tuVat.test.ts`).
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
  // V-202 — gắn hết từ có vật trên các map
  ghe: '椅子',
  coc: '杯子',
  mi: '面条',
  vai: '衣服',
  dua: '西瓜',
  phong: '房间',
  duong: '路',
  // NPC (V-202): từ chỉ người theo vai — `NPC_VAT` ở `scene/vatTu.ts`
  thay: '老师',
  'hoc-sinh': '学生',
  'phuc-vu': '服务员',
  'co-nuong': '小姐',
  'tien-sinh': '先生',
  // Sổ "Quanh ta" (từ ngoài HSK — `tuVung/tuNgoai.ts`, người dùng 2026-11-22): con vật
  ga: '鸡',
  bo: '牛',
  vit: '鸭子',
  ngong: '鹅',
  tho: '兔子',
  hac: '鹤',
  // cây trồng trên luống
  bi: '南瓜',
  ngo: '玉米',
  'cu-cai': '萝卜',
  lua: '水稻',
  cuc: '菊花',
  // cây, hoa
  cay: '树',
  truc: '竹子',
  tung: '松树',
  lieu: '柳树',
  mai: '梅花',
  dao: '桃花',
  hoa: '花',
  sen: '荷花',
  // cảnh vật, đồ vật
  den: '灯',
  cau: '桥',
  nui: '山',
  da: '石头',
  dinh: '亭子',
  ruou: '酒',
  dan: '琴',
  'ban-co': '棋',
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

/**
 * Đường nhặt từ (R-VAT-8): chạm vật · học xong bài · đọc trang sổ Tàng Thư Các · ôn đúng 2/2 · "Giống rồi" · từ đã học trước bản
 * V-161 (gộp lúc mở). Chỉ `vat` có thưởng.
 */
export type NguonNhat = 'vat' | 'bai' | 'sach' | 'on' | 'noi' | 'cu';
export const NGUON_NHAT: readonly NguonNhat[] = ['vat', 'bai', 'sach', 'on', 'noi', 'cu'];

export interface TuVatState {
  /** từ đã nhặt (thứ tự nhặt) — mọi từ của sổ HSK (V-161), không chỉ từ gắn vật */
  nhat: string[];
  /** nguồn nhặt đầu tiên của từng từ đã nhặt (R-VAT-8) */
  nguon: Record<string, NguonNhat>;
  /** từ đã "Giống rồi" (sao) */
  noi: string[];
  /** lượt nghe rồi tìm (chỉ của hôm nay — sang ngày khác bỏ) */
  tim: LuotTim | null;
}

export const freshTuVat = (): TuVatState => ({ nhat: [], nguon: {}, noi: [], tim: null });

/** Sang ngày [today]: lượt của ngày khác bỏ (R-VAT-5). */
export const tuVatOn = (s: TuVatState, today: number): TuVatState => (s.tim && s.tim.day !== today ? { ...s, tim: null } : s);

/** Từ của sổ HSK (nhặt / nói được — V-161). */
const isWord = (x: unknown): x is string => typeof x === 'string' && !!tuTheoMa(x);
/** Từ gắn vật (chạm vật, nghe rồi tìm — R-VAT-1). */
const isVat = (x: unknown): x is string => typeof x === 'string' && VAT_WORDS.includes(x);
const uniq = (v: unknown, ok: (x: unknown) => x is string): string[] => [...new Set(Array.isArray(v) ? v.filter(ok) : [])];
const uniqWords = (v: unknown): string[] => uniq(v, isWord);

/**
 * Luật nhặt chung của mọi đường (R-VAT-8): từ lạ → không đổi; đã nhặt → không đổi (giữ nguồn đầu tiên); chưa → thêm cuối, ghi
 * [nguon]. `moi` = vừa nhặt lần này.
 */
export function nhatTu(s: TuVatState, id: string, nguon: NguonNhat): { tuVat: TuVatState; moi: boolean } {
  if (!isWord(id) || s.nhat.includes(id)) return { tuVat: s, moi: false };
  return { tuVat: { ...s, nhat: [...s.nhat, id], nguon: { ...s.nguon, [id]: nguon } }, moi: true };
}

/** Nhặt nhiều từ một lượt (học xong bài, gộp từ đã học) — không thưởng (R-VAT-8). */
export function nhatNhieu(s: TuVatState, ids: Iterable<string>, nguon: NguonNhat): TuVatState {
  let out = s;
  for (const id of ids) out = nhatTu(out, id, nguon).tuVat;
  return out;
}

/** Đọc bản đã lưu / trả về từ Flutter; sai dạng → trống. Mã lạ bỏ. */
export function parseTuVat(v: unknown): TuVatState {
  if (!v || typeof v !== 'object') return freshTuVat();
  const o = v as Record<string, unknown>;
  let tim: LuotTim | null = null;
  const t = o.tim as Record<string, unknown> | null | undefined;
  if (t && typeof t === 'object' && typeof t.day === 'number' && Number.isInteger(t.day)) {
    const words = uniq(t.words, isVat).slice(0, TIM_SO_TU);
    if (words.length) tim = { day: t.day, words, found: uniq(t.found, isVat).filter((w) => words.includes(w)), paid: t.paid === true };
  }
  const nhat = uniqWords(o.nhat);
  const raw = o.nguon && typeof o.nguon === 'object' ? (o.nguon as Record<string, unknown>) : {};
  // bản lưu trước V-161 không có nguồn → từ đã nhặt lúc đó chỉ có thể từ vật
  const nguon: Record<string, NguonNhat> = {};
  for (const w of nhat) nguon[w] = NGUON_NHAT.includes(raw[w] as NguonNhat) ? (raw[w] as NguonNhat) : 'vat';
  return { nhat, nguon, noi: uniqWords(o.noi), tim };
}

/** Thao tác `tuVatAct` (docs/bridge.md). */
export type TuVatAct = { act: 'nhat'; id: string } | { act: 'noi'; id: string } | { act: 'nhan'; words: string[] } | { act: 'tim'; id: string };
export type TuVatError = 'da-nhan' | 'khong-co' | 'bad';
export type TuVatResult = { ok: true; tuVat: TuVatState; amount: number } | { ok: false; reason: TuVatError };

/**
 * Một thao tác lúc ngày VN [today] (R-VAT-3/4/5/8): `nhat` = chạm vật (chỉ từ gắn vật), nhặt lần đầu +2 (đã nhặt bằng đường khác →
 * 0); `noi` thêm sao — mọi từ của sổ (chưa nhặt thì nhặt luôn, không thưởng); `nhan` lượt mới (1…3 từ khác nhau; đã có lượt hôm nay → `da-nhan`); `tim` đánh dấu từ của lượt (không có lượt /
 * không thuộc lượt → `khong-co`), đủ cả → +10 một lần.
 */
export function tuVatAct(s0: TuVatState, a: TuVatAct, today: number): TuVatResult {
  const s = tuVatOn(s0, today);
  switch (a.act) {
    case 'nhat': {
      if (!isVat(a.id)) return { ok: false, reason: 'bad' };
      const r = nhatTu(s, a.id, 'vat');
      return { ok: true, tuVat: r.tuVat, amount: r.moi ? NHAT_THUONG : 0 };
    }
    case 'noi': {
      if (!isWord(a.id)) return { ok: false, reason: 'bad' };
      const t = nhatTu(s, a.id, 'noi').tuVat;
      return { ok: true, tuVat: t.noi.includes(a.id) ? t : { ...t, noi: [...t.noi, a.id] }, amount: 0 };
    }
    case 'nhan': {
      const words = [...new Set(a.words)];
      if (words.length < 1 || words.length > TIM_SO_TU || words.length !== a.words.length || !words.every(isVat)) return { ok: false, reason: 'bad' };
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
