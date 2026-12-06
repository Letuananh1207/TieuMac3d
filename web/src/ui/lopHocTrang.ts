/**
 * Trang của tab cấp trong màn lớp học (thiết kế 2026-11-22.19 `LopHoc-chon-cap-*`, `-lo-trinh-*`, `-chung-chi-*`; khoá Bộ thủ + cột 8 ô
 * 2026-11-24.1 `LopBoThu-*` — mảnh riêng ở `lopHocTrangBo.ts`): chọn cấp /
 * đăng ký, đang biên soạn, lộ trình 25 buổi, giấy chứng nhận — và mảnh dùng chung (lời Mặc Ông, nút son / giấy, ô thưởng,
 * chứng chỉ mini). Mỗi hàm trả `[trang 1, trang 2]` (ngang: hai trang sổ; dọc: nối nhau một trang). Dữ liệu ở
 * `zones/lopHocView.ts`; chữ chỉ tiếng Việt (R-HUD-4) — chữ Hán chỉ ở chip từ (nội dung học). DOM: createElement / textContent.
 */
import { buoiCua, coNoiDay, DIEM_DAT, KHOA_NHAP_MON, SO_CAU_THI, tenCap, THUONG_CHUNG_CHI, type CapView, type KhoaLuu, type ThiCap } from '../zones/lopHoc';
import { bacCap, cuoi, giayChungNhan, kiemTraMo, laKhoaBo, loiTrang, luoiBuoi, moDuocBuoi, nhanTab, soTuCap, tienDo, type OBuoi } from '../zones/lopHocView';
import { tuCuaBuoi } from '../zones/boThu/buoi';
import { nhanNut, type PhimNutId } from '../zones/phimNut';
import { h } from './chatText';
import { COIN, ICON_CHECK, ICON_LOCK, STROKE, svgIcon, type SvgNode } from './decorIcons';
import { npcFace } from './npcFace';
import { phimNho } from './phimNho';
import { ICON_BOOK } from './toolbarIcons';
import { chipBo, nhaTreo, oBuoiBo } from './lopHocTrangBo';

const p = (d: string): SvgNode => ['path', { d }];
export const ICON_DE: readonly SvgNode[] = [['rect', { x: '5', y: '4', width: '14', height: '17', rx: '2' }], p('M9 4V3h6v1'), p('M8.5 11l2 2 4-4'), p('M8.5 16.5h7')];
const ICON_VO_HAN: readonly SvgNode[] = [p('M12 12c-2-3-4-4.5-6-4.5a4.5 4.5 0 0 0 0 9c2 0 4-1.5 6-4.5zm0 0c2 3 4 4.5 6 4.5a4.5 4.5 0 0 0 0-9c-2 0-4 1.5-6 4.5z')];
const ICON_TU: readonly SvgNode[] = [p('M6 3h9l4 4v14H6z'), p('M15 3v4h4'), p('M9 12h7M9 16h5')];
export const ICON_GIAY: readonly SvgNode[] = [['rect', { x: '3.5', y: '5', width: '17', height: '13', rx: '1.5' }], p('M7 9h10M7 12.5h6'), p('M15 17l1.5 3 1.5-3')];

const net = (w = '2.2') => ({ ...STROKE, 'stroke-width': w });
export const icon = (n: readonly SvgNode[], size: number, w?: string): SVGElement => svgIcon(n, size, undefined, net(w));

/** Hai trang của một màn: ngang = trái / phải, dọc = nối nhau. */
export type HaiTrang = [HTMLElement, HTMLElement];
export const trang = (cls = ''): HTMLElement => h('div', `lh-p${cls ? ` ${cls}` : ''}`);

/** Ảnh tròn Mặc Ông + bóng lời giấy (thiết kế: ảnh cắt từ concept; app dùng ảnh mặt NPC sẵn có — như khung thoại). */
export function loiThay(text: string, cls = ''): HTMLElement {
  const row = h('div', `lh-thay${cls ? ` ${cls}` : ''}`);
  const mat = matThay();
  const bong = h('div', 'lh-bong');
  bong.append(h('div', 'lh-ten', 'Mặc Ông'), h('div', 'lh-loi', text));
  row.append(mat, bong);
  return row;
}

/** Ảnh tròn Mặc Ông (ảnh mặt NPC). */
export function matThay(): HTMLElement {
  const mat = h('div', 'lh-mat');
  const f = npcFace('su-phu');
  if (f) {
    const img = h('img');
    img.src = f.url;
    img.alt = '';
    img.draggable = false;
    mat.append(img);
  }
  return mat;
}

/**
 * Tab khoá ở cột phải (R-LOP-2 — không khoá cấp, V-261): tên + nhãn phụ, dấu son ✓ khi đạt. [hinh] = ô cao có hình nhỏ trên nhãn (cột Mặc Ông
 * "Nhập môn · Bộ thủ" — thiết kế 2026-12-06.4: Nhập môn lam, Bộ thủ ngọc); [cls] = lớp thêm (tab thầy vùng — trúc).
 */
export function tabCap(v: CapView, on: boolean, pick: () => void, hinh?: readonly SvgNode[], cls = ''): HTMLButtonElement {
  const nm = v.cap === KHOA_NHAP_MON ? ' lh-tab-nm' : '';
  const b = h('button', `bg-tab st-tab lh-tab cap-${v.cap} lh-tab-${v.status}${laKhoaBo(v.cap) ? ' lh-tab-bo' : ''}${nm}${hinh ? ' lh-tab-cao' : ''}${cls ? ` ${cls}` : ''}${on ? ' on' : ''}`);
  b.type = 'button';
  b.setAttribute('role', 'tab');
  b.setAttribute('aria-selected', String(on));
  const phu = h('span', 'lh-tab-phu');
  phu.append(h('span', '', nhanTab(v)));
  if (hinh) b.append(icon(hinh, 20, '2.2'));
  b.append(h('span', '', v.name), phu);
  if (v.status === 'dat') {
    const dau = h('i', 'lh-tab-ok');
    dau.append(icon(ICON_CHECK, 13, '3.4'));
    b.append(dau);
  }
  b.addEventListener('click', pick);
  return b;
}

/** Chip khoá "HSK n" (màu như tab Sổ từ: HSK 1 ngọc, HSK 2 son) · "Bộ thủ" (ngọc đậm, chữ trắng — thiết kế 2026-11-24.1). */
export const chipCap = (cap: number, cls = ''): HTMLElement =>
  h('span', `tv-cap cap-${cap}${laKhoaBo(cap) ? ' lh-bo-chip' : ''}${cls ? ` ${cls}` : ''}`, tenCap(cap));

/** Nút son (54) / giấy (48) / nét đứt; [phim] = ô phím bản máy tính (R-DIEU-9). */
export function nut(kind: 'son' | 'giay' | 'dut', text: string, onClick: () => void, opts: { icon?: readonly SvgNode[]; phim?: PhimNutId } = {}): HTMLButtonElement {
  const b = h('button', `lh-nut lh-${kind}`);
  b.type = 'button';
  if (opts.icon) b.append(icon(opts.icon, 18, '2.4'));
  b.append(h('span', '', text));
  if (opts.phim) b.append(phimNho(nhanNut(opts.phim)));
  if (kind === 'dut') b.disabled = true;
  else b.addEventListener('click', onClick);
  return b;
}

/** Chứng chỉ mini (giấy kem viền gỗ, chỉ son, vạch, ấn son góc) — ô thưởng, túi đồ, dải trang trí. */
export function chungChiMini(cls = ''): HTMLElement {
  const g = h('div', `lh-mini${cls ? ` ${cls}` : ''}`);
  g.setAttribute('aria-hidden', 'true');
  g.append(h('i', 'a'), h('i', 'b'), h('i', 'c'), h('i', 'an'));
  return g;
}

function oThuong(hinh: Element, ten: string, phu: string): HTMLElement {
  const o = h('div', 'lh-thuong');
  const k = h('div', 'lh-thuong-hinh');
  k.append(hinh);
  o.append(k, h('b', '', ten), h('span', '', phu));
  return o;
}

/**
 * Hàng 3 ô thưởng (thiết kế 2026-11-24.1, R-LOP-5): chứng chỉ · +50 · "Treo ở Nhà của ta" (đồ treo gian trong — thay ô "Mở HSK n+1"
 * đã bỏ, V-261). [ket] = sau khi đạt (chữ phụ "đã cất vào sổ" …).
 */
export function haiOThuong(cap: number, ket = false): HTMLElement {
  const row = h('div', 'lh-thuongs');
  const xu = svgIcon(COIN, 34, '0 0 100 100');
  row.append(
    oThuong(chungChiMini(), `Chứng chỉ ${tenCap(cap)}`, ket ? 'đã cất vào sổ' : 'giấy có ấn son'),
    oThuong(xu, `+${THUONG_CHUNG_CHI} Văn tiền`, ket ? 'vào ví' : 'khi đạt kiểm tra'),
    oThuong(nhaTreo(), 'Treo ở Nhà của ta', ket ? 'gian trong · Trang trí' : 'đồ treo gian trong'),
  );
  return row;
}

function dongTin(n: readonly SvgNode[], text: string): HTMLElement {
  const r = h('div', 'lh-tin');
  const i = h('span', 'lh-tin-i');
  i.append(icon(n, 16));
  r.append(i, h('span', '', text));
  return r;
}

export interface ChonCapHooks {
  dangKy(cap: number): void;
  thiVuot(cap: number): void;
}

/** (1) Chọn cấp / đăng ký — mọi cấp có bài đăng ký được ngay (R-LOP-2, V-261). */
export function trangChonCap(v: CapView, k: ChonCapHooks): HaiTrang {
  const p1 = trang();
  const dau = h('div', 'lh-khoa-dau');
  dau.append(chipCap(v.cap, 'lh-chip'), h('b', '', `Khoá ${v.name} · ${bacCap(v.cap)}`));
  const tin = h('div', 'lh-tins');
  const bo = laKhoaBo(v.cap);
  tin.append(
    dongTin(ICON_BOOK, bo ? `${buoiCua(v.cap).length} buổi · mỗi buổi 6 bộ` : `${buoiCua(v.cap).length} buổi · mỗi buổi 6–7 từ`),
    dongTin(ICON_TU, bo ? `${soTuCap(v.cap)} bộ thủ · dạng gốc + biến thể` : `${soTuCap(v.cap)} từ vựng`),
    dongTin(ICON_DE, `Kiểm tra ${cuoi(v.cap)}: ${SO_CAU_THI} câu, đạt từ ${DIEM_DAT}`),
    dongTin(ICON_VO_HAN, 'Không giới hạn số buổi mỗi ngày'),
  );
  p1.append(loiThay(loiTrang(v)), dau, tin);
  const p2 = trang('lh-p-phai');
  p2.append(h('div', 'lh-nhan', `Đạt kiểm tra ${cuoi(v.cap)} được`), haiOThuong(v.cap), h('div', 'lh-gian'));
  const nuts = h('div', 'lh-nuts');
  nuts.append(
    nut('son', 'Đăng ký khoá học', () => k.dangKy(v.cap), { phim: 'xacNhan' }),
    ...(v.canSkip ? [nut('giay', 'Thi ngay', () => k.thiVuot(v.cap), { icon: ICON_DE })] : []),
    h('div', 'lh-phu', v.canSkip ? 'Đã biết rồi? Làm ngay bài kiểm tra 30 câu.' : 'Hôm nay cháu thi rồi — mai thi lại được.'),
  );
  p2.append(nuts);
  return [p1, p2];
}

/** HSK 3–6 "Đang biên soạn": chồng cuộn + lời thầy, không nút. */
export function trangBienSoan(v: CapView): HaiTrang {
  const p1 = trang('lh-bien-soan');
  const cuon = h('div', 'lh-cuon');
  cuon.setAttribute('aria-hidden', 'true');
  cuon.append(h('i'), h('i'), h('i'));
  const phu = v.cap === KHOA_NHAP_MON ? 'Thầy Mặc Ông đang soạn khoá này: pinyin, nét bút, cấu tạo chữ. Học Bộ thủ trước nhé.' : 'Thầy Mặc Ông đang soạn giáo trình khoá này.';
  p1.append(cuon, h('b', 'lh-bs-ten', `${v.name} · Đang biên soạn`), h('p', 'lh-phu', phu));
  const p2 = trang('lh-p-phai');
  p2.append(loiThay(loiTrang(v)));
  return [p1, p2];
}

export interface LoTrinhHooks {
  hocBuoi(o: OBuoi): void;
  lamKiemTra(cap: number): void;
  thiVuot(cap: number): void;
}

function oBuoi(o: OBuoi, k: LoTrinhHooks): HTMLElement {
  const b = h('button', `lh-o lh-o-${o.state}`);
  b.type = 'button';
  b.append(h('b', '', String(o.index)), h('span', '', o.lesson.ten));
  if (o.state === 'xong') {
    const d = h('i', 'lh-o-dau');
    d.append(icon(ICON_CHECK, 13, '3.4'));
    b.append(d);
  } else if (o.state === 'khoa') b.append(icon(ICON_LOCK, 11, '2.6'));
  else if (o.state === 'ke') b.prepend(h('em', 'lh-o-tag', 'Học tiếp'));
  b.setAttribute('aria-label', `Buổi ${o.index} · ${o.lesson.ten}${o.state === 'xong' ? ' — đã học' : o.state === 'khoa' ? ' — chưa mở' : ''}`);
  if (moDuocBuoi(o)) b.addEventListener('click', () => k.hocBuoi(o));
  else b.disabled = true;
  return b;
}

/** Ô "Bài kiểm tra cuối cấp" (Bộ thủ: "cuối khoá"): khoá (nét đứt) / mở (viền son, "Đã mở") — R-LOP-4. */
function oKiemTra(v: CapView, k: LoTrinhHooks): HTMLElement {
  const mo = kiemTraMo(v) && v.canExam;
  const b = h('button', `lh-o-thi${mo ? ' mo' : ''}`);
  b.type = 'button';
  const i = h('span', 'lh-o-thi-i');
  i.append(icon(ICON_DE, 22));
  const t = h('div', 'lh-o-thi-t');
  t.append(h('b', '', `Bài kiểm tra ${cuoi(v.cap)}`), h('span', '', mo ? `${SO_CAU_THI} câu · cần đạt ${DIEM_DAT}` : kiemTraMo(v) ? 'Mai thi lại được' : `${SO_CAU_THI} câu · mở khi học xong ${v.total} buổi`));
  b.append(i, t, mo ? h('em', 'lh-o-thi-tag', 'Đã mở') : icon(ICON_LOCK, 14, '2.6'));
  if (mo) b.addEventListener('click', () => k.lamKiemTra(v.cap));
  else b.disabled = true;
  return b;
}

/** Thẻ "Buổi kế": chủ đề, chip từ (Hán + pinyin — nội dung học) / chip bộ thủ (khoá Bộ thủ), nút "Học buổi n" (Enter). */
function theBuoiKe(o: OBuoi, k: LoTrinhHooks): HTMLElement {
  const the = h('div', 'lh-ke');
  const dau = h('div', 'lh-ke-dau');
  const bo = laKhoaBo(o.lesson.cap);
  const words = tuCuaBuoi(o.lesson);
  dau.append(h('em', '', 'BUỔI KẾ'), h('b', '', `Buổi ${o.index} · ${o.lesson.ten}`), h('span', '', `${words.length} ${bo ? 'bộ' : 'từ'}`));
  const chips = h('div', 'lh-chips');
  for (const t of words) chips.append(bo ? chipBo(t.id) : chipTu(t.han, t.pinyin));
  the.append(dau, chips, nut('son', `Học buổi ${o.index}`, () => k.hocBuoi(o), { icon: ICON_BOOK, phim: 'xacNhan' }));
  return the;
}

/** Chip từ: chữ Hán + pinyin nhỏ. */
export function chipTu(han: string, pinyin: string): HTMLElement {
  const c = h('span', 'lh-chip-tu');
  const hn = h('b', 'han', han);
  hn.lang = 'zh';
  c.append(hn, h('small', '', pinyin));
  return c;
}

/** (2) Lộ trình: tiến độ, lưới 25 ô, ô kiểm tra, thẻ buổi kế / lời thầy khi học xong. [doc] = màn dọc (một trang 5 × 5). */
export function trangLoTrinh(v: CapView, lessons: ReadonlySet<string>, doc: boolean, k: LoTrinhHooks): HaiTrang {
  const td = tienDo(v, lessons);
  const dau = h('div', 'lh-td');
  const dong = h('div', 'lh-td-dong');
  const bo = laKhoaBo(v.cap);
  dong.append(chipCap(v.cap), h('b', '', `${td.done}/${td.total} buổi`), h('span', '', `· ${td.words}/${td.wordsTotal} ${bo ? 'bộ' : 'từ'}`), h('b', 'lh-td-pct', `${td.pct}%`));
  const vach = h('div', 'lh-vach');
  const day = h('i');
  day.style.width = `${td.pct}%`;
  vach.append(day);
  dau.append(dong, vach);
  const o = luoiBuoi(v, lessons);
  const ke = o.find((x) => x.state === 'ke');
  const luoi = (xs: OBuoi[]): HTMLElement => {
    const g = h('div', bo ? 'lh-luoi lh-luoi-bo' : 'lh-luoi');
    g.append(...xs.map((x) => (bo ? oBuoiBo(x, k.hocBuoi) : oBuoi(x, k))));
    return g;
  };
  const duoi: HTMLElement[] = [];
  if (kiemTraMo(v)) {
    duoi.push(loiThay(loiTrang(v), 'lh-thay-nho'));
    if (v.canExam) duoi.push(nut('son', 'Làm bài kiểm tra', () => k.lamKiemTra(v.cap), { icon: ICON_DE, phim: 'xacNhan' }));
  } else if (ke) duoi.push(theBuoiKe(ke, k));
  const p1 = trang('lh-lo-trinh');
  const p2 = trang('lh-p-phai lh-lo-trinh');
  if (doc) {
    p1.append(dau, luoi(o), oKiemTra(v, k), ...duoi);
  } else if (bo) {
    // Bộ thủ ngang (`LopBoThu-lo-trinh-ngang`): trái = tiến độ + buổi kế + ô kiểm tra + ghi chú; phải = lưới 6 × 6 + "Thi ngay"
    p1.append(dau, ...duoi, oKiemTra(v, k), h('div', 'lh-gian'), h('div', 'lh-phu', 'Mỗi ô là bộ tiêu biểu của buổi · học theo thứ tự, xem lại buổi đã học thoải mái.'));
    const vuot = v.canSkip && v.status !== 'dat' ? [h('div', 'lh-gian'), nut('giay', 'Thi ngay', () => k.thiVuot(v.cap), { icon: ICON_DE })] : [];
    vuot[1]?.classList.add('lh-nut-gon');
    p2.append(h('div', 'lh-nhan', `Buổi 1 – ${v.total}`), luoi(o), ...vuot);
  } else {
    p1.append(dau, luoi(o.slice(0, 12)), ...duoi);
    const vuot = v.canSkip && v.status !== 'dat' ? [h('div', 'lh-gian'), nut('giay', 'Thi ngay', () => k.thiVuot(v.cap), { icon: ICON_DE })] : [];
    p2.append(h('div', 'lh-nhan', `Buổi 13 – ${v.total}`), luoi(o.slice(12)), oKiemTra(v, k), ...vuot);
  }
  return [p1, p2];
}

export interface ChungChiHooks {
  dangKyTiep(cap: number): void;
  xemLoTrinh(cap: number): void;
}

/** Giấy chứng nhận (R-LOP-5): giấy kem loang, viền gỗ + chỉ son + chỉ vàng, 4 góc hoa văn, ấn son "MẶC / ÔNG". */
export function giayEl(cap: number, t: Pick<ThiCap, 'best' | 'passDay'>, name: string, cls = ''): HTMLElement {
  const g = giayChungNhan(cap, t, name);
  const el = h('div', `lh-gcn${cls ? ` ${cls}` : ''}`);
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', `${g.title} — ${g.name} — ${g.level}`);
  for (const c of ['tl', 'tr', 'bl', 'br']) el.append(h('i', `lh-goc ${c}`));
  const chan = h('div', 'lh-giay-chan');
  const thay = h('div', 'lh-giay-thay');
  thay.append(h('span', '', g.teacherLabel), h('b', '', g.teacher));
  const an = h('div', 'lh-an');
  an.append(h('span', '', g.seal[0]), h('span', '', g.seal[1]));
  chan.append(h('div', 'lh-giay-ngay', g.date), thay, an);
  const vach = h('div', 'lh-giay-vach');
  vach.append(h('i'));
  el.append(
    h('div', 'lh-giay-lop', g.school),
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

/** (6) Tab cấp đã đạt: giấy chứng nhận + chỗ xem lại + "Đăng ký HSK n+1" + "Xem lại lộ trình". */
export function trangChungChi(v: CapView, t: Pick<ThiCap, 'best' | 'passDay'>, name: string, sau: CapView | undefined, k: ChungChiHooks): HaiTrang {
  const p1 = trang('lh-cc');
  p1.append(giayEl(v.cap, t, name));
  const p2 = trang('lh-p-phai lh-cc-phai');
  const nuts = h('div', 'lh-nuts');
  if (sau?.status === 'mo') nuts.append(nut('son', `Đăng ký ${sau.name}`, () => k.dangKyTiep(sau.cap), { phim: 'xacNhan' }));
  // khoá HSK đã rời Học Đường (V-333, R-LOP-10): chỉ xem giấy, không lộ trình
  const day = coNoiDay(v.cap);
  if (day) nuts.append(nut('giay', `Xem lại lộ trình ${v.name}`, () => k.xemLoTrinh(v.cap)));
  const noi = day ? `Xem lại ở tab ${v.name} của lớp · Túi đồ (tab Sách) · treo vách ở Nhà của ta.` : 'Xem lại ở Túi đồ (tab Sách) · treo vách ở Nhà của ta.';
  p2.append(loiThay(loiTrang(v), 'lh-thay-nho lh-chi-ngang'), h('div', 'lh-phu lh-cc-noi', noi), h('div', 'lh-gian'), nuts);
  return [p1, p2];
}

/** Trang của tab cấp theo loại (`trangCuaCap`, hoặc lộ trình của cấp đã đạt). */
export function trangTab(
  loai: 'chon-cap' | 'lo-trinh' | 'chung-chi' | 'bien-soan',
  v: CapView,
  data: { views: CapView[]; lessons: ReadonlySet<string>; khoa: KhoaLuu; today: number },
  name: string,
  k: { hocBuoi(o: OBuoi): void; thi(cap: number, vuot: boolean): void; dangKy(cap: number): void; xemLoTrinh(cap: number): void },
): HaiTrang {
  const doc = typeof matchMedia === 'function' && matchMedia('(orientation:portrait)').matches;
  switch (loai) {
    case 'bien-soan':
      return trangBienSoan(v);
    case 'lo-trinh':
      return trangLoTrinh(v, data.lessons, doc, { hocBuoi: k.hocBuoi, lamKiemTra: (c) => k.thi(c, false), thiVuot: (c) => k.thi(c, true) });
    case 'chung-chi': {
      const t = data.khoa.exams[String(v.cap)] ?? { best: 0, passDay: data.today };
      return trangChungChi(v, t, name, data.views.find((c) => c.cap === v.cap + 1), { dangKyTiep: k.dangKy, xemLoTrinh: k.xemLoTrinh });
    }
    default:
      return trangChonCap(v, { dangKy: k.dangKy, thiVuot: (c) => k.thi(c, true) });
  }
}
