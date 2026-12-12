/**
 * Dữ liệu màn **lớp thầy vùng** (thiết kế 2026-12-06.4 `LopVung-*`, R-VONG-1…5, R-LOP-4/5) + thẻ **Sổ tiến độ HSK** của Túi đồ · Sách
 * (`TuiDo-so-tien-do-doc`): ô bài 4 nấc, trang 10 bài, hàng bước của "BÀI KẾ", nút chính theo bước kế, giấy chứng nhận bản vùng.
 * Luật bước / dấu ấn ở `vongHoc.ts`; ở đây chỉ dựng chữ + trạng thái để màn vẽ. Chữ chỉ tiếng Việt (R-HUD-4). Thuần — test
 * `lopVungView.test.ts`.
 */
import { tenCap, type CapView, type KhoaLuu, type ThiCap } from './lopHoc';
import { bacCap, ngayCuaMa, ngayNgan, TEN_MAC_DINH } from './lopHocView';
import type { BaiHoc } from './tuVung/bai';
import { buocBai, DAT_THU_THACH, dauAnCua, SO_CAU_THU_THACH, soTienDo, TEN_DAU_AN, TEN_TRO, VONG_TRO, type SoTienDo } from './vongHoc';
import { CAP_THUNG_TRUC, TEN_THAY_THUNG_TRUC } from './vongHocThoai';

/** Nơi dạy của Lão Trúc (thẻ Sổ tiến độ) + tên trường trên giấy chứng nhận — V-360: gian bên Học Đường, học viện. */
export const VUNG_THUNG_TRUC = 'Học Đường';
export const VUNG_THUNG_TRUC_DAY_DU = 'Học Viện Vũ Môn';

/** Số bài mỗi trang lưới (thiết kế: 10 bài / trang). */
export const BAI_MOI_TRANG = 10;

/** Nấc bước trên ô bài: xong (trúc đặc) · đang tới (vòng son) · khoá (xám nhạt). */
export type Nac = 'xong' | 'toi' | 'khoa';

/** Trạng thái ô bài: xong (Ấn trúc) · đang học ("Học tiếp") · mở (cấp có chứng chỉ — R-VONG-1) · khoá. */
export type TrangThaiBai = 'xong' | 'dang' | 'mo' | 'khoa';

export interface OBaiVung {
  bai: BaiHoc;
  /** số thứ tự trong cấp, từ 1 */
  index: number;
  state: TrangThaiBai;
  /** 4 nấc: Nghe giảng · Trò 1 · Trò 2 · Thử thách */
  nac: [Nac, Nac, Nac, Nac];
}

/** Bước đã làm của bài [id]: [đã nghe giảng, trò 1, trò 2, thử thách đạt]. */
function daLam(k: KhoaLuu, lessons: readonly string[], id: string): [boolean, boolean, boolean, boolean] {
  const g = k.played?.[id] ?? [];
  return [lessons.includes(id), g.includes(VONG_TRO[0]), g.includes(VONG_TRO[1]), dauAnCua(k).includes(id)];
}

/** Nấc của một bài mở: bước xong → xong; bước chưa làm đầu tiên → đang tới; còn lại → khoá. */
function nacCua(done: readonly boolean[]): [Nac, Nac, Nac, Nac] {
  if (done[3]) return ['xong', 'xong', 'xong', 'xong'];
  const toi = done.findIndex((d) => !d);
  return done.map((d, i) => (d ? 'xong' : i === toi ? 'toi' : 'khoa')) as [Nac, Nac, Nac, Nac];
}

/**
 * Các ô bài của cấp [v] (R-VONG-1): bài có dấu ấn = xong; bài chưa xong đầu tiên = đang học; cấp có chứng chỉ → mọi bài mở; còn lại
 * khoá (bài trước chưa xong).
 */
export function oBaiVung(v: CapView, bai: readonly BaiHoc[], k: KhoaLuu, lessons: readonly string[]): OBaiVung[] {
  const dat = v.status === 'dat';
  let dang = false;
  return bai.map((b, i) => {
    const done = daLam(k, lessons, b.id);
    let state: TrangThaiBai;
    if (done[3]) state = 'xong';
    else if (!dang) {
      dang = true;
      state = 'dang';
    } else state = dat ? 'mo' : 'khoa';
    const nac: [Nac, Nac, Nac, Nac] = state === 'khoa' ? ['khoa', 'khoa', 'khoa', 'khoa'] : nacCua(done);
    return { bai: b, index: i + 1, state, nac };
  });
}

/** Trang lưới (10 bài) chứa bài đang học; hết bài → trang cuối. */
export function trangCuaBai(o: readonly OBaiVung[]): number {
  const i = o.findIndex((x) => x.state === 'dang');
  return Math.floor((i < 0 ? o.length - 1 : i) / BAI_MOI_TRANG);
}

/** Số trang của [n] bài. */
export const soTrang = (n: number): number => Math.max(1, Math.ceil(n / BAI_MOI_TRANG));

/** "Bài 1 – 10" của trang [p] (từ 0). */
export function nhanTrang(p: number, n: number): string {
  const a = p * BAI_MOI_TRANG + 1;
  return `Bài ${a} – ${Math.min(n, a + BAI_MOI_TRANG - 1)}`;
}

/** Bước trên trang "BÀI KẾ". */
export type LoaiBuoc = 'giang' | 'tro-1' | 'tro-2' | 'thu-thach';
/** Hàng bước: xong (nút nhỏ làm lại) · bước kế (nổi, nền kem viền son) · mở (chưa làm, làm được) · khoá. */
export type TrangThaiHang = 'xong' | 'ke' | 'mo' | 'khoa';

export interface HangBuoc {
  loai: LoaiBuoc;
  so: number;
  ten: string;
  phu: string;
  state: TrangThaiHang;
  /** chữ nút nhỏ ("Nghe lại", "Chơi lại", "Làm lại", "Chơi"); `null` = không nút */
  nut: string | null;
  /** mã trò (`mang-gio` / `gio-truc`) của hàng trò */
  tro?: string;
}

/** Hàng trò mang tên trò đã chốt (R-TRO-20) thay nhãn tạm "Trò 1 · Ghép đôi" của artboard: "2 · Măng về giỏ". */
const tenHangTro = (i: 0 | 1): string => TEN_TRO[VONG_TRO[i]];

/**
 * 4 hàng bước của bài [o] (R-VONG-1): Nghe giảng → Trò 1 → Trò 2 → Thử thách. Bài xong: mọi hàng "Làm lại" (không thưởng lại);
 * bài khoá: mọi hàng khoá.
 */
export function hangBuoc(o: OBaiVung, k: KhoaLuu, lessons: readonly string[]): HangBuoc[] {
  const id = o.bai.id;
  const n = o.bai.tu.length;
  const [giang, t1, t2, an] = daLam(k, lessons, id);
  const ten = ['Nghe giảng', tenHangTro(0), tenHangTro(1), 'Thử thách'];
  const loai: LoaiBuoc[] = ['giang', 'tro-1', 'tro-2', 'thu-thach'];
  const hang = (i: number, state: TrangThaiHang, phu: string, nut: string | null): HangBuoc => ({
    loai: loai[i],
    so: i + 1,
    ten: ten[i],
    phu,
    state,
    nut,
    ...(i === 1 || i === 2 ? { tro: VONG_TRO[i - 1] } : {}),
  });
  if (o.state === 'khoa') return ten.map((_, i) => hang(i, 'khoa', 'Mở khi xong bài trước', null));
  if (an) {
    return [
      hang(0, 'xong', `Đã nghe · ${n} từ`, 'Làm lại'),
      hang(1, 'xong', 'Đã chơi', 'Làm lại'),
      hang(2, 'xong', 'Đã chơi', 'Làm lại'),
      hang(3, 'xong', `Đã đạt · có ${TEN_DAU_AN}`, 'Làm lại'),
    ];
  }
  const ke = buocKe(o, k, lessons);
  const tro = (i: 1 | 2, done: boolean): HangBuoc =>
    !giang
      ? hang(i, 'khoa', 'Mở sau khi nghe giảng', null)
      : done
        ? hang(i, 'xong', 'Đã chơi', 'Chơi lại')
        : ke === loai[i]
          ? hang(i, 'ke', 'Bước kế — chơi ít nhất 1 ván', null)
          : hang(i, 'mo', 'Chơi ít nhất 1 ván', 'Chơi');
  const luat = `${SO_CAU_THU_THACH} câu, đạt ${DAT_THU_THACH}`;
  return [
    giang ? hang(0, 'xong', `Đã nghe · ${n} từ`, 'Nghe lại') : hang(0, 'ke', `Bước kế — nghe thầy giảng ${n} từ`, null),
    tro(1, t1),
    tro(2, t2),
    t1 && t2 ? hang(3, 'ke', `Bước kế — ${luat}`, null) : hang(3, 'khoa', `Mở khi đã chơi đủ hai trò · ${luat}`, null),
  ];
}

/** Bước kế của bài mở chưa xong (R-VONG-1): chưa nghe giảng → giảng; chưa đủ trò → trò chưa chơi đầu tiên; đủ → thử thách. */
export function buocKe(o: OBaiVung, k: KhoaLuu, lessons: readonly string[]): LoaiBuoc | null {
  if (o.state === 'khoa') return null;
  const b = buocBai(k, lessons, o.bai.id);
  if (b === 'xong') return null;
  if (b === 'giang') return 'giang';
  if (b === 'thu-thach') return 'thu-thach';
  return (k.played?.[o.bai.id] ?? []).includes(VONG_TRO[0]) ? 'tro-2' : 'tro-1';
}

/** Chữ nút chính theo bước kế: "Nghe giảng" / "Chơi Măng về giỏ" / "Chơi Gió qua rừng trúc" / "Thử thách". */
export function nutChinh(ke: LoaiBuoc): string {
  switch (ke) {
    case 'giang':
      return 'Nghe giảng';
    case 'tro-1':
      return `Chơi ${TEN_TRO[VONG_TRO[0]]}`;
    case 'tro-2':
      return `Chơi ${TEN_TRO[VONG_TRO[1]]}`;
    default:
      return 'Thử thách';
  }
}

/** Ô "Thi lên cấp HSK n" cuối lưới (R-LOP-4): khoá (chưa xong hết bài) · mở · thi lại từ mai (trượt hôm nay) · đạt. */
export type OThi = { state: 'khoa' | 'mo' | 'mai' | 'dat'; ten: string; phu: string };

export function oThiLenCap(v: CapView, s: SoTienDo): OThi {
  const ten = `Thi lên cấp ${tenCap(v.cap)}`;
  if (v.status === 'dat') return { state: 'dat', ten, phu: `Đạt ${v.best} / 30` };
  if (v.retakeDay >= 0) return { state: 'mai', ten, phu: 'Thi lại từ mai' };
  if (s.baiXong < s.soBai) return { state: 'khoa', ten, phu: `30 câu · mở khi xong ${s.soBai} bài` };
  return { state: 'mo', ten, phu: '30 câu · đạt 24' };
}

/** "Thi lên cấp: chưa" · "Thi lên cấp: đạt 22/11 (26 / 30)" (R-VONG-4). */
export const dongThi = (s: SoTienDo): string => (s.thi ? `đạt ${ngayNgan(s.thi.passDay)} (${s.thi.best} / 30)` : 'chưa');

/* ---------- thử thách (R-VONG-2/3) ---------- */

export interface KetThuThach {
  cap: number;
  /** số thứ tự bài trong cấp */
  index: number;
  ten: string;
  correct: number;
  passed: boolean;
  /** đạt lần đầu → có hàng thưởng (Ấn trúc · +10 · mở bài kế) */
  lanDau: boolean;
  /** bài kế (mở khi đạt lần đầu); hết cấp → null */
  baiKe: { index: number; ten: string } | null;
}

/** Lời Lão Trúc trên trang kết thử thách. */
export function loiThuThach(r: KetThuThach): string {
  if (!r.passed) return 'Gió mạnh trúc mới cong, chưa gãy. Cháu làm lại ngay, đề đã đổi rồi.';
  if (!r.lanDau) return `Vẫn vững như gốc trúc. Bài ${r.index} cháu đã có ${TEN_DAU_AN} rồi.`;
  return `Vững như gốc trúc! ${TEN_DAU_AN} bài ${r.index} là của cháu.${r.baiKe ? ` Sang bài ${r.baiKe.index} nhé.` : ' Hết bài rồi — thi lên cấp thôi.'}`;
}

/* ---------- Sổ tiến độ ở Túi đồ (R-VONG-4) ---------- */

export interface TheTienDo extends SoTienDo {
  /** "HSK 1" */
  ten: string;
  thay: string;
  vung: string;
  /** đã bắt đầu (có từ đã gặp / bài xong / chứng chỉ) — chưa → thẻ mờ "Chưa học" */
  batDau: boolean;
  thiText: string;
}

/** Thẻ Sổ tiến độ các cấp của Lão Trúc (HSK 1, HSK 2). */
export function theTienDo(k: KhoaLuu, daGap: ReadonlySet<string>): TheTienDo[] {
  return CAP_THUNG_TRUC.map((cap) => {
    const s = soTienDo(k, cap, daGap);
    return {
      ...s,
      ten: tenCap(cap),
      thay: TEN_THAY_THUNG_TRUC,
      vung: VUNG_THUNG_TRUC,
      batDau: s.gap > 0 || s.baiXong > 0 || s.thi !== null,
      thiText: dongThi(s),
    };
  });
}

/** "Chưa học — gặp Lão Trúc ở Học Đường". */
export const chuaHoc = (t: Pick<TheTienDo, 'thay' | 'vung'>): string => `Chưa học — gặp ${t.thay} ở ${t.vung}`;

/** Ấn trúc trong hàng thu nhỏ: tối đa [max] ấn, thừa → "+n". */
export const hangAn = (n: number, max = 10): { hien: number; thua: number } => ({ hien: Math.min(n, max), thua: Math.max(0, n - max) });

/* ---------- giấy chứng nhận bản vùng (R-LOP-5) ---------- */

/** Giấy của cấp [cap] là bản vùng (học ở thầy vùng — có Ấn trúc của cấp đó); khác → giấy Học Đường cũ (R-VONG-6). */
export function laGiayVung(k: KhoaLuu, cap: number): boolean {
  return CAP_THUNG_TRUC.includes(cap) && soTienDo(k, cap, new Set()).dauAn > 0;
}

export interface GiayVung {
  school: string;
  title: string;
  lead: string;
  name: string;
  body: string;
  level: string;
  stats: string;
  date: string;
  teacherLabel: string;
  teacher: string;
}

/** Giấy chứng nhận bản thầy vùng — Lão Trúc (thiết kế `LopVung-chung-chi-ngang`; V-360 tên trường "HỌC VIỆN VŨ MÔN"). */
export function giayVung(s: SoTienDo, t: Pick<ThiCap, 'best' | 'passDay'>, name = TEN_MAC_DINH): GiayVung {
  const n = ngayCuaMa(t.passDay);
  return {
    school: VUNG_THUNG_TRUC_DAY_DU.toUpperCase(),
    title: 'Giấy Chứng Nhận',
    lead: 'Chứng nhận học trò',
    name: name.trim() || TEN_MAC_DINH,
    body: 'đã học xong khoá và đạt kỳ thi lên cấp',
    level: `${tenCap(s.cap)} · ${bacCap(s.cap)}`,
    stats: `${s.tong} từ · ${s.soBai} bài · ${s.dauAn} ${TEN_DAU_AN} · điểm thi ${t.best} / 30`,
    date: `Ngày ${n.d} tháng ${n.m} năm ${n.y}`,
    teacherLabel: 'Thầy dạy',
    teacher: TEN_THAY_THUNG_TRUC,
  };
}
