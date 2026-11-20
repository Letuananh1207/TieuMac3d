import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkFarm, DEFAULT_FARM, farmKeepOut, pondSeats } from './nongSpec';
import { resolveSceneSpec } from './specCheck';

const nongTrai = resolveSceneSpec(JSON.parse(readFileSync(new URL('../../../design/scene/nong-trai.json', import.meta.url), 'utf8')));
const nhaTa = resolveSceneSpec(JSON.parse(readFileSync(new URL('../../../design/scene/nha-ta.json', import.meta.url), 'utf8')));

describe('nông trại đặt sẵn (R-NONG-1)', () => {
  it('R-NONG-1: nông trại là cảnh riêng (V-137) — bật đủ công trình đúng chỗ đã chốt, đặc tả không lỗi; Nhà của ta không còn công trình', () => {
    const f = nongTrai.spec.farm;
    expect(nongTrai.problems).toEqual([]);
    expect(f.enabled).toBe(true);
    // V-128 bố cục đảo nông trại, V-137 dời về quanh gốc (−37,5; +3): gà tây bắc, bò đông bắc, ao nam, V-139 bỏ giàn bầu bí
    expect([f.coop.x, f.coop.z, f.pond.x, f.pond.z, f.cowPen.x, f.cowPen.z]).toEqual([-5, -7.5, -1, 6, 6.5, -5]);
    const [island] = nongTrai.spec.terrain.edge.islands.length ? nongTrai.spec.terrain.edge.islands : [{ x: 0, z: 0, r: nongTrai.spec.terrain.edge.radius }];
    for (const [x, z] of [[f.coop.x, f.coop.z], [f.pond.x, f.pond.z], [f.cowPen.x, f.cowPen.z]]) {
      expect(Math.hypot(x - island.x, z - island.z)).toBeLessThan(island.r - 6);
    }
    expect(f.coop.z).toBeLessThan(f.pond.z - 8); // chuồng gà phía bắc ao
    expect(f.cowPen.z).toBeLessThan(f.pond.z - 8); // chuồng bò phía bắc ao
    expect(f.cowPen.x).toBeGreaterThan(f.coop.x + 8); // bò phía đông gà
    expect(f.cowPen.rotY).toBe(90); // máng cỏ + lối vào quay về nam
    expect(f.trellis ?? null).toBeNull(); // V-139: giàn bầu bí đã xoá
    expect(nhaTa.spec.farm.enabled).toBe(false);
  });

  it('R-NONG-1: ao không bến, 3–4 chỗ ngồi câu dọc bờ tây (V-123) — đệm trên bờ, phao trên mặt nước; model chỉ thay vòng đá', () => {
    const p = nongTrai.spec.farm.pond;
    expect(p.pier).toBe(false);
    expect(p.model.rimOnly).toBe(true);
    const seats = pondSeats(p);
    expect(seats.length).toBeGreaterThanOrEqual(3);
    expect(seats.length).toBeLessThanOrEqual(4);
    for (const s of seats) {
      expect(s.x).toBeLessThan(p.x - 3); // bờ tây — phía người chơi đi tới từ lối trục
      expect(Math.hypot(s.x - p.x, s.z - p.z) - p.seatSize).toBeGreaterThan(p.r); // đệm trên bờ
      expect(Math.hypot(s.fx - p.x, s.fz - p.z)).toBeLessThan(p.r - 0.6); // phao trên mặt nước
    }
    expect(p.sign?.text).toBe('Ao cá'); // biển gỗ tiếng Việt (R-HUD-4)
    // cảnh cũ: có bến, không đệm, không biển; model thay cả đá + bến
    expect([DEFAULT_FARM.pond.pier, DEFAULT_FARM.pond.seats.length, DEFAULT_FARM.pond.sign, DEFAULT_FARM.pond.model.rimOnly]).toEqual([true, 0, null, false]);
  });

  it('R-NONG-1: kiểm đặc tả chỗ ngồi câu — không bến mà không đệm, đệm dưới nước, phao trên bờ, biển không chữ → báo lỗi', () => {
    const on = { ...DEFAULT_FARM, enabled: true };
    const noPier = { ...on.pond, pier: false };
    expect(checkFarm({ ...on, pond: noPier }).join()).toContain('chỗ ngồi câu');
    const seated = { ...noPier, seats: [{ angle: 180 }], seatDist: 4.4, seatCast: 2.2 };
    expect(checkFarm({ ...on, pond: seated })).toEqual([]);
    expect(checkFarm({ ...on, pond: { ...seated, seatDist: 3.6 } }).join()).toContain('seatDist');
    expect(checkFarm({ ...on, pond: { ...seated, seatCast: 0.5 } }).join()).toContain('seatCast');
    expect(checkFarm({ ...on, pond: { ...seated, sign: { angle: 150, dist: 4.6, text: ' ' } } }).join()).toContain('sign.text');
  });

  it('R-NHA-7 (V-137): nông trại không có vùng đặt đồ trang trí — trang trí chỉ ở sân nhà + gian trong', () => {
    expect(nongTrai.spec.decorArea).toBeFalsy();
    expect(farmKeepOut(nhaTa.spec.farm)).toEqual([]);
  });

  it('R-NONG-1: cảnh khác tắt nông trại; giàn (nếu có) thấp / cột trên lối → báo lỗi; mặc định không giàn', () => {
    expect(resolveSceneSpec({}).spec.farm.enabled).toBe(false);
    const on = { ...DEFAULT_FARM, enabled: true };
    expect(checkFarm(on)).toEqual([]);
    expect(on.trellis ?? null).toBeNull();
    const gian = { x: 0, z0: 8, z1: 11, half: 1.8, height: 2.9 };
    expect(checkFarm({ ...on, trellis: gian })).toEqual([]);
    expect(checkFarm({ ...on, trellis: { ...gian, height: 2.2 } }).join()).toContain('2,6');
    expect(checkFarm({ ...on, trellis: { ...gian, half: 1.2 } }).join()).toContain('ngoài lối');
  });
});
