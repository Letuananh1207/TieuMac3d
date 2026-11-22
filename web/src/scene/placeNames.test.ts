import { describe, expect, it } from 'vitest';
import { checkPlaceNames, checkPortalLabels, HOME_FARM, HOME_INSIDE, isDoorPair, isHomeScene, mapPlaceId, parentPlace, TO_SU_INSIDE } from './placeNames';

const places = [
  { id: 'van-uyen', ten: 'Khởi Nguyên Trấn' },
  { id: 'rung-truc', ten: 'Thung Trúc Gió Hát' },
];

describe('tên nơi: đặc tả cảnh khớp bản đồ (R-HANH-1, V-50)', () => {
  it('R-HANH-1: site.name trùng ten cùng mã → không lỗi; tông môn đọc là van-uyen; cảnh không có trên bản đồ bỏ qua', () => {
    const scenes = new Map([
      ['tong-mon', 'Khởi Nguyên Trấn'],
      ['rung-truc', 'Thung Trúc Gió Hát'],
      ['thu-nghiem', 'Tên gì cũng được'],
    ]);
    expect(checkPlaceNames(scenes, places)).toEqual([]);
    expect(mapPlaceId('tong-mon')).toBe('van-uyen');
  });

  it('R-HANH-1: đặc tả lệch tên bản đồ → báo lỗi', () => {
    const errs = checkPlaceNames(new Map([['rung-truc', 'Rừng trúc']]), places);
    expect(errs).toHaveLength(1);
    expect(errs[0]).toContain('rung-truc');
  });

  it('R-HUD-4: tên nơi quá dài hoặc có chữ Hán → báo lỗi', () => {
    expect(checkPlaceNames(new Map(), [{ id: 'a', ten: 'Một Cái Tên Dài Quá Mức Cho Phép' }])).toHaveLength(1);
    expect(checkPlaceNames(new Map(), [{ id: 'b', ten: 'Rừng 竹' }])).toHaveLength(1);
  });
});

describe('nhãn vòng sáng cổng đi bộ = tên nơi đến (R-HANH-4, V-59)', () => {
  const map = [...places, { id: 'nha-ta', ten: 'Nhà của ta' }];
  it('R-HANH-4: nhãn trùng ten của nơi đến (trấn đọc là van-uyen); cổng về Nhà của ta ghi "Về nhà"; cổng không nhãn bỏ qua', () => {
    const portals = new Map([
      ['tong-mon', [{ scene: 'rung-truc', label: 'Thung Trúc Gió Hát' }, { scene: 'nha-ta', label: 'Về nhà' }]],
      ['rung-truc', [{ scene: 'tong-mon', label: 'Khởi Nguyên Trấn' }, { scene: 'thu-nghiem' }]],
    ]);
    expect(checkPortalLabels(portals, map)).toEqual([]);
  });

  it('R-HANH-4: nhãn lệch tên bản đồ → báo lỗi', () => {
    const errs = checkPortalLabels(new Map([['tong-mon', [{ scene: 'rung-truc', label: 'Rừng trúc' }]]]), map);
    expect(errs).toHaveLength(1);
    expect(errs[0]).toContain('Thung Trúc Gió Hát');
  });
});

describe('Nhà của ta: sân + gian trong + nông trại là một nơi (V-68, V-137)', () => {
  it('R-HANH-7: sân (nha-ta), gian trong (nha-ta-trong), nông trại (nong-trai) đều là "đang ở Nhà của ta"; nơi khác không', () => {
    expect([HOME_FARM, isHomeScene(HOME_FARM)]).toEqual(['nong-trai', true]);
    expect([isHomeScene('nha-ta'), isHomeScene(HOME_INSIDE), isHomeScene('tong-mon'), isHomeScene(null)]).toEqual([true, true, false, false]);
  });

  it('R-HANH-4: cửa nhà chính ↔ gian trong ghi nhãn cửa ("Vào nhà" / "Ra sân") — không bắt bằng tên nơi', () => {
    const portals = new Map([
      ['nha-ta', [{ scene: HOME_INSIDE, label: 'Vào nhà' }]],
      [HOME_INSIDE, [{ scene: 'nha-ta', label: 'Ra sân' }]],
    ]);
    expect(checkPortalLabels(portals, [{ id: 'nha-ta', ten: 'Nhà của ta' }])).toEqual([]);
  });
});

describe('cảnh trong một nhà → nơi cha (V-68, V-257)', () => {
  it('R-HANH-6: gian trong / nông trại → Nhà của ta, Tổ Sư Đường → Khởi Nguyên Trấn ("Bạn đang ở đây"); nơi khác giữ nguyên', () => {
    expect([parentPlace(HOME_INSIDE), parentPlace(HOME_FARM), parentPlace(TO_SU_INSIDE), parentPlace('rung-truc'), parentPlace('tong-mon')]).toEqual(['nha-ta', 'nha-ta', 'tong-mon', 'rung-truc', 'tong-mon']);
    expect(isHomeScene(TO_SU_INSIDE)).toBe(false); // Về nhà vẫn đi được (R-HANH-7)
    expect([isDoorPair('tong-mon', TO_SU_INSIDE), isDoorPair(TO_SU_INSIDE, 'tong-mon'), isDoorPair('tong-mon', 'rung-truc')]).toEqual([true, true, false]);
  });

  it('R-HANH-4: cửa Tổ Sư Đường ghi nhãn cửa ("Tổ Sư Đường" / "Ra ngoài") — không bắt bằng tên nơi; site.name cảnh trong = tên nơi cha', () => {
    const map = [{ id: 'van-uyen', ten: 'Khởi Nguyên Trấn' }];
    const portals = new Map([
      ['tong-mon', [{ scene: TO_SU_INSIDE, label: 'Tổ Sư Đường' }]],
      [TO_SU_INSIDE, [{ scene: 'tong-mon', label: 'Ra ngoài' }]],
    ]);
    expect(checkPortalLabels(portals, map)).toEqual([]);
    expect(checkPlaceNames(new Map([[TO_SU_INSIDE, 'Khởi Nguyên Trấn']]), map)).toEqual([]);
    expect(checkPlaceNames(new Map([[TO_SU_INSIDE, 'Tổ Sư Đường']]), map)).toHaveLength(1);
  });
});
