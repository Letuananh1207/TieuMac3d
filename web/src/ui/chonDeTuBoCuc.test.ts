/** Màn Chọn đệ tử (R-NV-1/2, thiết kế 2026-11-22.37): trạng thái + bố cục khớp số đo artboard `design/source/ChonDeTu-*.dc.html`. */
import { describe, expect, it } from 'vitest';
import { buoc, DOC, khop, kieuMan, MAN_DAU, manCu, NGANG, type ManChon, type Rect } from './chonDeTuBoCuc';

const gan = (r: Rect, x: number, y: number, w: number, h: number): void => {
  for (const [a, b] of [[r.x, x], [r.y, y], [r.w, w], [r.h, h]] as const) expect(Math.abs(a - b)).toBeLessThan(0.2);
};

describe('R-NV-1, R-NV-5: màn Chọn đệ tử — trạng thái (bước tên + hộp xác nhận gộp)', () => {
  it('chưa chọn: "Vào Học Xá" không qua; chạm Nữ → chọn Nữ; chạm Nam → đổi sang Nam', () => {
    expect(buoc(MAN_DAU, { loai: 'vao-hoc-xa' })).toEqual(MAN_DAU);
    const nu = buoc(MAN_DAU, { loai: 'chon', gioi: 'nu' });
    expect(nu.chon).toBe('nu');
    expect(buoc(nu, { loai: 'chon', gioi: 'nam' }).chon).toBe('nam');
  });

  it('Nữ → Vào Học Xá → bước tên; Xong (tên lỗi) đứng yên; Xong (hợp lệ) → hộp; Quay lại → bước tên → chọn giới; Chọn → vào', () => {
    let s: ManChon = buoc(MAN_DAU, { loai: 'chon', gioi: 'nu' });
    s = buoc(s, { loai: 'vao-hoc-xa' });
    expect(s).toEqual({ chon: 'nu', buoc: 'ten', hop: false, vao: false, cu: false });
    expect(buoc(s, { loai: 'chon', gioi: 'nam' })).toBe(s); // bước tên: thẻ giới không nhận chạm
    expect(buoc(s, { loai: 'xong', ok: false })).toBe(s);
    expect(buoc(s, { loai: 'xac-nhan' })).toBe(s); // chưa mở hộp
    const hop = buoc(s, { loai: 'xong', ok: true });
    expect(hop.hop).toBe(true);
    expect(buoc(hop, { loai: 'quay-lai' })).toEqual(s); // hộp → bước tên (giữ chữ — màn giữ ô)
    expect(buoc(s, { loai: 'quay-lai' })).toEqual({ chon: 'nu', buoc: 'gioi', hop: false, vao: false, cu: false });
    const vao = buoc(hop, { loai: 'xac-nhan' });
    expect(vao).toEqual({ chon: 'nu', buoc: 'ten', hop: false, vao: true, cu: false });
    for (const a of [{ loai: 'quay-lai' }, { loai: 'chon', gioi: 'nam' }, { loai: 'vao-hoc-xa' }, { loai: 'xong', ok: true }] as const) expect(buoc(vao, a)).toBe(vao);
  });

  it('R-NV-8: người chơi cũ — thẳng bước tên, "Quay lại" ở bước tên không có tác dụng, hộp vẫn quay lại được', () => {
    const s = manCu('nam');
    expect(s).toEqual({ chon: 'nam', buoc: 'ten', hop: false, vao: false, cu: true });
    expect(buoc(s, { loai: 'quay-lai' })).toBe(s);
    const hop = buoc(s, { loai: 'xong', ok: true });
    expect(buoc(hop, { loai: 'quay-lai' })).toEqual(s);
    expect(buoc(hop, { loai: 'xac-nhan' }).vao).toBe(true);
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

  it('dọc: màn tải (ChonDeTu-vao-doc)', () => {
    gan(DOC.manVao.bien, 45, 120, 300, 100.5);
    gan(DOC.manVao.beChon, 94, 470, 202, 128.6);
    gan(DOC.manVao.nv, 122.1, 290.7, 145.7, 250);
    gan(DOC.manVao.khung, 75, 640, 240, 88.2);
    gan(DOC.manVao.ray, 97, 678.1, 196, 12);
    gan(DOC.manVao.so, 75, 732.2, 240, 22);
  });

  it('ngang (ChonDeTu-chon-ngang)', () => {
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
