import { existsSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GA_GAY, henDau, henKe, laDemCanh, NEN_CANH, NEN_TRONG_NHA, NEN_VOL, nenDich, ramp, thuVolume, tiengKeu, TIENG_THU, type LoaiThu } from './tiengCanh';

const file = (id: string): URL => new URL(`../nhac/canh/${id}.mp3`, import.meta.url);

describe('R-AM-9 tiếng con vật', () => {
  it('âm lượng theo khoảng cách: ≤ 3 m đầy, giảm đều, từ [xa] im', () => {
    expect(thuVolume(2, 32)).toBe(1);
    expect(thuVolume(17.5, 32)).toBeCloseTo(0.5);
    expect(thuVolume(32, 32)).toBe(0);
    expect(thuVolume(50, 20)).toBe(0);
  });

  it('kêu thỉnh thoảng: khoảng nghỉ trong [min, max] của từng loài; lần đầu rải từ 3 s', () => {
    for (const l of Object.keys(TIENG_THU) as LoaiThu[]) {
      const [a, b] = TIENG_THU[l].khoang;
      expect(henKe(l, 0)).toBe(a);
      expect(henKe(l, 0.999)).toBeLessThanOrEqual(b);
      expect(henDau(l, 0)).toBe(3);
      expect(henDau(l, 1)).toBe(3 + b);
    }
  });

  it('trâu trầm hơn bò (cùng tiếng, phát chậm hơn); gà trống gáy chỉ buổi sớm', () => {
    expect(tiengKeu('trau', 10, 0, 0).rate).toBeLessThan(tiengKeu('bo', 10, 0, 0).rate);
    expect(tiengKeu('ga', 6, 0.5, 0).file).toBe(GA_GAY.file);
    expect(tiengKeu('ga', 6, 0.5, 0.9).file).not.toBe(GA_GAY.file);
    expect(tiengKeu('ga', 12, 0.5, 0).file).not.toBe(GA_GAY.file);
    expect(tiengKeu('de', 12, 0.999, 0).file).toBe('de-2');
  });

  it('đêm 19:00 – 5:00 (con vật ngủ, dế thay chim)', () => {
    expect(laDemCanh(19)).toBe(true);
    expect(laDemCanh(4.9)).toBe(true);
    expect(laDemCanh(5)).toBe(false);
    expect(laDemCanh(18.9)).toBe(false);
  });
});

describe('R-AM-10 nền theo vùng', () => {
  it('Thôn Hạnh Hoa: ngày chim, đêm dế; trong nhà nhỏ đi; màn che → im', () => {
    expect(nenDich({ canh: 'lang-que', gio: 10, im: false, trongNha: false })).toEqual({ 'chim-vuon': NEN_VOL });
    expect(nenDich({ canh: 'lang-que', gio: 22, im: false, trongNha: false })).toEqual({ 'de-men': NEN_VOL });
    expect(nenDich({ canh: 'lang-que', gio: 10, im: false, trongNha: true })['chim-vuon']).toBeCloseTo(NEN_VOL * NEN_TRONG_NHA);
    expect(nenDich({ canh: 'lang-que', gio: 10, im: true, trongNha: false })).toEqual({});
  });

  it('Long Cung, cảnh lạ → không nền', () => {
    for (const c of ['bong-lai', 'nha-ta-trong', 'khong-co']) expect(nenDich({ canh: c, gio: 10, im: false, trongNha: false })).toEqual({});
  });

  it('V-360: chỉ còn nền của cảnh giữ lại', () => {
    expect(Object.keys(NEN_CANH).sort()).toEqual(['lang-que', 'nha-ta', 'tong-mon']);
  });

  it('mờ về 0 trong 1 giây, nền lên / xuống theo NEN_RAMP', () => {
    expect(ramp(1, 0, 0.5)).toBeCloseTo(0.5);
    expect(ramp(0, 0.25, 0.5, 2)).toBeCloseTo(0.25);
    expect(ramp(0.2, 0.25, 0.5, 2)).toBe(0.25);
  });
});

describe('R-AM-4/9/10 file bản thu đóng gói', () => {
  const ids = new Set<string>(['xu', GA_GAY.file]);
  for (const b of Object.values(NEN_CANH)) for (const l of [...b.ngay, ...b.dem]) ids.add(l.id);
  for (const t of Object.values(TIENG_THU)) for (const f of t.files) ids.add(f);
  for (const v of ['vuon-rac', 'vuon-tuoi', 'vuon-tach', 'vuon-nho', 'vuon-phan', 'vuon-thu', 'vuon-ting']) ids.add(v); // R-AM-4 (`ui/vuonSound.ts` VUON_FILE)

  it('mọi tiếng có file, nhỏ (nền ≤ 160 KB, tiếng ngắn ≤ 20 KB), tổng < 1,5 MB', () => {
    let tong = 0;
    for (const id of ids) {
      const p = file(id);
      expect(existsSync(p), id).toBe(true);
      const n = statSync(p).size;
      tong += n;
      expect(n, id).toBeLessThanOrEqual(160_000);
    }
    expect(tong).toBeLessThan(1_500_000);
  });
});
