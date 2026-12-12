/**
 * Tính trạng thái tuyến nhiệm vụ từ bản chụp tiến độ (R-NHIEM-2…6, 8, 9): bước nào xong / chưa / Sắp có, chương nào đang làm, trả được
 * chưa, danh hiệu, dấu "!" / "?" của NPC. Phần lớn bước **tính lại từ tiến độ học** (khoá, Sổ từ, sao, điểm) — người chơi đã làm
 * trước thì bước tự xong. Luật một nguồn ở đây (kế hoạch Q6); Flutter chỉ lưu (`luu.ts`). Thuần.
 */
import { DIEM_TRO, type DiemMa } from '../diemTro';
import { capLuuTro, type TroLuu, type TroMa } from '../troLuu';
import { canhTai, demSu, laNguoiCu, NHAP_MON_CU } from '../truyen/mach';
import { CHUONG, MAC_ONG_NV, TUAN_1_NV, tuyen } from './chuong';
import { tenCapNv, type Buoc, type Chuong, type TrangThaiBuoc, type ViecPhu } from './kieu';
import type { NhiemVuLuu } from './luu';
import { VIEC_PHU } from './viecPhu';

/** Tiến độ một khoá (từ `CapView` của lớp học). */
export interface KhoaTd {
  dangKy: boolean;
  done: number;
  dat: boolean;
  /** khoá có bài (không "Đang biên soạn") **và có nơi dạy** (khoá HSK chưa có thầy vùng → không — R-LOP-10, V-333) */
  coBai: boolean;
}

/** Bản chụp tiến độ học để tính bước (ghép đọc qua cầu nối / ví thử). */
export interface TienDo {
  khoa: Readonly<Partial<Record<number, KhoaTd>>>;
  /** từ đã nhặt vào Sổ từ */
  nhat: ReadonlySet<string>;
  /** số từ đã nhặt theo cấp */
  nhatCap: Readonly<Partial<Record<number, number>>>;
  tro: TroLuu;
  /** quỹ điểm (tổng) từng trò */
  diem: Readonly<Partial<Record<DiemMa, number>>>;
  /** bài giáo trình có dấu ấn (`h1-04`… — R-VONG-1; bước `bai`) */
  bai: ReadonlySet<string>;
}

export const tienDoTrong = (): TienDo => ({ khoa: {}, nhat: new Set(), nhatCap: {}, tro: {}, diem: {}, bai: new Set() });

/** Trò từ vựng đang có ở cấp nào (chỗ vào trò ở vùng — R-TRO-1): Long Cung HSK 4. Thêm trò / vùng → thêm cấp ở đây. */
export const TRO_CO_CAP: Readonly<Record<TroMa, readonly number[]>> = { 'cau-ca': [4], 'dua-ca': [4], 'xau-chuoi': [4], 'mo-ngoc': [4] };

/** Sao theo màn / bài của trò ở cấp [cap] (Long Cung HSK 4 → sao theo bài giáo trình — `capLuuTro`, V-324). */
const saoCua = (td: TienDo, tro: TroMa, cap: number): number[] => td.tro[tro]?.[String(capLuuTro(cap))]?.sao ?? [];
const tongSao = (td: TienDo, tros: readonly TroMa[], cap: number): number => tros.reduce((s, t) => s + saoCua(td, t, cap).reduce((a, b) => a + b, 0), 0);
const coKhoa = (td: TienDo, cap: number): boolean => td.khoa[cap]?.coBai === true;
/** Bước khoá học: [xong] → xong; chưa mà khoá không học được → Sắp có; còn lại → chưa. */
const khoaBuoc = (td: TienDo, cap: number, xong: boolean): TrangThaiBuoc => (xong ? 'xong' : coKhoa(td, cap) ? 'chua' : 'sap-co');

/** Khoá sự kiện câu đố của bước thứ [i] trong chương / việc [chu]. */
export const maDo = (chu: string, i: number): string => `do:${chu}#${i}`;

/** Trạng thái bước thứ [i] của chương / việc [chu] (R-NHIEM-3/4). */
export function trangThaiBuoc(b: Buoc, chu: string, i: number, luu: NhiemVuLuu, td: TienDo): TrangThaiBuoc {
  const tt = (ok: boolean): TrangThaiBuoc => (ok ? 'xong' : 'chua');
  // bước làng / đò / cổng của Tuần 1: người cũ → tự xong (R-LANG-10, R-TRUYEN-1)
  const cu = 'nguoiCu' in b && b.nguoiCu === true && laNguoiCu(luu);
  switch (b.loai) {
    case 'gap':
      return tt(cu || luu.gap.includes(`${b.npc}@${b.canh}`));
    case 'muc-tieu':
      return tt(luu.mt !== null);
    case 'den':
      return tt(cu || luu.den.includes(b.canh));
    // đã đạt theo tiến độ cũ → xong; chưa đạt mà khoá chưa có bài / chưa có nơi dạy → Sắp có (R-NHIEM-4, V-333)
    case 'dang-ky':
      return khoaBuoc(td, b.cap, !!td.khoa[b.cap]?.dangKy || !!td.khoa[b.cap]?.dat);
    case 'hoc-buoi':
      return khoaBuoc(td, b.cap, (td.khoa[b.cap]?.done ?? 0) >= b.so || !!td.khoa[b.cap]?.dat);
    case 'thi':
      return khoaBuoc(td, b.cap, !!td.khoa[b.cap]?.dat);
    case 'nhat-tu':
      return tt((td.nhatCap[b.cap] ?? 0) >= b.so);
    case 'nhat':
      return tt(cu || b.tu.every((w) => td.nhat.has(w)));
    case 'tro':
      return !TRO_CO_CAP[b.tro].includes(b.cap) ? 'sap-co' : tt((saoCua(td, b.tro, b.cap)[b.qua - 1] ?? 0) > 0);
    case 'sao':
      return !b.tro.some((t) => TRO_CO_CAP[t].includes(b.cap)) ? 'sap-co' : tt(tongSao(td, b.tro, b.cap) >= b.so);
    case 'diem':
      return tt((td.diem[b.tro] ?? 0) >= b.so);
    case 'su':
      return tt(cu || luu.su.includes(b.su));
    case 'vien':
      return tt(luu.vien !== null);
    case 'bai':
      return tt(td.bai.has(b.bai));
    case 'dem':
      return tt(demSu(luu.su, b.tien) >= b.so);
    case 'do':
      return tt(luu.su.includes(maDo(chu, i)));
    case 'sap-co':
      return 'sap-co';
    case 'bao':
      return tt(luu.chuong[chu] !== undefined || luu.phu[chu] === 'xong');
  }
}

/** Chữ của một bước (kèm số đếm khi có — R-NHIEM-3). */
export function tenBuoc(b: Buoc, td: TienDo, su: readonly string[] = []): string {
  const dem = (n: number, so: number) => ` (${Math.min(n, so)} / ${so})`;
  switch (b.loai) {
    case 'muc-tieu':
      return 'Chọn mục tiêu HSK với Mặc Ông';
    case 'dang-ky':
      return `Đăng ký khoá ${tenCapNv(b.cap)}`;
    case 'hoc-buoi':
      return `Học ${b.so} buổi ${tenCapNv(b.cap)}${coKhoa(td, b.cap) ? dem(td.khoa[b.cap]?.done ?? 0, b.so) : ''}`;
    case 'thi':
      return `Qua bài kiểm tra ${tenCapNv(b.cap)}`;
    case 'nhat-tu':
      return `Nhặt ${b.so} từ ${tenCapNv(b.cap)} vào Sổ từ${dem(td.nhatCap[b.cap] ?? 0, b.so)}`;
    case 'nhat':
      return `${b.ten}${dem(b.tu.filter((w) => td.nhat.has(w)).length, b.tu.length)}`;
    case 'tro':
      return `${DIEM_TRO[b.tro].ten}: qua bài ${b.qua}`;
    case 'sao':
      return `Đạt ${b.so} sao ở ${b.tro.map((t) => DIEM_TRO[t].ten).join(', ')} ${tenCapNv(b.cap)}${dem(tongSao(td, b.tro, b.cap), b.so)}`;
    case 'bao':
      return b.npc === MAC_ONG_NV ? 'Về báo Mặc Ông' : 'Về báo người giao việc';
    case 'vien':
      return 'Lễ Bốn Chuông: chọn viện ở Quảng Trường';
    case 'dem':
      return `${b.ten}${dem(demSu(su, b.tien), b.so)}`;
    default:
      return b.ten;
  }
}

export interface BuocXem {
  buoc: Buoc;
  tt: TrangThaiBuoc;
  ten: string;
}

/** Trạng thái chương trong tuyến (R-NHIEM-2): đã trả · đang làm · chưa mở (chương trước chưa trả). */
export type TrangThaiChuong = 'xong' | 'dang' | 'chua-mo';

export interface ChuongXem {
  chuong: Chuong;
  tt: TrangThaiChuong;
  buoc: BuocXem[];
  /** chỉ số bước hiện tại (bước đầu chưa xong, bỏ Sắp có); −1 = không còn */
  hienTai: number;
  /** đủ điều kiện về báo (R-NHIEM-5) */
  duTra: boolean;
  /** bước kiểm tra cuối cấp còn Sắp có → chương chưa trả được, không chặn chương sau (R-NHIEM-4) */
  choNoiDung: boolean;
}

function xemBuoc(ds: readonly Buoc[], chu: string, luu: NhiemVuLuu, td: TienDo, xongHet: boolean): BuocXem[] {
  return ds.map((b, i) => {
    const goc = trangThaiBuoc(b, chu, i, luu, td);
    // "Thi ngay" đạt → mọi bước của chương coi như xong, trừ Sắp có và "Về báo" (R-NHIEM-3)
    const tt: TrangThaiBuoc = xongHet && goc === 'chua' && b.loai !== 'bao' ? 'xong' : goc;
    return { buoc: b, tt, ten: tenBuoc(b, td, luu.su) };
  });
}

const hienTaiCua = (bs: readonly BuocXem[]): number => bs.findIndex((x) => x.tt === 'chua');

/** Đủ trả: mọi bước trừ "Về báo" xong hoặc Sắp có (trừ bước kiểm tra Sắp có — chặn). */
const duDeTra = (bs: readonly BuocXem[]): boolean =>
  bs.every((x) => x.buoc.loai === 'bao' || x.tt === 'xong' || (x.tt === 'sap-co' && x.buoc.loai !== 'thi'));

/** Các chương của tuyến theo mục tiêu đã chọn (R-NHIEM-2). */
export function xemTuyen(luu: NhiemVuLuu, td: TienDo): ChuongXem[] {
  let mo = true;
  return tuyen(luu.mt).map((c) => {
    const buoc = xemBuoc(c.buoc, c.id, luu, td, !!td.khoa[c.cap]?.dat && c.so >= 1 && !c.truyen);
    const daTra = luu.chuong[c.id] !== undefined;
    const choNoiDung = buoc.some((x) => x.buoc.loai === 'thi' && x.tt === 'sap-co');
    const tt: TrangThaiChuong = daTra ? 'xong' : mo ? 'dang' : 'chua-mo';
    // Tuần 2, 3 không chặn; người cũ đã trả Chương 0 cũ → Tuần 1 không chặn (R-TRUYEN-1)
    const khongChan = c.khongChan === true || (c.id === TUAN_1_NV && luu.chuong[NHAP_MON_CU] !== undefined);
    if (!daTra && !choNoiDung && !khongChan) mo = false;
    // chương chờ nội dung: "Về báo" chưa làm được → không tính là bước hiện tại
    const hienTai = choNoiDung ? buoc.findIndex((x) => x.tt === 'chua' && x.buoc.loai !== 'bao') : hienTaiCua(buoc);
    return { chuong: c, tt, buoc, hienTai, duTra: !daTra && tt === 'dang' && duDeTra(buoc), choNoiDung };
  });
}

/** Chương đang làm đầu tiên (chưa trả, đã mở); `null` = tuyến xong / chỉ còn chương chờ nội dung đã làm hết. */
export function chuongDangLam(ds: readonly ChuongXem[]): ChuongXem | null {
  return ds.find((c) => c.tt === 'dang' && (!c.choNoiDung || c.hienTai >= 0)) ?? ds.find((c) => c.tt === 'dang') ?? null;
}

/** Danh hiệu đã có (thứ tự chương) + đang đeo — mặc định cao nhất (R-NHIEM-8). */
export function danhHieu(luu: NhiemVuLuu): { daCo: Chuong[]; deo: Chuong | null } {
  // bản lưu cũ đã trả Chương 0 "Nhập môn" → vẫn có danh hiệu Đệ tử nhập môn (của Tuần 1 — R-NHIEM-8, V-363)
  const daCo = CHUONG.filter((c) => luu.chuong[c.id] !== undefined || (c.id === TUAN_1_NV && luu.chuong[NHAP_MON_CU] !== undefined));
  const chon = luu.deo ? daCo.find((c) => c.id === luu.deo || (luu.deo === NHAP_MON_CU && c.id === TUAN_1_NV)) : undefined;
  return { daCo, deo: chon ?? daCo[daCo.length - 1] ?? null };
}

/* ---------- Việc phụ (R-NHIEM-6) ---------- */

export interface ViecXem {
  viec: ViecPhu;
  /** chưa nhận · đang làm · đã trả */
  tt: 'moi' | 'nhan' | 'xong';
  buoc: BuocXem[];
  duTra: boolean;
}

export function xemViec(v: ViecPhu, luu: NhiemVuLuu, td: TienDo): ViecXem {
  const buoc = xemBuoc(v.buoc, v.id, luu, td, false);
  const tt = luu.phu[v.id] ?? 'moi';
  return { viec: v, tt, buoc, duTra: tt === 'nhan' && duDeTra(buoc) };
}

/** Việc hiện tại của NPC ở cảnh: việc đầu tiên chưa trả (mở lần lượt); hết → `null`. */
export function viecCuaNpc(npc: string, canh: string, luu: NhiemVuLuu, td: TienDo): ViecXem | null {
  // việc chờ sự kiện mở (`moKhi` — R-NHIEM-6, việc truyện R-TRUYEN-7) chưa có sự kiện → bỏ qua
  const v = VIEC_PHU.find((x) => x.npc === npc && x.canh === canh && luu.phu[x.id] !== 'xong' && (!x.moKhi || luu.su.includes(x.moKhi)));
  return v ? xemViec(v, luu, td) : null;
}

/** Mọi việc phụ đã nhận hoặc đã trả (cho sổ nhiệm vụ — chờ thiết kế). */
export const viecDaNhan = (luu: NhiemVuLuu, td: TienDo): ViecXem[] => VIEC_PHU.filter((v) => luu.phu[v.id]).map((v) => xemViec(v, luu, td));

/* ---------- Dấu chỉ đường (R-NHIEM-9 — logic; hình chờ thiết kế) ---------- */

/** Dấu trên đầu NPC: "?" có việc trả được (ưu tiên) · "!" có việc mới · `null`. Việc phụ ở cấp > mục tiêu không "!" (Q8). */
export function dauNpc(npc: string, canh: string, luu: NhiemVuLuu, td: TienDo): '!' | '?' | null {
  const ds = xemTuyen(luu, td);
  const dang = ds.find((c) => c.tt === 'dang' && c.duTra);
  if (dang && dang.chuong.giao === npc && canh === 'tong-mon') return '?';
  const v = viecCuaNpc(npc, canh, luu, td);
  if (v?.duTra) return '?';
  // cảnh truyện đang chờ ở NPC (R-TRUYEN-5)
  if (canhTai(npc, canh, { luu, bai: td.bai })) return '!';
  if (npc === MAC_ONG_NV && canh === 'tong-mon' && luu.mt === null) return '!';
  if (v && v.tt === 'moi' && v.viec.cap <= (luu.mt ?? 1)) return '!';
  return null;
}
