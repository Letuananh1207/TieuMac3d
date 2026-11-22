import { describe, expect, it } from 'vitest';
import { chiaVung, chonTamGiac, khoangVe, mucChan, THU_TU_VUNG, vungXuong, xepVung, type LuoiXuong } from './vungXuong';

const NAMES = ['mixamorig:Hips', 'mixamorig:Spine2', 'mixamorig:Head', 'mixamorig:LeftArm', 'mixamorig:LeftHandIndex1', 'mixamorig:LeftLeg', 'mixamorig:LeftFoot'];
const [HIPS, SPINE2, HEAD, ARM, FINGER, LEG, FOOT] = NAMES.map((_, i) => i);

/** Mỗi tam giác 3 đỉnh riêng, ở độ cao [y], bám một xương. */
function luoi(tris: [bone: number, y: number][]): LuoiXuong {
  const pos: number[] = [];
  const joints: number[] = [];
  const weights: number[] = [];
  tris.forEach(([b, y]) => {
    for (let c = 0; c < 3; c++) {
      pos.push(c * 0.01, y, 0);
      joints.push(b, 0, 0, 0);
      weights.push(1, 0, 0, 0);
    }
  });
  return { pos, joints, weights, index: tris.flatMap((_, t) => [t * 3, t * 3 + 1, t * 3 + 2]) };
}

describe('vùng lưới theo xương (trang phục — kế hoạch 2026-11-22 mục A)', () => {
  it('xương → vùng: đầu, tay (cả ngón), chân, đùi chia theo độ cao, còn lại thân', () => {
    expect(vungXuong('mixamorig:Head')).toBe('dau');
    expect(vungXuong('mixamorigHead')).toBe('dau');
    expect(vungXuong('mixamorig:RightHandThumb2')).toBe('tay');
    expect(vungXuong('mixamorig:LeftForeArm')).toBe('tay');
    expect(vungXuong('mixamorig:LeftToeBase')).toBe('chan');
    expect(vungXuong('mixamorig:RightUpLeg')).toBe('dui');
    expect(vungXuong('mixamorig:Neck')).toBe('than');
    expect(vungXuong('mixamorig:LeftShoulder')).toBe('than');
  });

  it('mức Chân = khe thưa đỉnh nhất giữa cổ chân và gối (gấu áo ↔ cổ giày)', () => {
    const tris: [number, number][] = [];
    for (let i = 0; i < 30; i++) tris.push([FOOT, 0.05 + (i % 10) * 0.002]); // giày tới 0,068
    for (let i = 0; i < 30; i++) tris.push([LEG, 0.1 + (i % 10) * 0.004]); // gấu áo từ 0,10
    const y = mucChan(luoi(tris), NAMES, 0.048, 0.15);
    expect(y).toBeGreaterThan(0.07);
    expect(y).toBeLessThan(0.1);
  });

  it('chia + xếp: đủ mọi tam giác, mỗi vùng liền một khoảng theo THU_TU_VUNG', () => {
    const l = luoi([[HEAD, 0.8], [LEG, 0.2], [ARM, 0.5], [FOOT, 0.05], [SPINE2, 0.5], [LEG, 0.06], [FINGER, 0.4], [HIPS, 0.3]]);
    const vung = chiaVung(l, NAMES, 0.085);
    expect([...vung].map((v) => THU_TU_VUNG[v])).toEqual(['dau', 'than', 'tay', 'chan', 'than', 'chan', 'tay', 'than']);
    const { index, dem } = xepVung(l.index, vung);
    expect(dem).toEqual([2, 3, 1, 2]);
    expect(dem.reduce((a, b) => a + b, 0)).toBe(vung.length);
    expect(index.length).toBe(l.index.length);
    expect([...index].sort((a, b) => a - b)).toEqual([...Array.from(l.index)].sort((a, b) => a - b));
    // tam giác tay (2, 6) đứng đầu, giữ thứ tự
    expect([...index.slice(0, 6)]).toEqual([6, 7, 8, 18, 19, 20]);
  });

  it('khoảng vẽ: ẩn Tay + Thân / Chân / cả ba → một khoảng liền; chỉ ẩn Thân → hai khoảng', () => {
    const dem = [2, 3, 1, 2]; // tay, than, dau, chan
    expect(khoangVe(dem, new Set())).toEqual([[0, 24]]);
    expect(khoangVe(dem, new Set(['tay', 'than']))).toEqual([[15, 9]]);
    expect(khoangVe(dem, new Set(['chan']))).toEqual([[0, 18]]);
    expect(khoangVe(dem, new Set(['tay', 'than', 'chan']))).toEqual([[15, 3]]);
    expect(khoangVe(dem, new Set(['than']))).toEqual([[0, 6], [15, 9]]);
  });

  it('chọn tam giác món: giữ vùng, nới vòng chồng qua đỉnh chung', () => {
    // 3 tam giác nối tiếp: thân (0,1,2) – đầu (2,3,4) – đầu (4,5,6)
    const index = [0, 1, 2, 2, 3, 4, 4, 5, 6];
    const vung = Uint8Array.from([1, 2, 2]);
    expect([...chonTamGiac(index, vung, ['than'])]).toEqual([1, 0, 0]);
    expect([...chonTamGiac(index, vung, ['than'], 1)]).toEqual([1, 1, 0]);
    expect([...chonTamGiac(index, vung, ['than'], 2)]).toEqual([1, 1, 1]);
  });
});
