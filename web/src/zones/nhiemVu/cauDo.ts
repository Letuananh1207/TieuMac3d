/**
 * Câu đố trong khung thoại (R-NHIEM-7): một câu dạng R-TU-2 a (chữ → nghĩa) hoặc d (nghĩa → chữ), **3 lựa chọn** (đáp án + 2 nhiễu
 * cùng cấp — dựng bằng `cauHoi` / `cauHoiBo` rồi bớt nhiễu). Từ hỏi lấy trong `nhom` (nếu có trong sổ) hoặc cả cấp, ưu tiên từ đã
 * nhặt, không hỏi lại từ vừa hỏi. Bộ thủ (cấp 0): chữ bộ → nghĩa / nghĩa → bộ. Thuần.
 */
import { cauHoiBo } from '../boThu/cauHoiBo';
import { TU_BO } from '../boThu/boThu';
import { cauHoi, type CauHoi, type DangCau } from '../tuVung/cauHoi';
import { TU_SO, type Tu } from '../tuVung/tu';
import type { CapNv } from './kieu';

export interface CauDo {
  tu: Tu;
  /** lời hỏi ("Chữ 茶 nghĩa là gì?") */
  hoi: string;
  /** 3 lựa chọn */
  chon: string[];
  dung: number;
  /** câu nhắc khi sai: chữ · pinyin · nghĩa */
  nhac: string;
}

const SO_CHON = 3;

/** Bớt câu [q] còn 3 lựa chọn (giữ đáp án, giữ thứ tự tương đối). */
export function botChon(q: CauHoi, rand: () => number): { chon: string[]; dung: number } {
  const nhieu = q.options.map((_, i) => i).filter((i) => i !== q.answer);
  const bo = new Set<number>();
  while (nhieu.length - bo.size > SO_CHON - 1) bo.add(nhieu[Math.floor(rand() * nhieu.length)]);
  const giu = q.options.map((_, i) => i).filter((i) => !bo.has(i));
  return { chon: giu.map((i) => q.options[i]), dung: giu.indexOf(q.answer) };
}

/** Bể từ của cấp (cấp 3+ có khi chưa nạp — rỗng thì ghép nạp trước: `napCap`). */
export function beTu(cap: CapNv): readonly Tu[] {
  return cap === 0 ? TU_BO : TU_SO.filter((t) => t.cap === cap);
}

/**
 * Một câu đố về cấp [cap]. [nhom] = từ ưu tiên hỏi; [daNhat] = từ đã nhặt (ưu tiên); [boQua] = từ vừa hỏi (không hỏi lại).
 * Bể rỗng → `null`.
 */
export function taoCauDo(
  cap: CapNv,
  nhom: readonly string[] | undefined,
  daNhat: ReadonlySet<string>,
  boQua: ReadonlySet<string>,
  rand: () => number = Math.random,
): CauDo | null {
  const be = beTu(cap);
  if (be.length < SO_CHON) return null;
  const trongNhom = nhom ? be.filter((t) => nhom.includes(t.id)) : [];
  const ung = (trongNhom.length ? trongNhom : be).filter((t) => !boQua.has(t.id));
  const nguon = ung.length ? ung : trongNhom.length ? trongNhom : be;
  const daHoc = nguon.filter((t) => daNhat.has(t.id));
  const chonTu = daHoc.length && rand() < 0.7 ? daHoc : nguon;
  const tu = chonTu[Math.floor(rand() * chonTu.length)];
  const kind: DangCau = rand() < 0.5 ? 'chu-nghia' : 'nghia-chu';
  const q = cap === 0 ? cauHoiBo(kind, tu as (typeof TU_BO)[number], [], TU_BO, rand) : cauHoi(kind, tu, daNhat, be, rand);
  const { chon, dung } = botChon(q, rand);
  const hoi = q.kind === 'nghia-chu' ? `"${tu.meaning}" viết thế nào?` : `Chữ ${tu.han} nghĩa là gì?`;
  return { tu, hoi, chon, dung, nhac: `${tu.han} · ${tu.pinyin} · ${tu.meaning}` };
}
