import { describe, expect, it } from 'vitest';
import { radioAt, rampVolume } from './music';
import { boNhacVung, NHAC_VUNG_BO, NHAC_VUNG_VOL, nhacVungDich } from './nhacVung';

/** file nhạc vùng có trong bản build (Vite) */
const FILES = new Set(
  Object.keys(import.meta.glob('../nhac/vung/*.mp3', { query: '?url', import: 'default', eager: true })).map((p) =>
    p.slice('../nhac/'.length),
  ),
);
/** mọi cảnh có đặc tả: `scene.json` = tông môn, `<mã>.json` = vùng */
const CANH = Object.keys(import.meta.glob('../../../design/scene/*.json')).map((p) => {
  const ten = p.slice(p.lastIndexOf('/') + 1, -'.json'.length);
  return ten === 'scene' ? 'tong-mon' : ten;
});
const yen = { che: false, tro: false, nhuong: 0, ngam: false };

describe('Nhạc nền vùng', () => {
  it('R-NHAC-3: mỗi cảnh vùng có bộ 2–3 bài, file có thật, thời lượng ~1–2,5 phút', () => {
    expect(CANH.length).toBeGreaterThan(5);
    for (const id of CANH) {
      const bo = boNhacVung(id);
      expect(bo.length, id).toBeGreaterThanOrEqual(2);
      expect(bo.length, id).toBeLessThanOrEqual(3);
      for (const t of bo) {
        expect(FILES.has(t.file), `${id}: ${t.file}`).toBe(true);
        expect(t.seconds).toBeGreaterThanOrEqual(60);
        expect(t.seconds).toBeLessThanOrEqual(150);
      }
    }
  });

  it('R-NHAC-3: Nhà của ta dùng bộ Thôn Hạnh Hoa; cảnh lạ → bộ Khởi Nguyên Trấn', () => {
    expect(boNhacVung('nha-ta')).toBe(NHAC_VUNG_BO['lang-que']);
    expect(boNhacVung('nha-ta-trong')).toBe(NHAC_VUNG_BO['lang-que']);
    expect(boNhacVung('abc')).toBe(NHAC_VUNG_BO['tong-mon']);
    expect(boNhacVung('rung-truc')).not.toBe(boNhacVung('bong-lai'));
  });

  it('R-NHAC-3: vùng chính có bộ riêng, không trùng bài nhau', () => {
    const rieng = ['tong-mon', 'lang-que', 'rung-truc', 'bong-lai', 'giang-nam'].map((id) => NHAC_VUNG_BO[id]);
    const files = rieng.flat().map((t) => t.file);
    expect(new Set(files).size).toBe(files.length);
  });

  it('R-NHAC-3: Long Cung lúc giây 3 600 + 150 → bài 2, giây ≈ 49,4 (đài phát theo giờ)', () => {
    const bo = boNhacVung('bong-lai');
    expect(bo.map((t) => t.seconds)).toEqual([101.7, 110]);
    const r = radioAt(bo, 3600 + 150)!;
    expect(r.index).toBe(1);
    expect(r.offset).toBeCloseTo(49.4, 6);
  });

  it('R-NHAC-3: âm lượng đầy 0,3 — thấp hơn nhạc trò chơi', () => {
    expect(NHAC_VUNG_VOL).toBe(0.3);
    expect(NHAC_VUNG_VOL).toBeLessThan(0.35); // nhạc trò chơi: VOL.nhac = 0,35 (ui/tro/troBoAm.ts)
    expect(nhacVungDich(yen)).toBe(1);
  });

  it('R-NHAC-3: màn che / màn tải / đổi vùng → về 0; lên lại từ 0 tới đầy ~1,5 s', () => {
    expect(nhacVungDich({ ...yen, che: true })).toBe(0);
    let v = 0;
    for (let i = 0; i < 90; i++) v = rampVolume(v, nhacVungDich(yen), 1 / 60);
    expect(v).toBeCloseTo(1, 6);
  });

  it('R-NHAC-4: trà lâu 0,5 → vùng 0,5 (×0,3 = 0,15); trong sàn → 0; đàn tranh lấy mức lớn hơn', () => {
    expect(nhacVungDich({ ...yen, nhuong: 0.5 })).toBeCloseTo(0.5, 6);
    expect(nhacVungDich({ ...yen, nhuong: 0.5 }) * NHAC_VUNG_VOL).toBeCloseTo(0.15, 6);
    expect(nhacVungDich({ ...yen, nhuong: 1 })).toBe(0);
    expect(nhacVungDich({ ...yen, nhuong: 1.4 })).toBe(0);
  });

  it('R-NHAC-4: ngâm bia → còn 1/3; trò chơi 2D → 0', () => {
    expect(nhacVungDich({ ...yen, ngam: true }) * NHAC_VUNG_VOL).toBeCloseTo(0.1, 6);
    expect(nhacVungDich({ ...yen, tro: true })).toBe(0);
  });
});
