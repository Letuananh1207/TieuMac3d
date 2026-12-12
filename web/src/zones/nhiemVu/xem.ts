/**
 * Phần thuần của giao diện nhiệm vụ (thiết kế 2026-12-02.1 + sổ làm lại 2026-12-03.3, R-NHIEM-3/8/9/11): việc đang chỉ đường, khung
 * nhiệm vụ góc màn (8 trạng thái), sổ (câu cách làm từng loại bước, việc phụ "Bạn đang ở đây" / "Nơi khác", Chương khác), đích của
 * bước (NPC / nhà / cảnh), sự kiện để báo (nhận việc · xong bước · trả được · danh hiệu mới), bậc kiểu danh hiệu.
 * Không DOM — dựng ở `ui/nhiemVuKhung.ts`, `ui/nhiemVuSo.ts`, ghép `nhiemVuHud.ts`.
 */
import { DIEM_TRO } from '../diemTro';
import { CHUONG, MAC_ONG_NV } from './chuong';
import { tenCapNv, tenDayDu, type Buoc, type Chuong, type MucTieu } from './kieu';
import type { NhiemVuLuu } from './luu';
import { xemTuyen, viecDaNhan, type BuocXem, type ChuongXem, type TienDo, type ViecXem } from './trangThai';

/** Tên NPC hiển thị theo mã. */
export type TenNpc = (npc: string) => string;

/* ---------- theo dõi (R-NHIEM-9) ---------- */

/** Việc đang theo dõi. */
export interface TheoDoi {
  loai: 'chuong' | 'phu';
  id: string;
}

/** Lựa chọn đã lưu: `undefined` = mặc định (chương chính đang làm) · `null` = bỏ theo dõi · việc cụ thể. */
export type ChonTheoDoi = TheoDoi | null | undefined;

/** Khoá `localStorage` (tiện ích người xem, không phải dữ liệu luật — như thu gọn thanh công cụ). */
export const THEO_DOI_LUU = 'hocxa.nhiemVu.theoDoi';
export const KHUNG_GON_LUU = 'hocxa.nhiemVu.gon';

export function docTheoDoi(raw: string | null | undefined): ChonTheoDoi {
  if (raw === '-') return null;
  const m = /^([cp]):([a-z0-9-]{1,60})$/.exec(raw ?? '');
  return m ? { loai: m[1] === 'c' ? 'chuong' : 'phu', id: m[2] } : undefined;
}

export function ghiTheoDoi(c: ChonTheoDoi): string {
  if (c === undefined) return '';
  return c === null ? '-' : `${c.loai === 'chuong' ? 'c' : 'p'}:${c.id}`;
}

/* ---------- một việc (chương hoặc việc phụ) ---------- */

/** Tách số đếm "(12 / 25)" ở cuối tên bước (`tenBuoc`). */
export function tachDem(ten: string): { ten: string; dem: [number, number] | null } {
  const m = / \((\d+) \/ (\d+)\)$/.exec(ten);
  return m ? { ten: ten.slice(0, m.index), dem: [Number(m[1]), Number(m[2])] } : { ten, dem: null };
}

export interface BuocTd {
  buoc: Buoc;
  tt: BuocXem['tt'];
  ten: string;
  dem: [number, number] | null;
}

/** Một việc trong sổ / khung: chương của tuyến hoặc việc phụ đã nhận. */
export interface ViecTd {
  loai: 'chuong' | 'phu';
  id: string;
  /** "Chương 2 · HSK 1" / tên việc phụ */
  ten: string;
  /** chương: tên vùng · việc phụ: tên NPC */
  phu: string;
  /** NPC giao / trả + tên + cảnh của NPC */
  giao: string;
  giaoTen: string;
  canh: string;
  buoc: BuocTd[];
  /** chỉ số bước hiện tại; −1 = không còn */
  hienTai: number;
  duTra: boolean;
  /** chương chờ nội dung, đã làm hết phần làm được (R-NHIEM-4) */
  cho: boolean;
  chuong: Chuong | null;
}

const TRAN = 'tong-mon';

function buocTd(bs: readonly BuocXem[], tenNpc: TenNpc): BuocTd[] {
  return bs.map((x) => {
    const t = tachDem(x.buoc.loai === 'bao' ? `Về báo ${tenNpc(x.buoc.npc)}` : x.ten);
    return { buoc: x.buoc, tt: x.tt, ten: t.ten, dem: t.dem };
  });
}

export const tenChuong = (c: Chuong): string => tenDayDu(c);

export function viecChuong(c: ChuongXem, tenNpc: TenNpc): ViecTd {
  return {
    loai: 'chuong',
    id: c.chuong.id,
    ten: tenChuong(c.chuong),
    phu: c.chuong.vung,
    giao: c.chuong.giao,
    giaoTen: tenNpc(c.chuong.giao),
    canh: TRAN,
    buoc: buocTd(c.buoc, tenNpc),
    hienTai: c.hienTai,
    duTra: c.duTra,
    cho: c.choNoiDung && c.hienTai < 0,
    chuong: c.chuong,
  };
}

export function viecPhuTd(v: ViecXem, tenNpc: TenNpc): ViecTd {
  const hienTai = v.buoc.findIndex((x) => x.tt === 'chua');
  return {
    loai: 'phu',
    id: v.viec.id,
    ten: v.viec.ten,
    phu: tenNpc(v.viec.npc),
    giao: v.viec.npc,
    giaoTen: tenNpc(v.viec.npc),
    canh: v.viec.canh,
    buoc: buocTd(v.buoc, tenNpc),
    hienTai,
    duTra: v.duTra,
    cho: false,
    chuong: null,
  };
}

/** Bước đang làm của việc (trả được → bước "Về báo"); `null` = không còn bước làm được. */
export function buocHienTai(v: ViecTd): BuocTd | null {
  if (v.duTra) return v.buoc.find((b) => b.buoc.loai === 'bao') ?? null;
  return v.hienTai >= 0 ? v.buoc[v.hienTai] : null;
}

/** Số bước đã xong / tổng bước (sổ ghi "x / y bước"). */
export const demBuoc = (v: ViecTd): [number, number] => [v.buoc.filter((b) => b.tt === 'xong').length, v.buoc.length];

/* ---------- toàn tuyến ---------- */

export interface TuyenXem {
  mt: MucTieu | null;
  /** chương của tuyến (đủ trạng thái) */
  chuong: ChuongXem[];
  /** chương đang làm (đã mở, chưa trả) */
  dang: ViecTd[];
  /** việc phụ đã nhận, chưa trả */
  phu: ViecTd[];
  /** việc phụ đã trả */
  phuXong: ViecXem[];
  /** số việc trả được (chấm son) */
  soTra: number;
  /** mọi chương của tuyến đã trả (R-NHIEM-11 — khung "Đã đạt mục tiêu") */
  dat: boolean;
}

export function tuyenXem(luu: NhiemVuLuu, td: TienDo, tenNpc: TenNpc): TuyenXem {
  const chuong = xemTuyen(luu, td);
  const dang = chuong.filter((c) => c.tt === 'dang').map((c) => viecChuong(c, tenNpc));
  const nhan = viecDaNhan(luu, td);
  const phu = nhan.filter((v) => v.tt === 'nhan').map((v) => viecPhuTd(v, tenNpc));
  return {
    mt: luu.mt,
    chuong,
    dang,
    phu,
    phuXong: nhan.filter((v) => v.tt === 'xong'),
    soTra: dang.filter((v) => v.duTra).length + phu.filter((v) => v.duTra).length,
    dat: luu.mt !== null && chuong.length > 0 && chuong.every((c) => c.tt === 'xong'),
  };
}

/** Chương chính để hiện / theo dõi mặc định: chương trả được → chương còn bước làm được → chương đang làm đầu. */
export function chuongChinh(t: TuyenXem): ViecTd | null {
  return t.dang.find((v) => v.duTra) ?? t.dang.find((v) => !v.cho) ?? t.dang[0] ?? null;
}

/** Việc đang theo dõi thật sự: lựa chọn còn hiệu lực, không thì chương chính (mặc định); `null` = bỏ theo dõi / không có. */
export function viecTheoDoi(t: TuyenXem, chon: ChonTheoDoi): ViecTd | null {
  if (chon === null) return null;
  if (chon) {
    const v = (chon.loai === 'chuong' ? t.dang : t.phu).find((x) => x.id === chon.id);
    if (v) return v;
  }
  return chuongChinh(t);
}

/* ---------- khung góc màn (R-NHIEM-11, 8 trạng thái) ---------- */

export interface DongPhu {
  id: string;
  ten: string;
  dem: [number, number] | null;
  /** trả được: "Về báo {NPC}" */
  tra: boolean;
  npc: string;
}

export interface DongChinh {
  /** "Chương 2 · HSK 1" / "{NPC} · việc phụ" */
  nhan: string;
  theoDoi: boolean;
  buoc: string;
  dem: [number, number] | null;
  /** 0…1 — vạch son */
  tiLe: number;
  /** trả được (3b — "?" "Về báo …") */
  tra: boolean;
  /** chương chờ nội dung (4) */
  cho: boolean;
  /** tiêu đề khung ("Nhập môn" / "Chương 2 · HSK 1" / tên việc phụ) + bước đã xong / tổng — V-308 */
  ten: string;
  soBuoc: [number, number];
}

export type KhungXem =
  | { loai: 'chua-muc-tieu'; soTra: number; viec: string; /** tiêu đề = tên chương đang làm ("Tuần 1 · Ngược dòng" — L-?1) */ ten: string }
  | { loai: 'dat'; mt: MucTieu; soTra: number; phu: DongPhu[] }
  | { loai: 'viec'; soTra: number; chinh: DongChinh | null; phu: DongPhu[] };

const tiLeCua = (b: BuocTd | null, v: ViecTd): number => {
  if (b?.dem) return Math.min(1, b.dem[0] / Math.max(1, b.dem[1]));
  const [x, y] = demBuoc(v);
  return x / Math.max(1, y);
};

function dongChinh(v: ViecTd, theoDoi: boolean): DongChinh {
  const b = buocHienTai(v);
  const [x, y] = demBuoc(v);
  const ten = v.chuong ? (v.chuong.so ? tenChuong(v.chuong) : v.chuong.ten) : v.ten;
  const soBuoc: [number, number] = [x, y];
  if (v.duTra) return { nhan: `${v.ten} · xong ${x} / ${y} bước`, theoDoi, buoc: b?.ten ?? `Về báo ${v.giaoTen}`, dem: null, tiLe: 1, tra: true, cho: false, ten, soBuoc };
  if (v.cho) return { nhan: `${v.ten} · ${v.phu}`, theoDoi, buoc: 'Chương đang chờ nội dung', dem: null, tiLe: 0, tra: false, cho: true, ten, soBuoc };
  return {
    ten,
    soBuoc,
    nhan: v.loai === 'chuong' ? nhanBayGio(v) : `${v.phu} · ${v.ten}`,
    theoDoi,
    buoc: b?.ten ?? '',
    dem: b?.dem ?? null,
    tiLe: tiLeCua(b, v),
    tra: false,
    cho: false,
  };
}

const dongPhu = (v: ViecTd): DongPhu => {
  const b = buocHienTai(v);
  return { id: v.id, ten: v.duTra ? `Về báo ${v.giaoTen}` : v.ten, dem: v.duTra ? null : (b?.dem ?? null), tra: v.duTra, npc: v.giao };
};

/** Nhãn dòng chính của khung khi là chương: "Việc bây giờ · HSK 1" (cùng cách gọi với sổ — thiết kế 2026-12-03.3). */
export const nhanBayGio = (v: Pick<ViecTd, 'chuong' | 'ten'>): string => `Việc bây giờ · ${v.chuong?.ten ?? v.ten}`;

/** Khung góc màn: dòng chính = việc theo dõi (không theo dõi → chương chính, không mắt); tối đa 2 việc phụ, trả được lên trước. */
export function khungXem(t: TuyenXem, chon: ChonTheoDoi): KhungXem {
  if (t.mt === null) {
    // dòng việc = bước hiện tại của Nhập môn (người mới: chào Trưởng làng → lên trấn → gặp Mặc Ông — R-LANG-10)
    const c = chuongChinh(t);
    const b = c?.loai === 'chuong' ? buocHienTai(c) : null;
    const ten = c?.chuong ? (c.chuong.so ? tenChuong(c.chuong) : c.chuong.ten) : 'Nhập môn';
    return { loai: 'chua-muc-tieu', soTra: t.soTra, viec: b && b.buoc.loai !== 'muc-tieu' ? b.ten : 'Lên Học Đường gặp Mặc Ông', ten };
  }
  const td = viecTheoDoi(t, chon);
  const chinhV = td ?? chuongChinh(t);
  const phuDs = t.phu.filter((v) => v !== chinhV).sort((a, b) => Number(b.duTra) - Number(a.duTra));
  if (t.dat && (!chinhV || chinhV.loai === 'chuong')) return { loai: 'dat', mt: t.mt ?? 1, soTra: t.soTra, phu: phuDs.slice(0, 2).map(dongPhu) };
  const chinh = chinhV ? dongChinh(chinhV, td === chinhV) : null;
  // chương trả được: nổi nhất, đẩy việc phụ (3b)
  const phu = chinh?.tra && chinhV?.loai === 'chuong' ? [] : phuDs.slice(0, 2).map(dongPhu);
  return { loai: 'viec', soTra: t.soTra, chinh, phu };
}

/* ---------- đích của bước (R-NHIEM-9 — bản đồ + mũi tên) ---------- */

/** Nơi cần đến: NPC ở cảnh · nhà ở cảnh · cả cảnh (đến vùng). */
export interface Dich {
  canh: string;
  npc?: string;
  nha?: string;
}

/** Chủ trò của từng trò (Long Cung — R-TRO-1) + NPC trò điểm ở học viện (cờ, Đàn cầm ở Hậu Sơn — V-360). */
export const NPC_TRO: Readonly<Record<string, Dich>> = {
  'cau-ca': { canh: 'bong-lai', npc: 'quy-thua-tuong' },
  'dua-ca': { canh: 'bong-lai', npc: 'cua-tuong' },
  'xau-chuoi': { canh: 'bong-lai', npc: 'long-nu' },
  'mo-ngoc': { canh: 'bong-lai', npc: 'tom-binh' },
  co: { canh: TRAN, npc: 'quan-su' },
  'dan-cam': { canh: TRAN, npc: 'cam-nu' },
};

/** Học Đường — nơi đăng ký / học / thi (R-LOP-2). */
const HOC_DUONG: Dich = { canh: TRAN, nha: 'hoc-duong' };

/** Đích của bước [b] trong việc [v]; bước không gắn nơi (nhặt từ, Sắp có) → `null`. */
export function dichBuoc(b: Buoc, v: Pick<ViecTd, 'giao' | 'canh'>): Dich | null {
  switch (b.loai) {
    case 'gap':
      return { canh: b.canh, npc: b.npc };
    case 'muc-tieu':
      return { canh: TRAN, npc: MAC_ONG_NV };
    case 'den':
      return { canh: b.canh };
    case 'dang-ky':
    case 'hoc-buoi':
    case 'thi':
      return HOC_DUONG;
    case 'tro':
      return NPC_TRO[b.tro] ?? null;
    case 'sao':
      return NPC_TRO[b.tro[0]] ?? null;
    case 'diem':
      return NPC_TRO[b.tro] ?? null;
    case 'su':
      // cảnh truyện: NPC + cảnh (R-TRUYEN-5); bán măng: Hái măng tạm cất (V-360) — không còn nơi bán
      return b.canh ? { canh: b.canh, ...(b.npc ? { npc: b.npc } : {}) } : null;
    case 'vien':
      return { canh: TRAN, npc: 'ninh' };
    case 'bai':
      return { canh: TRAN, npc: 'thanh-truc' };
    case 'do':
      return { canh: v.canh, npc: v.giao };
    case 'bao':
      return { canh: v.canh, npc: b.npc };
    default:
      return null;
  }
}

/** Đích của việc theo dõi (bước hiện tại / "Về báo"). */
export function dichViec(v: ViecTd | null): Dich | null {
  const b = v && buocHienTai(v);
  return v && b && b.tt !== 'sap-co' ? dichBuoc(b.buoc, v) : null;
}

/* ---------- sổ nhiệm vụ (thiết kế 2026-12-03.3 — R-NHIEM-3/11) ---------- */

/** Đơn vị sau số đếm của bước ("12 / 25 buổi"). */
export function donVi(b: Buoc): string {
  switch (b.loai) {
    case 'hoc-buoi':
      return ' buổi';
    case 'nhat-tu':
      return ' từ';
    case 'sao':
      return ' sao';
    case 'do':
      return ' câu';
    case 'dem':
      return ' lần';
    default:
      return '';
  }
}

/** Ngữ cảnh câu cách làm: [noi] = nơi của bước (Học Đường, Phẩm Minh Các… — `null` = không rõ), tên NPC / cảnh, người giao việc. */
export interface CachCtx {
  noi: string | null;
  tenNpc: TenNpc;
  tenCanh(canh: string): string;
  giaoTen: string;
}

const thuong = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);

/** **Câu cách làm** mẫu của từng loại bước, có tên nơi (R-NHIEM-3); bước Sắp có → `null`. */
export function cachLam(b: Buoc, c: CachCtx): string | null {
  const o = c.noi ? ` ở ${c.noi}` : '';
  switch (b.loai) {
    case 'gap':
      return b.npc === MAC_ONG_NV ? 'Nói chuyện với Mặc Ông — thầy hỏi con muốn thi tới HSK mấy.' : `Tìm ${c.tenNpc(b.npc)}${o} rồi bấm "Nói chuyện".`;
    case 'muc-tieu':
      return 'Nói chuyện với Mặc Ông — thầy hỏi con muốn thi tới HSK mấy.';
    case 'den':
      return `Đứng lên vòng trận ở Truyền Tống Đài, chọn ${c.tenCanh(b.canh)}.`;
    case 'dang-ky':
      return `Vào lớp${o}, đăng ký khoá ${tenCapNv(b.cap)}.`;
    case 'hoc-buoi':
      return `Vào lớp${o}, mỗi buổi khoảng 5 phút.`;
    case 'thi':
      return `Vào lớp${o}, làm bài kiểm tra ${tenCapNv(b.cap)} — đạt thì có chứng chỉ.`;
    case 'nhat-tu':
      return `Chạm đồ vật có chữ quanh các vùng để nhặt từ ${tenCapNv(b.cap)} vào Sổ từ.`;
    case 'nhat':
      return `Chạm đồ vật có chữ ${b.tu.join(' · ')} để nhặt vào Sổ từ.`;
    case 'tro':
      return `Gặp chủ trò${o}, chơi ${DIEM_TRO[b.tro].ten} ${tenCapNv(b.cap)} tới hết màn ${b.qua}.`;
    case 'sao':
      return `Chơi lại ${b.tro.map((t) => DIEM_TRO[t].ten).join(', ')}${o} để gom thêm sao.`;
    case 'diem':
      return `Chơi ${DIEM_TRO[b.tro].ten}${o} để cộng điểm trò.`;
    case 'su':
      return b.npc ? `Tìm ${c.tenNpc(b.npc)}${o} rồi bấm "Nói chuyện".` : `${b.ten}${o}.`;
    case 'vien':
      return 'Nói chuyện với Phó viện trưởng Ninh ở Quảng Trường, làm bốn thử thách rồi đánh chuông chọn viện.';
    case 'bai':
      return 'Nói chuyện với Lão Trúc ở Học Đường, "Vào lớp", học tới khi bài có dấu ấn.';
    case 'dem':
      return `${b.ten}.`;
    case 'do':
      return `Nói chuyện với ${c.giaoTen}${o}, trả lời đúng ${b.so} câu đố.`;
    case 'bao':
      return b.npc === MAC_ONG_NV ? 'Nói chuyện với Mặc Ông, chọn "Thưa thầy, con đã xong chương".' : `Nói chuyện với ${c.tenNpc(b.npc)}${o} để trả việc.`;
    default:
      return null;
  }
}

/** Việc phụ chia theo cảnh đang đứng ("Bạn đang ở đây") / nơi khác; mỗi nhóm việc trả được lên đầu. */
export function chiaPhu(ds: readonly ViecTd[], canh: string): { day: ViecTd[]; khac: ViecTd[] } {
  const xep = (xs: ViecTd[]): ViecTd[] => xs.sort((a, b) => Number(b.duTra) - Number(a.duTra));
  return { day: xep(ds.filter((v) => v.canh === canh)), khac: xep(ds.filter((v) => v.canh !== canh)) };
}

/** Một chương trong dòng "Chương khác": chờ nội dung (kèm lý do) · chưa mở · đang làm (không phải việc bây giờ). */
export interface ChuongKhac {
  chuong: Chuong;
  loai: 'cho' | 'khoa' | 'dang';
  chu: string;
}

/** Dòng "Chương khác" (chỉ khi có chương chờ nội dung — R-NHIEM-11): chương chờ + lý do, chương chưa mở + điều kiện. */
export function chuongKhac(t: TuyenXem, chinh: ViecTd | null): { soCho: number; ds: ChuongKhac[] } {
  const ds: ChuongKhac[] = [];
  let chan: Chuong | null = null;
  for (const c of t.chuong) {
    if (c.tt === 'chua-mo') {
      if (c.chuong.id !== chinh?.id) ds.push({ chuong: c.chuong, loai: 'khoa', chu: `Xong ${chan ? tenDayDu(chan) : 'chương trước'} để mở` });
      continue;
    }
    // chương đang làm đầu tiên có chặn (không phải chương truyện chờ bài) = chương phải xong để mở chương sau
    if (c.tt === 'dang' && !c.chuong.khongChan && !c.choNoiDung && !chan) chan = c.chuong;
    if (c.tt === 'xong' || c.chuong.id === chinh?.id) continue;
    const v = t.dang.find((x) => x.id === c.chuong.id);
    if (v?.cho) {
      const sap = c.buoc.find((x) => x.tt === 'sap-co');
      const con = sap ? `Chỉ còn ${thuong(sap.ten)} — đang soạn (Sắp có). ` : '';
      ds.push({ chuong: c.chuong, loai: 'cho', chu: `${con}Chương sau đã mở; khi có bài thì quay lại làm để nhận ${c.chuong.danhHieu}.` });
    } else if (v) {
      const b = buocHienTai(v);
      ds.push({ chuong: c.chuong, loai: 'dang', chu: b ? `Đang làm: ${b.ten}` : 'Đang làm' });
    }
  }
  const soCho = ds.filter((x) => x.loai === 'cho').length;
  return { soCho, ds: soCho ? ds : [] };
}

/* ---------- sự kiện để báo (thiết kế (E)) ---------- */

/** Ảnh chụp trạng thái để so lần trước / lần sau. */
export interface AnhChup {
  chuongTra: string[];
  phuNhan: string[];
  /** mã việc → chỉ số bước đã xong */
  xong: Record<string, number[]>;
  duTra: string[];
}

export function chup(t: TuyenXem): AnhChup {
  const xong: Record<string, number[]> = {};
  for (const v of [...t.dang, ...t.phu]) xong[v.id] = v.buoc.flatMap((b, i) => (b.tt === 'xong' ? [i] : []));
  return {
    chuongTra: t.chuong.filter((c) => c.tt === 'xong').map((c) => c.chuong.id),
    phuNhan: t.phu.map((v) => v.id),
    xong,
    duTra: [...t.dang, ...t.phu].filter((v) => v.duTra).map((v) => v.id),
  };
}

export type SuKien =
  | { loai: 'danh-hieu'; chuong: Chuong }
  | { loai: 'nhan'; ten: string; buoc: string | null }
  | { loai: 'xong-buoc'; buoc: string; tiep: string | null }
  | { loai: 'tra-duoc'; ten: string; npc: string };

/** Sự kiện mới giữa hai ảnh chụp (danh hiệu trước, rồi trả được → xong bước → nhận việc). */
export function suKienMoi(truoc: AnhChup, sau: AnhChup, t: TuyenXem): SuKien[] {
  const out: SuKien[] = [];
  for (const id of sau.chuongTra) {
    const c = CHUONG.find((x) => x.id === id);
    if (c && !truoc.chuongTra.includes(id)) out.push({ loai: 'danh-hieu', chuong: c });
  }
  const viec = [...t.dang, ...t.phu];
  for (const v of viec) {
    if (v.duTra && !truoc.duTra.includes(v.id)) out.push({ loai: 'tra-duoc', ten: v.ten, npc: v.giaoTen });
  }
  for (const v of viec) {
    const cu = truoc.xong[v.id];
    if (!cu || v.duTra) continue;
    const moi = (sau.xong[v.id] ?? []).filter((i) => !cu.includes(i) && v.buoc[i]?.buoc.loai !== 'bao');
    if (!moi.length) continue;
    const b = buocHienTai(v);
    out.push({ loai: 'xong-buoc', buoc: v.buoc[moi[moi.length - 1]].ten, tiep: b?.ten ?? null });
  }
  for (const v of t.phu) {
    if (truoc.phuNhan.includes(v.id)) continue;
    out.push({ loai: 'nhan', ten: v.ten, buoc: v.buoc[0]?.ten ?? null });
  }
  return out;
}

/* ---------- danh hiệu (R-NHIEM-8, thiết kế (F)) ---------- */

/** Bậc kiểu danh hiệu: Đệ tử nhập môn → Cống sĩ thường · Tiến sĩ / Thám hoa / Bảng nhãn vàng · Trạng nguyên son. */
export function bacDanhHieu(so: number): 'thuong' | 'vang' | 'son' {
  return so >= 8 ? 'son' : so >= 5 ? 'vang' : 'thuong';
}

/** Chữ dòng danh hiệu dưới tên (bậc vàng thêm "◆ … ◆" — thiết kế (F)). */
export function chuDanhHieu(c: Chuong): string {
  return bacDanhHieu(c.so) === 'thuong' ? c.danhHieu : `◆ ${c.danhHieu} ◆`;
}
