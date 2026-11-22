import { describe, expect, it } from 'vitest';
import { actionForKey } from './input/keyboard';
import { nhanNut, nhanPhim, PHIM_NUT, type PhimNutId } from './zones/phimNut';
import { phimLat } from './ui/latTrang';
import { phimLuoi, phimThe, phimTrang } from './zones/phimTu';

describe('ô phím trên nút (R-DIEU-9)', () => {
  it('chữ trên ô: Space / Esc / Enter / mũi tên / chữ hoa', () => {
    expect(nhanNut('nhay')).toBe('Space');
    expect(nhanNut('dong')).toBe('Esc');
    expect(nhanNut('xacNhan')).toBe('Enter');
    expect(nhanNut('trangTruoc')).toBe('‹');
    expect(nhanNut('trangSau')).toBe('›');
    expect(nhanNut('hanhDong')).toBe('E');
    expect(nhanPhim('c')).toBe('C');
  });

  it('phím của nút khớp bảng phím thật (input/keyboard.ts)', () => {
    const khop: Partial<Record<PhimNutId, string>> = { nhay: 'jump', chao: 'bow', tinhToa: 'sit', hanhDong: 'seat', dong: 'back', xacNhan: 'chat', datDiDao: 'walk' };
    for (const [id, act] of Object.entries(khop)) {
      if (id === 'xacNhan') continue; // Enter của hộp xác nhận ≠ Enter trò chuyện (ngữ cảnh khác); chỉ kiểm tên phím ở trên
      expect(actionForKey(PHIM_NUT[id as PhimNutId]), id).toBe(act);
    }
  });

  it('phím trong thẻ từ / sổ từ khớp zones/phimTu.ts', () => {
    expect(phimThe(PHIM_NUT.ngheLai)).toBe('nghe');
    expect(phimThe(PHIM_NUT.noiTheo)).toBe('noi');
    expect(phimThe(PHIM_NUT.giongRoi)).toBe('giong');
    expect(phimThe(PHIM_NUT.chuaGiong)).toBe('chua');
    expect(phimThe(PHIM_NUT.soTu)).toBe('so');
    expect(phimThe(PHIM_NUT.dong)).toBe('dong');
    expect(phimThe(PHIM_NUT.chao)).toBe('dong'); // F ngoài thẻ là Chào (không mở thẻ — V-215), trong thẻ F đóng
    expect(phimTrang(PHIM_NUT.trangTruoc, false)).toBe('truoc');
    expect(phimTrang(PHIM_NUT.trangSau, false)).toBe('sau');
    expect(phimTrang(PHIM_NUT.quayLai, false)).toBe('lai');
    expect(phimLuoi(PHIM_NUT.trangTruoc)).toBe('matTruoc');
    expect(phimLuoi(PHIM_NUT.trangSau)).toBe('matSau');
  });

  it('lật trang ← / → khớp phimLat', () => {
    expect(phimLat(PHIM_NUT.trangTruoc)).toBe(-1);
    expect(phimLat(PHIM_NUT.trangSau)).toBe(1);
  });
});
