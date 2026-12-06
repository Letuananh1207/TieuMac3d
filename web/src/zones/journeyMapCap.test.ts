import { describe, expect, it } from 'vitest';
import { pinCenter } from '../scene/banDoCap';
import { JOURNEY_MAP, LEVEL_FONT_PX, levelBox, PLACE_LEVELS, placeAt } from './journeyMap';

type Box = readonly [number, number, number, number];
const overlap = (a: Box, b: Box): boolean => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
/** khoảng cách gần nhất từ (x, y) tới khung */
const distToBox = (b: Box, x: number, y: number): number => Math.hypot(Math.max(b[0] - x, 0, x - b[2]), Math.max(b[1] - y, 0, y - b[3]));
const num = (o: unknown, path: string[]): number => {
  let v: unknown = o;
  for (const k of path) v = (v as Record<string, unknown>)?.[k];
  if (typeof v !== 'number') throw new Error(path.join('.'));
  return v;
};
const places = JOURNEY_MAP.places;
const NEVER_SAP_MO = ['van-uyen', 'lang-que'];
const byId = (id: string) => places.find((p) => p.id === id)!;

describe('nhãn cấp học trên bản đồ truyền tống (R-BANDO-8)', () => {
  it('cấp từng nơi theo chốt V-261 (HSK 3.0); Thôn Hạnh Hoa (chỗ Nhà của ta cũ — R-LANG-1) không lớp → "Quê nhà" (V-350)', () => {
    expect(Object.fromEntries(places.filter((p) => p.cap).map((p) => [p.ten, p.cap]))).toEqual({
      'Khởi Nguyên Trấn': '214 bộ thủ',
      'Thung Trúc Gió Hát': 'HSK 1–2',
      'Chợ Đêm Đèn Hoa': 'HSK 3',
      'Long Cung': 'HSK 4',
      'Rừng Nấm Tiên': 'HSK 5',
      'Đỉnh Hạc Bay': 'HSK 6',
      'Thành Cát Ngủ Quên': 'HSK 7–9',
      'Thôn Hạnh Hoa': 'Quê nhà',
    });
    expect(byId('lang-que').capNhan).toBeDefined();
  });

  it('chỉ chữ Việt + số, không chữ Hán (R-HUD-4)', () => {
    for (const t of Object.values(PLACE_LEVELS)) expect(t).not.toMatch(/\p{Script=Han}/u);
  });

  it('nhãn nằm ngay dưới tên, giữa theo tên, trong giấy', () => {
    for (const p of places.filter((q) => q.cap)) {
      const [x0, y0, x1, y1] = p.capNhan!;
      const n = p.nhan!;
      expect(y0).toBeGreaterThanOrEqual(n[3]);
      expect(y0 - n[3]).toBeLessThanOrEqual(8);
      expect(Math.abs((x0 + x1) / 2 - (n[0] + n[2]) / 2)).toBeLessThanOrEqual(1);
      expect(x0).toBeGreaterThanOrEqual(0);
      expect(x1).toBeLessThanOrEqual(JOURNEY_MAP.width);
      expect(y1).toBeLessThanOrEqual(JOURNEY_MAP.height);
      expect(y1 - y0).toBe(Math.round(LEVEL_FONT_PX * 1.25));
    }
  });

  it('không đè tên nơi khác, nhãn cấp khác', () => {
    for (const p of places.filter((q) => q.cap))
      for (const o of places.filter((q) => q !== p)) {
        if (o.nhan) expect(overlap(p.capNhan!, o.nhan), `${p.id} ↔ tên ${o.id}`).toBe(false);
        if (o.capNhan) expect(overlap(p.capNhan!, o.capNhan), `${p.id} ↔ cấp ${o.id}`).toBe(false);
      }
  });

  it('không đè huy hiệu "sắp mở" và ghim "đang ở đây" của bất kỳ nơi nào', () => {
    const s = JOURNEY_MAP.style;
    const badge = ['sapMo', 'huyHieu'];
    const pin = ['oDay', 'ghim'];
    for (const p of places.filter((q) => q.cap))
      for (const o of places) {
        const bx = o.x + num(s, [...badge, 'dx']);
        const by = o.y + num(s, [...badge, 'dy']);
        // trấn + Thôn Hạnh Hoa luôn có cảnh — không bao giờ mang huy hiệu "sắp mở"
        if (!NEVER_SAP_MO.includes(o.id)) expect(distToBox(p.capNhan!, bx, by), `${p.id} ↔ huy hiệu ${o.id}`).toBeGreaterThan(num(s, [...badge, 'r']));
        const [px, py] = pinCenter(o, s);
        const pr = num(s, [...pin, 'r']) + num(s, [...pin, 'net']) + num(s, [...pin, 'netNgoai']) + num(s, [...pin, 'duoi', 'dai']);
        expect(distToBox(p.capNhan!, px, py), `${p.id} ↔ ghim ${o.id}`).toBeGreaterThan(pr);
      }
  });

  it('chạm / nhấp trên nhãn cấp ra đúng nơi đó (vùng nhận ôm cả nhãn cấp — R-BANDO-7)', () => {
    for (const p of places.filter((q) => q.cap)) {
      const [x0, y0, x1, y1] = p.capNhan!;
      for (const [x, y] of [[(x0 + x1) / 2, (y0 + y1) / 2], [x0 + 2, y0 + 2], [x1 - 2, y1 - 2]]) expect(placeAt(places, x, y)?.id, p.id).toBe(p.id);
    }
  });

  it('V-350: ghim "đang ở đây" ở Thôn Hạnh Hoa lệch riêng lên khoảng trống trên đảo — không che nhà / cây hạnh, không đè tên Khởi Nguyên Trấn', () => {
    const s = JOURNEY_MAP.style;
    const lang = byId('lang-que');
    const [px, py] = pinCenter(lang, s);
    const r = num(s, ['oDay', 'ghim', 'r']) + num(s, ['oDay', 'ghim', 'net']) + num(s, ['oDay', 'ghim', 'netNgoai']);
    const tip = py + num(s, ['oDay', 'ghim', 'r']) + num(s, ['oDay', 'ghim', 'duoi', 'dai']);
    expect(lang.ghim).toEqual({ dx: -72, dy: -127 });
    expect(tip).toBeLessThanOrEqual(910); // mũi đuôi chạm ngọn cây hạnh — nhà + cây (y ≥ 905) lộ trọn
    expect(px - r).toBeGreaterThanOrEqual(0);
    const tran = byId('van-uyen').nhan!;
    expect(distToBox(tran, px, py)).toBeGreaterThan(r); // không đè "Khởi Nguyên Trấn"
    // nơi khác vẫn theo độ lệch chung
    const tr = byId('van-uyen');
    expect(pinCenter(tr, s)).toEqual([tr.x + num(s, ['oDay', 'ghim', 'dx']), tr.y + num(s, ['oDay', 'ghim', 'dy'])]);
  });

  it('bề rộng khung theo độ dài chữ', () => {
    expect(levelBox([0, 0, 200, 50], 'HSK 3')[2] - levelBox([0, 0, 200, 50], 'HSK 3')[0]).toBeLessThan(
      levelBox([0, 0, 200, 50], '214 bộ thủ')[2] - levelBox([0, 0, 200, 50], '214 bộ thủ')[0],
    );
  });
});
