import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkFarm, DEFAULT_FARM, farmHasPens, farmHasPond, farmKeepOut, pondAt, pondSeats, signFacing } from './nongSpec';
import { resolveSceneSpec } from './specCheck';
import { pierRect } from './langQueSpec';

const nhaTa = resolveSceneSpec(JSON.parse(readFileSync(new URL('../../../design/scene/nha-ta.json', import.meta.url), 'utf8')));
const langQue = resolveSceneSpec(JSON.parse(readFileSync(new URL('../../../design/scene/lang-que.json', import.meta.url), 'utf8')));

describe('nông trại đặt sẵn (R-NONG-1)', () => {
  it('R-NONG-1, R-LANG-2 (V-335): nông trại gộp vào khu nhà — chuồng gà, chuồng bò, thùng thức ăn ở khu chuồng phía đông sân (cùng cảnh `nha-ta`), không ao; đặc tả không lỗi', () => {
    const f = nhaTa.spec.farm;
    expect(nhaTa.problems).toEqual([]);
    expect(f).toMatchObject({ enabled: true, khu: 'chuong' });
    expect(farmHasPens(f)).toBe(true);
    expect(farmHasPond(f)).toBe(false); // ao chuyển ra ao làng (R-LANG-11)
    // V-150 dãy chăn nuôi giữ nguyên bố cục, cả khối dời (+25; −3,5) qua cổng tre tường đông
    expect([f.coop.x, f.coop.z, f.cowPen.x, f.cowPen.z]).toEqual([30, -10, 30, -1.45]);
    const farmIsland = nhaTa.spec.terrain.edge.islands.find((i) => i.to && i.to[0] > 20)!;
    for (const [x, z] of [[f.coop.x, f.coop.z], [f.cowPen.x, f.cowPen.z]]) {
      const t = Math.max(farmIsland.x, Math.min(farmIsland.to![0], x));
      expect(Math.hypot(x - t, z - farmIsland.z)).toBeLessThan(farmIsland.r - 4);
    }
    // chỗ tới khu chuồng (đường cũ `nong-trai`): ngay trong cổng tre tường đông, nhìn đông vào dãy chuồng
    const [sx, sz] = f.arrive!.at;
    expect(f.arrive).toEqual({ at: [14.4, -5], rotY: 90 });
    expect(f.zone).toEqual({ from: [11.5, -17], to: [42, 10] });
    // dãy chuồng: cùng hàng (cùng x), sân gà phía bắc, chuồng bò phía nam, cách nhau một lối nhỏ 1,5–2 m
    expect(f.coop.x).toBe(f.cowPen.x);
    const alley = f.cowPen.z - f.cowPen.d / 2 - (f.coop.z + f.coop.d / 2);
    expect(alley).toBeGreaterThanOrEqual(1.5);
    expect(alley).toBeLessThanOrEqual(2);
    expect(f.coop.z).toBeLessThan(sz - 4); // gà bên trái lối, bò bên phải — dãy chắn cuối lối
    expect(f.cowPen.z).toBeGreaterThan(sz);
    // lối vào quay về chỗ tới (tây): máng cỏ chuồng bò ở rào tây (rotY 0), cửa rào sân gà tây (model xoay 270°)
    expect(f.cowPen.rotY).toBe(0);
    expect(f.coop.model!.rotY).toBe(270);
    expect(f.cowPen.x - sx).toBeGreaterThan(10);
    // hai khu tách bạch: vùng cấm chuồng gà không chạm chuồng bò; không còn vùng "Ao cá"
    const keep = farmKeepOut(f);
    expect(keep.map((k) => k.label)).toEqual(['Chuồng gà', 'Chuồng bò']);
    const [coop, pen] = keep;
    expect(Math.max(pen.from[0] - coop.to[0], coop.from[0] - pen.to[0], pen.from[1] - coop.to[1], coop.from[1] - pen.to[1])).toBeGreaterThan(0.5);
    expect(f.trellis ?? null).toBeNull(); // V-139: giàn bầu bí đã xoá
  });

  it('R-LANG-11 (V-335): ao làng — chỗ câu duy nhất: một đệm ngồi câu trên đầu cầu ván câu, phao trên mặt ao làng, biển "Ao cá" trên bờ; không chuồng', () => {
    const f = langQue.spec.farm;
    expect(langQue.problems).toEqual([]);
    expect(f).toMatchObject({ enabled: true, khu: 'ao' });
    expect(farmHasPens(f)).toBe(false);
    expect(farmHasPond(f)).toBe(true);
    const p = f.pond;
    const seats = pondSeats(p);
    expect(seats).toHaveLength(1);
    const [pier] = langQue.spec.langQue.piers;
    const deck = pierRect(pier);
    const [s] = seats;
    // đệm nằm trọn trên mặt cầu ván, gần đầu cầu (ngoài mặt nước)
    expect(s.x - p.seatSize).toBeGreaterThanOrEqual(deck.minX);
    expect(s.x + p.seatSize).toBeLessThanOrEqual(deck.maxX);
    expect(s.z + p.seatSize).toBeLessThanOrEqual(deck.maxZ);
    expect(deck.maxZ - s.z).toBeLessThan(1);
    // phao trên mặt ao làng (trong khung nước, cách bờ ≥ 1 m)
    const [w] = langQue.spec.water;
    expect(Math.abs(s.fx - w.x)).toBeLessThan(w.w! / 2 - 1);
    expect(Math.abs(s.fz - w.z)).toBeLessThan(w.d! / 2 - 1);
    expect(s.fz).toBeGreaterThan(deck.maxZ); // thả ra trước đầu cầu
    // biển tiếng Việt (R-HUD-4) trên bờ (ngoài mặt nước), mặt chữ quay về phía lối tới (đông bắc)
    expect(p.sign?.text).toBe('Ao cá');
    const [bx, bz] = pondAt(p, p.sign!.angle, p.sign!.dist);
    expect(bz).toBeLessThan(w.z - w.d! / 2 - 0.5);
    const fa = (signFacing(p.sign!) * Math.PI) / 180;
    expect(Math.cos(fa)).toBeGreaterThan(0);
    expect(Math.sin(fa)).toBeLessThan(0);
    expect(Math.hypot(bx - pier.x, bz - pier.z)).toBeLessThan(3); // biển cạnh chân cầu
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

  it('R-NHA-7 (V-335): khu chuồng nằm ngoài vùng đặt đồ trang trí của sân (tường đông) — trang trí chỉ ở sân nhà + gian trong; ao làng không có vùng đặt', () => {
    const xs = nhaTa.spec.decorArea!.bounds.map(([x]) => x);
    for (const k of farmKeepOut(nhaTa.spec.farm)) expect(k.from[0]).toBeGreaterThan(Math.max(...xs));
    expect(langQue.spec.decorArea).toBeFalsy();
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
    const f = nhaTa.spec.farm;
    const fd = f.feeder!;
    expect(fd).toMatchObject({ x: 23.8, z: -12.5, rotY: 0 }); // V-335: dời (+25; −3,5) cùng dãy chuồng
    expect(fd.w).toBeGreaterThan(fd.d);
    const tung = nhaTa.spec.trees.groves.find((g) => g.kind === 'tung' && g.x > 20)!; // cây tùng bên trái
    expect([tung.x, tung.z]).toEqual([25, -14.5]);
    expect(Math.hypot(fd.x - tung.x, fd.z - tung.z)).toBeGreaterThanOrEqual(0.8 + fd.w / 2);
    // lối dọc x 25,1…26,7 dừng ở z −10,8; lối chính z −5,9…−4,1 — thùng cách xa cả hai
    expect(25.1 - (fd.x + fd.w / 2)).toBeGreaterThanOrEqual(0.5);
    expect(-10.8 - (fd.z + fd.d / 2)).toBeGreaterThanOrEqual(1);
    // gần rào hơn 0,6 m → báo lỗi
    expect(checkFarm({ ...f, feeder: { ...fd, x: f.coop.x - f.coop.w / 2 - 0.3 + fd.w / 2, z: f.coop.z + f.coop.d / 2 + 0.2 + fd.d / 2 } }).join()).toContain('0,6 m');
  });
});

describe('bản lưu nông trại qua V-335 (R-LANG-2, R-LANG-11)', () => {
  // bản lưu các đời: trước L-32 (không dấu `that`), V-145 (`gaFed`), V-195 (Kho `ca-giong`), bản mới (V-196 thú, cấm câu)
  const SAVES: Record<string, unknown> = {
    'trước L-32': { ga: ['trang', 'nau', 'trang'], bo: 1, fishDay: 3, kho: { trung: 4 } },
    'V-145': { ga: ['trang', 'nau'], bo: 2, gaFed: 1, boFed: 1, that: true, kho: { sua: 2 } },
    'V-195': { ga: ['nau'], bo: 1, that: true, kho: { 'ca-giong': 2 }, pond: [{ k: 'ca-diec', t: 1 }, { k: 'ca-chep', t: 1 }, { k: 'ca-diec', t: 1 }] },
    mới: {
      ga: ['trang', 'trang', 'nau', 'nau', 'trang'], bo: 2, that: true, at: 1,
      thu: { vit: [{ no: 1, p: 0 }], tho: [{ no: 1, p: 0 }, { no: 1, p: 0 }] },
      pond: [{ k: 'ca-vang', t: 1 }, { k: 'ca-diec', t: 1 }], camCau: true, thung: { thoc: 3, 'co-kho': 2 }, kho: { 'ca-diec': 1, trung: 2 },
    },
  };

  it('R-LANG-2, R-LANG-11 (V-335): dữ liệu nông trại không phụ thuộc cảnh — đọc lại y như trước gộp (đủ con, ao, kho, thùng, cấm câu); khu nhà có chỗ cho mọi con, ao làng có chỗ câu', async () => {
    const { parseNong, GA_MAX, BO_MAX } = await import('../zones/nong');
    for (const [name, raw] of Object.entries(SAVES)) {
      const before = parseNong(raw);
      const after = parseNong(JSON.parse(JSON.stringify(before))); // lưu lại một vòng sau khi vào cảnh mới
      expect(after, name).toEqual(before);
      expect(after.ga.length, name).toBeLessThanOrEqual(GA_MAX);
      expect(after.bo, name).toBeLessThanOrEqual(BO_MAX);
    }
    const moi = parseNong(SAVES.mới);
    expect([moi.ga.length, moi.bo, moi.pond?.length, moi.camCau, moi.thung]).toEqual([5, 2, 2, true, { thoc: 3, 'co-kho': 2 }]);
    // khu nhà: sân gà + chuồng bò + thùng (đủ chỗ cho GA_MAX gà, BO_MAX bò); làng: ao + đệm câu
    const f = nhaTa.spec.farm;
    expect([farmHasPens(f), farmHasPond(f), !!f.feeder]).toEqual([true, false, true]);
    const a = langQue.spec.farm;
    expect([farmHasPens(a), farmHasPond(a)]).toEqual([false, true]);
    expect(pondSeats(a.pond).length).toBeGreaterThanOrEqual(1);
  });
});
