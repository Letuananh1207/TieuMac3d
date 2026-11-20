import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkFarm, DEFAULT_FARM, farmKeepOut, pondSeats } from './nongSpec';
import { resolveSceneSpec } from './specCheck';

const nhaTa = resolveSceneSpec(JSON.parse(readFileSync(new URL('../../../design/scene/nha-ta.json', import.meta.url), 'utf8')));

describe('nông trại đặt sẵn (R-NONG-1)', () => {
  it('R-NONG-1: Nhà của ta bật nông trại đúng chỗ đã chốt, đặc tả không lỗi', () => {
    const f = nhaTa.spec.farm;
    expect(nhaTa.problems).toEqual([]);
    expect(f.enabled).toBe(true);
    // V-128: chuồng gà, ao cá, chuồng bò sang đảo nông trại phía đông (tâm (37,5; −3), r 15,5): gà tây bắc, bò đông bắc, ao nam
    expect([f.coop.x, f.coop.z, f.pond.x, f.pond.z, f.cowPen.x, f.cowPen.z]).toEqual([32.5, -10.5, 36.5, 3, 44, -8]);
    const farmIsland = nhaTa.spec.terrain.edge.islands[2];
    for (const [x, z] of [[f.coop.x, f.coop.z], [f.pond.x, f.pond.z], [f.cowPen.x, f.cowPen.z]]) {
      expect(Math.hypot(x - farmIsland.x, z - farmIsland.z)).toBeLessThan(farmIsland.r - 6);
    }
    expect(f.coop.z).toBeLessThan(f.pond.z - 8); // chuồng gà phía bắc ao
    expect(f.cowPen.z).toBeLessThan(f.pond.z - 8); // chuồng bò phía bắc ao
    expect(f.cowPen.x).toBeGreaterThan(f.coop.x + 8); // bò phía đông gà
    expect(f.cowPen.rotY).toBe(90); // máng cỏ + lối vào quay về nam, phía chỗ xuất hiện (0; 6,5)
    expect([f.trellis.x, f.trellis.z0, f.trellis.z1, f.trellis.half]).toEqual([0, 8, 11, 1.8]); // giàn bầu bí ở lại đảo nhà
    expect(f.trellis.height).toBeGreaterThanOrEqual(2.6);
  });

  it('R-NONG-1: ao không bến, 3–4 chỗ ngồi câu dọc bờ tây (V-123) — đệm trên bờ, phao trên mặt nước; model chỉ thay vòng đá', () => {
    const p = nhaTa.spec.farm.pond;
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

  it('R-NHA-7: vùng cấm đặt đồ của Nhà của ta phủ cả 4 công trình (nhãn đúng lý do)', () => {
    const keep = nhaTa.spec.decorArea!.keepOut;
    for (const k of farmKeepOut(nhaTa.spec.farm)) {
      const hit = keep.find((x) => x.label === k.label);
      expect(hit, k.label).toBeDefined();
      expect(hit!.from[0]).toBeLessThanOrEqual(k.from[0] + 1e-9);
      expect(hit!.from[1]).toBeLessThanOrEqual(k.from[1] + 1e-9);
      expect(hit!.to[0]).toBeGreaterThanOrEqual(k.to[0] - 1e-9);
      expect(hit!.to[1]).toBeGreaterThanOrEqual(k.to[1] - 1e-9);
    }
  });

  it('R-NONG-1: cảnh khác tắt nông trại; giàn thấp / cột trên lối → báo lỗi', () => {
    expect(resolveSceneSpec({}).spec.farm.enabled).toBe(false);
    const on = { ...DEFAULT_FARM, enabled: true };
    expect(checkFarm(on)).toEqual([]);
    expect(checkFarm({ ...on, trellis: { ...on.trellis, height: 2.2 } }).join()).toContain('2,6');
    expect(checkFarm({ ...on, trellis: { ...on.trellis, half: 1.2 } }).join()).toContain('ngoài lối');
  });
});
