import { describe, expect, it } from 'vitest';
import { FishSchool } from './scene/aoCaNuoc';
import { batDauRac, CA_TU, caDangTu, choCaGan, choCaMoi, nutChoCa, racXong, roiMoi, TAM_CHO_CA, troiGio, vongCa } from './zones/choCa';
import { chonNutE } from './zones/nutE';

describe('Cho cá ăn ở Mặc Trì Thuỷ Tạ (R-AO-1)', () => {
  const cho = { x: 34.1, y: 0.28, z: 15 };

  it('R-AO-1: nút "Cho cá ăn" hiện khi đứng cách chỗ cho cá dưới 1,2 m, cùng tầng; xa hơn / khác tầng → ẩn', () => {
    expect(TAM_CHO_CA).toBe(1.2);
    expect(choCaGan([cho], 34.9, 15, 0.45)).toBe(cho);
    expect(choCaGan([cho], 35.4, 15, 0.45)).toBeNull();
    expect(choCaGan([cho], 34.5, 15, 3)).toBeNull();
    const s = choCaMoi();
    expect(nutChoCa(s, true, false)).toBe(true);
    expect(nutChoCa(s, true, true)).toBe(false); // ngồi / thoại / bay / bảng
    expect(nutChoCa(s, false, false)).toBe(false);
  });

  it('R-AO-1: bấm → rắc (nút ẩn, bấm lại khi đang rắc bị bỏ qua); mồi rơi → cá tụ 8 giây kể từ nắm cuối rồi tản; rắc xong bấm tiếp được ngay, không giới hạn', () => {
    let s = batDauRac(choCaMoi())!;
    expect(s.rac).toBe(true);
    expect(nutChoCa(s, true, false)).toBe(false);
    expect(batDauRac(s)).toBeNull();
    s = roiMoi(s);
    expect(caDangTu(s)).toBe(true);
    s = troiGio(s, 5);
    s = roiMoi(s); // nắm sau: tính lại từ đầu
    s = racXong(troiGio(s, CA_TU - 0.1));
    expect(caDangTu(s)).toBe(true);
    expect(nutChoCa(s, true, false)).toBe(true);
    expect(caDangTu(troiGio(s, 0.2))).toBe(false);
    for (let i = 0; i < 10; i++) s = racXong(roiMoi(batDauRac(s)!)); // 10 lần liền: lần nào cũng rắc được
    expect(s.rac).toBe(false);
  });

  it('R-AO-1: vòng bơi của đàn cá lọt trong ao, chứa chỗ mồi, lùi vào lòng ao (không dưới sàn thuỷ tạ)', () => {
    const ao = { x: 31.3, z: 15, w: 12, d: 9 };
    const lure = { x: 33, z: 15 };
    const v = vongCa(ao, lure, { x: -1, z: 0 });
    expect(v.r).toBeCloseTo(3.7);
    expect(v.x - v.r).toBeGreaterThanOrEqual(ao.x - ao.w / 2 + 0.8 - 1e-9);
    expect(v.x + v.r).toBeLessThan(34.3); // mép sàn chìa
    expect(Math.abs(v.z - ao.z) + v.r).toBeLessThanOrEqual(ao.d / 2 - 0.8 + 1e-9);
    expect(Math.hypot(lure.x - v.x, lure.z - v.z)).toBeLessThan(v.r);
  });

  it('R-AO-1: mồi rơi → cả đàn cá bơi nhanh lại quanh chỗ mồi trong vài giây; hết mồi → tản ra', () => {
    const v = vongCa({ x: 31.3, z: 15, w: 12, d: 9 }, { x: 33, z: 15 }, { x: -1, z: 0 });
    const out = Array.from({ length: 8 }, () => ({ x: 0, y: 0, z: 0, w: 0, set(a: number, b: number, c: number, d: number) { Object.assign(this, { x: a, y: b, z: c, w: d }); return this; } }));
    const school = new FishSchool(8, v.x, v.z, v.r, out as never);
    const lure = { x: 33, z: 15 };
    school.attract = lure;
    school.attractAll = true;
    for (let i = 0; i < 6 * 30; i++) school.update(1 / 30);
    const near = school.positions().filter((p) => Math.hypot(p.x - lure.x, p.z - lure.z) < 1.3);
    expect(near.length).toBeGreaterThanOrEqual(7);
    school.attract = null;
    school.attractAll = false;
    for (let i = 0; i < 20 * 30; i++) school.update(1 / 30);
    expect(school.positions().filter((p) => Math.hypot(p.x - lure.x, p.z - lure.z) < 1.3).length).toBeLessThan(5);
  });

  it('R-DIEU-10: "Cho cá ăn" là một nút nổi của phím E — gần hơn "Ngồi" thì E = cho cá; bằng nhau thì Ngồi trước', () => {
    expect(chonNutE([{ id: 'ngoi', khoang: 1.1 }, { id: 'choCa', khoang: 0.4 }])).toBe('choCa');
    expect(chonNutE([{ id: 'ngoi', khoang: 0.4 }, { id: 'choCa', khoang: 0.42 }])).toBe('ngoi');
    expect(chonNutE([{ id: 'choCa', khoang: 0.4 }, { id: 'cachChoi', khoang: 0.42 }])).toBe('choCa');
  });
});
