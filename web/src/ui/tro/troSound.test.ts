import { describe, expect, it } from 'vitest';
import { buocNhac, lichNhac, NHAC_BUOC, notBuoc, TRO_TIENG, TRO_TIENG_LEN, troSamples, vongNhac, type NhacTong } from './troSound';

const peak = (a: Float32Array, from = 0, to = a.length): number => {
  let m = 0;
  for (let i = Math.max(0, from); i < Math.min(a.length, to); i++) m = Math.max(m, Math.abs(a[i]));
  return m;
};
/** tần số trội ước lượng bằng số lần qua 0 */
const zeroRate = (a: Float32Array, rate: number, from: number, to: number): number => {
  let n = 0;
  for (let i = from + 1; i < to; i++) if (a[i - 1] < 0 !== a[i] < 0) n++;
  return (n / 2) * (rate / (to - from));
};
const TONG: NhacTong[] = ['cau-ca', 'dua-ca', 'xau-chuoi', 'mo-ngoc'];
/** Ngũ cung: mọi nốt thuộc 5 bậc của tông (so theo lớp cao độ, sai số 1 %) */
const BAC: Record<NhacTong, number[]> = {
  'cau-ca': [261.63, 293.66, 329.63, 392, 440],
  'dua-ca': [293.66, 329.63, 369.99, 440, 493.88],
  'xau-chuoi': [220, 261.63, 293.66, 329.63, 392],
  'mo-ngoc': [196, 220, 246.94, 293.66, 329.63],
};
const lop = (f: number): number => {
  let x = f;
  while (x >= 523) x /= 2;
  while (x < 261) x *= 2;
  return x;
};

describe('R-TRO-12: tiếng trò tự tổng hợp', () => {
  it('R-TRO-12: đủ 11 tiếng, đỉnh ≤ 1, đầu cuối về 0, đúng độ dài, lần nào cũng như nhau', () => {
    const rate = 8000;
    for (const id of TRO_TIENG) {
      const a = troSamples(id, rate);
      expect(a.length).toBe(Math.round(rate * TRO_TIENG_LEN[id]));
      expect(peak(a)).toBeGreaterThan(0.5);
      expect(peak(a)).toBeLessThanOrEqual(1 + 1e-6);
      expect(Math.abs(a[0])).toBe(0);
      expect(Math.abs(a[a.length - 1])).toBeLessThan(1e-6);
      expect(troSamples(id, rate)).toEqual(a);
    }
  });

  it('R-TRO-12: bấm nút ngắn (≤ 70 ms); "tinh" ngọc cao ngân; sai trầm; thắng / thua còn tiếng ở nốt cuối', () => {
    const rate = 16000;
    expect(TRO_TIENG_LEN.tap).toBeLessThanOrEqual(0.07);
    const tinh = troSamples('tinh', rate);
    expect(zeroRate(tinh, rate, 0, 0.1 * rate)).toBeGreaterThan(1500);
    expect(peak(tinh, 0.4 * rate, 0.5 * rate)).toBeGreaterThan(0.01);
    const sai = troSamples('sai', rate);
    expect(zeroRate(sai, rate, 0.02 * rate, 0.15 * rate)).toBeLessThan(260);
    // thắng: 6 nốt cách 110 ms — còn tiếng ở nốt cuối (từ 0,55 s)
    const thang = troSamples('thang', rate);
    expect(peak(thang, 0.56 * rate, 0.7 * rate)).toBeGreaterThan(0.1);
    // thua: 4 nốt cách 160 ms, nốt cuối Son 3 trầm
    const thua = troSamples('thua', rate);
    expect(zeroRate(thua, rate, 0.5 * rate, 0.7 * rate)).toBeLessThan(260);
    // trai khép (Mò ngọc): "cạch" trầm ngắn ≤ 0,25 s
    expect(TRO_TIENG).toContain('khep');
    expect(TRO_TIENG_LEN.khep).toBeLessThanOrEqual(0.25);
    const khep = troSamples('khep', rate);
    expect(zeroRate(khep, rate, 0.01 * rate, 0.1 * rate)).toBeLessThan(400);
  });
});

describe('R-TRO-12: nhạc nền ngũ cung', () => {
  it('R-TRO-12: mỗi trò một tông, mọi nốt thuộc 5 bậc ngũ cung của tông', () => {
    for (const tong of TONG) {
      for (let i = 0; i < NHAC_BUOC; i++)
        for (const n of notBuoc(tong, i)) {
          const x = lop(n.f);
          expect(BAC[tong].some((b) => Math.abs(lop(b) - x) / x < 0.01)).toBe(true);
          expect(n.vol).toBeGreaterThan(0);
          expect(n.vol).toBeLessThanOrEqual(0.6);
        }
    }
    expect(buocNhac('cau-ca')).not.toBe(buocNhac('dua-ca'));
  });

  it('R-TRO-12: vòng lặp liền — bước 32 lặp lại bước 0, thời điểm dời đúng một vòng', () => {
    for (const tong of TONG) {
      const a = notBuoc(tong, 0);
      const b = notBuoc(tong, NHAC_BUOC);
      expect(b.map((n) => n.f)).toEqual(a.map((n) => n.f));
      b.forEach((n, i) => expect(n.t - a[i].t).toBeCloseTo(vongNhac(tong), 6));
    }
  });

  it('R-TRO-12: lên lịch trước 0,4 s mỗi 120 ms — không sót, không trùng nốt', () => {
    const tong: NhacTong = 'dua-ca';
    let buocKe = 0;
    const da: string[] = [];
    let cuoi = 0;
    for (let t = 0; t < 30; t += 0.12) {
      cuoi = t + 0.4;
      const r = lichNhac(tong, buocKe, cuoi);
      buocKe = r.buocKe;
      for (const n of r.not) {
        expect(n.t).toBeLessThan(cuoi);
        da.push(`${n.t.toFixed(4)}-${n.f}`);
      }
    }
    expect(new Set(da).size).toBe(da.length);
    expect(da.length).toBe(lichNhac(tong, 0, cuoi).not.length);
  });
});
