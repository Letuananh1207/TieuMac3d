import { describe, expect, it } from 'vitest';
import { danhSo, diO, phimLop, phimLuoi, phimSo, phimThe, phimTrang, SO_TOI_DA } from './phimTu';

const b = (word: string, dist: number): { word: string; dist: number } => ({ word, dist });

describe('R-DIEU-9 / R-VAT-3 (V-20261122-215): bong bóng đánh số, phím số mở', () => {
  it('đánh số 1, 2, 3… theo khoảng cách gần → xa, tối đa 9', () => {
    expect(danhSo([], [b('men', 2.5), b('shui', 0.5), b('yu', 1.5)])).toEqual(['shui', 'yu', 'men']);
    expect(danhSo([], [b('shui', 1)])).toEqual(['shui']);
    const nhieu = Array.from({ length: 12 }, (_, i) => b(`w${i}`, i));
    expect(danhSo([], nhieu)).toHaveLength(SO_TOI_DA);
    expect(danhSo([], [])).toEqual([]);
  });

  it('số ổn định: cùng tập, chênh nhỏ → giữ số; chênh > 1 m hoặc tập đổi → sắp lại', () => {
    const truoc = ['shui', 'yu'];
    // yu nhích gần hơn shui 0,4 m → giữ số
    expect(danhSo(truoc, [b('shui', 1.2), b('yu', 0.8)])).toEqual(['shui', 'yu']);
    // yu gần hơn shui 1,5 m → sắp lại
    expect(danhSo(truoc, [b('shui', 2.5), b('yu', 1)])).toEqual(['yu', 'shui']);
    // thêm bong bóng mới → sắp lại theo khoảng cách
    expect(danhSo(truoc, [b('shui', 1.2), b('yu', 0.8), b('men', 2)])).toEqual(['yu', 'shui', 'men']);
    // mất một bong bóng → sắp lại phần còn
    expect(danhSo(['shui', 'yu', 'men'], [b('men', 0.5), b('yu', 1)])).toEqual(['men', 'yu']);
  });

  it('phím số: hàng số Digit1…9 và bàn số Numpad1…9; 0 / chữ / F không phải', () => {
    expect(phimSo('1', 'Digit1')).toBe(1);
    expect(phimSo('3', 'Numpad3')).toBe(3);
    expect(phimSo('end', 'Numpad1')).toBe(1); // NumLock tắt: key khác nhưng code vẫn là Numpad1
    expect(phimSo('9')).toBe(9);
    expect(phimSo('0', 'Digit0')).toBeNull();
    expect(phimSo('f', 'KeyF')).toBeNull();
    expect(phimSo('e', 'KeyE')).toBeNull();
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

describe('R-DIEU-9: phím màn lớp học (thiết kế 2026-11-22.19)', () => {
  it('Esc đóng · Enter nút son · Q / E đổi tab · ← câu trước · ⌫ về lộ trình · 1–4 chọn phương án; phím khác không có', () => {
    expect(['escape', 'enter', 'q', 'e', 'arrowleft', 'backspace'].map(phimLop)).toEqual(['dong', 'chinh', 'tabTruoc', 'tabSau', 'truoc', 'lai']);
    expect(['1', '2', '3', '4'].map(phimLop)).toEqual([0, 1, 2, 3]);
    expect(phimLop('5')).toBeNull();
    expect(phimLop('w')).toBeNull();
  });
});
