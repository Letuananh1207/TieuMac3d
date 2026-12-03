/**
 * Lão Canh đi tuần (V-292, R-NPC-7): nhịp bước khớp quãng đi (không trượt / lề mề), tay dùi đung đưa ít hơn tay mõ, gõ mõ theo
 * nhịp bước, hông lắc + đầu gật theo bước. Đo trên dáng `DongTac` (tính cách `gia`) + `tronGoMoDi`.
 */
import { describe, expect, it } from 'vitest';
import { DongTac, TINH, type Pose } from './dongTac';
import { GO_MO_DI, nhipGoDi, soTiengGoDi, tronGoMoDi } from './goMoDi';
import { NPC_WALK_SPEED } from '../scene/spec';

/** Chiều dài chân Lão Canh (hông → cổ chân, m — đo `design/models/go-mo.glb` đã chuẩn cao, đặc tả `scale` 1). */
const CHAN = 0.32;

const sao = (p: Pose): Pose => ({ j: Object.fromEntries(Object.entries(p.j).map(([k, e]) => [k, [...e]])) as Pose['j'], lift: p.lift });

/** Đi đều [giay] s ở tốc độ đường của Lão Canh, trả dãy (pha, dáng) mỗi khung 1/60 s. */
function diDeu(giay: number): { pha: number; m: number; pose: Pose }[] {
  const d = new DongTac(TINH.gia, 0);
  const out: { pha: number; m: number; pose: Pose }[] = [];
  for (let t = 0; t < giay; t += 1 / 60) {
    const pose = sao(d.update(1 / 60, { mps: NPC_WALK_SPEED }));
    out.push({ pha: d.stepPhase, m: d.moving, pose });
  }
  return out;
}

describe('R-NPC-7 (V-292): Lão Canh đi tuần', () => {
  it('R-NPC-7 (V-292): nhịp bước khớp quãng đi 1,1 m/s — 2,5…3,5 bước/s, chân không trượt quá 20 % (cũ: 0,8 bước/s, trượt ~7 lần)', () => {
    const t = TINH.gia;
    const buocMoiGiay = (t.nhip * NPC_WALK_SPEED) / Math.PI;
    expect(buocMoiGiay).toBeGreaterThan(2.5);
    expect(buocMoiGiay).toBeLessThan(3.5);
    const quangChan = buocMoiGiay * 2 * CHAN * Math.sin(t.buoc); // chân trụ lùi so với hông mỗi bước
    expect(quangChan / NPC_WALK_SPEED).toBeGreaterThan(0.8);
    expect(quangChan / NPC_WALK_SPEED).toBeLessThan(1.2);
  });

  it('R-NPC-7 (V-292): mỗi 4 bước gõ một cái, đúng lúc chân chạm đất; dùi nhấc trước rồi bổ nhanh, tay mõ đưa lên đón', () => {
    const hits: number[] = [];
    let truoc = 0;
    for (let p = 0; p < 16 * Math.PI; p += 0.01) {
      const { luc } = nhipGoDi(p);
      if (luc > 0.97 && truoc <= 0.97) hits.push(p);
      truoc = luc;
    }
    expect(hits).toHaveLength(16 / GO_MO_DI.buocMoiTieng);
    for (let i = 1; i < hits.length; i++) expect(hits[i] - hits[i - 1]).toBeCloseTo(GO_MO_DI.buocMoiTieng * Math.PI, 1);
    for (const h of hits) expect(Math.abs(Math.cos(h))).toBeLessThan(0.05); // chân dang rộng nhất = chạm đất
    const h = hits[0];
    expect(nhipGoDi(h - 0.3 * Math.PI).nhac).toBeGreaterThan(0.8); // nhấc cao ngay trước
    expect(nhipGoDi(h - 0.01).nhac).toBeLessThan(0.15); // bổ xuống tới mõ
    expect(nhipGoDi(h - 0.01).mo).toBeGreaterThan(0.95); // mõ đã đưa lên đón
    expect(nhipGoDi(h + 2 * Math.PI).nhac).toBe(0); // giữa hai tiếng: thả
    expect(nhipGoDi(h + 2 * Math.PI).mo).toBe(0);
  });

  it('R-NPC-7 (V-292): giữa hai tiếng gõ — tay mõ (phải) vung ngược pha chân, tay dùi (trái) đung đưa ít hơn một nửa; hông lắc, đầu gật theo bước', () => {
    const t = TINH.gia;
    let maxL = 0;
    let minL = 0;
    let maxR = -Infinity;
    let minR = Infinity;
    let hongMax = 0;
    let dauMin = Infinity;
    let dauMax = -Infinity;
    for (const { pha, m, pose } of diDeu(6)) {
      if (m < 0.95) continue;
      const g = nhipGoDi(pha);
      tronGoMoDi(pose, pha, m, t);
      if (g.nhac > 0 || g.mo > 0 || g.luc > 0) continue;
      // tay phải (mõ) ngược pha chân phải: đùi phải ra sau (x dương) ↔ tay phải ra trước (x âm)
      const r = pose.j.armR[0] + t.tayTruoc;
      expect(r * pose.j.upLegR[0]).toBeLessThan(1e-3);
      maxL = Math.max(maxL, r);
      minL = Math.min(minL, r);
      // tay trái (dùi)
      maxR = Math.max(maxR, pose.j.armL[0]);
      minR = Math.min(minR, pose.j.armL[0]);
      hongMax = Math.max(hongMax, Math.abs(pose.j.hips[2]));
      dauMin = Math.min(dauMin, pose.j.head[0]);
      dauMax = Math.max(dauMax, pose.j.head[0]);
    }
    expect(maxL - minL).toBeGreaterThan(0.3);
    expect(maxR - minR).toBeLessThan(0.5 * (maxL - minL));
    expect(hongMax).toBeGreaterThan(0.04);
    expect(dauMax - dauMin).toBeGreaterThan(0.04);
  });

  it('R-NPC-7 (V-292): đứng yên (m = 0) → không cộng gì (dừng mượt theo đà của DongTac)', () => {
    const d = new DongTac(TINH.gia, 0);
    const p = sao(d.update(0.1, { mps: 0 }));
    const q = sao(p);
    tronGoMoDi(q, 3, 0, TINH.gia);
    expect(q).toEqual(p);
  });
  it('R-NPC-7 (V-300): đếm cú gõ khi đi (phát tiếng nhỏ) trùng lúc dùi chạm mõ — 16 bước → 4 tiếng, mỗi tiếng đúng lúc luc = 1', () => {
    let dem = 0;
    for (let p = 0; p < 16 * Math.PI; p += 0.01) {
      const k = soTiengGoDi(p, p + 0.01);
      if (k) expect(nhipGoDi(p + 0.01).luc).toBeGreaterThan(0.95);
      dem += k;
    }
    expect(dem).toBe(4);
    expect(soTiengGoDi(0, 16 * Math.PI)).toBe(4);
    expect(soTiengGoDi(1, 1)).toBe(0);
  });
});
