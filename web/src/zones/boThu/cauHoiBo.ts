/**
 * Câu hỏi bộ thủ (R-TU-2 — V-261 B2): 5 dạng — **bộ → nghĩa** (`chu-nghia`) · **bộ → tên Hán Việt** (`bo-hanviet`) · **nghĩa →
 * bộ** (`nghia-chu`) · **chữ → bộ** (`chu-bo`, "河 có bộ nào?") · **nghe tên bộ → bộ** (`nghe-bo` — thầy đọc tên, bảng ghi tên).
 * 4 phương án khác nhau, đúng 1; nhiễu là bộ khác, **ưu tiên bộ cùng buổi / đã học**, không trùng nghĩa / tên; câu chữ → bộ bỏ
 * bộ có cùng chữ ví dụ. Bài kiểm tra cuối khoá: 30 bộ khác nhau, 5 dạng trộn đều (6 câu mỗi dạng). Thuần.
 */
import { cauHoi, SO_PHUONG_AN, type CauHoi, type DangCau } from '../tuVung/cauHoi';
import { dangTrongChu, tenHanViet, TU_BO, type TuBo } from './boThu';

/** Dạng câu của bài kiểm tra Bộ thủ (xoay vòng). */
export const DANG_THI_BO: readonly DangCau[] = ['chu-nghia', 'bo-hanviet', 'nghia-chu', 'chu-bo', 'nghe-bo'];

function xao<T>(a: readonly T[], rand: () => number): T[] {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Nhãn phương án của bộ [t] theo dạng câu. */
function nhan(kind: DangCau, t: TuBo): string {
  if (kind === 'chu-nghia') return t.meaning;
  if (kind === 'bo-hanviet') return tenHanViet(t.bo);
  if (kind === 'chu-bo') return dangTrongChu(t.bo);
  return t.han;
}

/**
 * Một câu dạng [kind] về bộ [t]; [learned] = mã bộ ưu tiên làm nhiễu (cùng buổi / đã học). Câu `chu-bo` cần bộ có chữ ví dụ —
 * không có thì đổi sang `nghia-chu`.
 */
export function cauHoiBo(
  kind: DangCau,
  t: TuBo,
  learned: Iterable<string> = [],
  pool: readonly TuBo[] = TU_BO,
  rand: () => number = Math.random,
): CauHoi {
  const k: DangCau = kind === 'chu-bo' && !t.bo.viDu.length ? 'nghia-chu' : kind;
  if (k === 'nghia-chu') return cauHoi(k, t, learned, pool, rand);
  if (k !== 'bo-hanviet' && k !== 'chu-bo' && k !== 'nghe-bo') return cauHoi('chu-nghia', t, learned, pool, rand);
  const hoc = new Set(learned);
  const chu = k === 'chu-bo' ? t.bo.viDu[Math.floor(rand() * t.bo.viDu.length)].han : undefined;
  const ok = pool.filter((x) => x.id !== t.id && x.bo.hv !== t.bo.hv && !(chu && x.bo.viDu.some((v) => v.han === chu)));
  const nhieu = xao(ok, rand).sort((a, b) => (hoc.has(a.id) ? 0 : 1) - (hoc.has(b.id) ? 0 : 1));
  const right = nhan(k, t);
  const seen = new Set([right]);
  const picks: TuBo[] = [];
  for (const x of nhieu) {
    if (picks.length >= SO_PHUONG_AN - 1) break;
    const v = nhan(k, x);
    if (seen.has(v)) continue;
    seen.add(v);
    picks.push(x);
  }
  const answer = Math.floor(rand() * (picks.length + 1));
  const ds = [...picks];
  ds.splice(answer, 0, t);
  return {
    kind: k,
    options: ds.map((x) => nhan(k, x)),
    answer,
    ...(chu ? { chu, phu: ds.map((x) => tenHanViet(x.bo)) } : {}),
  };
}

/** 30 câu (hoặc ít hơn khi bể nhỏ) bài kiểm tra Bộ thủ — 30 bộ khác nhau, 5 dạng trộn đều. */
export function deThiBo(n: number, rand: () => number, pool: readonly TuBo[] = TU_BO): { word: TuBo; q: CauHoi }[] {
  const chon = xao(pool, rand).slice(0, n);
  const dang = xao(
    chon.map((_, i) => DANG_THI_BO[i % DANG_THI_BO.length]),
    rand,
  );
  const ids = pool.map((t) => t.id);
  return chon.map((word, i) => ({ word, q: cauHoiBo(dang[i], word, ids, pool, rand) }));
}
