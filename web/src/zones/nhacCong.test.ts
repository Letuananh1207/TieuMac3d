import { describe, expect, it } from 'vitest';
import { DAN_LOOP, DAN_NOTES } from './danTranh';
import { CHAM_S, MI, NhacCong, notQuanh, tayTrai, viTriDay, viTriTay } from './nhacCong';

describe('Nhạc công gảy theo bản nhạc (V-289)', () => {
  it('R-NPC-9: tay theo đúng nốt đang phát (R-AM-2) — nốt trước / nốt kế, giây kể từ gảy, cả qua chỗ nối vòng', () => {
    const n = DAN_NOTES[12];
    const q = notQuanh(1000 * DAN_LOOP + n.t + 0.01);
    expect(q.truoc.t).toBe(n.t);
    expect(q.sau).toBeCloseTo(0.01, 6);
    expect(q.toi).toBeCloseTo(DAN_NOTES[13].t - n.t - 0.01, 6);
    const cuoi = notQuanh(DAN_LOOP - 0.001); // cuối vòng → nốt kế là nốt đầu vòng sau
    expect(cuoi.ke.t).toBe(DAN_NOTES[0].t);
    expect(cuoi.toi).toBeCloseTo(DAN_NOTES[0].t + 0.001, 6);
  });

  it('R-NPC-9: nốt cao → dây xa người; tay lướt có ease: giữ dây vừa gảy, tới dây nốt kế trước khi gảy, không nhảy cóc', () => {
    expect(viTriDay(81)).toBe(1);
    expect(viTriDay(50)).toBe(0);
    expect(viTriDay(69)).toBeGreaterThan(viTriDay(62));
    expect(viTriTay(0, 1, 0.2, 0.8)).toBeCloseTo(0.2, 6); // vừa gảy: còn ở dây cũ
    expect(viTriTay(0.95, 0.05, 0.2, 0.8)).toBeCloseTo(0.8, 6); // sắp gảy: đã tới dây mới
    let truoc = 0.2;
    for (let s = 0; s <= 1; s += 0.01) {
      const v = viTriTay(s, 1 - s, 0.2, 0.8);
      expect(v).toBeGreaterThanOrEqual(truoc - 1e-9);
      expect(v - truoc).toBeLessThan(0.05); // mượt
      truoc = v;
    }
  });

  it('R-NPC-9: tay trái nhấn sau tiếng gảy rồi rung (vibrato) ở nốt ngân, tắt dần; vuốt dây / nốt ngắn không rung', () => {
    expect(tayTrai(0, 1.5, 0.8).nhan).toBe(0); // đúng lúc gảy chưa nhấn
    expect(tayTrai(0.4, 1.5, 0.8).nhan).toBeGreaterThan(0.5);
    const rung = (t0: number): number => {
      let m = 0;
      for (let s = t0; s < t0 + 0.2; s += 0.005) m = Math.max(m, Math.abs(tayTrai(s, 3, 0.8).rung));
      return m;
    };
    expect(rung(0.6)).toBeGreaterThan(0.2);
    expect(rung(2.5)).toBeLessThan(rung(0.6) * 0.3); // tắt dần, không đung đưa đều mãi
    expect(tayTrai(0.3, 0.5, 0.8).rung).toBe(0); // nốt ngắn
    expect(tayTrai(0.03, 0.045, 0.45)).toEqual({ nhan: 0, rung: 0 }); // vuốt dây
  });

  it('R-NPC-9: mắt chủ yếu nhìn dây, thỉnh thoảng ngước (cách nhau không đều); người chơi đứng gần → ngước nhiều hơn', () => {
    const chay = (gan: boolean): { xuong: number; lan: number[]; chop: number; miXuong: number[]; miNguoc: number } => {
      const nc = new NhacCong(3);
      let xuong = 0;
      let dang = false;
      let bd = 0;
      const lan: number[] = [];
      let chop = 0;
      const miXuong: number[] = [];
      let miNguoc = 1;
      const dt = 1 / 30;
      for (let i = 0; i < 120 * 30; i++) {
        const g = nc.update(dt, 5000 + i * dt, gan, gan ? 0.2 : null);
        if (g.nhin < 0.5) {
          xuong++;
          if (g.nhin < 0.02) miXuong.push(g.mi);
        } else miNguoc = Math.min(miNguoc, g.mi);
        if (g.nhin >= 0.5 && !dang) {
          lan.push(i * dt - bd);
          bd = i * dt;
        }
        dang = g.nhin >= 0.5;
        chop = g.chop;
      }
      return { xuong: xuong / (120 * 30), lan, chop, miXuong, miNguoc };
    };
    const xa = chay(false);
    const gan = chay(true);
    expect(xa.xuong).toBeGreaterThan(0.75); // chủ yếu nhìn dây
    expect(xa.lan.length).toBeGreaterThanOrEqual(8); // 2 phút: ngước 8+ lần
    const cach = xa.lan.slice(1);
    expect(Math.max(...cach) - Math.min(...cach)).toBeGreaterThan(1.5); // không đều như máy
    expect(gan.lan.length).toBeGreaterThan(xa.lan.length * 1.5);
    expect(gan.xuong).toBeLessThan(xa.xuong);
    expect(xa.chop).toBeGreaterThan(xa.lan.length * 0.6); // đổi hướng nhìn → chớp
    // mí: nhìn dây khép hờ (câu chậm khép thêm), ngước mở; không khép tới mức thôi chớp (0,8), không híp
    expect(Math.min(...xa.miXuong)).toBeGreaterThan(0.4);
    expect(Math.max(...xa.miXuong)).toBeLessThanOrEqual(MI.cham + 1e-6);
    expect(Math.max(...xa.miXuong)).toBeGreaterThan(MI.xuong + 0.05);
    expect(xa.miNguoc).toBeLessThan(0.2);
  });

  it('R-NPC-9: câu chậm (hai nốt cách ≥ CHAM_S) → chớp chậm; vuốt dây không ngước', () => {
    const nc = new NhacCong(1);
    const cham = DAN_NOTES.findIndex((n, i) => i + 1 < DAN_NOTES.length && DAN_NOTES[i + 1].t - n.t >= CHAM_S);
    const g = nc.update(1 / 30, DAN_LOOP * 10 + DAN_NOTES[cham].t + 0.3, false, null);
    expect(g.cham).toBe(true);
    expect(g.khoang).toBeGreaterThanOrEqual(CHAM_S);
    // bắt đầu ngước chỉ lúc nốt ngân (không giữa lúc vuốt dây — mắt theo tay)
    for (const seed of [1, 2, 3, 4, 5]) {
      const n = new NhacCong(seed);
      let truoc = 0;
      for (let i = 0; i < 90 * 30; i++) {
        const k = n.update(1 / 30, 7000 + i / 30, false, null);
        if (truoc < 0.01 && k.nhin > truoc) expect(k.khoang).toBeGreaterThanOrEqual(0.35); // vừa bắt đầu ngước
        truoc = k.nhin;
      }
    }
  });
});
