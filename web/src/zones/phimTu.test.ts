import { describe, expect, it } from 'vitest';
import { buocChon, capNhatChon, CHUA_CHON, diO, phimBong, phimLuoi, phimThe, phimTrang } from './phimTu';

/** bong bóng đang hiện, gần trước (zones/tuVatView `vatQuanh`) */
const GAN = ['shui', 'yu', 'men'];

describe('R-DIEU-9 / R-VAT-3: bong bóng chọn bằng phím', () => {
  it('bong bóng gần nhất được chọn sẵn; F mở bong bóng đang chọn', () => {
    expect(capNhatChon(CHUA_CHON, GAN)).toEqual({ word: 'shui', tay: false });
    expect(phimBong('f', false)).toBe('mo');
    expect(capNhatChon(CHUA_CHON, [])).toEqual(CHUA_CHON);
  });

  it('Tab chọn bong bóng kế theo khoảng cách, vòng lại; Shift+Tab ngược', () => {
    expect(phimBong('tab', false)).toBe('ke');
    expect(phimBong('tab', true)).toBe('truoc');
    let c = capNhatChon(CHUA_CHON, GAN);
    c = buocChon(c, GAN, 1);
    expect(c.word).toBe('yu');
    c = buocChon(buocChon(c, GAN, 1), GAN, 1);
    expect(c.word).toBe('shui');
    expect(buocChon(c, GAN, -1).word).toBe('men');
  });

  it('chọn bằng Tab giữ khi còn hiện dù vật khác lại gần hơn; khuất → về gần nhất', () => {
    const c = buocChon(capNhatChon(CHUA_CHON, GAN), GAN, 1); // yu
    expect(capNhatChon(c, ['men', 'yu']).word).toBe('yu');
    expect(capNhatChon(c, ['men', 'shui'])).toEqual({ word: 'men', tay: false });
  });

  it('phím khác không thuộc bong bóng (E vẫn của nút nổi)', () => {
    expect(phimBong('e', false)).toBeNull();
    expect(phimBong(' ', false)).toBeNull();
  });
});

describe('R-DIEU-9 / R-VAT-3: phím trong thẻ từ', () => {
  it('Space nghe, R Nói theo, 1 Giống rồi, 2 Chưa giống, S Sổ từ, Esc / F đóng', () => {
    expect([' ', 'r', '1', '2', 's', 'escape', 'f'].map(phimThe)).toEqual(['nghe', 'noi', 'giong', 'chua', 'so', 'dong', 'dong']);
  });

  it('phím đi / nhảy / ngồi / chat không lọt sang nhân vật; phím thanh công cụ vẫn qua', () => {
    for (const k of ['w', 'a', 'd', 'arrowup', 'c', 'e', 'enter', '3', 'tab']) expect(phimThe(k), k).toBe('nuot');
    for (const k of ['m', 'h', 'g', 'b', 'j']) expect(phimThe(k), k).toBeNull();
  });
});

describe('R-DIEU-9 / R-VAT-6: phím Sổ từ', () => {
  it('trang từ: Space nghe từ, Shift+Space nghe câu, R, 1 / 2, ← / → từ trước / sau, Backspace về lưới, Esc đóng', () => {
    expect(phimTrang(' ', false)).toBe('ngheTu');
    expect(phimTrang(' ', true)).toBe('ngheCau');
    expect(['r', '1', '2', 'arrowleft', 'arrowright', 'backspace', 'escape'].map((k) => phimTrang(k, false))).toEqual(['noi', 'giong', 'chua', 'truoc', 'sau', 'lai', 'dong']);
    expect(phimTrang('w', false)).toBe('nuot');
  });

  it('lưới: ← / → và PageUp / PageDown lật mặt, ↑ / ↓ chọn ô, Enter mở, Q / E đổi tab, Esc đóng; WASD nuốt', () => {
    expect(['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'enter', 'pageup', 'pagedown', 'q', 'e', 'escape'].map(phimLuoi)).toEqual([
      'matTruoc',
      'matSau',
      'len',
      'xuong',
      'mo',
      'matTruoc',
      'matSau',
      'tabTruoc',
      'tabSau',
      'dong',
    ]);
    expect(phimLuoi(' ')).toBe('nuot');
    expect(phimLuoi('j')).toBeNull(); // J: nút Sổ từ thanh công cụ đóng sổ (R-THANH-1)
  });

  it('mũi tên trên lưới ngang (2 trang × 3 cột × 3 hàng): qua gáy sang trang phải, mép phải → mặt sau', () => {
    expect(diO(0, 'phai', 18, false, 18)).toEqual({ i: 1, mat: 0 });
    expect(diO(2, 'phai', 18, false, 18)).toEqual({ i: 9, mat: 0 }); // cột cuối trang trái → cột đầu trang phải
    expect(diO(9, 'trai', 18, false, 18)).toEqual({ i: 2, mat: 0 });
    expect(diO(0, 'xuong', 18, false, 18)).toEqual({ i: 3, mat: 0 });
    expect(diO(8, 'xuong', 18, false, 18)).toEqual({ i: 11, mat: 0 }); // hàng cuối trang trái → hàng đầu trang phải, cùng cột
    expect(diO(17, 'phai', 18, false, 18)).toEqual({ i: 6, mat: 1 }); // cột cuối trang phải hàng 3 → mặt sau, cột đầu hàng 3
    expect(diO(3, 'trai', 18, false, 18)).toEqual({ i: 14, mat: -1 });
  });

  it('↑ / ↓ qua cuối mặt sang mặt kế (lưới ngang)', () => {
    expect(diO(17, 'xuong', 18, false, 18)).toEqual({ i: 2, mat: 1 }); // hàng cuối trang phải → mặt sau
    expect(diO(10, 'len', 18, false, 18)).toEqual({ i: 7, mat: 0 }); // hàng đầu trang phải → hàng cuối trang trái, cùng cột
    expect(diO(9, 'len', 18, false, 18)).toEqual({ i: 6, mat: 0 }); // trang phải hàng đầu → hàng cuối trang trái cùng cột
    expect(diO(0, 'len', 18, false, 18)).toEqual({ i: 15, mat: -1 }); // hàng đầu trang trái → mặt trước, hàng cuối trang phải
    expect(diO(4, 'len', 12, true, 12)).toEqual({ i: 1, mat: 0 });
    expect(diO(1, 'len', 12, true, 12)).toEqual({ i: 10, mat: -1 });
  });

  it('lưới dọc (1 trang × 3 cột × 4 hàng); mặt cuối thiếu ô → không ra ngoài ô thật', () => {
    expect(diO(2, 'xuong', 12, true, 12)).toEqual({ i: 5, mat: 0 });
    expect(diO(9, 'xuong', 12, true, 12)).toEqual({ i: 0, mat: 1 }); // hàng cuối → mặt sau, hàng đầu cùng cột
    expect(diO(2, 'phai', 12, true, 12)).toEqual({ i: 0, mat: 1 });
    expect(diO(3, 'xuong', 12, true, 5)).toEqual({ i: 4, mat: 0 });
  });
});
