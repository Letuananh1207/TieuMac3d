/**
 * Màn học trong lớp (thiết kế 2026-11-22.19 `LopHoc-buoi-*`, `-kiem-tra-*`, `-ket-qua-*`): buổi học = **trang từ Sổ từ** (R-HANH-3),
 * câu nhanh (dùng thẻ câu + phương án của bài kiểm tra, chấm tại chỗ), cuối buổi; bài kiểm tra (chấm khi nộp — R-LOP-4), kết quả;
 * hộp xác nhận chung. Mỗi hàm trả hai trang (ngang trái / phải; dọc nối nhau). Chữ Hán chỉ là nội dung học. DOM: createElement /
 * textContent.
 */
import { DIEM_DAT, SO_CAU_THI, tenCap } from '../zones/lopHoc';
import { soDungNhanh, type BuoiRun } from '../zones/lopHocBuoi';
import { cauCuoi, soDaLam, tuLamSai, type ExamRun } from '../zones/lopHocThi';
import { bangThiVuot, deCau, loiKetQua, loiXongBuoi, ngayNgan, type TienDo } from '../zones/lopHocView';
import type { CauHoi } from '../zones/tuVung/cauHoi';
import type { CapView, KhoaLuu } from '../zones/lopHoc';
import type { CauThi } from '../zones/lopHocThi';
import type { Tu } from '../zones/tuVung/tu';
import { nhanNut } from '../zones/phimNut';
import { h } from './chatText';
import { COIN, ICON_CHECK, STROKE, svgIcon } from './decorIcons';
import { baOThuong, chipCap, chipTu, icon, ICON_GIAY, loiThay, nut, trang, type HaiTrang } from './lopHocTrang';
import { phatTu } from './amTu';
import { ngheButton } from './theTu';
import { phimNho } from './phimNho';
import { hinhVat } from './soTuPanel';
import { ICON_BOOK } from './toolbarIcons';
import { ICON_LOA } from './tuVatIcons';

/** Hàng "‹ Lộ trình" + chip cấp + chấm trang; dòng chủ đề + "Từ i / k". */
function dauBuoi(r: BuoiRun, veLoTrinh: () => void, phai: string): HTMLElement {
  const box = h('div', 'lh-b-dau');
  const hang = h('div', 'lh-b-hang');
  const lai = h('button', 'tt-so lh-lai', '‹ Lộ trình');
  lai.type = 'button';
  lai.append(phimNho(nhanNut('quayLai')));
  lai.addEventListener('click', veLoTrinh);
  const cham = h('div', 'lh-cham');
  cham.setAttribute('aria-hidden', 'true');
  r.words.forEach((_, i) => cham.append(h('i', r.phase === 'tu' && i === r.page ? 'on' : r.phase !== 'tu' || i < r.page ? 'qua' : '')));
  hang.append(lai, chipCap(r.lesson.cap), cham);
  const ten = h('div', 'lh-b-ten');
  ten.append(h('b', '', r.lesson.ten), h('span', '', phai));
  box.append(hang, ten);
  return box;
}

/** (3) Trang từ của buổi: trái hình + chữ + pinyin + nghĩa; phải câu ví dụ + "Nói theo". */
export function trangTuBuoi(r: BuoiRun, noiTheo: HTMLElement, anh: (w: string) => string | null, veLoTrinh: () => void): HaiTrang {
  const t = r.words[r.page];
  const p1 = trang('lh-tu');
  const han = h('div', 'han lh-tu-han', t.han);
  han.lang = 'zh';
  const am = h('div', 'lh-tu-am');
  am.append(h('b', '', t.pinyin), ngheButton(t, 26, nhanNut('ngheLai')));
  const url = anh(t.id);
  p1.append(dauBuoi(r, veLoTrinh, `Từ ${r.page + 1} / ${r.words.length}`), ...(url ? [hinhVat(url, 'lh-tu-hinh')] : []), han, am, h('div', 'lh-tu-nghia', t.meaning));
  const p2 = trang('lh-p-phai lh-tu-phai');
  const dong = h('div', 'lh-cau-dong');
  const ch = h('div', 'han lh-cau-han', t.example.han);
  ch.lang = 'zh';
  const nghe = h('button', t.amCau ? 'tv-nghe lh-cau-nghe' : 'tv-nghe lh-cau-nghe im');
  nghe.type = 'button';
  nghe.setAttribute('aria-label', 'Nghe câu ví dụ');
  nghe.append(svgIcon(ICON_LOA, 22, undefined, { ...STROKE, 'stroke-width': '2.2' }), phimNho(`⇧ ${nhanNut('ngheLai')}`));
  nghe.addEventListener('click', () => phatTu(t, true));
  dong.append(ch, nghe);
  p2.append(h('div', 'lh-nhan', 'Câu ví dụ'), dong, h('div', 'lh-cau-py', t.example.pinyin), h('div', 'lh-cau-nghia', t.example.meaning), h('div', 'lh-nhan', 'Nói theo'), noiTheo);
  return [p1, p2];
}

/** Thẻ câu: đề + chữ Hán to (a, c) hoặc nghĩa (d). */
function theCau(q: CauHoi, word: Tu): HTMLElement {
  const d = deCau(q.kind);
  const the = h('div', 'lh-the-cau');
  const hien = d.hien === 'han' ? h('div', 'han lh-cau-to', word.han) : h('div', 'lh-cau-nghia-to', word.meaning);
  if (d.hien === 'han') hien.lang = 'zh';
  the.append(h('div', 'lh-de', d.de), hien);
  return the;
}

/**
 * 4 phương án (A–D, ô phím 1–4). [chon] = đã chọn; [dung] = hiện đáp án (câu nhanh sau khi chọn) — bài kiểm tra không hiện
 * (R-LOP-4).
 */
function phuongAn(q: CauHoi, chon: number, dung: boolean, pick: (i: number) => void): HTMLElement {
  const box = h('div', 'lh-pa');
  q.options.forEach((o, i) => {
    const cls = dung && i === q.answer ? ' dung' : dung && i === chon ? ' sai' : i === chon ? ' chon' : '';
    const b = h('button', `lh-pa-o${cls}`);
    b.type = 'button';
    const chu = h('span', q.kind === 'nghia-chu' || q.kind === 'nghe-chu' ? 'han lh-pa-han' : '', o);
    if (q.kind === 'nghia-chu' || q.kind === 'nghe-chu') chu.lang = 'zh';
    b.append(h('i', 'lh-pa-chu', 'ABCD'[i] ?? ''), chu, phimNho(String(i + 1), 'tp'));
    b.addEventListener('click', () => pick(i));
    box.append(b);
  });
  return box;
}

export interface CauNhanhHooks {
  chon(i: number): void;
  sau(): void;
  veLoTrinh(): void;
}

/** Câu nhanh cuối buổi (R-HANH-3): mỗi từ 1 câu, chấm tại chỗ (đúng ngọc / sai son), "Câu sau ›" khi đã chọn. */
export function trangCauNhanh(r: BuoiRun, k: CauNhanhHooks): HaiTrang {
  const q = r.quiz[r.at];
  const chon = r.picked[r.at];
  const p1 = trang('lh-thi');
  p1.append(dauBuoi(r, k.veLoTrinh, `Câu nhanh ${r.at + 1} / ${r.quiz.length}`), theCau(q, r.words[r.at]));
  const p2 = trang('lh-p-phai lh-thi-phai');
  const sau = nut('son', r.at + 1 >= r.quiz.length ? 'Xong buổi' : 'Câu sau', k.sau, { phim: 'xacNhan' });
  sau.disabled = chon < 0;
  const nuts = h('div', 'lh-nuts');
  nuts.append(sau);
  p2.append(phuongAn(q, chon, chon >= 0, k.chon), h('div', 'lh-gian'), h('div', 'lh-phu', chon < 0 ? 'Chọn một đáp án.' : chon === q.answer ? 'Đúng rồi!' : 'Chưa đúng — nhớ lại nhé.'), nuts);
  return [p1, p2];
}

export interface XongBuoi {
  /** lần đầu học buổi này (có +10) */
  moi: boolean;
  amount: number;
  td: TienDo;
  /** buổi kế sau buổi này (học tiếp) */
  tiep: { index: number; ten: string } | null;
}

/** Cuối buổi: lời thầy, ấn "Xong", câu nhanh đúng a/b, từ mới vào Sổ từ, +10 (lần đầu), tiến độ, "Học tiếp" / "Về lộ trình". */
export function trangXongBuoi(r: BuoiRun, x: XongBuoi, k: { tiep(): void; veLoTrinh(): void }): HaiTrang {
  const dung = soDungNhanh(r);
  const p1 = trang('lh-xong');
  const dau = h('div', 'lh-xong-dau');
  const an = h('div', 'lh-an-xong', 'Xong');
  const t = h('div', 'lh-xong-t');
  t.append(h('em', '', 'HOÀN THÀNH'), h('b', '', `Buổi ${r.index} · ${r.lesson.ten}`));
  dau.append(an, t);
  const cau = h('div', 'lh-xong-cau');
  cau.append(icon(ICON_CHECK, 16, '3'), h('span', '', `Câu nhanh: đúng ${dung}/${r.quiz.length} câu`));
  const chips = h('div', 'lh-chips');
  for (const w of r.words) chips.append(chipTu(w.han, w.pinyin));
  p1.append(loiThay(loiXongBuoi(r.words.length, dung, r.lesson.ten)), dau, cau, h('div', 'lh-nhan', x.moi ? `${r.words.length} từ mới vào Sổ từ` : `${r.words.length} từ của buổi`), chips);
  const p2 = trang('lh-p-phai lh-xong-phai');
  if (x.moi && x.amount > 0) {
    const xu = h('div', 'lh-xong-xu');
    xu.append(svgIcon(COIN, 30, '0 0 100 100'), h('b', '', `+${x.amount} Văn tiền`), h('span', '', 'buổi mới'));
    p2.append(xu);
  }
  const td = h('div', 'lh-xong-td');
  td.append(icon(ICON_BOOK, 15), h('span', '', `Tiến độ ${tenCap(r.lesson.cap)}: ${x.td.done}/${x.td.total} buổi (${x.td.pct}%)`));
  const vach = h('div', 'lh-vach');
  const day = h('i');
  day.style.width = `${x.td.pct}%`;
  vach.append(day);
  const nuts = h('div', 'lh-nuts');
  if (x.tiep) nuts.append(nut('son', `Học tiếp: Buổi ${x.tiep.index} · ${x.tiep.ten}`, k.tiep, { icon: ICON_BOOK, phim: 'xacNhan' }));
  nuts.append(nut('giay', 'Về lộ trình', k.veLoTrinh));
  p2.append(td, vach, h('div', 'lh-gian'), nuts);
  return [p1, p2];
}

export interface ThiHooks {
  chon(i: number): void;
  truoc(): void;
  sau(): void;
}

/** (4) Câu bài kiểm tra: "Câu i / 30", vạch 30 đoạn, thẻ câu, 4 phương án (chỉ đánh dấu), "‹ Câu trước" / "Câu sau ›" | "Nộp bài". */
export function trangThi(r: ExamRun, k: ThiHooks): HaiTrang {
  const q = r.qs[r.at];
  const lam = soDaLam(r);
  const dau = h('div', 'lh-td lh-thi-dau');
  const dong = h('div', 'lh-td-dong');
  dong.append(chipCap(r.cap), h('b', '', `Câu ${r.at + 1} / ${r.qs.length}`), h('span', 'lh-thi-lam', `đã làm ${lam} câu · cần đạt ${DIEM_DAT}`));
  const vach = h('div', 'lh-vach30');
  r.qs.forEach((_, i) => vach.append(h('i', i === r.at ? 'on' : r.answers[i] >= 0 ? 'lam' : '')));
  dau.append(dong, vach);
  const p1 = trang('lh-thi');
  p1.append(dau, theCau(q, q.word));
  const p2 = trang('lh-p-phai lh-thi-phai');
  const truoc = nut('giay', 'Câu trước', k.truoc, { phim: 'trangTruoc' });
  truoc.disabled = r.at === 0;
  const cuoi = cauCuoi(r);
  const sau = nut('son', cuoi ? 'Nộp bài' : 'Câu sau', k.sau, { phim: 'xacNhan' });
  const nuts = h('div', 'lh-nuts lh-nuts-ngang');
  nuts.append(truoc, sau);
  p2.append(phuongAn(q, r.answers[r.at], false, k.chon), h('div', 'lh-gian'), h('div', 'lh-phu', 'Chọn xong bấm Câu sau. Điểm hiện khi nộp bài.'), nuts);
  return [p1, p2];
}

export interface KetQua {
  correct: number;
  passed: boolean;
  /** ngày thi lại (mã ngày VN) khi chưa đạt */
  retakeDay: number;
}

/** (5) Kết quả: điểm + ấn "Đạt" / dấu "Chưa đạt", lời thầy; đạt → 3 ô thưởng + "Xem chứng chỉ" / "Về lớp"; chưa đạt → thi lại + từ làm sai. */
export function trangKetQua(r: ExamRun, kq: KetQua, k: { xemChungChi(): void; veLop(): void; veLoTrinh(): void }): HaiTrang {
  const p1 = trang('lh-kq');
  const diem = h('div', `lh-diem${kq.passed ? ' dat' : ''}`);
  const so = h('div', 'lh-diem-so');
  so.append(h('b', '', String(kq.correct)), h('span', '', `/ ${SO_CAU_THI}`));
  const trai = h('div', 'lh-diem-t');
  trai.append(h('em', '', 'SỐ CÂU ĐÚNG'), so, h('small', '', `cần ${DIEM_DAT} câu để đạt`));
  diem.append(trai, h('div', kq.passed ? 'lh-an-dat' : 'lh-an-chua', kq.passed ? 'Đạt' : 'Chưa đạt'));
  p1.append(diem);
  const p2 = trang('lh-p-phai lh-kq-phai');
  const nuts = h('div', 'lh-nuts');
  if (kq.passed) {
    p1.append(loiThay(loiKetQua(r.cap, true)));
    p2.append(h('div', 'lh-nhan', 'Phần thưởng'), baOThuong(r.cap, true), h('div', 'lh-gian'));
    nuts.append(nut('son', 'Xem chứng chỉ', k.xemChungChi, { icon: ICON_GIAY, phim: 'xacNhan' }), nut('giay', 'Về lớp', k.veLop));
  } else {
    const thieu = Math.max(0, DIEM_DAT - kq.correct);
    const hen = h('div', 'lh-hen');
    hen.append(icon([['circle', { cx: '12', cy: '12', r: '8.5' }], ['path', { d: 'M12 7.5V12l3 2' }]], 16), h('span', '', `Còn thiếu ${thieu} câu. Thi lại từ ngày mai (${ngayNgan(kq.retakeDay)}).`));
    p1.append(hen, loiThay(loiKetQua(r.cap, false)));
    const sai = tuLamSai(r);
    const chips = h('div', 'lh-chips');
    for (const w of sai) chips.append(chipTu(w.han, w.pinyin));
    p2.append(h('div', 'lh-nhan', `Từ làm sai (${sai.length})`), chips, h('div', 'lh-gian'));
    nuts.append(nut('son', 'Về lộ trình', k.veLoTrinh, { phim: 'xacNhan' }));
  }
  p2.append(nuts);
  return [p1, p2];
}

export interface Hop {
  title: string;
  body: string;
  rows?: [string, string][];
  thay?: boolean;
  huy: string;
  ok: string;
}

/** Hộp xác nhận (giấy viền gỗ, phủ tối): ảnh thầy (tuỳ) + tiêu đề + lời + bảng; "huỷ" giấy (Esc) / "đồng ý" son (Enter). */
export function hopXacNhan(o: Hop, k: { huy(): void; ok(): void }, mat?: HTMLElement): HTMLElement {
  const box = h('div', 'lh-hop');
  box.setAttribute('role', 'alertdialog');
  box.setAttribute('aria-label', o.title);
  const dau = h('div', 'lh-hop-dau');
  if (o.thay && mat) dau.append(mat);
  const t = h('div', 'lh-hop-t');
  t.append(h('b', '', o.title), h('span', '', o.body));
  dau.append(t);
  box.append(dau);
  if (o.rows?.length) {
    const bang = h('div', 'lh-hop-bang');
    for (const [a, b] of o.rows) {
      const r = h('div', 'lh-hop-row');
      r.append(h('span', '', a), h('b', '', b));
      bang.append(r);
    }
    box.append(bang);
  }
  const nuts = h('div', 'lh-nuts-ngang lh-hop-nuts');
  nuts.append(nut('giay', o.huy, k.huy, { phim: 'huy' }), nut('son', o.ok, k.ok, { phim: 'xacNhan' }));
  box.append(nuts);
  return box;
}

/** Hộp đang mở: bắt đầu thi (vượt cấp / thường) · nộp bài · dừng bài. */
export type HopMo = { kind: 'thi'; cap: number; vuot: boolean } | { kind: 'nop' } | { kind: 'dung' };

/** Nội dung hộp (chuỗi `courseSkipConfirm*`, `courseSubmit*`, `courseQuit*`); [run] = bài đang làm (hộp nộp). */
export function noiDungHop(hp: HopMo, run: ExamRun | null): Hop {
  if (hp.kind === 'thi') {
    return hp.vuot
      ? { title: `Thi vượt cấp ${tenCap(hp.cap)}?`, body: 'Làm ngay bài kiểm tra cuối cấp, không cần học buổi.', rows: bangThiVuot(hp.cap), thay: true, huy: 'Để sau', ok: 'Bắt đầu thi' }
      : { title: `Làm bài kiểm tra ${tenCap(hp.cap)}?`, body: 'Chọn xong mỗi câu bấm Câu sau — điểm hiện khi nộp bài.', rows: bangThiVuot(hp.cap), thay: true, huy: 'Để sau', ok: 'Bắt đầu thi' };
  }
  if (hp.kind === 'nop') {
    return {
      title: 'Nộp bài kiểm tra?',
      body: 'Nộp rồi không sửa được nữa.',
      rows: [['Đã làm', `${run ? soDaLam(run) : 0}/${run?.qs.length ?? SO_CAU_THI} câu`], ['Cần đạt', `${DIEM_DAT} câu`]],
      huy: 'Xem lại',
      ok: 'Nộp bài',
    };
  }
  return { title: 'Dừng bài kiểm tra?', body: 'Lần này không tính, chưa mất lượt thi.', huy: 'Làm tiếp', ok: 'Dừng lại' };
}

/** Khoá học như màn cần (đọc mới mỗi lần vẽ). */
export interface LopHocData {
  views: CapView[];
  lessons: ReadonlySet<string>;
  khoa: KhoaLuu;
  today: number;
}

export interface LopHocHooks {
  data(): LopHocData;
  /** tên người học trên giấy chứng nhận */
  name(): string;
  anh(word: string): string | null;
  /** "Giống rồi" ở Nói theo → sao Sổ từ (R-VAT-4) */
  said(t: Tu): void;
  /** đăng ký cấp (R-LOP-2); `false` = không được */
  dangKy(cap: number): Promise<boolean>;
  /** tới cuối buổi (R-LOP-3): ghi buổi + thưởng; `null` = không ghi được */
  xongBuoi(r: BuoiRun): Promise<{ amount: number } | null>;
  /** nộp bài (R-LOP-4); `null` = không ghi được */
  nopBai(r: ExamRun): Promise<KetQua | null>;
  /** đề 30 câu */
  deThi(cap: number, vuot: boolean): CauThi[];
  closed(): void;
}
