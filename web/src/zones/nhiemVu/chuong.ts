/**
 * Chương của tuyến chính (R-NHIEM-2, bảng chương ở `docs/tasks/2026-12-02-tuyen-nhiem-vu-hsk.md`): Hồi 1 Tuần 1–3 (R-TRUYEN-1, thay
 * Nhập môn — V-363) → Bộ thủ → HSK 1 … HSK 7–9.
 * Mã chương = mã danh hiệu (R-NHIEM-8). Bước chưa có nội dung ghi `sap-co` (R-NHIEM-4) — có nội dung thì đổi thành bước thường.
 * Chữ chỉ tiếng Việt (R-HUD-4); chữ Hán chỉ ở từ cần nhặt (nội dung học).
 */
import type { Buoc, CapNv, Chuong, MucTieu } from './kieu';

export const MAC_ONG_NV = 'su-phu';
/** Lão Trúc — thầy HSK 1–2 ở gian bên Học Đường (V-353, V-360). */
const LAO_TRUC_NV = 'thanh-truc';
const TRAN = 'tong-mon';
const BAO: Buoc = { loai: 'bao', npc: MAC_ONG_NV };

/** Thôn Hạnh Hoa đã có cảnh (V-335 — `lang-que.json`, bật ở đợt 3 mở đầu): Tuần 1 bắt đầu ở làng (R-LANG-10). */
export const LANG_QUE_CO_CANH = true;
export const TRUONG_LANG_NV = 'truong-lang';
const LANG = 'lang-que';
const LAO_TRUC_BAI = (bai: string, ten: string): Buoc => ({ loai: 'bai', bai, ten });

/** Mã ba chương truyện Hồi 1 (R-TRUYEN-1) — thay Chương 0 "Nhập môn" (mã cũ `nhap-mon` — bản lưu cũ, `truyen/mach.ts`). */
export const TUAN_1_NV = 'tuan-1';
export const TUAN_2_NV = 'tuan-2';
export const TUAN_3_NV = 'tuan-3';

/** Bước Tuần 1 · Ngược dòng (R-TRUYEN-1, kịch bản §9 cảnh 1–12): bước làng / đò / cổng người cũ tự xong. */
export const BUOC_TUAN_1: readonly Buoc[] = [
  { loai: 'gap', npc: TRUONG_LANG_NV, canh: LANG, ten: 'Nghe Trưởng làng kể tội con trâu', nguoiCu: true },
  { loai: 'nhat', tu: ['牛'], ten: 'Chạm con trâu ngoài ruộng: 牛', nguoiCu: true },
  { loai: 'su', su: 'truyen:nguoi-buon', npc: 'nguoi-buon', canh: LANG, ten: 'Chào người buôn phương xa ở chợ quê', nguoiCu: true },
  { loai: 'su', su: 'truyen:ca-chep', npc: TRUONG_LANG_NV, canh: LANG, ten: 'Mang rơm về cho Trưởng làng', nguoiCu: true },
  { loai: 'su', su: 'truyen:do', canh: TRAN, ten: 'Đi đò ngược sông lên Vũ Môn', nguoiCu: true },
  { loai: 'su', su: 'truyen:cong', npc: 'quy-thua-tuong', canh: TRAN, ten: 'Qua cổng màn nước: xưng tên với Quy Thừa Tướng', nguoiCu: true },
  { loai: 'su', su: 'truyen:an-bon-thanh', npc: MAC_ONG_NV, canh: TRAN, ten: 'Học bốn thanh với Mặc Ông' },
  { loai: 'muc-tieu' },
  { loai: 'su', su: 'truyen:to-hu', npc: 'to-hu', canh: TRAN, ten: 'Gặp Tô Hũ ở Phẩm Minh Các' },
  { loai: 'vien' },
  { loai: 'su', su: 'truyen:dem-dau', canh: 'nha-ta', ten: 'Đêm đầu: về Nhà của ta' },
  { loai: 'su', su: 'truyen:lop-dau', npc: LAO_TRUC_NV, canh: TRAN, ten: 'Vào lớp Lão Trúc ở Học Đường' },
  LAO_TRUC_BAI('h1-01', 'Học xong bài 1 — Chào hỏi, lễ phép'),
  { loai: 'sap-co', ten: 'Kẻ không có miệng' },
  BAO,
];

/** Nơi của chương chưa có vùng (V-360: 5 vùng cũ đã bỏ, vùng mới chờ kịch bản). */
const VUNG_SAP_CO = 'Sắp có';

/**
 * Khung chương của cấp chưa có nội dung (HSK 3, 5, 6, 7–9): mọi bước Sắp có (V-360: bước "đến vùng" — vùng cũ đã bỏ — cũng
 * Sắp có, R-NHIEM-4) + đăng ký + kiểm tra + báo.
 */
function chuongCho(id: string, so: number, cap: CapNv, ten: string, danhHieu: string): Chuong {
  return {
    id,
    cap,
    so,
    ten,
    vung: VUNG_SAP_CO,
    giao: MAC_ONG_NV,
    danhHieu,
    buoc: [
      { loai: 'sap-co', ten: `Đến vùng học ${ten}` },
      { loai: 'sap-co', ten: `Gặp chủ trò vùng ${ten}` },
      { loai: 'sap-co', ten: `Chơi trò từ vựng ${ten}` },
      { loai: 'dang-ky', cap },
      { loai: 'thi', cap },
      BAO,
    ],
  };
}

export const CHUONG: readonly Chuong[] = [
  {
    id: TUAN_1_NV,
    cap: 0,
    so: 0,
    ten: 'Tuần 1 · Ngược dòng',
    vung: 'Thôn Hạnh Hoa · Học Viện Vũ Môn',
    giao: MAC_ONG_NV,
    danhHieu: 'Đệ tử nhập môn',
    buoc: BUOC_TUAN_1,
    truyen: true,
  },
  {
    id: TUAN_2_NV,
    cap: 0,
    so: 0,
    ten: 'Tuần 2 · Chào cờ',
    vung: 'Học Viện Vũ Môn',
    giao: MAC_ONG_NV,
    danhHieu: 'Tân sinh dạn miệng',
    buoc: [
      LAO_TRUC_BAI('h1-04', 'Học tới bài 4 với Lão Trúc'),
      { loai: 'su', su: 'truyen:chao-co', npc: 'ninh', canh: TRAN, ten: 'Chào cờ: giới thiệu mình ở Quảng Trường' },
      { loai: 'su', su: 'truyen:sua-thanh', npc: 'lam-yen', canh: TRAN, ten: 'Luyện thanh với Lam Yên' },
      BAO,
    ],
    truyen: true,
    khongChan: true,
  },
  {
    id: TUAN_3_NV,
    cap: 0,
    so: 0,
    ten: 'Tuần 3 · Hành lang câm',
    vung: 'Học Viện Vũ Môn',
    giao: MAC_ONG_NV,
    danhHieu: 'Thám tử hành lang',
    buoc: [
      LAO_TRUC_BAI('h1-07', 'Học tới bài 7 với Lão Trúc'),
      { loai: 'dem', tien: 'truyen:cam-', so: 3, ten: 'Hỏi chuyện 3 bạn mất tiếng' },
      { loai: 'su', su: 'truyen:lam-chung', npc: 'cang', canh: TRAN, ten: 'Nhờ Càng làm chứng' },
      BAO,
    ],
    truyen: true,
    khongChan: true,
  },
  {
    id: 'bo-thu',
    cap: 0,
    so: 1,
    ten: 'Bộ thủ',
    vung: 'Học Viện Vũ Môn',
    giao: MAC_ONG_NV,
    danhHieu: 'Đồng sinh',
    buoc: [
      { loai: 'dang-ky', cap: 0 },
      { loai: 'nhat', tu: ['家', '茶', '书', '商店', '桌子'], ten: 'Chạm 5 vật có chữ quanh học viện: 家 · 茶 · 书 · 商店 · 桌子' },
      { loai: 'hoc-buoi', cap: 0, so: 12 },
      { loai: 'hoc-buoi', cap: 0, so: 36 },
      { loai: 'thi', cap: 0 },
      BAO,
    ],
  },
  {
    id: 'hsk-1',
    cap: 1,
    so: 2,
    ten: 'HSK 1',
    vung: 'Học Viện Vũ Môn',
    giao: MAC_ONG_NV,
    danhHieu: 'Tú tài',
    buoc: [
      { loai: 'dang-ky', cap: 1 },
      { loai: 'gap', npc: LAO_TRUC_NV, canh: TRAN, ten: 'Gặp Lão Trúc ở Học Đường' },
      { loai: 'hoc-buoi', cap: 1, so: 10 },
      { loai: 'nhat-tu', cap: 1, so: 40 },
      { loai: 'diem', tro: 'dan-cam', so: 1, ten: 'Đàn một bài với Cầm Nương ở Hậu Sơn' },
      { loai: 'sap-co', ten: 'Chơi trò từ vựng HSK 1' },
      { loai: 'hoc-buoi', cap: 1, so: 25 },
      { loai: 'thi', cap: 1 },
      BAO,
    ],
  },
  {
    id: 'hsk-2',
    cap: 2,
    so: 3,
    ten: 'HSK 2',
    vung: 'Học Viện Vũ Môn',
    giao: MAC_ONG_NV,
    danhHieu: 'Cử nhân',
    buoc: [
      { loai: 'dang-ky', cap: 2 },
      { loai: 'sap-co', ten: 'Bán măng (Hái măng tạm cất)' },
      { loai: 'hoc-buoi', cap: 2, so: 10 },
      { loai: 'nhat-tu', cap: 2, so: 40 },
      { loai: 'sap-co', ten: 'Chơi trò từ vựng HSK 2' },
      { loai: 'hoc-buoi', cap: 2, so: 25 },
      { loai: 'thi', cap: 2 },
      BAO,
    ],
  },
  chuongCho('hsk-3', 4, 3, 'HSK 3', 'Cống sĩ'),
  {
    id: 'hsk-4',
    cap: 4,
    so: 5,
    ten: 'HSK 4',
    vung: 'Long Cung',
    giao: MAC_ONG_NV,
    danhHieu: 'Tiến sĩ',
    buoc: [
      { loai: 'gap', npc: 'quy-thua-tuong', canh: 'bong-lai', ten: 'Đến Long Cung, chào Quy Thừa Tướng' },
      { loai: 'tro', tro: 'cau-ca', cap: 4, qua: 3 },
      { loai: 'tro', tro: 'dua-ca', cap: 4, qua: 3 },
      { loai: 'tro', tro: 'xau-chuoi', cap: 4, qua: 3 },
      { loai: 'tro', tro: 'mo-ngoc', cap: 4, qua: 3 },
      { loai: 'sao', tro: ['cau-ca', 'dua-ca', 'xau-chuoi', 'mo-ngoc'], cap: 4, so: 30 },
      { loai: 'dang-ky', cap: 4 },
      { loai: 'thi', cap: 4 },
      BAO,
    ],
  },
  chuongCho('hsk-5', 6, 5, 'HSK 5', 'Thám hoa'),
  chuongCho('hsk-6', 7, 6, 'HSK 6', 'Bảng nhãn'),
  chuongCho('hsk-7', 8, 7, 'HSK 7–9', 'Trạng nguyên'),
];

export const chuongTheoMa = (id: string): Chuong | undefined => CHUONG.find((c) => c.id === id);

/** Tuyến của mục tiêu (R-NHIEM-2, R-TRUYEN-1): ba chương truyện + Bộ thủ (cấp 0) + chương các cấp ≤ mục tiêu; chưa chọn → chỉ cấp 0. */
export function tuyen(mt: MucTieu | null): Chuong[] {
  return CHUONG.filter((c) => c.cap === 0 || (mt !== null && c.cap >= 1 && c.cap <= mt));
}
