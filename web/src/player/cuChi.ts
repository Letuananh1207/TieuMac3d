/**
 * Chuẩn cử chỉ mọi NPC (R-NPC-15, V-276 — người dùng 2026-11-24: "áp dụng cho các nơi khác và từ bây giờ"): bảng `CU_CHI` là
 * **nguồn duy nhất** cử chỉ của từng mã NPC — tính cách dáng, 2–3 động tác rảnh hợp vai, cách nhìn người chơi, gật / nhún khi
 * thoại, mắt (con ngươi động, độ mở to). NPC mới = thêm một mục (test `cuChi.test.ts` đỏ khi NPC trong đặc tả thiếu mục).
 * Bảy phần của chuẩn (gốc: chủ trò Long Cung V-266 → V-274): (a) cử động nhẹ liên tục · (b) động tác rảnh mỗi 4–9 s ·
 * (c) quay nhìn người chơi · (d) nhún / gật khi thoại · (e) chớp mắt · (f) con ngươi động · (g) mở to khi tới gần. Thuần.
 */
import type { TinhId } from './dongTac';

/** Một kiểu động tác rảnh: tên (bảng động tác theo loại NPC — `RANH_XUONG` / `npcCuDong.ts` / `RANH_KHOI`), dài (s). */
export interface KieuRanh {
  ten: string;
  dai: number;
}

/** Nhìn người chơi: `ca-than` quay cả thân (trong 2,5 m) + đầu dẫn · `dau` chỉ quay đầu (thân giữ hướng đặc tả) · `khong`. */
export type CachNhin = 'ca-than' | 'dau' | 'khong';

/** Việc NPC đang làm — chỉ thêm phần không phá dáng (đầu nhìn, mắt), không động tác rảnh tay / thân. */
export type LamViec = 'go-mo' | 'gay-dan' | 'phuc-vu' | 'giang' | 'ngoi-xin';

export interface MatCuChi {
  /** con ngươi động (R-MAT-3) — chỉ bật cho model đã được người dùng duyệt ảnh soát mắt */
  conNguoi: boolean;
  /** độ mở to khi tới gần / thoại (R-MAT-4), 0…1 — chủ trò Long Cung 1 (cường điệu), NPC người 0,3–0,6 */
  moTo: number;
  /** rảnh lâu thì lim dim thoáng qua */
  limDim?: boolean;
}

export interface CuChiMuc {
  /** tính cách dáng (NPC có xương chuẩn — R-NPC-10); thiếu → điềm tĩnh */
  tinh?: TinhId;
  /** 2–3 động tác rảnh hợp vai (tên trong `RANH_XUONG` cho NPC có xương; Long Cung: `npcCuDong.ts`) */
  ranh: readonly KieuRanh[];
  nhin: CachNhin;
  /** gật khi sang câu + nhún một nhịp khi mở thoại */
  gat: boolean;
  mat: MatCuChi;
  /** model nặn sẵn tay cầm đồ (R-NPC-1 ngoại lệ, V-252): giữ nguyên tay như model; động tác rảnh không dùng tay */
  giuTay?: boolean;
  lamViec?: LamViec;
}

/** R-NPC-15: từ khoảng này (m) trở đi NPC tắt động tác rảnh, con ngươi, biểu cảm mắt; cử động liên tục cập nhật cách khung. */
export const CU_CHI_XA = 20;
/** NPC trong tầm cử chỉ đầy đủ không. */
export const cuChiGan = (d: number): boolean => d < CU_CHI_XA;

const r = (ten: string, dai: number): KieuRanh => ({ ten, dai });
const MAT_NGUOI = (moTo: number): MatCuChi => ({ conNguoi: false, moTo });

/**
 * Cử chỉ từng mã NPC. `conNguoi: false` ở NPC người: ảnh soát mắt V-276 (`docs/tasks/anh/V276-mat-soat.jpg`) — mắt vẽ là
 * hạt đậu đặc (Tiểu Mặc, La đại thúc, Kỳ Muội) hoặc con ngươi đen trên nền da không lòng trắng (thủ thư, Tô đại nương) —
 * chưa có chỗ cho con ngươi đi; Phúc đại thúc / Mặc Ông / Lão Canh mắt vẽ nhắm cười (`MAT_CHINH` tắt chớp).
 */
export const CU_CHI: Readonly<Record<string, CuChiMuc>> = {
  // ---- Học Viện Vũ Môn, NPC đứng (đợt 1) ----
  'tieu-mac': {
    tinh: 'hoat-bat',
    ranh: [r('vuon-vai', 2.6), r('nhon-ngo', 2.4), r('vay-chao', 2.4)],
    nhin: 'ca-than',
    gat: true,
    mat: MAT_NGUOI(0.6),
  },
  'thu-thu': {
    tinh: 'diem-tinh',
    ranh: [r('chinh-ao', 2.4), r('cui-doc', 3), r('chap-tay', 2.6)],
    nhin: 'ca-than',
    gat: true,
    mat: MAT_NGUOI(0.4),
  },
  'tran-su': {
    tinh: 'nghiem',
    ranh: [r('khoanh-tay', 3.2), r('vuot-rau', 2.8), r('gat-gu', 2.4)],
    nhin: 'ca-than',
    gat: true,
    mat: MAT_NGUOI(0.3),
  },
  'quan-su': {
    tinh: 'hoat-bat', // thiếu nữ chủ trò ≈ 16 tuổi, nhanh nhẹn (hồ sơ npc-ky-van-uyen.md — mặt dịu là nét mặt, không phải dáng)
    ranh: [r('nghieng-dau', 2.4), r('moi-tay', 3), r('xoay-vai', 3)],
    nhin: 'ca-than',
    gat: true,
    mat: MAT_NGUOI(0.6),
  },
  'tho-may': {
    ranh: [r('ngam-keo', 2.6), r('doi-hong', 2.4), r('ngo-quanh', 3)],
    nhin: 'ca-than',
    gat: true,
    mat: MAT_NGUOI(0.4),
    giuTay: true,
  },
  'chuong-quy': {
    ranh: [r('nhin-ban-tinh', 2.8), r('gat-dem', 2.4), r('ngo-cua', 2.6)],
    nhin: 'ca-than',
    gat: true,
    mat: MAT_NGUOI(0),
    giuTay: true,
  },
  // ---- Học Viện Vũ Môn, NPC đi / phục vụ (đợt 2 — `npcDi.ts`): động tác rảnh + quay cả thân **chỉ khi đứng yên, không làm
  // việc** (đứng quầy / hiên / dừng đường); đang gõ mõ, rót trà, giảng, đi → không rảnh, không quay thân ----
  'tieu-nhi': {
    tinh: 'hoat-bat',
    ranh: [r('nhun-got', 2.4), r('lau-quay', 3), r('ngo-cua', 2.6)],
    nhin: 'ca-than',
    gat: true,
    mat: MAT_NGUOI(0.6),
    lamViec: 'phuc-vu',
  },
  'su-phu': {
    tinh: 'gia',
    ranh: [r('chap-tay', 3), r('gat-gu', 2.6), r('ngam-xa', 3.2)],
    nhin: 'ca-than',
    gat: true,
    mat: MAT_NGUOI(0),
    lamViec: 'giang',
  },
  'go-mo': {
    tinh: 'tuan-canh', // V-302: dáng người tuần canh riêng (Mặc Ông giữ `gia`)
    ranh: [r('ngang-troi', 3), r('uon-lung', 2.8), r('gat-gu', 2.4)],
    nhin: 'ca-than',
    gat: true,
    mat: MAT_NGUOI(0),
    lamViec: 'go-mo',
  },
  // nhạc công bục đàn Quảng Trường (đợt 2 — `danTranh.ts`): ngồi gảy suốt → không rảnh, không quay thân; đầu nghiêng theo
  // nhạc + nhìn người chơi ±20°, lim dim (mắt theo gảy đàn — R-MAT-2). Mã riêng: `cam-nu` là Cầm Nương đứng ở Hậu Sơn (V-360).
  'cam-nu@buc-dan': { tinh: 'diem-tinh', ranh: [], nhin: 'dau', gat: false, mat: { conNguoi: false, moTo: 0, limDim: true }, lamViec: 'gay-dan' },
  'khat-nhi': { tinh: 'hoat-bat', ranh: [], nhin: 'dau', gat: true, mat: MAT_NGUOI(0.6), lamViec: 'ngoi-xin' },
  // ---- Cầm Nương (đợt 3; V-360 dời về Hậu Sơn học viện) ----
  // Cầm Nương chủ trò Đàn cầm đứng cạnh tảng đá đàn (V-265): điềm tĩnh; tay chibi ngắn → không vén tóc (chạm đầu), chỉ chắp
  // tay thấp trước bụng khi cúi chào (tay áo không đưa cao — lộ lòng ống tay áo)
  'cam-nu': {
    tinh: 'diem-tinh',
    ranh: [r('lac-nhac', 3.2), r('cui-chao', 2.4), r('ngam-truc', 3)],
    nhin: 'ca-than',
    gat: true,
    mat: MAT_NGUOI(0.4),
  },
  // Lão Trúc — thầy HSK 1–2 ở Học Đường (V-353, V-360), thế khối: điềm tĩnh, cúi gật chậm, nghiêng thân ngắm trúc
  'thanh-truc': { ranh: [r('cui-gat', 3.2), r('nghieng-than', 3)], nhin: 'ca-than', gat: true, mat: MAT_NGUOI(0) },
  // ---- chủ trò Long Cung (V-274 — chuẩn gốc, người dùng đã duyệt; cử động model ở `npcCuDong.ts` / `npcSong.ts`) ----
  'quy-thua-tuong': {
    ranh: [r('nghieng', 2.6), r('quay', 3.2), r('vuot', 3)],
    nhin: 'ca-than',
    gat: true,
    mat: { conNguoi: false, moTo: 1 },
  },
  'cua-tuong': { ranh: [r('chao', 2.4), r('dem', 2.2), r('nhun', 1.6)], nhin: 'ca-than', gat: true, mat: { conNguoi: true, moTo: 1 } },
  // lim dim lúc rảnh lâu: Tôm Binh tuần (áp ốc loa nghe trai hát); lính trang trí chỉ quạt đuôi (`RANH_TRANG_TRI`)
  'tom-binh': {
    ranh: [r('ngo', 2.6), r('vay', 2.4), r('duoi', 1.6)],
    nhin: 'ca-than',
    gat: true,
    mat: { conNguoi: true, moTo: 1, limDim: true },
  },
  'long-nu': { ranh: [r('moi', 2.8), r('nghieng', 2.6), r('xoay', 3.2)], nhin: 'ca-than', gat: true, mat: { conNguoi: true, moTo: 1 } },
  // Long Vương (V-332 — thầy Long Cung, model Tripo **không xương** như các NPC Long Cung — rig Tripo không chuẩn): cử động
  // khớp code `npcCuDong.ts` / `npcUon.ts`; vuốt râu rồng, chắp tay, ngắm xa + phất tay áo; râu rồng đung đưa. Mắt (V-339): dò
  // đốm lòng mắt xám xanh ngưỡng riêng (`MAT_VUNG`) → chớp + con ngươi trong mống liếc theo người chơi, mở to khi tới gần
  'long-vuong': {
    ranh: [r('vuot-rau', 3), r('chap-tay', 2.8), r('ngam-xa', 3.4)],
    nhin: 'ca-than',
    gat: true,
    mat: { conNguoi: true, moTo: 1 },
  },
  // ---- Thôn Hạnh Hoa (V-335 đợt 1) — thế khối (chưa có model): cử động khối `khoiCuDong.ts`, quay cả khối nhìn ----
  'truong-lang': { ranh: [r('cui-gat', 2.8), r('nghieng-than', 3)], nhin: 'ca-than', gat: true, mat: MAT_NGUOI(0) },
  'ba-ban-hang': { ranh: [r('nghieng-than', 2.4), r('cui-gat', 2.2)], nhin: 'ca-than', gat: true, mat: MAT_NGUOI(0) },
  'bac-nong-dan': { ranh: [r('cui-gat', 2.4), r('nghieng-than', 2.6)], nhin: 'ca-than', gat: true, mat: MAT_NGUOI(0) },
  'nguoi-thu-mua': { ranh: [r('nghieng-than', 2.6), r('cui-gat', 2.4)], nhin: 'ca-than', gat: true, mat: MAT_NGUOI(0) },
  'muc-dong': { ranh: [r('nghieng-than', 2.2), r('cui-gat', 2.2)], nhin: 'ca-than', gat: true, mat: MAT_NGUOI(0) },
  // ---- Hồi 1 (V-363, R-NPC-16) — thế khối (chưa có model): cử động khối, quay cả khối nhìn; nhịp riêng theo tính cách ----
  me: { ranh: [r('cui-gat', 2.6), r('nghieng-than', 3)], nhin: 'ca-than', gat: true, mat: MAT_NGUOI(0) },
  'nguoi-buon': { ranh: [r('nghieng-than', 2.2), r('cui-gat', 2.6)], nhin: 'ca-than', gat: true, mat: MAT_NGUOI(0) },
  'to-hu': { ranh: [r('nghieng-than', 1.8), r('cui-gat', 2)], nhin: 'ca-than', gat: true, mat: MAT_NGUOI(0) },
  'lang-ba': { ranh: [r('cui-gat', 3.4), r('nghieng-than', 3.6)], nhin: 'ca-than', gat: true, mat: MAT_NGUOI(0) },
  'lam-yen': { ranh: [r('cui-gat', 3.2), r('nghieng-than', 3.4)], nhin: 'ca-than', gat: true, mat: MAT_NGUOI(0) },
  cang: { ranh: [r('nghieng-than', 1.6), r('cui-gat', 1.8)], nhin: 'ca-than', gat: true, mat: MAT_NGUOI(0) },
  ninh: { ranh: [r('cui-gat', 3), r('nghieng-than', 3.2)], nhin: 'ca-than', gat: true, mat: MAT_NGUOI(0) },
  'hoc-sinh-1': { ranh: [r('nghieng-than', 2.4), r('cui-gat', 2.4)], nhin: 'ca-than', gat: true, mat: MAT_NGUOI(0) },
  'hoc-sinh-2': { ranh: [r('cui-gat', 2.2), r('nghieng-than', 2.6)], nhin: 'ca-than', gat: true, mat: MAT_NGUOI(0) },
  'hoc-sinh-3': { ranh: [r('nghieng-than', 2.8), r('cui-gat', 2.6)], nhin: 'ca-than', gat: true, mat: MAT_NGUOI(0) },
};

/** NPC trang trí (`trangTri` — lính Tôm Binh hai bên Cua Tướng): đứng nghiêm, chỉ quạt đuôi. */
export const RANH_TRANG_TRI: readonly KieuRanh[] = [r('duoi', 1.6)];

/**
 * Mã chưa theo chuẩn (giữ cử chỉ cũ — chờ đợt sau của V-276, kế hoạch `docs/tasks/2026-11-24-npc-cu-chi-moi-noi.md`). Làm xong
 * mã nào thì bỏ khỏi đây; NPC **mới** không được thêm vào đây.
 */
export const CHUA_CU_CHI: readonly string[] = ['khat-nhi'];

/** Mục của nhạc công bục đàn (`danTranh.ts`) — cùng model `cam-nu` với Cầm Nương (chủ trò Đàn cầm) nhưng cử chỉ khác (đang gảy). */
export const CAM_NU_BUC_DAN = 'cam-nu@buc-dan';

/**
 * Việc **làm suốt** (ngồi gảy, ngồi xin): không bao giờ có động tác rảnh. Việc khác (gõ mõ, phục vụ, giảng) chỉ lúc đang làm —
 * NPC đứng yên rảnh việc thì có động tác rảnh như NPC đứng.
 */
export const LAM_SUOT: readonly LamViec[] = ['gay-dan', 'ngoi-xin'];

/** Mục thiếu → mặc định: chỉ quay đầu, gật, không động tác rảnh. */
export const CU_CHI_MAC_DINH: CuChiMuc = { ranh: [], nhin: 'dau', gat: true, mat: MAT_NGUOI(0.4) };

export const cuChiCua = (id: string): CuChiMuc => CU_CHI[id] ?? CU_CHI_MAC_DINH;
