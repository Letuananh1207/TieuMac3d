/**
 * Kiểm dữ liệu từ vựng (R-TU-4) — `npm run tu:check` (`web/scripts/check-tu.mjs`) gọi hàm này; test `tu.test.ts`.
 * Lỗi → build dừng; cảnh báo chỉ in (đa âm để soát tai, chưa có âm).
 */
import { NGOAI_30 } from '../sach/napSan';
import { hanCuaMa } from '../sach/word';
import { BAI_HOC, type BaiHoc } from './bai';
import { CHU_DA_AM, khopSoChu, soChu, tachAmTiet } from './thanh';
import { CAP_QUANH_TA, TU_SO, type Tu } from './tu';

/** Một mục của bảng chuẩn HSK 3.0 (`data/hsk30/hsk30.tsv` — `check-tu.mjs` đọc rồi đưa vào). */
export interface MucNguon {
  chu: string;
  cap: number;
}

const HAN = /\p{Script=Han}/u;
/** Tên riêng được dùng trong câu ví dụ dù không thuộc sổ (như câu mẫu cũ). */
const TEN_RIENG = '王李张明红';
/** Cấp phạm vi câu ví dụ của sổ Quanh ta (từ ngoài HSK — câu dùng từ HSK 1–2). */
const CAP_CAU_QUANH_TA = 2;

export interface KetQuaKiem {
  loi: string[];
  canhBao: string[];
  /** số từ chưa có âm từ (gộp một dòng cảnh báo) */
  thieuAm: number;
}

/**
 * [nguon] (bảng chuẩn, chỉ các cấp đang có dữ liệu) → đối chiếu từng cấp: mỗi mục bảng chuẩn có đúng một từ cùng chữ, cùng cấp;
 * từ thừa chỉ được là từ giáo trình cũ ngoài 3.0 (`NGOAI_30`).
 */
export function kiemTuVung(tu: readonly Tu[] = TU_SO, bai: readonly BaiHoc[] = BAI_HOC, nguon?: readonly MucNguon[]): KetQuaKiem {
  const loi: string[] = [];
  const canhBao: string[] = [];
  const seen = new Set<string>();
  // chữ dùng được trong câu ví dụ của cấp n = chữ của mọi từ cấp ≤ n (R-TU-4 — câu ví dụ trong phạm vi cấp)
  const chuCap = new Map<number, Set<string>>();
  const caps = [...new Set(tu.map((t) => t.cap).filter((c) => c > 0))].sort((a, b) => a - b);
  for (const c of caps) {
    const s = new Set<string>(TEN_RIENG);
    for (const t of tu) if (t.cap > 0 && t.cap <= c) for (const ch of t.han) s.add(ch);
    for (const m of nguon ?? []) if (m.cap <= c) for (const ch of m.chu) s.add(ch);
    chuCap.set(c, s);
  }
  const chuDuoc = (cap: number) => chuCap.get(cap === CAP_QUANH_TA ? CAP_CAU_QUANH_TA : cap) ?? chuCap.get(caps[caps.length - 1]);
  for (const t of tu) {
    if (seen.has(t.id)) loi.push(`${t.id}: trùng mã từ`);
    seen.add(t.id);
    if (hanCuaMa(t.id) !== t.han || (t.id.includes('#') && !/^[^#]+#[0-9a-z]+$/.test(t.id))) loi.push(`${t.id}: mã phải là chữ hoặc chữ#hậu-tố (a–z, 0–9)`);
    if (!t.han || !t.pinyin || !t.meaning || !t.example.han || !t.example.pinyin || !t.example.meaning) {
      loi.push(`${t.id}: thiếu chữ / pinyin / nghĩa / câu ví dụ`);
    }
    const am = tachAmTiet(t.pinyin);
    if (!am) loi.push(`${t.id}: pinyin "${t.pinyin}" không tách được âm tiết (dấu thanh / vần sai?)`);
    else if (!khopSoChu(t.han, t.pinyin)) loi.push(`${t.id}: ${soChu(t.han)} chữ nhưng ${am.length} âm tiết ("${t.pinyin}")`);
    if (t.example.han && t.example.pinyin) {
      if (!tachAmTiet(t.example.pinyin)) loi.push(`${t.id}: pinyin câu ví dụ không tách được âm tiết`);
      else if (!khopSoChu(t.example.han, t.example.pinyin)) loi.push(`${t.id}: câu ví dụ ${soChu(t.example.han)} chữ nhưng pinyin ${tachAmTiet(t.example.pinyin)!.length} âm tiết`);
      const duoc = chuDuoc(t.cap);
      const ngoai = [...new Set([...t.example.han].filter((c) => HAN.test(c) && !t.han.includes(c) && duoc && !duoc.has(c)))];
      if (ngoai.length) canhBao.push(`${t.id}: câu ví dụ có chữ ngoài phạm vi cấp ${t.cap || CAP_CAU_QUANH_TA}: ${ngoai.join(' ')}`);
    }
    const da = [...t.han].filter((c) => CHU_DA_AM.has(c));
    if (da.length) canhBao.push(`${t.id} (${t.pinyin}): chữ đa âm ${da.join(' ')} — soát tai`);
  }
  const inBai = new Map<string, string>();
  for (const b of bai) {
    if (/\p{Script=Han}/u.test(b.ten)) loi.push(`${b.id} "${b.ten}": tên bài có chữ Hán (R-HUD-4)`);
    if (b.tu.length < 1) loi.push(`${b.id}: bài trống`);
    for (const id of b.tu) {
      if (!seen.has(id)) loi.push(`${b.id}: từ "${id}" không có trong sổ HSK`);
      else if (tu.find((t) => t.id === id)?.cap === CAP_QUANH_TA) loi.push(`${b.id}: từ "${id}" thuộc sổ Quanh ta, không vào bài`);
      const truoc = inBai.get(id);
      if (truoc) loi.push(`${id}: ở cả ${truoc} và ${b.id}`);
      inBai.set(id, b.id);
    }
  }
  if (nguon) loi.push(...doiChieuNguon(tu, nguon));
  return { loi, canhBao, thieuAm: tu.filter((t) => !t.am).length };
}

/** Đối chiếu sổ với bảng chuẩn theo từng cấp có trong [nguon] (đếm theo chữ — mục trùng chữ đếm nhiều lần). */
export function doiChieuNguon(tu: readonly Tu[], nguon: readonly MucNguon[]): string[] {
  const loi: string[] = [];
  const ngoai = new Set(NGOAI_30);
  for (const cap of [...new Set(nguon.map((m) => m.cap))].sort((a, b) => a - b)) {
    const dem = new Map<string, number>();
    for (const m of nguon) if (m.cap === cap) dem.set(m.chu, (dem.get(m.chu) ?? 0) + 1);
    for (const t of tu) if (t.cap === cap && !ngoai.has(t.id)) dem.set(t.han, (dem.get(t.han) ?? 0) - 1);
    for (const [chu, n] of dem) {
      if (n > 0) loi.push(`HSK ${cap}: thiếu ${n} mục "${chu}" của bảng chuẩn`);
      if (n < 0) loi.push(`HSK ${cap}: "${chu}" thừa ${-n} mục so với bảng chuẩn`);
    }
  }
  return loi;
}
