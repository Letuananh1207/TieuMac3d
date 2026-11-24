import { describe, expect, it } from 'vitest';
import { banKinh, BieuCamMat, BIEU_CAM, kep, LIEC, MatNhin, viTriNguoi } from './conNguoi';
import type { ConNguoi } from './matLuoi';

/** Mắt tròn trắng: lòng trắng bán kính 1 (16 hướng), con ngươi vẽ sẵn ở giữa bán kính 0,35. */
const TRANG: ConNguoi = {
  kieu: 'trang',
  va: [0, 0, 0.45, 0.45],
  vaVong: Array.from({ length: 12 }, () => '#ffffff'),
  vaTam: '#ffffff',
  nguoi: [0, 0, 0.35, 0.35],
  mauNguoi: '#201814',
  kt: [0, 0],
  khung: Array.from({ length: 16 }, () => 1),
};
/** Mắt anime: mống bán kính 0,5 lệch xuống. */
const MONG: ConNguoi = { ...TRANG, kieu: 'mong', kt: [0, 0.1], khung: Array.from({ length: 16 }, () => 0.5), nguoi: [0, 0.15, 0.22, 0.22] };

const trongKhung = (c: ConNguoi, a: number, b: number): boolean => Math.hypot(a - c.kt[0], b - c.kt[1]) <= banKinh(c.khung, Math.atan2(b - c.kt[1], a - c.kt[0])) + 1e-6;

describe('Con ngươi động (R-MAT-3, V-272)', () => {
  it('R-MAT-3: bán kính vùng nội suy theo góc; điểm ngoài vùng bị kéo về mép, trong vùng giữ nguyên', () => {
    const k = [1, 0.5, 1, 0.5];
    expect(banKinh(k, 0)).toBeCloseTo(1, 6);
    expect(banKinh(k, Math.PI / 4)).toBeCloseTo(0.75, 6); // giữa hướng 0 và hướng 1
    expect(kep(TRANG, 0.3, 0.2)).toEqual([0.3, 0.2]);
    const [a, b] = kep(TRANG, 3, 0);
    expect(a).toBeCloseTo(1, 6);
    expect(b).toBeCloseTo(0, 6);
  });

  it('R-MAT-3: nhìn giữa → con ngươi đúng chỗ vẽ sẵn; nhìn hết cỡ mọi hướng → con ngươi không lọt khỏi lòng trắng', () => {
    const g = viTriNguoi(TRANG, 0, 0);
    expect(g.c).toEqual([0, 0]);
    for (let i = 0; i < 16; i++) {
      const t = (i / 16) * 2 * Math.PI;
      const p = viTriNguoi(TRANG, 3 * Math.cos(t), 3 * Math.sin(t));
      // tâm + 90 % bán kính con ngươi vẫn trong lòng trắng (lấn tối đa 10 %, phần lấn bị cắt theo mép)
      const d = Math.hypot(...p.c);
      expect(d + 0.9 * p.r[0]).toBeLessThanOrEqual(1 + 1e-6);
      expect(d).toBeGreaterThan(0.45); // thực sự liếc ra
    }
  });

  it('R-MAT-3: mắt mống — con ngươi đi trong mống, không ra lòng trắng', () => {
    const p = viTriNguoi(MONG, 1, 0);
    expect(trongKhung(MONG, p.c[0], p.c[1])).toBe(true);
    expect(Math.hypot(p.c[0] - MONG.kt[0], p.c[1] - MONG.kt[1]) + 0.9 * p.r[0]).toBeLessThanOrEqual(0.5 + 1e-6);
    expect(p.c[0]).toBeGreaterThan(0.1);
  });

  it('R-MAT-3: đốm sáng theo con ngươi 75 % (lệch ngược nhẹ — mắt ướt); mở to → con ngươi co, đốm sáng to', () => {
    const a = viTriNguoi(TRANG, 0, 0);
    const b = viTriNguoi(TRANG, 1, 0);
    const di = b.c[0] - a.c[0];
    expect(b.dom[0][0] - a.dom[0][0]).toBeCloseTo(di * 0.75, 6);
    expect(viTriNguoi(TRANG, 0, 0, 0, 1).dom[0][2]).toBe(0); // híp / nhắm → đốm sáng thu lại, không lọt qua mí
    const to = viTriNguoi(TRANG, 0, 0, 1);
    expect(to.r[0]).toBeLessThan(a.r[0]);
    expect(to.dom[0][2]).toBeGreaterThan(a.dom[0][2]);
  });

  it('R-MAT-3: liếc — giật tới chỗ mới trong ≈ 60 ms, dừng 0,8–2,5 s; có lúc nhìn lên / xuống', () => {
    const m = new MatNhin(3);
    const dt = 1 / 120;
    let last: [number, number] = [0, 0];
    let giat = 0;
    let dung = 0;
    let maxDung = 0;
    let len = false;
    let xuong = false;
    let dangGiat = 0;
    for (let i = 0; i < 120 * 120; i++) {
      const p = m.update(dt, null);
      const dd = Math.hypot(p[0] - last[0], p[1] - last[1]);
      if (dd > 1e-6) {
        dangGiat += dt;
        if (dung > 0) maxDung = Math.max(maxDung, dung);
        if (dung > 0.05) giat++;
        dung = 0;
      } else {
        if (dangGiat > 0) expect(dangGiat).toBeLessThanOrEqual(LIEC.giat + 2 * dt);
        dangGiat = 0;
        dung += dt;
      }
      if (p[1] < -0.5) len = true;
      if (p[1] > 0.5) xuong = true;
      expect(Math.hypot(p[0], p[1])).toBeLessThanOrEqual(1 + 1e-9);
      last = p;
    }
    // 120 s: 48–150 cú liếc (mỗi 0,8–2,5 s)
    expect(giat).toBeGreaterThan(120 / LIEC.dungMax - 2);
    expect(giat).toBeLessThan(120 / LIEC.dungMin + 2);
    expect(maxDung).toBeLessThanOrEqual(LIEC.dungMax + 0.05);
    expect(len).toBe(true);
    expect(xuong).toBe(true);
  });

  it('R-MAT-3: người chơi vào tầm → nhìn ngay về phía người chơi; người chơi đi ngang → mắt bám theo', () => {
    const m = new MatNhin(7);
    for (let i = 0; i < 60; i++) m.update(1 / 60, null);
    let p = m.update(1 / 60, [0.6, 0.1]);
    for (let i = 0; i < 10; i++) p = m.update(1 / 60, [0.6, 0.1]);
    expect(Math.abs(p[0] - 0.6)).toBeLessThan(0.1);
    for (let i = 0; i < 10; i++) p = m.update(1 / 60, [-0.5, 0.1]);
    expect(Math.abs(p[0] + 0.5)).toBeLessThan(0.1);
    // nhìn người chơi phần lớn thời gian
    let theo = 0;
    for (let i = 0; i < 60 * 60; i++) if (Math.abs(m.update(1 / 60, [-0.5, 0.1])[0] + 0.5) < 0.15) theo++;
    expect(theo / 3600).toBeGreaterThan(0.6);
  });
});

describe('Biểu cảm mắt chủ trò Long Cung (R-MAT-4, V-272)', () => {
  const chay = (b: BieuCamMat, s: number, v: { gan: boolean; cau: string | null }): ReturnType<BieuCamMat['update']>[] =>
    Array.from({ length: Math.round(s * 60) }, () => b.update(1 / 60, v));

  it('R-MAT-4: người chơi tới gần → mở to một nhịp rồi thôi (không híp)', () => {
    const b = new BieuCamMat(1);
    chay(b, 1, { gan: false, cau: null });
    const r = chay(b, 1.5, { gan: true, cau: null });
    expect(Math.max(...r.map((x) => x.to))).toBeCloseTo(1, 1);
    expect(r[r.length - 1].to).toBe(0);
    expect(Math.max(...r.map((x) => x.duoi))).toBe(0);
  });

  it('R-MAT-4: mở thoại / sang câu mới (cả chọn Chơi) → mở to + con ngươi nảy, không híp (mí dưới không dùng)', () => {
    const b = new BieuCamMat(1);
    chay(b, 0.5, { gan: true, cau: null });
    let r = chay(b, 0.5, { gan: true, cau: 'chao' });
    expect(Math.max(...r.map((x) => x.nay))).toBeCloseTo(1, 1);
    expect(Math.max(...r.map((x) => x.to))).toBeGreaterThan(0.9);
    r = chay(b, 1, { gan: true, cau: 'chao' });
    expect(r[r.length - 1].nay).toBe(0);
    r = chay(b, 0.5, { gan: true, cau: 'choi' });
    expect(Math.max(...r.map((x) => x.nay))).toBeGreaterThan(0.9);
    const ca = chay(new BieuCamMat(3, true), 60, { gan: false, cau: null });
    expect([...r, ...ca].every((x) => x.duoi === 0)).toBe(true);
  });

  it('R-MAT-4: rảnh lâu → lim dim thoáng qua (chỉ NPC bật) — có người chơi thì không', () => {
    const b = new BieuCamMat(2, true);
    const r = chay(b, 30, { gan: false, cau: null });
    const lim = r.filter((x) => x.tren > BIEU_CAM.lim.tren + 1e-9);
    const co = r.filter((x) => x.tren > 0);
    expect(lim.length).toBe(0); // lim dim nhẹ: mí trên khép tối đa 0,3
    expect(r.some((x) => x.tren > 0.2)).toBe(true);
    expect(co.every((x) => x.cham)).toBe(true);
    expect(r.filter((x) => x.tren > 0).length / 60).toBeLessThan(BIEU_CAM.lim.dai * 3 + 0.1);
    const tat = new BieuCamMat(2, false);
    expect(chay(tat, 30, { gan: false, cau: null }).every((x) => x.tren === 0)).toBe(true);
    const gan = new BieuCamMat(2, true);
    expect(chay(gan, 30, { gan: true, cau: null }).every((x) => x.tren === 0)).toBe(true);
  });
});
