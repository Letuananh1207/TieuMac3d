/**
 * Trang của **màn lớp thầy vùng** (thiết kế 2026-12-06.4 `LopVung-khoa-*`, `-thu-thach-*`, `-chung-chi-ngang`; R-VONG-1…4, R-LOP-4/5):
 * khung sổ "Giấy + son" của lớp học (`lopHocPanel.ts`), màu khoá **trúc**. Trang khoá: dòng Sổ tiến độ · lưới 10 bài / trang (ô 4 nấc +
 * Ấn trúc) · ô "Thi lên cấp" · trang "BÀI KẾ" (4 hàng bước + chip từ + nút chính theo bước kế). Trang kết thử thách (đạt / chưa đạt) ·
 * giấy chứng nhận bản vùng. Dữ liệu `zones/lopVungView.ts`; chữ chỉ tiếng Việt (R-HUD-4) — chữ Hán chỉ ở chip từ. Trò chưa có màn →
 * "Sắp có" (R-TRO-20). DOM: createElement / textContent.
 */
import './lopVung.css';
import { tuCuaBuoi } from '../zones/boThu/buoi';
import type { CapView, ThiCap } from '../zones/lopHoc';
import {
  BAI_MOI_TRANG,
  buocKe,
  giayVung,
  hangBuoc,
  loiThuThach,
  nhanTrang,
  nutChinh,
  oThiLenCap,
  soTrang,
  type HangBuoc,
  type KetThuThach,
  type LoaiBuoc,
  type OBaiVung,
} from '../zones/lopVungView';
import type { KhoaLuu } from '../zones/lopHoc';
import { DAT_THU_THACH, SO_CAU_THU_THACH, THUONG_THU_THACH, TEN_DAU_AN, type SoTienDo } from '../zones/vongHoc';
import { dongThi } from '../zones/lopVungView';
import { TEN_THAY_THUNG_TRUC } from '../zones/vongHocThoai';
import { anTruc, matLaoTruc } from './anTruc';
import { h } from './chatText';
import { COIN, ICON_LOCK, svgIcon, type SvgNode } from './decorIcons';
import { chipTu, ICON_DE, icon, nut, trang, type HaiTrang } from './lopHocTrang';

const p = (d: string): SvgNode => ['path', { d }];
const ICON_NGHE: readonly SvgNode[] = [p('M4 14v-2a8 8 0 0 1 16 0v2'), ['rect', { x: '3', y: '14', width: '4', height: '6', rx: '1.5' }], ['rect', { x: '17', y: '14', width: '4', height: '6', rx: '1.5' }]];
const ICON_CHOI: readonly SvgNode[] = [p('M8 5v14l11-7z')];
const ICON_LAI: readonly SvgNode[] = [p('M4 12a8 8 0 1 0 2.4-5.7'), p('M4 4v4h4')];
const ICON_TRAI: readonly SvgNode[] = [p('M15 6l-6 6 6 6')];
const ICON_PHAI: readonly SvgNode[] = [p('M9 6l6 6-6 6')];
const ICON_SO: readonly SvgNode[] = [p('M4 5.5c3-1 5.5-.6 8 1 2.5-1.6 5-2 8-1V19c-3-1-5.5-.6-8 1-2.5-1.6-5-2-8-1z'), p('M12 6.5V20')];

/** Hành động của trang khoá (người gọi: `lopHocPanel.ts` → `lopHoc.ts`). Thiếu = chưa có màn (trò) → "Sắp có". */
export interface VungHooks {
  chonBai(o: OBaiVung): void;
  latTrang(d: 1 | -1): void;
  ngheGiang(o: OBaiVung): void;
  choiTro?(o: OBaiVung, tro: string): void;
  thuThach?(o: OBaiVung): void;
  /** thi lên cấp (thường / "Thi ngay" — R-LOP-4) */
  thi(cap: number, vuot: boolean): void;
}

/** Ảnh Lão Trúc + bóng lời. */
export function loiLaoTruc(text: string, cls = ''): HTMLElement {
  const row = h('div', `lh-thay lv-thay${cls ? ` ${cls}` : ''}`);
  const bong = h('div', 'lh-bong');
  bong.append(h('div', 'lh-ten', TEN_THAY_THUNG_TRUC), h('div', 'lh-loi', text));
  row.append(matLaoTruc(), bong);
  return row;
}

/** Nút viên nhỏ (Thi ngay / Nghe lại / Chơi lại …). */
function nutNho(text: string, n: readonly SvgNode[] | null, onClick: (() => void) | null): HTMLButtonElement {
  const b = h('button', 'lv-nho');
  b.type = 'button';
  if (n) b.append(icon(n, 12, '2.6'));
  b.append(h('span', '', text));
  if (onClick) b.addEventListener('click', onClick);
  else b.disabled = true;
  return b;
}

/** Vạch mảnh (Bài son · Từ ngọc). */
function vach(pct: number, cls: string): HTMLElement {
  const v = h('div', `lv-vach ${cls}`);
  const i = h('i');
  i.style.width = `${Math.max(0, Math.min(100, pct)).toFixed(1)}%`;
  v.append(i);
  return v;
}
const phanTram = (a: number, b: number): number => (b > 0 ? (a / b) * 100 : 0);

/** Dòng Sổ tiến độ đầu trang trái (R-VONG-4): bài · từ đã gặp · Ấn trúc · 2 vạch · "Thi lên cấp" + "Thi ngay" (R-LOP-4). */
export function dongSoTienDo(s: SoTienDo, v: CapView, thiNgay: (() => void) | null): HTMLElement {
  const box = h('div', 'lv-so');
  const r1 = h('div', 'lv-so-1');
  const an = h('span', 'lv-so-an');
  an.append(anTruc(18), String(s.dauAn));
  r1.append(h('span', 'lv-so-nhan', 'SỔ TIẾN ĐỘ'), h('b', '', `${s.baiXong} / ${s.soBai} bài`), h('span', 'lv-so-phu', `· ${s.gap} / ${s.tong} từ đã gặp`), an);
  const r2 = h('div', 'lv-so-2');
  r2.append(h('span', '', 'Bài'), vach(phanTram(s.baiXong, s.soBai), 'son'), h('span', '', 'Từ'), vach(phanTram(s.gap, s.tong), 'ngoc'));
  const r3 = h('div', 'lv-so-3');
  r3.append(icon(ICON_DE, 13, '2.4'), 'Thi lên cấp: ', h('b', '', dongThi(s)));
  if (v.status !== 'dat') {
    const b = nutNho('Thi ngay', ICON_DE, v.canSkip ? thiNgay : null);
    b.classList.add('lv-thi-ngay');
    r3.append(b);
  }
  box.append(r1, r2, r3);
  return box;
}

/** 4 nấc của ô bài. */
function nacs(o: OBaiVung, cls = 'lv-nacs'): HTMLElement {
  const e = h('span', cls);
  e.setAttribute('aria-hidden', 'true');
  for (const n of o.nac) e.append(h('i', `lv-nac ${n}`));
  return e;
}

/** Ô bài 66 × 70: số + chủ đề 2 dòng + 4 nấc; xong = Ấn trúc góc; đang học = viền son + "Học tiếp"; khoá = mờ + ổ khoá. */
function oBai(o: OBaiVung, chon: boolean, k: VungHooks): HTMLButtonElement {
  const b = h('button', `lv-o ${o.state}${chon ? ' chon' : ''}`);
  b.type = 'button';
  b.append(h('b', '', String(o.index)), h('span', 'lv-o-ten', o.bai.ten), nacs(o));
  if (o.state === 'xong') b.append(anTruc(22, 8, 'lv-o-an'));
  else if (o.state === 'dang') b.append(h('em', 'lv-o-tag', 'Học tiếp'));
  else if (o.state === 'khoa') {
    const khoa = h('span', 'lv-o-khoa');
    khoa.append(icon(ICON_LOCK, 12, '2.4'));
    b.append(khoa);
  }
  b.setAttribute('aria-label', `Bài ${o.index} · ${o.bai.ten}${o.state === 'xong' ? ` — có ${TEN_DAU_AN}` : o.state === 'khoa' ? ' — chưa mở' : ''}`);
  if (o.state === 'khoa') b.disabled = true;
  else b.addEventListener('click', () => k.chonBai(o));
  return b;
}

/** Ô "Thi lên cấp HSK n" (nét đứt, 2 cột). */
function oThi(v: CapView, s: SoTienDo, k: VungHooks): HTMLElement {
  const t = oThiLenCap(v, s);
  const mo = t.state === 'mo';
  const b = h('button', `lv-o-thi ${t.state}`);
  b.type = 'button';
  const txt = h('div', 'lv-o-thi-t');
  txt.append(h('b', '', t.ten), h('span', '', t.phu));
  b.append(icon(ICON_DE, 20, '2.2'), txt);
  if (mo) {
    b.append(h('em', 'lv-o-thi-tag', 'Thi'));
    b.addEventListener('click', () => k.thi(v.cap, false));
  } else {
    if (t.state !== 'dat') b.append(icon(ICON_LOCK, 13, '2.6'));
    b.disabled = true;
  }
  return b;
}

/** Đầu lưới: "Bài 1 – 10" + chấm trang + ‹ ›. */
function dauLuoi(trangSo: number, soBai: number, k: VungHooks): HTMLElement {
  const dau = h('div', 'lv-luoi-dau');
  const n = soTrang(soBai);
  const cham = h('span', 'lv-cham');
  for (let i = 0; i < n; i++) cham.append(h('i', i === trangSo ? 'on' : ''));
  const lat = h('span', 'lv-lat');
  const truoc = h('button', 'lv-lat-nut');
  truoc.type = 'button';
  truoc.setAttribute('aria-label', 'Trang trước');
  truoc.append(icon(ICON_TRAI, 16, '2.6'));
  truoc.disabled = trangSo <= 0;
  truoc.addEventListener('click', () => k.latTrang(-1));
  const sau = h('button', 'lv-lat-nut');
  sau.type = 'button';
  sau.setAttribute('aria-label', 'Trang sau');
  sau.append(icon(ICON_PHAI, 16, '2.6'));
  sau.disabled = trangSo >= n - 1;
  sau.addEventListener('click', () => k.latTrang(1));
  lat.append(truoc, sau);
  dau.append(h('b', '', nhanTrang(trangSo, soBai)), cham, lat);
  return dau;
}

/** Lưới trang [trangSo] (10 ô) + ô "Thi lên cấp" ở trang cuối. */
function luoiVung(ds: readonly OBaiVung[], trangSo: number, chon: string | null, v: CapView, s: SoTienDo, k: VungHooks): HTMLElement {
  const g = h('div', 'lv-luoi');
  const a = trangSo * BAI_MOI_TRANG;
  g.append(...ds.slice(a, a + BAI_MOI_TRANG).map((o) => oBai(o, o.bai.id === chon, k)));
  if (trangSo === soTrang(ds.length) - 1) g.append(oThi(v, s, k));
  return g;
}

/** Ghi chú dưới lưới: "4 nấc: Nghe giảng · Trò 1 · Trò 2 · Thử thách". */
function ghiChuNac(): HTMLElement {
  const e = h('div', 'lv-chu-nac');
  const mau = h('span', 'lv-nacs nho');
  for (let i = 0; i < 4; i++) mau.append(h('i', 'lv-nac xong'));
  e.append(mau, '4 nấc: Nghe giảng · Trò 1 · Trò 2 · Thử thách');
  return e;
}

/** Hành động của hàng bước [x]; `null` = chưa có màn (trò). */
function viecHang(x: HangBuoc, o: OBaiVung, k: VungHooks): (() => void) | null {
  if (x.loai === 'giang') return () => k.ngheGiang(o);
  if (x.loai === 'thu-thach') return k.thuThach ? () => k.thuThach!(o) : null;
  return k.choiTro ? () => k.choiTro!(o, x.tro!) : null;
}

/** Một hàng bước: số tròn (✓ khi xong) · tên + dòng phụ · nút nhỏ / "Sắp có". */
function hangEl(x: HangBuoc, o: OBaiVung, k: VungHooks): HTMLElement {
  const r = h('div', `lv-hang ${x.state}`);
  const so = h('span', 'lv-hang-so');
  if (x.state === 'xong') so.append(icon([p('M5 12l5 5 9-10')], 14, '3.2'));
  else if (x.state === 'khoa') so.append(svgIcon(ICON_LOCK, 12, undefined, { fill: 'none', stroke: '#8A6A52', 'stroke-width': '2.6', 'stroke-linecap': 'round' }));
  else so.textContent = String(x.so);
  const t = h('div', 'lv-hang-t');
  t.append(h('b', '', `${x.so} · ${x.ten}`), h('span', '', x.phu));
  r.append(so, t);
  const viec = viecHang(x, o, k);
  if (x.loai.startsWith('tro') && x.state !== 'khoa' && !viec) r.append(h('span', 'lv-sap', 'Sắp có'));
  else if (x.nut) r.append(nutNho(x.nut, x.loai === 'giang' ? ICON_NGHE : ICON_LAI, viec));
  return r;
}

const ICON_NUT: Record<LoaiBuoc, readonly SvgNode[]> = { giang: ICON_NGHE, 'tro-1': ICON_CHOI, 'tro-2': ICON_CHOI, 'thu-thach': ICON_DE };

/** Thẻ "BÀI KẾ" của bài [o]: tiêu đề, 4 hàng bước, chip từ, nút chính trúc theo bước kế. */
function theBaiKe(o: OBaiVung, khoa: KhoaLuu, lessons: readonly string[], k: VungHooks): HTMLElement {
  const the = h('div', 'lv-ke');
  const words = tuCuaBuoi(o.bai);
  const dau = h('div', 'lh-ke-dau');
  dau.append(h('em', '', o.state === 'xong' ? 'ĐÃ XONG' : 'BÀI KẾ'), h('b', '', `Bài ${o.index} · ${o.bai.ten}`), h('span', '', `${words.length} từ`));
  const hangs = hangBuoc(o, khoa, lessons);
  const chips = h('div', 'lh-chips lv-chips');
  for (const t of words) chips.append(chipTu(t.han, t.pinyin));
  the.append(dau, ...hangs.map((x) => hangEl(x, o, k)), chips);
  const ke = buocKe(o, khoa, lessons);
  if (ke) {
    const viec = viecHang(hangs.find((x) => x.loai === ke)!, o, k);
    const b = nut('son', nutChinh(ke), viec ?? (() => {}), { icon: ICON_NUT[ke], phim: 'xacNhan' });
    b.classList.add('lv-chinh');
    if (!viec) {
      b.disabled = true;
      b.append(h('em', 'lv-sap', 'Sắp có'));
    }
    const w = h('div', 'lv-chinh-o');
    w.append(b);
    the.append(w);
  }
  return the;
}

/** Dữ liệu trang khoá. */
export interface TrangKhoa {
  v: CapView;
  s: SoTienDo;
  ds: readonly OBaiVung[];
  trang: number;
  /** bài đang xem ở "BÀI KẾ" */
  bai: OBaiVung | null;
  khoa: KhoaLuu;
  lessons: readonly string[];
}

/** Trang khoá HSK n của thầy vùng (`LopVung-khoa-ngang` / `-doc`). */
export function trangKhoaVung(d: TrangKhoa, k: VungHooks): HaiTrang {
  const p1 = trang('lv-p');
  p1.append(dongSoTienDo(d.s, d.v, () => k.thi(d.v.cap, true)), dauLuoi(d.trang, d.ds.length, k), luoiVung(d.ds, d.trang, d.bai?.bai.id ?? null, d.v, d.s, k), ghiChuNac());
  const p2 = trang('lh-p-phai lv-p');
  if (d.bai) p2.append(theBaiKe(d.bai, d.khoa, d.lessons, k));
  return [p1, p2];
}

/* ---------- kết thử thách (R-VONG-2/3) ---------- */

export interface KetHooks {
  lamLai(): void;
  baiKe(): void;
  veLop(): void;
}

function oThuong(hinh: Element, ten: string, phu: string): HTMLElement {
  const o = h('div', 'lh-thuong lv-thuong');
  const k = h('div', 'lh-thuong-hinh');
  k.append(hinh);
  o.append(k, h('b', '', ten), h('span', '', phu));
  return o;
}

/** Trang kết thử thách: đạt (Ấn trúc đóng xuống, thưởng lần đầu) / chưa đạt (dấu "CHƯA ĐẠT", làm lại — không liệt kê từ sai, V-206). */
export function trangKetThuThach(r: KetThuThach, k: KetHooks): HaiTrang {
  const p1 = trang('lv-p');
  const diem = h('div', `lv-diem${r.passed ? ' dat' : ''}`);
  const so = h('div', 'lv-diem-so');
  so.append(h('b', '', String(r.correct)), h('b', 'lv-diem-tong', `/ ${SO_CAU_THU_THACH}`));
  diem.append(h('span', 'lv-diem-nhan', 'SỐ CÂU ĐÚNG'), so, h('span', 'lv-diem-phu', `cần ${DAT_THU_THACH} câu để đạt`));
  if (r.passed) diem.append(anTruc(78, -12, 'lv-an-lon'));
  else {
    const dau = h('span', 'lv-chua-dat');
    dau.append(h('span', '', 'CHƯA'), h('span', '', 'ĐẠT'));
    diem.append(dau);
  }
  p1.append(diem);
  if (!r.passed) {
    const n = h('div', 'lv-nhac');
    n.append(icon(ICON_LAI, 16, '2.4'), h('span', '', `Cần ${DAT_THU_THACH} / ${SO_CAU_THU_THACH} — làm lại ngay, đề mới.`));
    p1.append(n);
  }
  p1.append(loiLaoTruc(loiThuThach(r), 'lh-thay-nho'));
  const p2 = trang('lh-p-phai lv-p');
  if (r.passed && r.lanDau) {
    const row = h('div', 'lh-thuongs');
    const mo = r.baiKe ? oThuong(icon(ICON_SO, 30, '2'), `Mở bài ${r.baiKe.index}`, r.baiKe.ten) : oThuong(icon(ICON_DE, 30, '2'), 'Thi lên cấp', 'mở khi xong mọi bài');
    row.append(oThuong(anTruc(36), TEN_DAU_AN, `bài ${r.index} · đóng vào sổ`), oThuong(svgIcon(COIN, 30, '0 0 100 100'), `+${THUONG_THU_THACH} Văn tiền`, 'vào ví'), mo);
    p2.append(h('div', 'lh-nhan', 'Phần thưởng lần đầu đạt'), row);
  } else if (!r.passed) {
    const o = h('div', 'lv-chua-an');
    const mo = anTruc(40);
    mo.classList.add('mo');
    o.append(mo, h('span', '', `Đạt ${DAT_THU_THACH} / ${SO_CAU_THU_THACH} để nhận ${TEN_DAU_AN} bài ${r.index} và +${THUONG_THU_THACH} Văn. Làm lại bao nhiêu lần cũng được.`));
    p2.append(h('div', 'lh-nhan', `Chưa có ${TEN_DAU_AN}`), o);
  } else p2.append(h('div', 'lh-nhan', 'Đạt — không thưởng lại'), h('div', 'lh-phu', `Bài ${r.index} đã có ${TEN_DAU_AN} từ trước.`));
  const nuts = h('div', 'lh-nuts');
  const chinh = r.passed ? nut('son', r.baiKe ? 'Bài kế' : 'Về lớp', r.baiKe ? k.baiKe : k.veLop, { icon: ICON_PHAI, phim: 'xacNhan' }) : nut('son', 'Làm lại', k.lamLai, { icon: ICON_LAI, phim: 'xacNhan' });
  chinh.classList.add('lv-chinh');
  nuts.append(chinh);
  if (!r.passed || r.baiKe) nuts.append(nut('giay', 'Về lớp', k.veLop));
  p2.append(h('div', 'lh-gian'), nuts);
  return [p1, p2];
}

/* ---------- giấy chứng nhận bản vùng (R-LOP-5) ---------- */

/** Giấy chứng nhận thầy vùng — Lão Trúc (`LopVung-chung-chi-ngang`): viền chỉ trúc, Ấn trúc thay ấn Học Đường. */
export function giayVungEl(s: SoTienDo, t: Pick<ThiCap, 'best' | 'passDay'>, name: string): HTMLElement {
  const g = giayVung(s, t, name);
  const el = h('div', 'lh-gcn lv-gcn');
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', `${g.title} — ${g.name} — ${g.level}`);
  for (const c of ['tl', 'br']) {
    const la = h('i', `lv-la ${c}`);
    la.append(svgIcon([p('M2 20C8 14 14 8 22 4'), p('M8 14c-3-3-3-6 0-8 2 3 2 6 0 8z')], 26, undefined, { fill: 'none', stroke: '#4E8F4A', 'stroke-width': '1.8', 'stroke-linecap': 'round' }));
    el.append(la);
  }
  const chan = h('div', 'lh-giay-chan');
  const thay = h('div', 'lh-giay-thay');
  thay.append(h('span', '', g.teacherLabel), h('b', '', g.teacher));
  chan.append(h('div', 'lh-giay-ngay', g.date), thay, anTruc(46, -10));
  const vach = h('div', 'lh-giay-vach');
  vach.append(h('i'));
  el.append(
    h('div', 'lh-giay-lop lv-giay-lop', g.school),
    h('div', 'lh-giay-tit', g.title),
    vach,
    h('div', 'lh-giay-lead', g.lead),
    h('div', 'lh-giay-ten', g.name),
    h('div', 'lh-giay-body', g.body),
    h('div', 'lh-giay-cap', g.level),
    h('div', 'lh-giay-so', g.stats),
    chan,
  );
  return el;
}

/** Tab cấp đã đạt (bản vùng): giấy + lời thầy + "Học HSK n+1" / "Về lớp". */
export function trangChungChiVung(
  s: SoTienDo,
  t: Pick<ThiCap, 'best' | 'passDay'>,
  name: string,
  sau: CapView | undefined,
  k: { hocCap(cap: number): void; veLop(): void },
  /** mở từ Túi đồ: chỉ xem, không nút */
  chiXem = false,
): HaiTrang {
  const p1 = trang('lh-cc lv-cc');
  p1.append(giayVungEl(s, t, name));
  const p2 = trang('lh-p-phai lh-cc-phai lv-cc-phai');
  const loi = sau ? `Cầm lấy. Gốc đã vững, giờ lên đốt trúc kế: ${sau.name}.` : 'Cầm lấy. Gốc đã vững như trúc già.';
  const nuts = h('div', 'lh-nuts');
  if (sau && !chiXem) {
    const b = nut('son', `Học ${sau.name}`, () => k.hocCap(sau.cap), { icon: ICON_PHAI, phim: 'xacNhan' });
    b.classList.add('lv-chinh');
    nuts.append(b);
  }
  if (!chiXem) nuts.append(nut('giay', 'Về lớp', k.veLop));
  else nuts.replaceChildren();
  p2.append(loiLaoTruc(loi, 'lh-thay-nho lh-chi-ngang'), h('div', 'lh-phu lh-cc-noi', chiXem ? 'Xem lại ở Túi đồ (tab Sách) · treo vách ở Nhà của ta.' : 'Giấy cất vào Túi đồ · Sách, treo vách được ở Nhà của ta.'), h('div', 'lh-gian'), nuts);
  return [p1, p2];
}
