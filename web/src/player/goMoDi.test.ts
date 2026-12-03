/**
 * Lão Canh đi tuần (V-292 → V-302 → V-305, R-NPC-7 / R-NPC-8): đi chậm như người già (0,6–0,8 m/s, ≈ 1,8 bước/s), bước khớp quãng đi
 * (chân không trượt), giữ mõ chéo trước ngực + dùi, gõ cặp "cốc — cốc" bằng cổ tay + cẳng tay, khựng bước khi gõ mà vẫn đúng giờ.
 * Đo trên dáng `DongTac` (tính cách `tuan-canh`) + `tronGoMoDi`. Thông số: `docs/tham_khao/go-mo-tuan-canh.md`.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DongTac, TINH, type Pose } from './dongTac';
import { GO_MO_DI, nhipGoDi, soTiengGoDi, tayGo, tocGoDi, tronGoMoDi } from './goMoDi';

/** Chiều dài chân Lão Canh (hông → cổ chân, m — đo `design/models/go-mo.glb` đã chuẩn cao, đặc tả `scale` 1). */
const CHAN = 0.32;
const T = TINH['tuan-canh'];
const NPCS: { id: string; speed?: number }[] = JSON.parse(readFileSync(new URL('../../../design/scene/scene.json', import.meta.url), 'utf8')).npcs;
/** tốc độ đi tuần trong đặc tả cảnh (m/s) */
const TOC = NPCS.find((n) => n.id === 'go-mo')!.speed!;

const sao = (p: Pose): Pose => ({ j: Object.fromEntries(Object.entries(p.j).map(([k, e]) => [k, [...e]])) as Pose['j'], lift: p.lift });

/** Đi [giay] s như trong app: tốc độ = TOC × `tocGoDi` (khựng khi gõ), mỗi khung 1/60 s. */
function diTuan(giay: number, khung = true): { pha: number; m: number; mps: number; pose: Pose }[] {
  const d = new DongTac(T, 0);
  const out: { pha: number; m: number; mps: number; pose: Pose }[] = [];
  for (let t = 0; t < giay; t += 1 / 60) {
    const mps = TOC * (khung ? tocGoDi(d.stepPhase) : 1);
    const pose = sao(d.update(1 / 60, { mps }));
    out.push({ pha: d.stepPhase, m: d.moving, mps, pose });
  }
  return out;
}

describe('R-NPC-7 (V-302): Lão Canh đi tuần chậm, bước khớp quãng', () => {
  it('R-NPC-7 (V-302): tốc độ đường 0,6…0,8 m/s, nhịp 1,6…2,0 bước/s (cũ 1,1 m/s, 2,9 bước/s — lật đật)', () => {
    expect(TOC).toBeGreaterThanOrEqual(0.6);
    expect(TOC).toBeLessThanOrEqual(0.8);
    const buocMoiGiay = (T.nhip * TOC) / Math.PI;
    expect(buocMoiGiay).toBeGreaterThan(1.6);
    expect(buocMoiGiay).toBeLessThan(2.0);
  });

  it('R-NPC-7 (V-302): quãng đi mỗi bước ≈ bước hình học của chân (2 · chân · sin biên độ đùi đo trên dáng) — sai < 10 %', () => {
    const ds = diTuan(8, false).slice(4 * 60);
    const dui = ds.map((f) => f.pose.j.upLegL[0]);
    const bien = (Math.max(...dui) - Math.min(...dui)) / 2;
    const buocHinhHoc = 2 * CHAN * Math.sin(bien);
    const quangMoiBuoc = (TOC * (ds.length / 60)) / ((ds[ds.length - 1].pha - ds[0].pha) / Math.PI);
    expect(buocHinhHoc / quangMoiBuoc).toBeGreaterThan(0.9);
    expect(buocHinhHoc / quangMoiBuoc).toBeLessThan(1.1);
  });

  it('R-NPC-7 (V-302): dáng người già — lưng còng, gối chùng cả lúc trụ, thân nhún ít (< 2 cm), Mặc Ông (`gia`) giữ bộ số cũ', () => {
    expect(T.cong).toBeGreaterThan(TINH.gia.cong);
    const ds = diTuan(6, false).slice(3 * 60);
    for (const f of ds) {
      expect(f.pose.j.legL[0]).toBeGreaterThan(0.1);
      expect(f.pose.j.legR[0]).toBeGreaterThan(0.1);
    }
    const lift = ds.map((f) => f.pose.lift);
    expect(Math.max(...lift) - Math.min(...lift)).toBeLessThan(0.02);
    expect(TINH.gia).toMatchObject({ nhip: 8.4, buoc: 0.55, cong: 0.18 });
  });

  it('R-NPC-7 (V-302): khựng bước khi gõ (tốc độ ≤ 65 % quanh cú gõ) mà trung bình vẫn đúng tốc độ đường (±2 %) — vẫn đúng chỗ theo giờ', () => {
    let min = Infinity;
    for (let p = 0; p < 12 * Math.PI; p += 0.01) min = Math.min(min, tocGoDi(p));
    expect(min).toBeLessThan(0.65);
    const h = Math.PI / 2; // tiếng gõ đầu
    expect(tocGoDi(h + 0.3 * Math.PI)).toBeLessThan(0.65);
    expect(tocGoDi(h + 3 * Math.PI)).toBeGreaterThan(1);
    // trung bình theo thời gian khi đi thật (pha theo quãng)
    const ds = diTuan(30).slice(5 * 60);
    const tb = ds.reduce((a, f) => a + f.mps, 0) / ds.length;
    expect(tb / TOC).toBeGreaterThan(0.98);
    expect(tb / TOC).toBeLessThan(1.02);
  });
});

describe('R-NPC-7 / R-NPC-8 (V-302): gõ mõ bằng cổ tay', () => {
  it('R-NPC-7 (V-302): mỗi 6 bước một cặp "cốc — cốc": tiếng đầu đúng lúc chân chạm đất, tiếng hai sau 0,6 bước; dùi nhấc trước, bổ nhanh, nảy giữa hai tiếng', () => {
    const hits: number[] = [];
    let truoc = 0;
    for (let p = 0; p < 24 * Math.PI; p += 0.005) {
      const { luc } = nhipGoDi(p);
      if (luc > 0.97 && truoc <= 0.97) hits.push(p);
      truoc = luc;
    }
    expect(hits).toHaveLength((2 * 24) / GO_MO_DI.buocMoiCap);
    for (let i = 0; i < hits.length; i += 2) {
      expect(Math.abs(Math.cos(hits[i]))).toBeLessThan(0.05); // chân dang rộng nhất = chạm đất
      expect(hits[i + 1] - hits[i]).toBeCloseTo(GO_MO_DI.tiengHai * Math.PI, 1);
    }
    const h = hits[0];
    expect(nhipGoDi(h - 0.2 * Math.PI).nhac).toBeGreaterThan(0.85); // nhấc cao ngay trước
    expect(nhipGoDi(h - 0.005).nhac).toBeLessThan(0.1); // bổ xuống tới mõ
    expect(nhipGoDi(h).don).toBeGreaterThan(0.95); // mõ đã đưa lên đón
    expect(nhipGoDi(h + 0.3 * Math.PI).nhac).toBeGreaterThan(0.4); // nảy giữa hai tiếng
    expect(nhipGoDi(h + 3 * Math.PI).nhac).toBe(GO_MO_DI.duiNghi); // giữa hai cặp: dùi nghỉ trên mõ
    expect(nhipGoDi(h + 3 * Math.PI).don).toBe(0);
  });

  it('R-NPC-7 (V-302): gõ bằng cổ tay + cẳng tay — vai tay dùi không nhấc theo cú gõ; tay mõ gần như không vung khi đi', () => {
    let vaiMin = Infinity;
    let vaiMax = -Infinity;
    let coMin = Infinity;
    let coMax = -Infinity;
    let moMin = Infinity;
    let moMax = -Infinity;
    for (const { pha, m, pose } of diTuan(12)) {
      if (m < 0.85) continue;
      tronGoMoDi(pose, pha, m);
      vaiMin = Math.min(vaiMin, pose.j.armL[0]);
      vaiMax = Math.max(vaiMax, pose.j.armL[0]);
      coMin = Math.min(coMin, pose.j.handL[0]);
      coMax = Math.max(coMax, pose.j.handL[0]);
      moMin = Math.min(moMin, pose.j.armR[0]);
      moMax = Math.max(moMax, pose.j.armR[0]);
    }
    expect(coMax - coMin).toBeGreaterThan(0.5); // cổ tay bẻ rõ
    expect(vaiMax - vaiMin).toBeLessThan(0.18); // vai gần như yên (chạm / chờ lệch 0,04 + đung đưa ±0,035)
    expect(moMax - moMin).toBeLessThan(0.2); // tay mõ: chỉ đưa lên đón + đung đưa rất ít
  });

  it('R-NPC-8 (V-302): gõ đầu giờ cùng động tác tay — `tayGo` (nhac = strike) ra đúng dáng tay của lúc đi ở cùng độ nhấc', () => {
    const a = sao(new DongTac(T, 0).update(0.1, { mps: 0 }));
    const b = sao(a);
    tayGo(a, 0, 1, 1);
    tronGoMoDi(b, Math.PI / 2, 1); // đúng khung chạm tiếng đầu, đi hết cường độ
    for (const k of ['armL', 'foreL', 'handL', 'foreR'] as const) for (let i = 0; i < 3; i++) expect(a.j[k][i]).toBeCloseTo(b.j[k][i], 2);
  });

  it('R-NPC-8 (V-305): giơ dùi rõ mà vừa phải — cổ tay dùi từ chạm → nhấc đổi ≥ 0,8 rad, vai / khuỷu gần như yên (không giơ tay quá cổ), cổ tay không bẻ ngược về mặt', () => {
    const { cham, cho, nhac } = GO_MO_DI.dui;
    expect(cham.hand[0] - nhac.hand[0]).toBeGreaterThan(0.8); // dùi bổ từ chếch lên xuống chạm mõ — thấy rõ
    expect(cho.hand[0]).toBeLessThan(cham.hand[0]); // lúc chờ dùi tách khỏi mõ
    expect(cho.hand[0]).toBeGreaterThan(nhac.hand[0]);
    expect(nhac.hand[0]).toBeGreaterThan(0); // không ngửa dùi về phía cằm (V-305: nhấc cũ −0,22 đưa dùi sát râu)
    for (const k of [cham, cho, nhac, GO_MO_DI.mo]) expect(k.arm[0]).toBeGreaterThan(-1.9); // vai không giơ quá ngang ngực
    expect(Math.abs(nhac.arm[0] - cham.arm[0])).toBeLessThan(0.1);
  });

  it('R-NPC-7 (V-302): đứng yên (m = 0) → không cộng gì', () => {
    const d = new DongTac(T, 0);
    const p = sao(d.update(0.1, { mps: 0 }));
    const q = sao(p);
    tronGoMoDi(q, 3, 0);
    expect(q).toEqual(p);
  });

  it('R-NPC-7 (V-300 → V-302): đếm cú gõ khi đi (tiếng "cốc" nhỏ) trùng khung dùi chạm mõ — 24 bước → 8 tiếng', () => {
    let dem = 0;
    for (let p = 0; p < 24 * Math.PI; p += 0.01) {
      const k = soTiengGoDi(p, p + 0.01);
      if (k) {
        expect(nhipGoDi(p + 0.01).luc).toBeGreaterThan(0.95);
        expect(nhipGoDi(p + 0.01).nhac).toBeLessThan(0.1);
      }
      dem += k;
    }
    expect(dem).toBe(8);
    expect(soTiengGoDi(0, 24 * Math.PI)).toBe(8);
    expect(soTiengGoDi(1, 1)).toBe(0);
  });
});
