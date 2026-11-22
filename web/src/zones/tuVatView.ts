/**
 * Phần tính của giao diện học từ vật (R-VAT-2/5/6): chọn bong bóng / chấm loa quanh người chơi, chọn từ cho lượt nghe rồi tìm,
 * lời Mặc Ông, dữ liệu Sổ từ theo nơi. Thuần (không three, không DOM) — test `tuVat.test.ts`.
 */
import type { Dialog } from './dialogs';
import { TIM_SO_TU, tuCuaVat, VAT_WORDS, type TuVatState } from './tuVat';
import { BAI_HOC } from './tuVung/bai';
import { CAP_QUANH_TA, TU_SO, TU_VUNG, tenCap, tuTheoMa } from './tuVung/tu';

/** Một chỗ gắn từ trong cảnh (đã kèm độ cao đất — `web/src/tuVat.ts` dựng từ `scene/vatTu.ts`). */
export interface VatSpot {
  kind: string;
  x: number;
  z: number;
  /** độ cao bong bóng (m, tuyệt đối) */
  y: number;
  /** bán kính vật (m) — khoảng cách tính tới mép */
  r: number;
}

/** Số đo của đặc tả (`spec.tuVat`). */
export interface VatRange {
  near: number;
  far: number;
  bubbles: number;
  dots: number;
}

export interface VatPick {
  spot: VatSpot;
  word: string;
  /** khoảng cách tới mép vật (m) */
  dist: number;
}

/**
 * Bong bóng + chấm loa (R-VAT-2): vật có từ, cách mép ≤ `near` → bong bóng (gần nhất trước, tối đa `bubbles`, trùng từ chỉ
 * giữ cái gần nhất); còn lại ≤ `far` → chấm (tối đa `dots`, từ đã có bong bóng thì không chấm).
 */
export function vatQuanh(spots: readonly VatSpot[], x: number, z: number, r: VatRange): { bubbles: VatPick[]; dots: VatPick[] } {
  const all: VatPick[] = [];
  for (const s of spots) {
    const t = tuCuaVat(s.kind);
    if (!t) continue;
    const dist = Math.max(0, Math.hypot(s.x - x, s.z - z) - s.r);
    if (dist <= r.far) all.push({ spot: s, word: t.id, dist });
  }
  all.sort((a, b) => a.dist - b.dist);
  const bubbles: VatPick[] = [];
  const dots: VatPick[] = [];
  const shown = new Set<string>();
  for (const p of all) {
    if (p.dist <= r.near && bubbles.length < r.bubbles && !shown.has(p.word)) {
      bubbles.push(p);
      shown.add(p.word);
    }
  }
  for (const p of all) {
    if (dots.length >= r.dots) break;
    if (shown.has(p.word) || bubbles.includes(p)) continue;
    dots.push(p);
  }
  return { bubbles, dots };
}

/** Cỡ dấu tròn sách mở ở vật xa trên màn (px, R-VAT-2 — thiết kế 2026-11-21.38): từ chưa nhặt / đã nhặt (nhỏ hơn + mờ). */
export const DAU_XA_PX = { moi: 36, da: 26 } as const;

/** Dấu ở vật xa (R-VAT-2): `da` = từ đã nhặt vào Sổ từ ([nhat]) → dấu nhỏ mờ; còn lại dấu rõ. */
export function dauXa(dots: readonly VatPick[], nhat: ReadonlySet<string>): { pick: VatPick; da: boolean }[] {
  return dots.map((pick) => ({ pick, da: nhat.has(pick.word) }));
}

/** Chạm đất ở (x, z): bong bóng nào có vật chứa điểm đó (trong bán kính + lề 1 m) — chạm vật = chạm bong bóng (R-VAT-3). */
export function vatTaiDiem(bubbles: readonly VatPick[], x: number, z: number, margin = 1): VatPick | null {
  let best: VatPick | null = null;
  let bestD = Infinity;
  for (const p of bubbles) {
    const d = Math.hypot(p.spot.x - x, p.spot.z - z) - p.spot.r;
    if (d <= margin && d < bestD) {
      best = p;
      bestD = d;
    }
  }
  return best;
}

/** Các từ có vật trong danh sách chỗ gắn (không trùng, theo thứ tự `VAT_WORDS`). */
export function tuCoVat(spots: readonly { kind: string }[]): string[] {
  const have = new Set(spots.map((s) => tuCuaVat(s.kind)?.id).filter((w): w is string => !!w));
  return VAT_WORDS.filter((w) => have.has(w));
}

/** Chọn 1…3 từ khác nhau ngẫu nhiên trong [pool] cho lượt nghe rồi tìm (R-VAT-5); [rng] 0…1. */
export function chonTuTim(pool: readonly string[], rng: () => number = Math.random): string[] {
  const left = [...new Set(pool)];
  const out: string[] = [];
  while (out.length < TIM_SO_TU && left.length) out.push(left.splice(Math.floor(rng() * left.length) % left.length, 1)[0]);
  return out;
}

/** Việc Mặc Ông nói khi chọn "Chơi nghe rồi tìm" (R-VAT-5). */
export type LoiTim = { kind: 'giao'; words: string[] } | { kind: 'con'; left: number } | { kind: 'xong' } | { kind: 'khong-vat' };

export function loiTim(s: TuVatState, pool: readonly string[], rng?: () => number): LoiTim {
  const t = s.tim;
  if (t) return t.found.length >= t.words.length ? { kind: 'xong' } : { kind: 'con', left: t.words.length - t.found.length };
  const words = chonTuTim(pool, rng);
  return words.length ? { kind: 'giao', words } : { kind: 'khong-vat' };
}

/** Câu Mặc Ông (xưng "lão", gọi "cháu" — R-NPC-11). */
export function loiMacOng(l: LoiTim): string {
  switch (l.kind) {
    case 'giao':
      return `Lão đọc ${l.words.length} tiếng, cháu đi tìm vật ấy quanh đây rồi chạm vào nhé. Chạm loa trên cuộn để nghe lại. Tìm đủ, lão thưởng.`;
    case 'con':
      return `Cháu còn ${l.left} vật chưa tìm. Chạm loa trên cuộn mà nghe cho kỹ.`;
    case 'xong':
      return 'Hôm nay cháu tìm đủ rồi, giỏi lắm. Mai lại chơi với lão nhé.';
    case 'khong-vat':
      return 'Quanh đây chẳng có vật nào lão đọc được. Ra chỗ khác rồi chơi nhé.';
  }
}

/** Một nơi trong Sổ từ: tên nơi (`site.name`) + các từ có vật ở đó. */
export interface NoiTu {
  name: string;
  words: string[];
}

/** Ô Sổ từ (R-VAT-6). */
export interface OTu {
  word: string;
  /** đã nhặt */
  got: boolean;
  /** đã nói được (sao) */
  star: boolean;
  /** nơi có vật của từ (nơi đang đứng trước) — chỉ để đọc trên nhãn trợ năng; không có → '' */
  place: string;
  /** dòng gợi ý khi chạm ô chưa nhặt (R-VAT-6): "Tìm vật này ở …" / "Học ở bài …" — tiếng Việt, không chữ Hán */
  goi: string;
}

/**
 * Ô mỗi mặt sổ (R-VAT-6, người dùng 2026-11-21 "các ô đang nhỏ và để trống" → ô to lấp kín trang): màn ngang / máy tính = hai
 * trang 3 × 3 (18 ô); màn dọc = một trang 3 × 4 (12 ô). V-174: ít ô hơn cho ô to, chữ thưa.
 */
export const SO_TU_O = 18;
export const SO_TU_O_DOC = 12;

/** Đổi số ô mỗi mặt (xoay màn): mặt mới chứa ô đầu của mặt cũ. */
export const doiMat = (page: number, from: number, to: number): number => Math.floor((page * from) / to);

/** Nơi có vật của từ [w] — nơi [here] trước; không gắn vật / không rõ → ''. */
export function noiCua(w: string, places: readonly NoiTu[], here: string): string {
  if (!VAT_SET.has(w)) return '';
  const ordered = [...places].sort((a, b) => Number(b.name === here) - Number(a.name === here));
  return ordered.find((p) => p.words.includes(w))?.name ?? '';
}

export interface SoTuView {
  /** dải "n/N" mọi cấp (ô Sổ từ ở túi đồ) — N = mọi từ của sổ HSK */
  ribbon: string;
  /** nhãn tab theo cấp HSK ("HSK 1", "HSK 2", …) */
  tabs: string[];
  /** cấp HSK của từng tab */
  caps: number[];
  tab: number;
  /** dải tiến độ của cấp đang mở "n/N" (N = mọi từ cấp đó) */
  progress: string;
  /** mặt sổ đang xem (từ 0, đã kẹp) và số mặt của tab */
  page: number;
  pages: number;
  /** chữ giữa "‹ n/m ›" */
  pageLabel: string;
  /** ô của mặt đang xem (≤ ô mỗi mặt) */
  cells: OTu[];
}

/** Mọi từ của sổ theo thứ tự giáo trình (bài 1 → 50), từ chưa vào bài nào cuối cùng (R-VAT-6). */
const SO_TU_WORDS: readonly string[] = [...new Set([...TU_VUNG.map((t) => t.id), ...TU_SO.map((t) => t.id)])];
const VAT_SET = new Set(VAT_WORDS);

/** Dòng gợi ý ô chưa nhặt (R-VAT-6). */
export function goiYTu(w: string, place: string): string {
  if (VAT_SET.has(w)) return place ? `Tìm vật này ở ${place}` : 'Tìm vật này quanh các vùng';
  const bai = BAI_HOC.find((b) => b.id === tuTheoMa(w)?.bai);
  return bai ? `Học ở bài ${bai.ten}` : 'Đọc ở sổ từ Tàng Thư Các';
}

/** Cấp của mã từ; mã lạ → -1. */
const capOf = (w: string): number => tuTheoMa(w)?.cap ?? -1;
/** Thứ tự tab: HSK 1, HSK 2, … rồi "Quanh ta" cuối (R-VAT-6). */
const thuTuCap = (c: number): number => (c === CAP_QUANH_TA ? Number.MAX_SAFE_INTEGER : c);
const capsSo = (): number[] => [...new Set(SO_TU_WORDS.map(capOf).filter((c) => c >= 0))].sort((a, b) => thuTuCap(a) - thuTuCap(b));
/** Từ HSK của sổ — dải "n/N" mọi cấp không tính sổ Quanh ta (R-VAT-6). */
const HSK_WORDS: readonly string[] = SO_TU_WORDS.filter((w) => capOf(w) > 0);

/** Mã từ của tab [tab] (cấp HSK thứ [tab]) theo thứ tự lưới Sổ từ — cho "từ trước / sau" ở trang từ (R-VAT-6). */
export function tuCuaTab(tab: number): string[] {
  const caps = capsSo();
  const c = caps[Math.max(0, Math.min(tab, caps.length - 1))];
  return c === undefined ? [] : SO_TU_WORDS.filter((w) => capOf(w) === c);
}

/**
 * Sổ từ (R-VAT-6, V-156, V-161): **mọi từ của sổ HSK**, tab theo **cấp HSK** (`Tu.cap` — thêm HSK 3 vào dữ liệu là có tab).
 * [tab] = chỉ số tab; `null` → cấp thấp nhất còn từ chưa nhặt (nhặt hết → cấp thấp nhất). [page] = mặt sổ; `null` → mặt có ô
 * chưa nhặt đầu tiên. [places] dùng tìm nơi có vật của từ (nơi [here] trước). Dải `ribbon` n/N mọi từ, `progress` n/N cấp đang mở.
 * [per] = ô mỗi mặt (`SO_TU_O` ngang, `SO_TU_O_DOC` dọc).
 */
export function soTu(s: TuVatState, places: readonly NoiTu[], here: string, tab: number | null, page: number | null = 0, per = SO_TU_O): SoTuView {
  const got = new Set(s.nhat);
  const star = new Set(s.noi);
  const caps = capsSo();
  const dau = caps.findIndex((c) => SO_TU_WORDS.some((w) => capOf(w) === c && !got.has(w)));
  const i = caps.length ? (tab === null ? Math.max(0, dau) : Math.max(0, Math.min(tab, caps.length - 1))) : 0;
  const words = caps.length ? SO_TU_WORDS.filter((w) => capOf(w) === caps[i]) : [];
  const pages = Math.max(1, Math.ceil(words.length / per));
  const chua = words.findIndex((w) => !got.has(w));
  const want = page === null ? (chua < 0 ? 0 : Math.floor(chua / per)) : page;
  const p = Math.min(pages - 1, Math.max(0, Math.floor(want)));
  return {
    ribbon: `${HSK_WORDS.filter((w) => got.has(w)).length}/${HSK_WORDS.length}`,
    tabs: caps.map(tenCap),
    caps,
    tab: i,
    progress: `${words.filter((w) => got.has(w)).length}/${words.length}`,
    page: p,
    pages,
    pageLabel: `${p + 1}/${pages}`,
    cells: words.slice(p * per, p * per + per).map((w) => {
      const place = noiCua(w, places, here);
      return { word: w, got: got.has(w), star: star.has(w), place, goi: goiYTu(w, place) };
    }),
  };
}

/** Thời gian thu giọng (R-VAT-4) và chờ người học nói ở cách cũ (R-TU-3), giây. */
export const THU_GIAY = 3;
export const CHO_NOI_GIAY = 2;

/**
 * Cách Nói theo trên thẻ (R-VAT-4, R-TU-3): `thu` = thu âm rồi nghe lại (máy thu được, chưa bị từ chối quyền); `cu` = phát mẫu →
 * chờ → phát lại mẫu (không thu được, có âm mẫu); `tat` = không thu được và chưa có âm → nút mờ.
 */
export function noiTheoCach(micOk: boolean, hasAudio: boolean): 'thu' | 'cu' | 'tat' {
  if (micOk) return 'thu';
  return hasAudio ? 'cu' : 'tat';
}

/** NPC giao "nghe rồi tìm" (R-VAT-5): Mặc Ông — ông thầy già đứng cạnh bảng trong Học Đường (sau Truyền Tống Đài), Khởi Nguyên Trấn. */
export const MAC_ONG = 'su-phu';

/**
 * Thoại Mặc Ông có thêm "Chơi nghe rồi tìm" (R-VAT-5): thay lựa chọn "học thế nào" ở câu chào (câu học vẫn tới được qua "đi thế
 * nào" → "đi được những đâu") — giữ tối đa 3 lựa chọn mỗi câu.
 */
export function macOngCoTim(d: Dialog): Dialog {
  return {
    ...d,
    lines: d.lines.map((l) =>
      l.id === d.start ? { ...l, choices: l.choices.map((c) => (c.next === 'hoc' ? { text: 'Chơi nghe rồi tìm', next: null, action: 'vat' as const } : c)) } : l,
    ),
  };
}
