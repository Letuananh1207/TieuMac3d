/**
 * Chương của tuyến chính (R-NHIEM-2, bảng chương ở `docs/tasks/2026-12-02-tuyen-nhiem-vu-hsk.md`): Nhập môn → Bộ thủ → HSK 1 … HSK 7–9.
 * Mã chương = mã danh hiệu (R-NHIEM-8). Bước chưa có nội dung ghi `sap-co` (R-NHIEM-4) — có nội dung thì đổi thành bước thường.
 * Chữ chỉ tiếng Việt (R-HUD-4); chữ Hán chỉ ở từ cần nhặt (nội dung học).
 */
import type { Buoc, CapNv, Chuong, MucTieu } from './kieu';

export const MAC_ONG_NV = 'su-phu';
const TRAN = 'tong-mon';
const BAO: Buoc = { loai: 'bao', npc: MAC_ONG_NV };

/** Khung chương của vùng chưa có nội dung (HSK 5, 6, 7–9): đến vùng + mọi bước Sắp có + kiểm tra + báo. */
function chuongCho(id: string, so: number, cap: CapNv, ten: string, vung: string, canh: string, danhHieu: string): Chuong {
  return {
    id,
    cap,
    so,
    ten,
    vung,
    giao: MAC_ONG_NV,
    danhHieu,
    buoc: [
      { loai: 'den', canh, ten: `Đến ${vung}` },
      { loai: 'sap-co', ten: `Gặp chủ trò ở ${vung}` },
      { loai: 'sap-co', ten: `Chơi trò từ vựng ${ten}` },
      { loai: 'dang-ky', cap },
      { loai: 'thi', cap },
      BAO,
    ],
  };
}

export const CHUONG: readonly Chuong[] = [
  {
    id: 'nhap-mon',
    cap: 0,
    so: 0,
    ten: 'Nhập môn',
    vung: 'Khởi Nguyên Trấn',
    giao: MAC_ONG_NV,
    danhHieu: 'Đệ tử nhập môn',
    buoc: [{ loai: 'gap', npc: MAC_ONG_NV, canh: TRAN, ten: 'Lên Học Đường gặp Mặc Ông' }, { loai: 'muc-tieu' }, BAO],
  },
  {
    id: 'bo-thu',
    cap: 0,
    so: 1,
    ten: 'Bộ thủ',
    vung: 'Khởi Nguyên Trấn',
    giao: MAC_ONG_NV,
    danhHieu: 'Đồng sinh',
    buoc: [
      { loai: 'dang-ky', cap: 0 },
      { loai: 'nhat', tu: ['家', '茶', '书', '商店', '桌子'], ten: 'Chạm 5 vật có chữ quanh trấn: 家 · 茶 · 书 · 商店 · 桌子' },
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
    vung: 'Thung Trúc Gió Hát',
    giao: MAC_ONG_NV,
    danhHieu: 'Tú tài',
    buoc: [
      { loai: 'dang-ky', cap: 1 },
      { loai: 'gap', npc: 'truc-ong', canh: 'rung-truc', ten: 'Đến Thung Trúc Gió Hát, chào Măng bà bà' },
      { loai: 'hoc-buoi', cap: 1, so: 10 },
      { loai: 'nhat-tu', cap: 1, so: 40 },
      { loai: 'diem', tro: 'dan-cam', so: 1, ten: 'Đàn một bài với Cầm Nương ở Thung Trúc' },
      { loai: 'sap-co', ten: 'Chơi trò từ vựng HSK 1 ở Thung Trúc' },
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
    vung: 'Thung Trúc Gió Hát',
    giao: MAC_ONG_NV,
    danhHieu: 'Cử nhân',
    buoc: [
      { loai: 'dang-ky', cap: 2 },
      { loai: 'su', su: 'ban-mang', ten: 'Bán măng cho Măng bà bà' },
      { loai: 'hoc-buoi', cap: 2, so: 10 },
      { loai: 'nhat-tu', cap: 2, so: 40 },
      { loai: 'sap-co', ten: 'Chơi trò từ vựng HSK 2 ở Thung Trúc' },
      { loai: 'hoc-buoi', cap: 2, so: 25 },
      { loai: 'thi', cap: 2 },
      BAO,
    ],
  },
  {
    id: 'hsk-3',
    cap: 3,
    so: 4,
    ten: 'HSK 3',
    vung: 'Chợ Đêm Đèn Hoa',
    giao: MAC_ONG_NV,
    danhHieu: 'Cống sĩ',
    buoc: [
      { loai: 'den', canh: 'giang-nam', ten: 'Đến Chợ Đêm Đèn Hoa' },
      { loai: 'sap-co', ten: 'Gặp chủ trò ở Chợ Đêm Đèn Hoa' },
      { loai: 'sap-co', ten: 'Chơi trò từ vựng HSK 3' },
      { loai: 'dang-ky', cap: 3 },
      { loai: 'thi', cap: 3 },
      BAO,
    ],
  },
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
  chuongCho('hsk-5', 6, 5, 'HSK 5', 'Rừng Nấm Tiên', 'tu-cam-thanh', 'Thám hoa'),
  chuongCho('hsk-6', 7, 6, 'HSK 6', 'Đỉnh Hạc Bay', 'truong-thanh', 'Bảng nhãn'),
  chuongCho('hsk-7', 8, 7, 'HSK 7–9', 'Thành Cát Ngủ Quên', 'to-lua', 'Trạng nguyên'),
];

export const chuongTheoMa = (id: string): Chuong | undefined => CHUONG.find((c) => c.id === id);

/** Tuyến của mục tiêu (R-NHIEM-2): chương 0, 1 + chương các cấp ≤ mục tiêu; chưa chọn → chỉ Chương 0. */
export function tuyen(mt: MucTieu | null): Chuong[] {
  return CHUONG.filter((c) => c.so <= 1 || (mt !== null && c.cap >= 1 && c.cap <= mt));
}
