/** Bước Đặt tên đệ tử (R-NV-5, thiết kế 2026-12-12.9): bố cục khớp số đo artboard `design/source/DatTen-*.dc.html`; bàn phím ảo. */
import { describe, expect, it } from 'vitest';
import type { Rect } from './chonDeTuBoCuc';
import { banPhimMo, boCucTen, catVungThay, hopTen } from './datTenBoCuc';

const gan = (r: Rect | null | undefined, x: number, y: number, w: number, h: number): void => {
  expect(r).toBeTruthy();
  for (const [a, b] of [[r!.x, x], [r!.y, y], [r!.w, w], [r!.h, h]] as const) expect(Math.abs(a - b)).toBeLessThan(0.3);
};

describe('R-NV-5: bước Đặt tên — bố cục theo artboard', () => {
  it('ngang (DatTen-trong-ngang, -loi-ngang, -cu-ngang)', () => {
    const b = boCucTen('ngang', false);
    gan(b.deTu?.the, 180, 103.3, 130.7, 180.8);
    gan(b.deTu?.be, 183.7, 241.1, 123.3, 78.5);
    gan(b.deTu?.nv, 202.1, 130.9, 86.6, 148.5);
    gan(b.deTu?.nhan, 202.5, 323.6, 85.8, 31.5);
    gan(b.o.o, 352, 136, 300, 54);
    gan(b.goiY.nut, 664, 143.5, 124, 40.3);
    gan(b.goiY.chu, 664, 142.3, 124, 40.3);
    gan(b.loi.r, 352, 198, 300, 30);
    gan(b.quayLai?.nut, 462, 284, 116, 37.7);
    gan(b.xong.nut, 596, 276, 176, 57.2);
    gan(b.xongCu.nut, 560, 276, 176, 57.2);
  });

  it('dọc (DatTen-trong-doc, -cu-doc)', () => {
    const b = boCucTen('doc', false);
    gan(b.deTu?.the, 105, 172, 180.3, 249.3);
    gan(b.deTu?.be, 110, 362, 170.1, 108.3);
    gan(b.deTu?.nv, 135.5, 210, 119.4, 204.9);
    expect(b.deTu?.nhan).toBeNull();
    gan(b.o.o, 36, 492, 318, 58);
    gan(b.goiY.nut, 122, 598, 146, 47.4);
    gan(b.quayLai?.nut, 36, 696, 136, 44.2);
    gan(b.xong.nut, 184, 686, 170, 55.2);
    gan(b.xongCu.nut, 77, 684, 236, 76.7);
  });

  it('bàn phím mở: ngang một hàng, biển + đệ tử ẩn, không "Quay lại"; dọc giữ biển + đệ tử nhỏ (DatTen-go-*)', () => {
    const n = boCucTen('ngang', true);
    expect(n.bien).toBeNull();
    expect(n.deTu).toBeNull();
    expect(n.quayLai).toBeNull();
    gan(n.o.o, 60, 92, 380, 52);
    gan(n.xong.nut, 590, 89, 176, 57.2);
    expect(n.an.y + n.an.h).toBeLessThanOrEqual(390 - 215);
    for (const r of [n.o.o, n.xong.nut, n.goiY.nut, n.loi.r]) expect(r.y + r.h).toBeLessThanOrEqual(n.an.y + n.an.h);
    const d = boCucTen('doc', true);
    expect(d.bien).not.toBeNull();
    gan(d.deTu?.nv, 160, 186, 70, 120);
    gan(d.o.o, 36, 372, 318, 56);
    gan(d.xong.nut, 196, 458, 158, 51.3);
    for (const r of [d.o.o, d.xong.nut, d.goiY.nut, d.loi.r]) expect(r.y + r.h).toBeLessThanOrEqual(844 - 300);
  });

  it('hộp xác nhận gộp (DatTen-xac-nhan-*, -cu-xac-nhan-*)', () => {
    const n = hopTen('ngang', false);
    gan(n.hop, 308, 42.8, 228, 324.4);
    gan(n.bien, 324, 4.1, 196.1, 65.7);
    gan(n.hoi, 308, 204, 228, 30);
    gan(n.quayLai.nut, 327.4, 289, 91.2, 29.6);
    gan(n.chon.nut, 425.4, 289, 91.2, 29.6);
    expect(hopTen('ngang', true).hoi.y).toBe(206);
    const d = hopTen('doc', false);
    gan(d.chuBien, 78.9, 195.2, 232.2, 48.2);
    gan(d.nv, 156, 290, 78, 133.8);
    gan(d.quayLai.nut, 80, 528, 108, 35.1);
    gan(d.chon.nut, 202, 528, 108, 35.1);
  });

  it('bàn phím ảo: vùng thấy < 80 % lúc chưa gõ; vùng an toàn cắt theo vùng thấy', () => {
    expect(banPhimMo(175, 390)).toBe(true);
    expect(banPhimMo(380, 390)).toBe(false);
    expect(banPhimMo(175, 0)).toBe(false);
    expect(catVungThay({ x: 47, y: 0, w: 750, h: 369 }, 0, 175)).toEqual({ x: 47, y: 0, w: 750, h: 175 });
    expect(catVungThay({ x: 0, y: 47, w: 390, h: 763 }, 0, 544)).toEqual({ x: 0, y: 47, w: 390, h: 497 });
  });
});
