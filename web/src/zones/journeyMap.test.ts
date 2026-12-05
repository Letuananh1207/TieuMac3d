import { describe, expect, it } from 'vitest';
import { insidePolygon, JOURNEY_MAP, PLACE_LABELS, PLACE_OUTLINES, placeAt, placeName, placeScene, placeStates, type MapPlace } from './journeyMap';

const at = (id: string): MapPlace => ({ id, han: '', ten: id, x: 0, y: 0, r: 1 });
const places = ['van-uyen', 'rung-truc', 'giang-nam', 'bong-lai'].map(at);

describe('placeStates (R-HANH-1, R-HANH-2)', () => {
  it('R-HANH-1: không khoá vùng — vùng có cảnh đi được, chưa có cảnh "sắp mở", không nơi nào khoá', () => {
    const s = placeStates(places, 'tong-mon', 'tong-mon', new Set(['rung-truc']));
    expect(s).toEqual({ 'van-uyen': 'oDay', 'rung-truc': 'mo', 'giang-nam': 'sapMo', 'bong-lai': 'sapMo' });
  });

  it('R-HANH-2: đang ở vùng → vùng đó "đang ở", tông môn đi được', () => {
    const s = placeStates(places, 'rung-truc', 'tong-mon', new Set(['rung-truc', 'bong-lai']));
    expect(s).toEqual({ 'van-uyen': 'mo', 'rung-truc': 'oDay', 'giang-nam': 'sapMo', 'bong-lai': 'mo' });
  });
});

describe('Thôn Hạnh Hoa trên bản đồ — chỗ ô Nhà của ta cũ (R-LANG-1, R-NHA-1)', () => {
  const lang = JOURNEY_MAP.places.find((p) => p.id === 'lang-que');

  it('R-LANG-1: bản đồ có nơi "Thôn Hạnh Hoa" 杏花村 ở (222; 955) — chỗ ô "Nhà của ta" cũ (đảo trên tranh nền V-115), vùng chạm r 115 riêng; không còn ô nha-ta', () => {
    expect(lang).toMatchObject({ han: '杏花村', ten: 'Thôn Hạnh Hoa', x: 222, y: 955, r: 115 });
    expect(JOURNEY_MAP.places.some((p) => p.id === 'nha-ta')).toBe(false);
  });

  it('R-LANG-1: chạm (222; 955) → Thôn Hạnh Hoa, không phải Khởi Nguyên Trấn; mã cảnh lang-que', () => {
    expect(placeAt(JOURNEY_MAP.places, 222, 955)?.id).toBe('lang-que');
    expect(placeAt(JOURNEY_MAP.places, 442, 805)?.id).toBe('van-uyen');
    expect(placeScene('lang-que', 'tong-mon')).toBe('lang-que');
  });

  it('R-LANG-1: luôn đi được (mới cài, mọi nơi) khi có cảnh lang-que; đang ở làng → "đang ở"', () => {
    const scenes = new Set(['lang-que']);
    expect(placeStates(JOURNEY_MAP.places, 'tong-mon', 'tong-mon', scenes)['lang-que']).toBe('mo');
    const home = placeStates(JOURNEY_MAP.places, 'lang-que', 'tong-mon', scenes);
    expect(home['lang-que']).toBe('oDay');
    expect(home['van-uyen']).toBe('mo');
  });
});

describe('bố cục bản đồ (R-HANH-2, V-54)', () => {
  const by = (id: string): MapPlace => JOURNEY_MAP.places.find((p) => p.id === id)!;

  it('R-HANH-2: Khởi Nguyên Trấn ở góc trái dưới giấy; Thôn Hạnh Hoa (chỗ Nhà của ta cũ) sát góc trái dưới của trấn', () => {
    const tran = by('van-uyen');
    const nha = by('lang-que');
    expect(tran.x).toBeLessThan(JOURNEY_MAP.width / 3);
    expect(tran.y).toBeGreaterThan(JOURNEY_MAP.height / 2);
    expect(nha.x).toBeLessThan(tran.x);
    expect(nha.y).toBeGreaterThan(tran.y);
    expect(Math.hypot(nha.x - tran.x, nha.y - tran.y)).toBeLessThan(400);
  });

  it('R-HANH-2: Thung Trúc Gió Hát là vùng gần trấn nhất', () => {
    const tran = by('van-uyen');
    const d = (p: MapPlace): number => Math.hypot(p.x - tran.x, p.y - tran.y);
    const regions = JOURNEY_MAP.places.filter((p) => p.id !== 'van-uyen' && p.id !== 'lang-que');
    const nearest = regions.reduce((a, b) => (d(b) < d(a) ? b : a));
    expect(nearest.id).toBe('rung-truc');
  });

  it('R-HANH-2: vùng chạm mỗi nơi ≥ cỡ ngón tay (∅ ≥ 32 px ở màn dọc 360 px, giấy rộng 97 %) và không chồng nhau', () => {
    const pxPerPaper = (360 * 0.97) / JOURNEY_MAP.width;
    for (const p of JOURNEY_MAP.places) expect(2 * p.r * pxPerPaper).toBeGreaterThanOrEqual(32);
    const ps = JOURNEY_MAP.places;
    for (let i = 0; i < ps.length; i++)
      for (let j = i + 1; j < ps.length; j++)
        expect(Math.hypot(ps[i].x - ps[j].x, ps[i].y - ps[j].y)).toBeGreaterThan(ps[i].r + ps[j].r);
  });
});

describe('tên vùng một nguồn (R-HANH-1, V-50)', () => {
  it('R-HANH-1: placeName đọc ten của ban-do.json; mã cảnh tong-mon = Khởi Nguyên Trấn; mã lạ trả lại mã', () => {
    expect(placeName('rung-truc')).toBe('Thung Trúc Gió Hát');
    expect(placeName('giang-nam')).toBe('Chợ Đêm Đèn Hoa');
    expect(placeName('bong-lai')).toBe('Long Cung');
    expect(placeName('truong-thanh')).toBe('Đỉnh Hạc Bay');
    expect(placeName('tu-cam-thanh')).toBe('Rừng Nấm Tiên');
    expect(placeName('to-lua')).toBe('Thành Cát Ngủ Quên');
    expect(placeName('tong-mon')).toBe('Khởi Nguyên Trấn');
    expect(placeName('khong-co')).toBe('khong-co');
  });

  it('R-HANH-1: chuỗi giao diện không còn tên vùng cũ viết cứng', async () => {
    const { DIALOGS } = await import('./dialogs');
    const all = JSON.stringify(DIALOGS);
    for (const old of ['Rừng trúc', 'Giang Nam', 'Con đường tơ lụa']) expect(all).not.toContain(old);
    expect(all).toContain('Thung Trúc Gió Hát');
  });
});

describe('đường bao vùng khi trỏ (R-BANDO-7, V-241)', () => {
  it('mỗi nơi có đường bao khép kín chứa tâm biểu tượng của nơi đó, nằm trong tranh', () => {
    for (const p of JOURNEY_MAP.places) {
      const poly = PLACE_OUTLINES[p.id];
      expect(poly, p.id).toBeDefined();
      expect(poly.length).toBeGreaterThanOrEqual(8);
      expect(insidePolygon(poly, p.x, p.y), p.id).toBe(true);
      for (const [x, y] of poly) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(JOURNEY_MAP.width);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(JOURNEY_MAP.height);
      }
    }
  });
  it('rê / nhấp theo đường bao: trong vùng đất (ngoài vòng r) vẫn trúng; ngoài đường bao không trúng; chưa có đường bao → vòng r', () => {
    const truc = JOURNEY_MAP.places.find((p) => p.id === 'rung-truc')!;
    // góc vùng đồng xanh xa biểu tượng (> r 135) — trước đây ngoài vòng tròn
    expect(Math.hypot(1150 - truc.x, 560 - truc.y)).toBeGreaterThan(truc.r);
    expect(placeAt(JOURNEY_MAP.places, 1150, 560)?.id).toBe('rung-truc');
    // biển phía đông, ngoài mọi đường bao
    expect(placeAt(JOURNEY_MAP.places, 1700, 900)).toBeNull();
    const round: MapPlace = { id: 'tron', han: '', ten: 'Tròn', x: 100, y: 100, r: 50 };
    expect(placeAt([round], 130, 100)?.id).toBe('tron');
    expect(placeAt([round], 160, 100)).toBeNull();
  });
  it('insidePolygon: trong / ngoài hình vuông', () => {
    const sq = [[0, 0], [10, 0], [10, 10], [0, 10]] as const;
    expect(insidePolygon(sq, 5, 5)).toBe(true);
    expect(insidePolygon(sq, 15, 5)).toBe(false);
  });
});

describe('chạm / nhấp bất cứ đâu trong vùng hay trên nhãn tên (R-HANH-2, R-BANDO-7, L-37)', () => {
  const at = (x: number, y: number): string | undefined => placeAt(JOURNEY_MAP.places, x, y)?.id;
  it('R-HANH-2 (L-37): giữa nhãn tên in trên tranh → đúng nơi của nhãn, cả chữ tràn sang vùng bên cạnh', () => {
    for (const p of JOURNEY_MAP.places) {
      const [x0, y0, x1, y1] = PLACE_LABELS[p.id];
      for (const x of [x0 + 8, (x0 + x1) / 2, x1 - 8]) expect(at(x, (y0 + y1) / 2), `${p.id} @${x}`).toBe(p.id);
    }
    expect(at(1215, 860)).toBe('giang-nam'); // "Chợ" nằm trên đồng xanh Thung Trúc
    expect(at(110, 1045)).toBe('lang-que'); // nhãn ngoài đường bao đảo
  });
  it('R-HANH-2 (L-37): tâm biểu tượng và mép vùng xa biểu tượng → đúng nơi', () => {
    for (const p of JOURNEY_MAP.places) expect(at(p.x, p.y), p.id).toBe(p.id);
    const mep: Array<[number, number, string]> = [
      [20, 420, 'to-lua'], [1120, 400, 'truong-thanh'], [1700, 130, 'tu-cam-thanh'], [1180, 540, 'rung-truc'],
      [1500, 1060, 'giang-nam'], [2030, 620, 'bong-lai'], [40, 860, 'van-uyen'], [275, 960, 'lang-que'],
    ];
    for (const [x, y, id] of mep) expect(at(x, y), `${x},${y}`).toBe(id);
  });
});
