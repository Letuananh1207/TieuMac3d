/** Màn Chọn đệ tử (R-NV-1/2, thiết kế 2026-11-22.37): trạng thái + bố cục khớp số đo artboard `design/source/ChonDeTu-*.dc.html`. */
import { describe, expect, it } from 'vitest';
import { buoc, DOC, khop, kieuMan, MAN_DAU, NGANG, type ManChon, type Rect } from './chonDeTuBoCuc';

const gan = (r: Rect, x: number, y: number, w: number, h: number): void => {
  for (const [a, b] of [[r.x, x], [r.y, y], [r.w, w], [r.h, h]] as const) expect(Math.abs(a - b)).toBeLessThan(0.2);
};

describe('R-NV-1: màn Chọn đệ tử — trạng thái', () => {
  it('chưa chọn: "Vào Học Xá" không mở hộp; chạm Nữ → chọn Nữ; chạm Nam → đổi sang Nam', () => {
    expect(buoc(MAN_DAU, { loai: 'vao-hoc-xa' })).toEqual(MAN_DAU);
    const nu = buoc(MAN_DAU, { loai: 'chon', gioi: 'nu' });
    expect(nu.chon).toBe('nu');
    expect(buoc(nu, { loai: 'chon', gioi: 'nam' }).chon).toBe('nam');
  });

  it('Nữ → Vào Học Xá → hộp; Quay lại → còn ở màn chọn (giữ Nữ); Chọn → vào, không quay lại được', () => {
    let s: ManChon = buoc(MAN_DAU, { loai: 'chon', gioi: 'nu' });
    s = buoc(s, { loai: 'vao-hoc-xa' });
    expect(s).toEqual({ chon: 'nu', hop: true, vao: false });
    expect(buoc(s, { loai: 'chon', gioi: 'nam' })).toBe(s); // hộp đang mở: thẻ dưới không nhận chạm
    expect(buoc(s, { loai: 'quay-lai' })).toEqual({ chon: 'nu', hop: false, vao: false });
    s = buoc(s, { loai: 'xac-nhan' });
    expect(s).toEqual({ chon: 'nu', hop: false, vao: true });
    for (const a of [{ loai: 'quay-lai' }, { loai: 'chon', gioi: 'nam' }, { loai: 'vao-hoc-xa' }] as const) expect(buoc(s, a)).toBe(s);
  });

  it('"Chọn" khi hộp chưa mở → không làm gì', () => {
    expect(buoc({ chon: 'nam', hop: false, vao: false }, { loai: 'xac-nhan' }).vao).toBe(false);
  });
});

describe('màn Chọn đệ tử — bố cục theo artboard', () => {
  it('dọc: biển, thẻ, bệ, hình, nhãn, huy hiệu, nút (ChonDeTu-chon-doc)', () => {
    gan(DOC.bien.bien, 45, 52, 300, 100.5);
    gan(DOC.bien.chu, 45, 56, 300, 62.3);
    gan(DOC.bien.phu, 123, 123.4, 144, 22.1);
    gan(DOC.nam.the, 22, 226, 160, 227.6);
    gan(DOC.nam.be, 22, 430.8, 160, 81.5);
    gan(DOC.nam.nv, 42.3, 252, 119.4, 204.9);
    gan(DOC.nam.nhan, 42.8, 516.3, 118.4, 43.5);
    gan(DOC.nu.theChon, 197.8, 214.1, 180.3, 249.3);
    gan(DOC.nu.beChon, 202.9, 404.1, 170.1, 108.3);
    gan(DOC.nu.dau, 337.8, 213, 43.2, 43.2);
    expect(DOC.nam.coTen).toBe(18);
    gan(DOC.vao.nut, 77, 604, 236, 76.7);
    gan(DOC.vao.chu, 77, 601.7, 236, 76.7);
  });

  it('dọc: hộp xác nhận + màn tải (ChonDeTu-xac-nhan-doc, -vao-doc)', () => {
    gan(DOC.hop.hop, 60, 237.9, 270, 384.1);
    gan(DOC.hop.bien, 78.9, 192, 232.2, 77.8);
    gan(DOC.hop.chuBien, 78.9, 195.2, 232.2, 48.2);
    gan(DOC.hop.nv, 150.2, 299.4, 89.5, 153.6);
    gan(DOC.hop.hoi, 60, 468.4, 270, 34.6);
    gan(DOC.hop.ghi, 60, 503, 270, 23);
    gan(DOC.hop.quayLai.nut, 82.9, 537.6, 108, 35.1);
    gan(DOC.hop.chon.nut, 199.1, 537.6, 108, 35.1);
    gan(DOC.manVao.bien, 45, 120, 300, 100.5);
    gan(DOC.manVao.beChon, 94, 470, 202, 128.6);
    gan(DOC.manVao.nv, 122.1, 290.7, 145.7, 250);
    gan(DOC.manVao.khung, 75, 640, 240, 88.2);
    gan(DOC.manVao.ray, 97, 678.1, 196, 12);
    gan(DOC.manVao.so, 75, 732.2, 240, 22);
  });

  it('ngang (ChonDeTu-chon-ngang, -xac-nhan-ngang)', () => {
    gan(NGANG.bien.bien, 290, 8, 264, 88.5);
    gan(NGANG.bien.chu, 290, 11.5, 264, 54.8);
    gan(NGANG.bien.phu, 358.6, 70.8, 126.7, 19.5);
    gan(NGANG.nam.the, 290, 112, 116, 165);
    gan(NGANG.nam.be, 290, 260.5, 116, 59.1);
    gan(NGANG.nam.nv, 304.7, 130.9, 86.6, 148.5);
    gan(NGANG.nam.nhan, 305.1, 323.6, 85.8, 31.5);
    gan(NGANG.nu.theChon, 430.6, 103.3, 130.7, 180.8);
    gan(NGANG.nu.beChon, 434.3, 241.1, 123.3, 78.5);
    gan(NGANG.nu.dau, 532.1, 102.6, 31.3, 31.3);
    expect(NGANG.nam.coTen).toBe(13);
    gan(NGANG.vao.nut, 606, 280, 176, 57.2);
    gan(NGANG.hop.hop, 308, 42.8, 228, 324.4);
    gan(NGANG.hop.bien, 324, 4.1, 196.1, 65.7);
    gan(NGANG.hop.nv, 384.2, 94.7, 75.6, 129.7);
    gan(NGANG.hop.quayLai.nut, 327.4, 295.8, 91.2, 29.6);
    gan(NGANG.hop.chon.nut, 425.4, 295.8, 91.2, 29.6);
  });

  it('màn tải ngang (tự suy) nằm trong vùng an toàn, không đè biển', () => {
    const v = NGANG.manVao;
    expect(v.nv.y).toBeGreaterThanOrEqual(v.bien.y + v.bien.h);
    expect(v.beChon.y + v.beChon.h).toBeLessThanOrEqual(NGANG.an.y + NGANG.an.h);
    expect(v.so.y + v.so.h).toBeLessThanOrEqual(NGANG.an.y + NGANG.an.h);
  });

  it('khớp: máy mẫu 390 × 844 (tai thỏ 47 / 34) → đúng tỉ lệ 1; máy thấp → thu nhỏ, canh giữa; xoay → bố cục ngang', () => {
    expect(khop(DOC, { x: 0, y: 47, w: 390, h: 763 })).toEqual({ k: 1, dx: 0, dy: 0 });
    const t = khop(DOC, { x: 0, y: 0, w: 360, h: 640 });
    expect(t.k).toBeCloseTo(640 / 763);
    expect(t.dx + DOC.an.x * t.k + (DOC.an.w * t.k) / 2).toBeCloseTo(180);
    expect(kieuMan(844, 390)).toBe('ngang');
    expect(kieuMan(390, 844)).toBe('doc');
    expect(khop(NGANG, { x: 47, y: 0, w: 750, h: 369 })).toEqual({ k: 1, dx: 0, dy: 0 });
  });
});
