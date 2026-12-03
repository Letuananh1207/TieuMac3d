import { existsSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { COMBO_TU, DemChuoi, NHAC_BAI, SoTieng, TIENG_FILE, VOL, vungLap } from './troBoAm';
import { chuCombo, congBay, hatSao, LOE as NHIP } from './troLoe';

const NHAC = new URL('../../nhac/tro/', import.meta.url);

describe('R-TRO-18: nhạc nền + tiếng riêng từng trò', () => {
  it('R-TRO-18: mỗi trò có bài nhạc nền riêng (file đóng gói, ~64 kbps: 0,5–1,2 MB), Đàn cầm không nhạc nền', () => {
    const files = new Set<string>();
    for (const [bai, b] of Object.entries(NHAC_BAI)) {
      const f = new URL(`${b.file}.mp3`, NHAC);
      expect(existsSync(f), bai).toBe(true);
      const mb = statSync(f).size / 2 ** 20;
      expect(mb, bai).toBeGreaterThan(0.4);
      expect(mb, bai).toBeLessThan(1.2);
      expect(b.giay).toBeGreaterThanOrEqual(60);
      expect(b.giay).toBeLessThanOrEqual(125);
      files.add(b.file);
    }
    expect(files.size).toBe(Object.keys(NHAC_BAI).length);
    expect(Object.keys(NHAC_BAI)).not.toContain('dan-cam');
  });

  it('R-TRO-18: mọi tiếng mẫu có file trong bản build (không tải mạng)', () => {
    for (const id of TIENG_FILE) expect(existsSync(new URL(`tieng/${id}.mp3`, NHAC)), id).toBe(true);
  });

  it('R-AM-7: trộn nhạc ~0,35, tiếng ~0,7', () => {
    expect(VOL.nhac).toBeCloseTo(0.35);
    expect(VOL.tieng).toBeCloseTo(0.7);
  });

  it('R-AM-7: tối đa 6 tiếng cùng lúc, tiếng hết thì trả chỗ', () => {
    const s = new SoTieng(6);
    for (let i = 0; i < 6; i++) expect(s.xin()).toBe(true);
    expect(s.xin()).toBe(false);
    s.tra();
    expect(s.xin()).toBe(true);
  });

  it('R-TRO-18: đúng liên tiếp từ lần thứ 3 là combo; sai cắt chuỗi', () => {
    const d = new DemChuoi();
    d.dung();
    d.dung();
    expect(d.combo).toBe(false);
    expect(d.dung()).toBe(COMBO_TU);
    expect(d.combo).toBe(true);
    d.sai();
    expect(d.chuoi).toBe(0);
  });

  it('R-TRO-18: vùng lặp bỏ đệm im đầu file, dài đúng vòng', () => {
    const rate = 1000;
    const a = new Float32Array(5000);
    for (let i = 30; i < a.length; i++) a[i] = Math.sin(i);
    expect(vungLap(a, rate, 4)).toEqual({ dau: 0.03, cuoi: 4.03 });
    expect(vungLap(a, rate, 10).cuoi).toBe(5);
  });

  it('R-TRO-18: hạt sao, "+1", chữ combo theo nhịp; giảm chuyển động → không hạt, không phóng', () => {
    expect(hatSao(0, 0.1)).not.toBeNull();
    expect(hatSao(0, NHIP.sao + 0.01)).toBeNull();
    expect(hatSao(0, 0.1, true)).toBeNull();
    expect(congBay(0.45)!.dy).toBeLessThan(0);
    expect(congBay(0.45, true)!.dy).toBe(0);
    expect(congBay(NHIP.cong + 0.01)).toBeNull();
    expect(chuCombo(0.22)!.k).toBeCloseTo(1.15);
    expect(chuCombo(0.8)!.k).toBeCloseTo(1);
    expect(chuCombo(0.05, true)!.k).toBe(1);
  });
});
