/**
 * Đề của trò từ vựng (R-TRO-4/5, V-262): nghĩa ngắn, thứ tự câu (từ sai ván trước hỏi trước), câu "nghĩa → chữ" dùng bộ dựng
 * câu chung R-TU-2 (`cauHoi`) với bể nhiễu = từ của cấp. Thuần, không DOM.
 */
import { cauHoi, SO_PHUONG_AN } from '../../zones/tuVung/cauHoi';
import type { Tu } from '../../zones/tuVung/tu';

/** Nghĩa ngắn dài tối đa chừng này ký tự (R-TRO-5). */
export const NGHIA_NGAN_TOI_DA = 18;

/** Nghĩa ngắn (R-TRO-5): nghĩa con đầu (cắt ở `,` / `;`), bỏ ngoặc; dài quá thì cắt ở khoảng trắng + "…". */
export function nghiaNgan(meaning: string, max = NGHIA_NGAN_TOI_DA): string {
  const bo = meaning.replace(/\([^)]*\)/g, '').replace(/（[^）]*）/g, '');
  const dau = bo.split(/[,;，；]/).map((s) => s.trim()).find(Boolean) ?? meaning.trim();
  const s = dau.replace(/\s+/g, ' ');
  if ([...s].length <= max) return s;
  const cat = [...s].slice(0, max).join('');
  const o = cat.lastIndexOf(' ');
  return `${(o > max / 2 ? cat.slice(0, o) : cat).trimEnd()}…`;
}

/** Từ của cấp [cap] theo thứ tự sổ (R-TRO-2). */
export const tuCuaCap = (so: readonly Tu[], cap: number): Tu[] => so.filter((t) => t.cap === cap);

/** Trộn Fisher–Yates (bản mới). */
export function xao<T>(a: readonly T[], rand: () => number): T[] {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Thứ tự câu của một ván (R-TRO-4): từ sai ván trước (theo thứ tự màn) trước, còn lại xáo. */
export function thuTuCau(tu: readonly Tu[], saiTruoc: readonly string[], rand: () => number): Tu[] {
  const sai = new Set(saiTruoc);
  return [...tu.filter((t) => sai.has(t.id)), ...xao(tu.filter((t) => !sai.has(t.id)), rand)];
}

/** Một câu của trò: lời hỏi + phương án (từ) + chỉ số đáp án. */
export interface CauTro {
  tu: Tu;
  hoi: string;
  phuongAn: Tu[];
  dung: number;
}

/**
 * Câu "nghĩa → chữ" (dạng d — R-TU-2, R-TRO-6): hỏi nghĩa ngắn của [tu], phương án = chữ; nhiễu từ [pool] (từ của cấp), trò ít
 * phương án hơn 4 thì bỏ bớt nhiễu (R-TRO-5).
 */
export function cauNghiaChu(tu: Tu, pool: readonly Tu[], rand: () => number, so = SO_PHUONG_AN): CauTro {
  const c = cauHoi('nghia-chu', tu, [], pool, rand);
  const theoChu = new Map<string, Tu>();
  for (const t of pool) if (!theoChu.has(t.han)) theoChu.set(t.han, t);
  let phuongAn = c.options.map((h, i) => (i === c.answer ? tu : theoChu.get(h))).filter((t): t is Tu => !!t);
  let dung = phuongAn.indexOf(tu);
  while (phuongAn.length > so) {
    const bo = [...phuongAn.keys()].filter((i) => i !== dung);
    const k = bo[Math.floor(rand() * bo.length)];
    phuongAn = phuongAn.filter((_, i) => i !== k);
    dung = phuongAn.indexOf(tu);
  }
  return { tu, hoi: nghiaNgan(tu.meaning), phuongAn, dung };
}

/**
 * Câu "chữ → nghĩa" (dạng a — R-TU-2) cho trò hiện nghĩa trên vật (Đưa cá: nhãn hang — R-TRO-10): phương án = từ, nhãn =
 * nghĩa ngắn; [so] phương án có **nghĩa ngắn khác nhau** (bỏ nhiễu trùng nghĩa ngắn với phương án đã chọn).
 */
export function cauChuNghia(tu: Tu, pool: readonly Tu[], rand: () => number, so = 3): CauTro {
  const theoNghia = new Map<string, Tu>();
  for (const t of pool) if (!theoNghia.has(t.meaning)) theoNghia.set(t.meaning, t);
  const c = cauHoi('chu-nghia', tu, [], pool, rand);
  const chon: Tu[] = [tu];
  const ngan = new Set([nghiaNgan(tu.meaning).toLowerCase()]);
  for (const m of c.options) {
    const t = theoNghia.get(m);
    if (!t || t === tu || chon.length >= so) continue;
    const n = nghiaNgan(t.meaning).toLowerCase();
    if (ngan.has(n)) continue;
    ngan.add(n);
    chon.push(t);
  }
  for (const t of xao(pool, rand)) {
    if (chon.length >= so) break;
    const n = nghiaNgan(t.meaning).toLowerCase();
    if (chon.includes(t) || t.han === tu.han || ngan.has(n)) continue;
    ngan.add(n);
    chon.push(t);
  }
  const phuongAn = xao(chon, rand);
  return { tu, hoi: tu.han, phuongAn, dung: phuongAn.indexOf(tu) };
}
