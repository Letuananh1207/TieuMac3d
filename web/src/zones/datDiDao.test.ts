import { describe, expect, it } from 'vitest';
import { bamNutDat, datDuoc, dangDatText, NUT_DAT_TEXT, nutTrenThe, phimDat, tuThoiDat, veChuongText } from './datDiDao';
import { PHIM_NUT, nhanNut } from './phimNut';

const ga = { k: 'ga', i: 0 };
const tho = { k: 'tho', i: 1 };

describe('dắt đi dạo (R-NONG-20)', () => {
  it('R-NONG-20: nút trên thẻ — chưa dắt: Dắt đi dạo · con đang dắt: Thả về · con khác: Dắt con này', () => {
    expect(nutTrenThe(ga, null, 10)).toBe('dat');
    expect(nutTrenThe(ga, ga, 10)).toBe('tha');
    expect(nutTrenThe(tho, ga, 10)).toBe('doi');
    expect(NUT_DAT_TEXT).toEqual({ dat: 'Dắt đi dạo', tha: 'Thả về', doi: 'Dắt con này' });
  });

  it('R-NONG-20: ban đêm (con ở chuồng, ngoài 6:00 – 17:30) → không có nút', () => {
    expect(nutTrenThe(ga, null, 20)).toBeNull();
    expect(nutTrenThe(ga, null, 5.9)).toBeNull();
    expect(nutTrenThe(ga, null, 17.5)).toBeNull();
    expect(datDuoc(6)).toBe(true);
    expect(datDuoc(17.49)).toBe(true);
  });

  it('R-NONG-20: chỉ dắt một con — đổi con thì con cũ thôi dắt; Thả về → không dắt con nào', () => {
    expect(bamNutDat('dat', ga, null)).toEqual(ga);
    expect(bamNutDat('doi', tho, ga)).toEqual(tho);
    expect(bamNutDat('tha', ga, ga)).toBeNull();
  });

  it('R-NONG-20: phím T — thẻ hiện → làm đúng nút; không thẻ mà đang dắt → Thả về; không gì → bỏ qua', () => {
    expect(PHIM_NUT.datDiDao).toBe('t');
    expect(nhanNut('datDiDao')).toBe('T');
    expect(phimDat(ga, null, 10)).toEqual({ nut: 'dat', con: ga });
    expect(phimDat(tho, ga, 10)).toEqual({ nut: 'doi', con: tho });
    expect(phimDat(null, ga, 10)).toEqual({ nut: 'tha', con: ga });
    expect(phimDat(tho, ga, 20)).toEqual({ nut: 'tha', con: ga }); // đêm: thẻ con khác không nút → T thả con đang dắt
    expect(phimDat(null, null, 10)).toBeNull();
  });

  it('R-NONG-20: tự thôi dắt lúc 17:30 (chạng vạng) hoặc khi con không còn', () => {
    expect(tuThoiDat(17.4, true)).toBeNull();
    expect(tuThoiDat(17.5, true)).toBe('chang-vang');
    expect(tuThoiDat(10, false)).toBe('mat');
  });

  it('R-NONG-20: chữ — "Đang dắt {Tên}", "{Tên} về chuồng rồi"', () => {
    expect(dangDatText('Gà trắng')).toBe('Đang dắt Gà trắng');
    expect(veChuongText('Thỏ')).toBe('Thỏ về chuồng rồi');
  });
});
