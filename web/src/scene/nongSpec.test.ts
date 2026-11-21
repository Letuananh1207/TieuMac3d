import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkFarm, DEFAULT_FARM, farmKeepOut, pondAt, pondSeats, signFacing } from './nongSpec';
import { resolveSceneSpec } from './specCheck';

const nongTrai = resolveSceneSpec(JSON.parse(readFileSync(new URL('../../../design/scene/nong-trai.json', import.meta.url), 'utf8')));
const nhaTa = resolveSceneSpec(JSON.parse(readFileSync(new URL('../../../design/scene/nha-ta.json', import.meta.url), 'utf8')));

describe('nông trại đặt sẵn (R-NONG-1)', () => {
  it('R-NONG-1: nông trại là cảnh riêng (V-137) — bật đủ công trình đúng chỗ đã chốt, đặc tả không lỗi; Nhà của ta không còn công trình', () => {
    const f = nongTrai.spec.farm;
    expect(nongTrai.problems).toEqual([]);
    expect(f.enabled).toBe(true);
    // V-128 bố cục đảo nông trại, V-137 dời về quanh gốc (−37,5; +3), V-139 bỏ giàn bầu bí; V-150: chuồng gà + chuồng bò thành
    // một dãy chăn nuôi cuối lối (phía đông), cửa / máng quay về chỗ xuất hiện (−17,6; −1,5 — trên Bến mây); ao riêng phía nam lối
    expect([f.coop.x, f.coop.z, f.pond.x, f.pond.z, f.cowPen.x, f.cowPen.z]).toEqual([5, -6.5, -4, 6.5, 5, 2.05]);
    const [island] = nongTrai.spec.terrain.edge.islands.length ? nongTrai.spec.terrain.edge.islands : [{ x: 0, z: 0, r: nongTrai.spec.terrain.edge.radius }];
    for (const [x, z] of [[f.coop.x, f.coop.z], [f.pond.x, f.pond.z], [f.cowPen.x, f.cowPen.z]]) {
      expect(Math.hypot(x - island.x, z - island.z)).toBeLessThan(island.r - 6);
    }
    const [sx, sz] = nongTrai.spec.player.start;
    // dãy chuồng: cùng hàng (cùng x), sân gà phía bắc, chuồng bò phía nam, cách nhau một lối nhỏ 1,5–2 m
    expect(f.coop.x).toBe(f.cowPen.x);
    const alley = f.cowPen.z - f.cowPen.d / 2 - (f.coop.z + f.coop.d / 2);
    expect(alley).toBeGreaterThanOrEqual(1.5);
    expect(alley).toBeLessThanOrEqual(2);
    expect(f.coop.z).toBeLessThan(sz - 4); // gà bên trái lối chính, bò bên phải — dãy chắn cuối lối
    expect(f.cowPen.z).toBeGreaterThan(sz);
    expect(f.pond.z).toBeGreaterThan(sz + 6); // ao bên phải (nam) lối chính, phía tây dãy chuồng
    expect(f.pond.x + f.pond.r).toBeLessThan(f.cowPen.x - f.cowPen.w / 2 - 1);
    // lối vào quay về chỗ xuất hiện (tây): máng cỏ chuồng bò ở rào tây (rotY 0), cửa rào sân gà tây (model xoay 270°)
    expect(f.cowPen.rotY).toBe(0);
    expect(f.coop.model!.rotY).toBe(270);
    expect(f.cowPen.x - sx).toBeGreaterThan(10);
    // ba khu tách bạch: vùng cấm chuồng gà không chạm ao / chuồng bò; mép nước cách rào chuồng bò ≥ 1 m
    const [coop, pond, pen] = farmKeepOut(f);
    for (const o of [pond, pen]) {
      const gap = Math.max(o.from[0] - coop.to[0], coop.from[0] - o.to[0], o.from[1] - coop.to[1], coop.from[1] - o.to[1]);
      expect(gap, o.label).toBeGreaterThan(0.5);
    }
    const [hw, hd] = [f.cowPen.w / 2, f.cowPen.d / 2];
    const dx = Math.max(Math.abs(f.pond.x - f.cowPen.x) - hw, 0);
    const dz = Math.max(Math.abs(f.pond.z - f.cowPen.z) - hd, 0);
    expect(Math.hypot(dx, dz) - f.pond.r).toBeGreaterThan(1);
    expect(f.trellis ?? null).toBeNull(); // V-139: giàn bầu bí đã xoá
    expect(nhaTa.spec.farm.enabled).toBe(false);
  });

  it('R-NONG-1: ao không bến, 3–4 chỗ ngồi câu dọc bờ tây bắc phía người tới (V-123, V-172) — đệm trên bờ, phao trên mặt nước; model chỉ thay vòng đá', () => {
    const p = nongTrai.spec.farm.pond;
    expect(p.pier).toBe(false);
    expect(p.model.rimOnly).toBe(true);
    const seats = pondSeats(p);
    expect(seats.length).toBeGreaterThanOrEqual(3);
    expect(seats.length).toBeLessThanOrEqual(4);
    for (const s of seats) {
      expect(s.x).toBeLessThan(p.x - 1); // V-172: bờ tây bắc — phía người vừa tới từ Bến mây
      expect(s.z).toBeLessThanOrEqual(p.z + 0.01);
      expect(Math.hypot(s.x - p.x, s.z - p.z) - p.seatSize).toBeGreaterThan(p.r); // đệm trên bờ
      expect(Math.hypot(s.fx - p.x, s.fz - p.z)).toBeLessThan(p.r - 0.6); // phao trên mặt nước
    }
    expect(p.sign?.text).toBe('Ao cá'); // biển gỗ tiếng Việt (R-HUD-4)
    // V-172: biển bên phải cụm đệm nhìn từ chỗ xuất hiện, mặt chữ quay về người tới; nhánh lối xuống ao không bị đệm chắn; cây không che biển
    const [px, pz] = nongTrai.spec.player.start;
    const cx = seats.reduce((a, q) => a + q.x, 0) / seats.length;
    const cz = seats.reduce((a, q) => a + q.z, 0) / seats.length;
    const [sx, sz] = pondAt(p, p.sign!.angle, p.sign!.dist);
    const [fx, fz] = [cx - px, cz - pz];
    expect((sx - cx) * -fz + (sz - cz) * fx).toBeGreaterThan(0); // bên phải (x đông, z nam: phải của (fx, fz) = (−fz, fx))
    const fa = (signFacing(p.sign!) * Math.PI) / 180;
    const to = Math.hypot(px - sx, pz - sz);
    expect((Math.cos(fa) * (px - sx) + Math.sin(fa) * (pz - sz)) / to).toBeGreaterThan(0.5);
    const branch = nongTrai.spec.paths.find((q) => q.from[0] === q.to[0] && Math.abs(q.from[0] - p.x) < 0.01)!;
    for (const q of seats) expect(Math.abs(q.x - branch.from[0]) - branch.width / 2 - p.seatSize > 0.5 || q.z > Math.max(branch.from[1], branch.to[1]) + 0.5).toBe(true);
    for (const g of nongTrai.spec.trees.groves) {
      const t = Math.max(0, Math.min(1, ((g.x - px) * (sx - px) + (g.z - pz) * (sz - pz)) / to ** 2));
      expect(Math.hypot(g.x - px - t * (sx - px), g.z - pz - t * (sz - pz))).toBeGreaterThan(1.5);
    }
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
  it('R-NONG-14 (V-166): thùng thức ăn nằm ngang trên cỏ cạnh gốc cây tùng, ngoài lối đất, cách rào ≥ 0,6 m', () => {
    const f = nongTrai.spec.farm;
    const fd = f.feeder!;
    expect(fd).toMatchObject({ x: -1.2, z: -9, rotY: 0 });
    expect(fd.w).toBeGreaterThan(fd.d);
    const tung = { x: 0, z: -11 }; // cây tùng bên trái (trees.groves)
    expect(Math.hypot(fd.x - tung.x, fd.z - tung.z)).toBeGreaterThanOrEqual(0.8 + fd.w / 2);
    // lối dọc x 0,1…1,7 dừng ở z −7,3; lối chính z −2,4…−0,6 — thùng cách xa cả hai
    expect(0.1 - (fd.x + fd.w / 2)).toBeGreaterThanOrEqual(0.5);
    expect(-7.3 - (fd.z + fd.d / 2)).toBeGreaterThanOrEqual(1);
    // gần rào hơn 0,6 m → báo lỗi
    expect(checkFarm({ ...f, feeder: { ...fd, x: f.coop.x - f.coop.w / 2 - 0.3 + fd.w / 2, z: f.coop.z + f.coop.d / 2 + 0.2 + fd.d / 2 } }).join()).toContain('0,6 m');
  });
});
