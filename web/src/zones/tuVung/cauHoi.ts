/**
 * Câu hỏi về từ (R-TU-2) — dạng câu + 4 phương án. Lịch ôn và lượt ôn đã bỏ cùng luồng học ở các map (V-206); bộ dựng câu
 * giữ lại cho buổi học / bài kiểm tra của lớp học (kế hoạch `docs/tasks/2026-11-22-lop-hoc-hsk.md`). Thuần, không three,
 * không DOM.
 */
import { bienThanh } from './thanh';
import { TU_VUNG, type Tu } from './tu';

/**
 * Dạng câu: a chữ → nghĩa · b nghe → nghĩa · c chữ → pinyin · d nghĩa → chữ · e nghe → chữ (R-TU-2). Khoá Bộ thủ thêm (dựng ở
 * `boThu/cauHoiBo.ts`; a / d dùng chung với bộ): `bo-hanviet` bộ → tên Hán Việt · `chu-bo` chữ → bộ · `nghe-bo` nghe tên bộ → bộ.
 */
export type DangCau = 'chu-nghia' | 'nghe-nghia' | 'chu-pinyin' | 'nghia-chu' | 'nghe-chu' | 'bo-hanviet' | 'chu-bo' | 'nghe-bo';

/** Số phương án mỗi câu (R-TU-2). */
export const SO_PHUONG_AN = 4;

/** Câu nghe (b / e — R-TU-2): đề là âm, không hiện chữ Hán (thiết kế 2026-12-02.3 `CauNghe-*`). */
export const laCauNghe = (k: DangCau): boolean => k === 'nghe-nghia' || k === 'nghe-chu';

/**
 * Dạng câu thật cho từ [t] (R-TU-2, R-AM-5): câu nghe chỉ ra với từ **có âm**; chưa có âm → câu chữ cùng loại đáp án (b → a,
 * e → d). Dạng khác giữ nguyên.
 */
export function dangCoAm(k: DangCau, t: Pick<Tu, 'am'>): DangCau {
  if (t.am || !laCauNghe(k)) return k;
  return k === 'nghe-nghia' ? 'chu-nghia' : 'nghia-chu';
}

export interface CauHoi {
  kind: DangCau;
  /** chữ phương án: nghĩa (a, b), pinyin (c), chữ Hán (d, e) */
  options: string[];
  /** chỉ số đáp án trong `options` */
  answer: number;
  /** câu `chu-bo`: chữ được hỏi ("河 có bộ nào?") */
  chu?: string;
  /** chữ phụ dưới từng phương án (câu `chu-bo`: tên Hán Việt của bộ) */
  phu?: string[];
}

/** Một từ kèm các câu hỏi về nó. */
export interface MucOn {
  word: Tu;
  questions: CauHoi[];
}

/** Các nghĩa con ("bố, ba" → ["bố", "ba"]) — hai từ chung một nghĩa con thì không cùng là phương án. */
function nghiaCon(m: string): string[] {
  return m
    .replace(/\(.*?\)/g, '')
    .split(/[,;]/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

const trungNghia = (a: Tu, b: Tu) => {
  const s = new Set(nghiaCon(a.meaning));
  return nghiaCon(b.meaning).some((x) => s.has(x));
};

const soChuCua = (t: Tu) => [...t.han].filter((c) => c !== '…').length;

function xao<T>(a: T[], rand: () => number): T[] {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Từ nhiễu theo thứ tự ưu tiên (R-TU-2): đã học → cùng cấp → còn lại; d / e ưu tiên cùng số chữ trong mỗi nhóm. */
function tuNhieu(tu: Tu, kind: DangCau, pool: readonly Tu[], learned: ReadonlySet<string>, rand: () => number): Tu[] {
  const ok = pool.filter((x) => x.id !== tu.id && x.han !== tu.han && !trungNghia(tu, x));
  const chu = kind === 'nghia-chu' || kind === 'nghe-chu';
  const rank = (x: Tu) =>
    (learned.has(x.id) ? 0 : x.cap === tu.cap ? 2 : 4) + (chu && soChuCua(x) !== soChuCua(tu) ? 1 : 0);
  // xáo trước rồi sắp ổn định theo hạng → trong cùng hạng thứ tự ngẫu nhiên
  return xao(ok, rand).sort((a, b) => rank(a) - rank(b));
}

const chuPhuongAn = (kind: DangCau, t: Tu) =>
  kind === 'chu-nghia' || kind === 'nghe-nghia' ? t.meaning : kind === 'chu-pinyin' ? t.pinyin : t.han;

/** Một câu dạng `kind` về từ `tu`: 3 nhiễu khác đáp án, khác nhau (R-TU-2); câu c nhiễu cùng âm khác thanh trước. */
export function cauHoi(
  kind: DangCau,
  tu: Tu,
  learned: Iterable<string> = [],
  pool: readonly Tu[] = TU_VUNG,
  rand: () => number = Math.random,
): CauHoi {
  const right = chuPhuongAn(kind, tu);
  const seen = new Set([right.toLowerCase()]);
  const picks: string[] = [];
  const add = (v: string) => {
    if (picks.length >= SO_PHUONG_AN - 1 || seen.has(v.toLowerCase())) return;
    seen.add(v.toLowerCase());
    picks.push(v);
  };
  if (kind === 'chu-pinyin') {
    for (const v of bienThanh(tu.pinyin)) add(v);
    const cung = pool.filter((x) => x.thanh.length === tu.thanh.length);
    for (const x of tuNhieu(tu, kind, cung, new Set(learned), rand)) add(x.pinyin);
  }
  for (const x of tuNhieu(tu, kind, pool, new Set(learned), rand)) add(chuPhuongAn(kind, x));
  // câu c: đổi thanh của nhiều âm tiết thì nhiều cách — xáo để đáp án không luôn ở ô "chưa đổi"
  const options = xao(picks, rand);
  const answer = Math.floor(rand() * (options.length + 1));
  options.splice(answer, 0, right);
  return { kind, options, answer };
}

/** Câu "Từ này nghĩa là gì?" lẻ (dạng a) — câu nhanh cuối bài (R-HANH-3). */
export const cauNghia = (tu: Tu, learned: Iterable<string> = [], rand: () => number = Math.random) =>
  cauHoi('chu-nghia', tu, learned, TU_VUNG, rand);
