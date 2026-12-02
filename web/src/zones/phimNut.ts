/**
 * Bảng phân phím cho ô phím nhỏ trên nút (R-DIEU-9, người dùng 2026-11-21: "các biểu tượng tương tác được bằng bàn phím đều phải có
 * chú thích nút"). Một nguồn: mỗi hành động có phím → tên phím (`KeyboardEvent.key` chữ thường, như `input/keyboard.ts` /
 * `zones/phimTu.ts`); chữ hiện trên ô lấy từ [nhanPhim], không gõ tay ở chỗ gắn. Thuần (không DOM) — test `phimNut.test.ts` đối chiếu
 * với `input/keyboard.ts`.
 */

/** Hành động có nút trên màn mà có phím thật. */
export type PhimNutId =
  | 'nhay' //     nút Nhảy
  | 'chao' //     nút Chào
  | 'tinhToa' //  nút Tĩnh toạ
  | 'hanhDong' // nút nổi ở cổng / vòng cửa / chỗ ngồi / công trình nông trại / luống
  | 'dong' //     nút đóng bảng / thoại / bản đồ
  | 'trangTruoc' // ‹
  | 'trangSau' //  ›
  | 'xacNhan' //  hộp xác nhận
  | 'huy' //     hộp xác nhận: Huỷ
  | 'ngheLai' // thẻ từ / trang từ: nghe
  | 'noiTheo' //  Nói theo
  | 'giongRoi' // tự chấm: Giống rồi
  | 'chuaGiong' // tự chấm: Chưa giống
  | 'soTu' //     thẻ từ → Sổ từ
  | 'thanhAn' //  tai thu gọn thanh công cụ
  | 'datDiDao' // thẻ con / chỉ báo: Dắt đi dạo · Thả về · Dắt con này (R-NONG-20)
  | 'quayLai' // trang từ → lưới
  | 'tamDung' // buổi giảng: Tạm dừng ↔ Tiếp tục (R-LOP-8)
  | 'ngheGiang' // buổi giảng: Nghe lại / Nghe đề
  | 'soNhiemVu'; // khung nhiệm vụ góc màn → sổ nhiệm vụ (R-NHIEM-11)

export const PHIM_NUT: Readonly<Record<PhimNutId, string>> = {
  nhay: ' ',
  chao: 'f',
  tinhToa: 'c',
  hanhDong: 'e',
  dong: 'escape',
  trangTruoc: 'arrowleft',
  trangSau: 'arrowright',
  xacNhan: 'enter',
  huy: 'escape',
  ngheLai: ' ',
  noiTheo: 'r',
  giongRoi: '1',
  chuaGiong: '2',
  soTu: 's',
  quayLai: 'backspace',
  thanhAn: '`',
  datDiDao: 't',
  tamDung: ' ',
  ngheGiang: 'r',
  soNhiemVu: 'l',
};

const TEN_PHIM: Readonly<Record<string, string>> = { ' ': 'Space', escape: 'Esc', enter: 'Enter', arrowleft: '‹', arrowright: '›', arrowup: '▲', arrowdown: '▼', delete: 'Delete', backspace: '⌫', tab: 'Tab' };

/** Chữ trên ô phím của một tên phím: Space, Esc, Enter, ← →, còn lại chữ hoa ("e" → "E"). */
export function nhanPhim(key: string): string {
  const k = key.toLowerCase();
  return TEN_PHIM[k] ?? k.toUpperCase();
}

/** Chữ ô phím của một hành động. */
export function nhanNut(id: PhimNutId): string {
  return nhanPhim(PHIM_NUT[id]);
}
