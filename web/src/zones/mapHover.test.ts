import { describe, expect, it } from 'vitest';
import { buildAreaMap, type AreaMapSource } from './areaMap';
import { hoverBandStrokes } from './hoverBand';
import { areaAt, areaCard, cardPosition, CARD_LINES, pillPosition, npcDisplayName, placeCard, sceneHighlights, tapSelect } from './mapHover';

/** Cảnh nhỏ kiểu Khởi Nguyên Trấn: Quảng Trường giữa, Cổng Trấn phía nam (chung mép z 17), Tàng Thư Các phía tây. */
function town(): AreaMapSource {
  return {
    site: {
      name: 'Khởi Nguyên Trấn',
      han: '',
      areas: [
        { name: 'Quảng Trường', from: [-17, -17], to: [17, 17] },
        { name: 'Cổng Trấn', from: [-15, 17], to: [8, 51] },
        { name: 'Tàng Thư Các', from: [-51, -32], to: [-17, -11] },
      ],
    },
    terrain: { enabled: false, center: [0, 0], edge: { radius: 0 } },
    walls: { enabled: false, half: 0, thickness: 0.8, gates: [] },
    wallSegments: [],
    paths: [],
    water: [],
    bridges: [],
    buildings: [
      { id: 'tang-thu-cac', x: -33, z: -22, w: 14, d: 10, title: 'Thư viện' },
      { id: 'tap-hoa', x: -11, z: 30, w: 6, d: 5, title: 'Tạp hoá' },
    ],
    gates: [],
    teleport: { enabled: true, center: [0, 0], ringRadius: 4 },
    portals: [{ scene: 'nha-ta', area: { from: [-2, 45], to: [2, 49] } }],
    gameTables: [{ id: 'ban-co', kind: 'co', x: 5, z: 5 }],
    player: { start: [0, 10] },
  };
}

const MAP = buildAreaMap(town(), { sceneNames: { 'nha-ta': 'Nhà của ta' }, shopDoor: { x: -11, z: 27 } });
const NPCS = [
  { name: 'Tiểu Mặc', x: -4.4, z: 19 },
  { name: 'Thư cô nương', x: -33, z: -23 },
];

describe('trỏ vào bản đồ lớn (R-BANDO-6)', () => {
  it('R-BANDO-6: chọn khu dưới con trỏ — trong khu ra mã khu, ngoài mọi khu ra null', () => {
    expect(areaAt(MAP, 0, 0)).toBe(0);
    expect(areaAt(MAP, 0, 30)).toBe(1);
    expect(areaAt(MAP, -30, -20)).toBe(2);
    expect(areaAt(MAP, 80, 80)).toBeNull();
  });

  it('R-BANDO-6: hai khu chung mép → khu nhỏ hơn', () => {
    // z 17: mép chung Quảng Trường (34 × 34) và Cổng Trấn (23 × 34 — nhỏ hơn)
    expect(areaAt(MAP, 0, 17)).toBe(1);
  });

  it('R-BANDO-6: thẻ khu — tên khu, NPC trong khu trước, rồi nhà / cổng / Tạp hoá; chỉ tiếng Việt', () => {
    const c = areaCard(MAP, 1, NPCS);
    expect(c?.title).toBe('Cổng Trấn');
    expect(c?.lines).toEqual([
      { kind: 'npc', text: 'Tiểu Mặc' },
      { kind: 'noi', text: 'Tạp hoá' },
      { kind: 'noi', text: 'Đường tới Nhà của ta' },
    ]);
    expect(c?.hint).toBeNull();
    const all = [c?.title, ...(c?.lines ?? []).map((l) => l.text)].join(' ');
    expect(all).not.toMatch(/\p{Script=Han}/u);
  });

  it('R-BANDO-6: thẻ Quảng Trường có vòng trận + bàn cờ; nhân vật đứng trong khu → "Bạn đang ở đây"', () => {
    const c = areaCard(MAP, 0, NPCS, { x: 1, z: 2 });
    expect(c?.lines.map((l) => l.text)).toEqual(['Ngũ Tử Kỳ', 'Vòng trận']);
    expect(c?.hint).toBe('Bạn đang ở đây');
    expect(areaCard(MAP, 2, NPCS, { x: 1, z: 2 })?.lines.map((l) => l.text)).toEqual(['Thư cô nương', 'Thư viện']);
  });

  it(`R-BANDO-6: thẻ tối đa ${CARD_LINES} dòng`, () => {
    const many = Array.from({ length: 7 }, (_, i) => ({ name: `Người ${i}`, x: 0, z: 0 }));
    expect(areaCard(MAP, 0, many)?.lines).toHaveLength(CARD_LINES);
  });

  it('R-BANDO-6: cảm ứng — chạm khu = chọn, chạm lại khu đó / ra ngoài = bỏ', () => {
    expect(tapSelect(null, 1)).toBe(1);
    expect(tapSelect(1, 2)).toBe(2);
    expect(tapSelect(2, 2)).toBeNull();
    expect(tapSelect(2, null)).toBeNull();
  });

  it('R-BANDO-6: thẻ cạnh con trỏ — dưới phải; sát mép phải / dưới thì lật sang trái / lên trên, không tràn màn', () => {
    // bên phải con trỏ, mép trên lùi lên 24 px (V-241)
    expect(cardPosition(100, 100, 200, 120, 1280, 800)).toEqual({ x: 122, y: 76 });
    // sát mép phải → lật trái; sát mép dưới → đẩy lên
    expect(cardPosition(1200, 760, 200, 120, 1280, 800)).toEqual({ x: 978, y: 672 });
    // sát mép trên → đẩy xuống
    expect(cardPosition(100, 10, 200, 120, 1280, 800).y).toBe(8);
    const p = cardPosition(5, 5, 400, 300, 390, 280);
    expect(p.x).toBeGreaterThanOrEqual(8);
    expect(p.y).toBeGreaterThanOrEqual(8);
  });
});

describe('trỏ vào bản đồ truyền tống (R-BANDO-7)', () => {
  const info = sceneHighlights(
    { npcs: [{ id: 'tieu-mac' }, { id: 'khong-co' }], buildings: [{ title: 'Trà lâu' }, { title: 'Thư viện' }], site: { areas: [{ name: 'Quảng Trường' }] } },
    npcDisplayName,
  );

  it('R-BANDO-7: nội dung nơi — NPC có tên thoại + nhà; không nhà thì tên khu', () => {
    expect(info).toEqual({ npcs: ['Tiểu Mặc'], places: ['Trà lâu', 'Thư viện'] });
    expect(sceneHighlights({ npcs: [], buildings: [], site: { areas: [{ name: 'Bãi giữa' }] } }, npcDisplayName).places).toEqual(['Bãi giữa']);
  });

  it('R-BANDO-7: gợi ý theo trạng thái — đi được "Nhấp để đi tới", đang ở "Bạn đang ở đây", chưa có cảnh "Sắp mở" không dòng', () => {
    expect(placeCard('Khởi Nguyên Trấn', 'mo', info)).toEqual({
      title: 'Khởi Nguyên Trấn',
      lines: [
        { kind: 'npc', text: 'Tiểu Mặc' },
        { kind: 'noi', text: 'Trà lâu' },
        { kind: 'noi', text: 'Thư viện' },
      ],
      hint: 'Nhấp để đi tới',
    });
    expect(placeCard('Khởi Nguyên Trấn', 'mo', info, false).hint).toBe('Chạm để đi tới');
    expect(placeCard('Khởi Nguyên Trấn', 'oDay', info).hint).toBe('Bạn đang ở đây');
    expect(placeCard('Rừng Nấm Tiên', 'sapMo', null)).toEqual({ title: 'Rừng Nấm Tiên', lines: [], hint: 'Sắp mở' });
  });
});

describe('nhãn tên viên + dải viền khi trỏ (R-BANDO-6/7, V-241)', () => {
  it('nhãn dưới con trỏ, lệch về phía không có thẻ, không tràn màn', () => {
    expect(pillPosition(500, 300, 120, 30, 1280, 800, false)).toEqual({ x: 394, y: 322 });
    expect(pillPosition(500, 300, 120, 30, 1280, 800, true)).toEqual({ x: 486, y: 322 });
    expect(pillPosition(500, 790, 120, 30, 1280, 800, false).y).toBe(738);
    expect(pillPosition(20, 300, 120, 30, 1280, 800, false).x).toBe(8);
  });
  it('dải viền: ngoài cùng cam đỏ #F07A0D rộng 2×band, hẹp dần vào vàng; vệt trong mờ', () => {
    const s = hoverBandStrokes(10);
    const out = s.filter((x) => !x.inside);
    expect(out[0]).toEqual({ w: 20, color: 'rgba(240,122,13,1.00)', inside: false });
    for (let i = 1; i < out.length; i++) expect(out[i].w).toBeLessThan(out[i - 1].w);
    expect(out[out.length - 1].color).toBe('rgba(245,249,36,0.55)');
    expect(s.filter((x) => x.inside).every((x) => x.w < 20)).toBe(true);
  });
});
