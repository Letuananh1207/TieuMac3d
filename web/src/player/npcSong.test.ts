import { describe, expect, it } from 'vitest';
import { coNhin, gocGon, huongToi, NHIN_TRE, NHIN_VAO, NHUN, nhipNhun, quayToi } from './npcSong';

describe('Chủ trò Long Cung quay thân nhìn người chơi, nhún khi mở thoại (R-NPC-12, V-266)', () => {
  it('R-NPC-1/12: vào tầm quay thân (< 5 m — V-339) thì nhìn, ra quá 6 m mới thôi; đang thoại luôn nhìn', () => {
    expect(NHIN_VAO).toBe(5);
    expect(NHIN_VAO + NHIN_TRE).toBe(6);
    expect(coNhin(false, 4.9, false)).toBe(true);
    expect(coNhin(false, 5.1, false)).toBe(false);
    expect(coNhin(true, 5.8, false)).toBe(true); // đang nhìn: chưa quay về ở mép
    expect(coNhin(true, NHIN_VAO + NHIN_TRE, false)).toBe(false);
    expect(coNhin(false, 10, true)).toBe(true);
  });

  it('R-NPC-12: hướng tới người chơi — 0 = +z; người chơi phía đông (+x) → π/2', () => {
    expect(huongToi(0, 0, 0, 3)).toBeCloseTo(0, 9);
    expect(huongToi(0, 0, 3, 0)).toBeCloseTo(Math.PI / 2, 9);
    expect(Math.abs(huongToi(0, 0, 0, -3))).toBeCloseTo(Math.PI, 9);
  });

  it('R-NPC-12: quay từ từ theo đường ngắn, không quá 2,4 rad/s, tới nơi thì dừng', () => {
    const b = quayToi(0, Math.PI / 2, 1 / 60);
    expect(b).toBeGreaterThan(0);
    expect(b).toBeLessThanOrEqual((2.4 / 60) + 1e-9);
    // từ 170° sang −170°: đi qua 180° (20°), không vòng ngược 340°
    const a = quayToi((170 * Math.PI) / 180, (-170 * Math.PI) / 180, 1 / 60);
    expect(a).toBeGreaterThan((170 * Math.PI) / 180);
    let g = 0;
    for (let i = 0; i < 300; i++) g = quayToi(g, 1, 1 / 60);
    expect(g).toBeCloseTo(1, 3);
    expect(Math.abs(gocGon(3 * Math.PI))).toBeCloseTo(Math.PI, 9);
    expect(gocGon(2 * Math.PI + 0.5)).toBeCloseTo(0.5, 9);
  });

  it('R-NPC-12: nhún một nhịp ~0,35 s — co xuống trước, vươn lên sau, hết thì về nguyên; bù thể tích', () => {
    expect(NHUN.dai).toBeCloseTo(0.35, 9);
    expect(nhipNhun(-1)).toEqual({ sy: 1, sxz: 1 });
    expect(nhipNhun(NHUN.dai)).toEqual({ sy: 1, sxz: 1 });
    const dau = nhipNhun(NHUN.dai * 0.2);
    const sau = nhipNhun(NHUN.dai * 0.7);
    expect(dau.sy).toBeLessThan(0.95);
    expect(sau.sy).toBeGreaterThan(1);
    expect(dau.sy * dau.sxz * dau.sxz).toBeCloseTo(1, 9);
    expect(Math.abs(nhipNhun(NHUN.dai * 0.999).sy - 1)).toBeLessThan(0.01); // cuối nhịp liền về nguyên, không giật
  });
});
