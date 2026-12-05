import { describe, expect, it } from 'vitest';
import { canStep } from './player/controller';
import { loadScene } from './scene/loadSpec';
import { buildHeightfield, landExcess } from './scene/terrainHeight';
import type { Ground } from './collision/ground';
import { GIAN_TRONG_DOOR_Z } from './scene/kien_truc/gian_trong';
import type { Box } from './collision/colliders';
import { buildDecorArea } from './scene/decorArea';
import { DECOR_SHAPES } from './scene/decorItems';
import { fenceSegments } from './scene/vuonLayout';
import { gateOpening, plasterWallBoxes } from './scene/kien_truc/tuong';
import { portalContains } from './scene/portals';
import { PORTAL_RING } from './scene/spec';
import * as THREE from 'three';
import { Colliders } from './collision/colliders';
import { addFences } from './scene/lanCan';
import { addProps } from './scene/props';
import { inBag, type PlacedDecor } from './zones/decor';
import { LEGACY_SLOTS, migrateHome } from './zones/decorLegacy';
import { checkSpot, settleScene, type PlaceArea } from './zones/decorPlace';

/**
 * Nhà của ta làm lại (V-48): nhà là đảo nhỏ trên biển mây — đi về mọi hướng đều dừng ở mép vực (R-VA-2), không có
 * cách nào ra ngoài đảo; lối ra duy nhất là vòng sáng "Khởi Nguyên Trấn" cuối Bến mây (R-NHA-5, R-NHA-1).
 * V-128 đảo nhà thu nhỏ; V-137: nông trại thành cảnh riêng `nong-trai` (một đảo), vào bằng vòng sáng "Nông trại" ở cạnh đông sân —
 * bỏ cầu treo + đảo đông. Địa hình (heightfield + `canStep`) — chưa tính lan can / nhà / cây (chặn thêm, không mở thêm lối).
 */
const spec = loadScene('nha-ta').spec;
const hf = buildHeightfield(spec.terrain, spec.paths);
const [home] = spec.terrain.edge.islands;
const [cx, cz, R] = [home.x, home.z, home.r];
const farm = loadScene('nong-trai').spec;
const farmHf = buildHeightfield(farm.terrain, farm.paths);
const toFarm = spec.portals.find((p) => p.scene === 'nong-trai')!;
const ringAt = (p: { area: { from: [number, number]; to: [number, number] } }): [number, number] => [(p.area.from[0] + p.area.to[0]) / 2, (p.area.from[1] + p.area.to[1]) / 2];

/** Đi thẳng từ (x, z) theo (dx, dz) tối đa `dist` m, bước 5 cm, dừng khi không bước được (R-VA-2). */
function walk(x: number, z: number, dx: number, dz: number, dist: number, g: Ground = hf): { x: number; z: number; y: number } {
  const p = { x, z, y: g.heightAt(x, z) };
  for (let s = 0; s < dist / 0.05; s++) {
    const nx = p.x + dx * 0.05;
    const nz = p.z + dz * 0.05;
    if (!canStep(g, p.x, p.z, nx, nz)) break;
    p.x = nx;
    p.z = nz;
    p.y = g.heightAt(nx, nz);
  }
  return p;
}

const DIRS: [number, number][] = [0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
  const r = (a * Math.PI) / 180;
  return [Math.sin(r), -Math.cos(r)];
});

describe('Nhà của ta — phạm vi nhà (V-48)', () => {
  it('R-NHA-5: từ 9 chỗ trên đảo nhà + 4 chỗ trên đảo nông trại (cảnh riêng) đi thẳng 8 hướng 60 m → luôn dừng trên đất (ra ngoài mép < 2 m), không rơi xuống vực', () => {
    const cases: [typeof spec, Ground, [number, number][]][] = [
      [spec, hf, [[0, 6.5], [0, 10], [0, -4], [-11, -4], [11, -4], [-9, 4], [9, 4], [0, 18], [14.4, -5]]],
      [farm, farmHf, [[-17.6, -1.5], [-21, -1.5], [0, -1.5], [8, 6], [0, -11]]],
    ];
    for (const [sc, g, starts] of cases) {
      for (const [sx, sz] of starts) {
        for (const [dx, dz] of DIRS) {
          const p = walk(sx, sz, dx, dz, 60, g);
          expect(landExcess(sc.terrain, p.x, p.z), `từ (${sx}; ${sz}) hướng (${dx.toFixed(2)}; ${dz.toFixed(2)})`).toBeLessThan(2);
          expect(p.y).toBeGreaterThan(-2); // dừng ở mép, không bước xuống vách
        }
      }
    }
  });

  it('R-NHA-5: đảo nhà (V-128; V-177 nới cho tường bao) — địa hình: từ (0; 0) đi thẳng tây → dừng ở mép x ≈ −18,5; đi thẳng bắc sau nhà → qua đồi trúc thấp rồi dừng trước z −24', () => {
    expect(Math.hypot(cx, cz + 3.5) + Math.abs(R - 18.5)).toBeLessThan(0.01); // đảo nhà tâm (0; −3,5) bán kính 18,5
    const west = walk(0, 0, -1, 0, 60);
    expect(west.x).toBeGreaterThan(-21.5);
    expect(west.x).toBeLessThan(-16.5);
    const north = walk(-6, -12, 0, -1, 60); // sau nhà chính, phía tây
    expect(north.z).toBeGreaterThan(-24.5);
    expect(north.z).toBeLessThan(-16.4);
  });

  it('R-NHA-5 (V-177 gia viên mới): tường vôi trắng mái ngói xám sau nhà + hai bên sân (trong đảo, trên nền phẳng), cổng tre mái rơm phía đông (V-180), vòng "Nông trại" ngay dưới khung cổng (V-208), chặn ngay sau vòng (V-200, V-208), phía nam mở ra Bến mây', () => {
    expect(spec.walls).toMatchObject({ enabled: false, style: 'voi' });
    const boxes = plasterWallBoxes(spec.walls, spec.wallSegments);
    const house = spec.buildings.find((b) => b.id === 'chinh-phong')!;
    const back = boxes.filter((b) => b.w > 20);
    expect(back).toHaveLength(1);
    expect(back[0].z).toBeLessThan(house.z - house.d / 2 - 1.5); // sau nhà, chừa mái model (sâu ≈ 8,5 m)
    for (const sx of [-1, 1]) expect(boxes.some((b) => Math.sign(b.x) === sx && b.d > 5)).toBe(true);
    // cổng tre (V-180) ở khe đông; V-208: tâm vòng "Nông trại" ngay dưới khung cổng (giữa hai trụ, trên ngưỡng), vòng cỡ chung
    // lọt giữa hai trụ; chặn bằng ô chữ U thấp (h 0 — không che camera): hộp ngang ngay sau vòng phía ngoài + hai thành mỏng
    const [rx, rz] = ringAt(toFarm);
    const gate = spec.wallSegments.find((w) => w.gate)!.gate!;
    expect(gate).toMatchObject({ kind: 'tre', at: rz, signs: { tay: '' }, blocked: true });
    expect(rx).toBe(11.5);
    expect(spec.portalRing).toBe(PORTAL_RING); // cỡ chung mọi vòng cổng (R-HANH-4, V-208)
    const c = gateOpening({ kind: 'tre', width: gate.width, height: 0 });
    expect(spec.portalRing).toBeLessThanOrEqual(c); // vòng không bị hai trụ cắt
    const block = boxes.filter((b) => b.h === 0);
    expect(block).toHaveLength(3);
    const cross = block.find((b) => b.d > 2)!;
    expect(cross.z).toBe(rz);
    expect(cross.x - cross.w / 2).toBeGreaterThan(rx + spec.portalRing); // sau vòng, phía lối đất
    expect(cross.x - cross.w / 2).toBeLessThan(rx + spec.portalRing + 0.3);
    for (const s of [-1, 1]) expect(block.some((b) => b !== cross && Math.sign(b.z - rz) === s && b.x > 11.5 && b.x < cross.x)).toBe(true);
    // phía nam không tường: lối trục ra Bến mây thông
    expect(boxes.every((b) => b.z - b.d / 2 < 9)).toBe(true);
    for (const b of boxes) {
      expect(landExcess(spec.terrain, b.x, b.z)).toBeLessThan(-1); // tường trong đảo
      expect(hf.heightAt(b.x, b.z)).toBeCloseTo(0, 1); // tường vôi không bám đất → nền phẳng
    }
  });

  it('R-NHA-5 (V-183): rào gỗ thấp ~0,95 m men mép đảo phía nam (đầu tường tây / đông → sát mép đất → nối lan can Bến mây), kín không khe, chặn người, chừa lối vào Bến mây', () => {
    expect(spec.fenceStyle).toMatchObject({ kind: 'go' });
    expect(spec.fenceStyle.height).toBeGreaterThanOrEqual(0.9);
    expect(spec.fenceStyle.height).toBeLessThanOrEqual(1.1);
    const south = spec.fences.filter((f) => Math.abs(f.from[0]) > 2.8 || Math.abs(f.to[0]) > 2.8);
    // hai chuỗi liền: đầu tường (±11,5; 8,5) → … → đầu lan can Bến mây (±2,8; 13,2)
    for (const sx of [-1, 1]) {
      const chain = south.filter((f) => Math.sign(f.from[0] + f.to[0]) === sx);
      expect(chain[0].from).toEqual([sx * 11.5, 8.5]);
      expect(chain[chain.length - 1].to).toEqual([sx * 2.8, 13.2]);
      for (let i = 1; i < chain.length; i++) expect(chain[i].from).toEqual(chain[i - 1].to);
    }
    // men mép: mọi điểm trên rào (từ z 9,5) còn trên đất phẳng, cách chỗ đất đổ xuống vực 0,3 … 2 m về phía nam (mép theo lưới địa hình 1,5 m nên có bậc)
    for (const f of south) {
      for (let t = 0; t <= 1; t += 0.1) {
        const x = f.from[0] + (f.to[0] - f.from[0]) * t;
        const z = f.from[1] + (f.to[1] - f.from[1]) * t;
        if (z < 9.5 || Math.abs(x) < 3.7) continue; // |x| < 3,7: chỗ nối doi Bến mây (mép chạy dọc bến)
        expect(Math.abs(hf.heightAt(x, z))).toBeLessThan(0.15);
        let e = z;
        while (hf.heightAt(x, e + 0.05) > -0.1) e += 0.05;
        expect(e - z).toBeGreaterThan(0.3);
        expect(e - z).toBeLessThan(2);
      }
    }
    const c = new Colliders();
    addFences(new THREE.Scene(), c, spec);
    // từ trong sân đi thẳng nam → rào chặn trước mép đất (không tới vực)
    for (const x of [-10.8, -8, -5, -3.4, 3.4, 5, 8, 10.8]) {
      const p = { x, z: 8 };
      for (let i = 0; i < 160; i++) {
        p.z += 0.05;
        c.resolve(p, 0.5);
      }
      expect(p.z).toBeLessThan(13.2);
      expect(Math.abs(hf.heightAt(p.x, p.z))).toBeLessThan(0.15);
    }
    // lối trục ra Bến mây thông
    const q = { x: 0, z: 8 };
    for (let i = 0; i < 160; i++) {
      q.z += 0.05;
      c.resolve(q, 0.5);
    }
    expect(q).toEqual({ x: 0, z: expect.closeTo(16, 1) });
  });

  it('R-NHA-1, R-NONG-1: vòng sáng "Nông trại" (11,5; −5) ngay dưới khung cổng tre tường đông, trên lối đất (V-137, dời V-177, V-180, V-200, V-208) — không cầu, không đảo đông; đi bộ từ sân vào giữa vòng, phẳng; đi tiếp bị chặn ngay sau vòng (không ra ngoài); qua vòng tới đảo nông trại đứng cạnh vòng "Về nhà", ra lại đứng cạnh vòng ở sân (không kẹt va chạm)', () => {
    expect(spec.bridges).toEqual([]);
    expect(spec.terrain.edge.islands.filter((i) => !i.to)).toHaveLength(1); // chỉ đảo nhà (+ doi Bến mây)
    expect(toFarm).toMatchObject({ label: 'Nông trại', arrive: { at: [0, 10], rotY: 180 } });
    const [fx, fz] = ringAt(toFarm);
    expect([fx, fz].map((v) => +v.toFixed(2))).toEqual([11.5, -5]);
    for (const [x, z] of [ringAt(toFarm), toFarm.arrive.at]) expect(hf.heightAt(x, z)).toBeCloseTo(0, 1);
    // vòng nằm trọn trên lối đất (giữa lối, không đè cỏ) — lối đất trong sân chạy qua tâm vòng
    const dirt = spec.paths.find((q) => q.dirt)!;
    expect(dirt.from[1]).toBe(fz);
    expect(Math.min(dirt.from[0], dirt.to[0])).toBeLessThan(toFarm.area.from[0]);
    // va chạm thật: tường vôi + cổng (V-200, V-208 — ô chặn ngay sau vòng dưới cổng tre)
    const c = new Colliders();
    for (const b of plasterWallBoxes(spec.walls, spec.wallSegments)) c.add(b.x, b.z, b.w, b.d, b.h);
    const p = { x: 5, z: -5 };
    let entered = false;
    for (let i = 0; i < 400; i++) {
      p.x += 0.05;
      c.resolve(p, 0.5);
      if (portalContains(toFarm, p.x, p.z, spec.portalRing)) entered = true;
    }
    expect(entered).toBe(true); // từ sân đi thẳng đông theo lối đất → vào vòng (vùng hiện nút = vòng cỡ chung — V-208)
    expect(p.x).toBeGreaterThan(fx); // qua được tâm vòng dưới khung cổng
    expect(p.x).toBeLessThan(fx + spec.portalRing + 0.2); // đi tiếp → dừng ngay sau vòng, không ra ngoài
    expect(p.z).toBeCloseTo(-5, 1);
    // từ Nông trại về: chỗ đứng không nằm trong hộp va chạm nào (không kẹt), ngoài vòng (không sang lại)
    const [ax, az] = toFarm.arrive.at;
    const q = { x: ax, z: az };
    c.resolve(q, 0.5);
    expect(q).toEqual({ x: ax, z: az });
    expect(ax).toBeLessThan(toFarm.area.from[0] - 0.5);
    const back = farm.portals.find((p) => p.scene === 'nha-ta')!;
    expect(farm.portals).toHaveLength(1);
    expect(back).toMatchObject({ label: 'Về nhà', arrive: { at: [-17.6, -1.5], rotY: 90 } });
    expect(farm.player.start).toEqual(back.arrive.at);
    for (const [x, z] of [ringAt(back), back.arrive.at]) expect(farmHf.heightAt(x, z)).toBeCloseTo(0, 1);
    expect(farm.site).toMatchObject({ name: 'Nhà của ta', loadName: 'Nông trại' });
  });

  it('R-NHA-5: Bến mây là doi đất hẹp — hai bên là vực (đi ngang ra x ±5 thì dừng trước), lan can gỗ hai mép, cuối bến dừng trước mép', () => {
    // đầu bến (z 13 … 16) vách còn thoải — lan can gỗ hai mép x ±2,8 chặn suốt bến (R-VA-1)
    const rails = spec.fences.filter((f) => f.from[0] === f.to[0] && Math.abs(f.from[0]) === 2.8);
    expect(rails.map((f) => [f.from[1], f.to[1]])).toEqual([[13.2, 22.8], [13.2, 22.8]]);
    for (const z of [17, 19, 21]) {
      expect(walk(0, z, 1, 0, 10).x).toBeLessThan(4.5);
      expect(walk(0, z, -1, 0, 10).x).toBeGreaterThan(-4.5);
    }
    const end = walk(0, 18, 0, 1, 20);
    expect(end.z).toBeLessThan(27);
  });

  it('R-NONG-1 (V-154): vòng "Về nhà" + chỗ xuất hiện ở Bến mây nhô khỏi mép tây đảo nông trại — doi hẹp (không rơi), lan can gỗ ba mặt, phẳng y 0, lối đất nối vào', () => {
    const back = farm.portals.find((p) => p.scene === 'nha-ta')!;
    // lan can ba mặt bến (V-198: thêm rào quanh đảo — nongRao.test.ts)
    expect(farm.fences.slice(0, 3).map((f) => [f.from, f.to])).toEqual([[[-16.2, -4.3], [-22.8, -4.3]], [[-16.2, 1.3], [-22.8, 1.3]], [[-22.8, -4.3], [-22.8, 1.3]]]);
    expect(farm.site.areas.some((a) => a.name === 'Bến mây')).toBe(true);
    // vòng ở cuối bến (−21; −1,5), giữa bề ngang bến; V-208: cỡ chung
    const [bx, bz] = ringAt(back);
    expect([bx, bz]).toEqual([-21, -1.5]);
    expect(farm.portalRing).toBe(PORTAL_RING);
    const reach = walk(-17.6, -1.5, -1, 0, -17.6 - bx, farmHf); // từ chỗ xuất hiện đi thẳng tây → tới giữa vòng cuối bến
    expect(portalContains(back, reach.x, reach.z, farm.portalRing)).toBe(true);
    // không lan can / rào nào cắt vòng (V-198 rào quanh đảo)
    const segGap = ([ax, az]: number[], [cx, cz]: number[]): number => {
      const [vx, vz] = [cx - ax, cz - az];
      const t = Math.max(0, Math.min(1, ((bx - ax) * vx + (bz - az) * vz) / (vx * vx + vz * vz)));
      return Math.hypot(bx - ax - t * vx, bz - az - t * vz);
    };
    for (const f of farm.fences) expect(segGap(f.from, f.to)).toBeGreaterThan(farm.portalRing);
    expect(landExcess(farm.terrain, ...ringAt(back))).toBeLessThan(-0.5);
    for (const [x, z] of [[-17.6, -1.5], ringAt(back), [-14, -1.5]] as [number, number][]) expect(farmHf.heightAt(x, z)).toBeCloseTo(0, 1);
    for (const x of [-18, -20, -22]) {
      expect(walk(x, -1.5, 0, 1, 10, farmHf).z).toBeLessThan(2.2); // mép doi (lan can nam x ở lớp va chạm — R-VA-1)
      expect(walk(x, -1.5, 0, -1, 10, farmHf).z).toBeGreaterThan(-5.2); // mép doi bắc
    }
    expect(walk(-17.6, -1.5, -1, 0, 10, farmHf).x).toBeGreaterThan(-26.3); // cuối bến dừng trước mép (lan can cuối x −22,8 chặn ở va chạm)
    expect(walk(-17.6, -1.5, 1, 0, 14, farmHf).x).toBeGreaterThan(-4); // từ bến đi thẳng đông vào nông trại theo lối đất
  });

  it('R-NHA-1, R-HANH-4, R-LANG-2: chỗ tới (0; 10) đi bộ, chỗ xuất phát (0; 6,5), vòng sáng ra Thôn Hạnh Hoa trên Bến mây — đều phẳng ở y 0', () => {
    const portal = spec.portals.find((p) => p.scene === 'lang-que')!;
    expect(portal.arrive.at).toEqual([0, 10]);
    expect(spec.player.start).toEqual([0, 6.5]);
    expect(portal.area).toEqual({ from: [-1.8, 19.5], to: [1.8, 22.5] });
    for (const [x, z] of [[0, 10], [0, 6.5], [2.5, 6.5], [0, 21]] as [number, number][]) {
      expect(hf.heightAt(x, z)).toBeCloseTo(0, 2);
      expect(hf.slopeAt(x, z)).toBeLessThan(1);
    }
    // từ chỗ tới đi thẳng nam tới vòng sáng — địa hình không chặn
    expect(walk(0, 10, 0, 1, 10).z).toBeGreaterThan(20);
  });

  it('R-NHA-7: vùng đặt — sân "ngoai" trần 40, gian trong "trong" trần 20; chỗ xuất phát nằm trong vùng', () => {
    expect(spec.decorArea).toMatchObject({ where: 'ngoai', maxItems: 40, maxSlope: 0.35 });
    expect(loadScene('nha-ta-trong').spec.decorArea).toMatchObject({ where: 'trong', maxItems: 20 });
  });
});

/** Vùng đặt thật của sân (vật cản gần đúng: nhà chính, rào vườn — đủ cho luật chỗ đặt; cây / lan can bỏ). */
function homeArea(): PlaceArea {
  const house = spec.buildings.find((b) => b.id === 'chinh-phong')!;
  const g = spec.garden;
  const boxes: Box[] = [{ minX: house.x - house.w / 2, maxX: house.x + house.w / 2, minZ: house.z - house.d / 2, maxZ: house.z + house.d / 2, h: 5 }];
  for (const f of fenceSegments(g)) {
    boxes.push({ minX: Math.min(f.from[0], f.to[0]) - 0.1, maxX: Math.max(f.from[0], f.to[0]) + 0.1, minZ: Math.min(f.from[1], f.to[1]) - 0.1, maxZ: Math.max(f.from[1], f.to[1]) + 0.1, h: 0.6 });
  }
  // V-177: tường vôi, bộ bàn trà đặt sẵn (bàn + 4 đôn ≈ 3,1 m vuông); V-216 bỏ ao koi
  for (const w of plasterWallBoxes(spec.walls, spec.wallSegments)) boxes.push({ minX: w.x - w.w / 2, maxX: w.x + w.w / 2, minZ: w.z - w.d / 2, maxZ: w.z + w.d / 2, h: w.h });
  for (const p of spec.props.filter((q) => q.kind === 'ban-tra')) boxes.push({ minX: p.x - 1.55, maxX: p.x + 1.55, minZ: p.z - 1.55, maxZ: p.z + 1.55, h: 1 });
  // V-236: khung xích đu — hộp va chạm thật của vật (R-NHA-8)
  const swing = new Colliders();
  addProps(new THREE.Scene(), swing, spec.props.filter((q) => q.kind === 'xich-du'), spec.buildingStyle, spec.trees);
  boxes.push(...swing.boxes);
  return buildDecorArea('nha-ta', spec, boxes, [], (x, z) => hf.heightAt(x, z))!;
}
const shapeOf = (id: string) => DECOR_SHAPES[id];
const at = (x: number, z: number, rot = 0) => ({ x, z, rot });

describe('Nhà của ta — chỗ đặt đồ trang trí tự do (R-NHA-7, V-69)', () => {
  const area = homeArea();

  it('R-NHA-7: Ao sen ở (0; 0) → đỏ "Lối đi"; cỏ trước sân phía tây (−5; 8,2) → được, sát trong rào men mép (5; 11) → được, ngoài rào (5; 12,8) → "Ngoài chỗ đặt" (V-183); chỗ ao koi cũ (6,7; 2,2) → được (V-216 bỏ ao); trên bàn trà dưới cây đào (7,1; 6,6) → "Đè vật khác", chỗ bàn trà cũ (−7; 7,4) → được (V-217); chỗ xuất phát / bãi hạc → "Lối đi"', () => {
    expect(checkSpot(area, [], shapeOf, 'ao-sen', at(0, 0))).toMatchObject({ ok: false, label: 'Lối đi' });
    expect(checkSpot(area, [], shapeOf, 'mai', at(-5, 8.2)).ok).toBe(true);
    expect(checkSpot(area, [], shapeOf, 'mai', at(5, 11)).ok).toBe(true);
    expect(checkSpot(area, [], shapeOf, 'mai', at(5, 12.8))).toMatchObject({ ok: false, label: 'Ngoài chỗ đặt' });
    expect(checkSpot(area, [], shapeOf, 'mai', at(6.5, 5.5)).ok).toBe(true);
    expect(checkSpot(area, [], shapeOf, 'chau-lan', at(-8.6, -6.5))).toMatchObject({ ok: false, label: 'Đè vật khác' });
    expect(checkSpot(area, [], shapeOf, 'chau-lan', at(-7, 7.4)).ok).toBe(true);
    expect(checkSpot(area, [], shapeOf, 'chau-lan', at(0.5, 6.5))).toMatchObject({ ok: false, label: 'Lối đi' });
    expect(checkSpot(area, [], shapeOf, 'chau-lan', at(3, 6.5))).toMatchObject({ ok: false, label: 'Lối đi' }); // bãi hạc (2,5; 6,5)
  });

  it('R-NHA-7: trước cửa nhà chính → "Cửa nhà"; sát luống → "Luống rau"; chỗ thùng thu mua cũ (V-121 bỏ) → không còn lý do "Thùng thu mua"', () => {
    expect(checkSpot(area, [], shapeOf, 'chau-lan', at(0, -7))).toMatchObject({ ok: false, label: 'Cửa nhà' });
    expect(checkSpot(area, [], shapeOf, 'chau-lan', at(-6, 2.95))).toMatchObject({ ok: false, label: 'Luống rau' });
    expect(checkSpot(area, [], shapeOf, 'chau-lan', at(5, 0))).toMatchObject({ ok: false, label: 'Đè vật khác' }); // khung xích đu (R-NHA-8, V-236)
    expect(JSON.stringify(checkSpot(area, [], shapeOf, 'chau-lan', at(3.5, 4.5)))).not.toContain('Thùng');
  });

  it('R-NHA-7: Mai trên lối trục cạnh vườn rau → "Lối đi"; Chậu lan trên khe đất 1 m giữa hai hàng luống của khối luống chung (V-183) → "Luống rau"; cạnh ngoài (tây) khối luống trên cỏ → được; Bàn trà ở cỏ trước sân phía tây → được; ngoài tường đông → "Ngoài chỗ đặt"', () => {
    expect(checkSpot(area, [], shapeOf, 'mai', at(0, 1))).toMatchObject({ ok: false, label: 'Lối đi' });
    expect(checkSpot(area, [], shapeOf, 'chau-lan', at(-6, 1.65))).toMatchObject({ ok: false, problem: 'vungCam' });
    expect(checkSpot(area, [], shapeOf, 'chau-lan', at(-8.6, 1.65)).ok).toBe(true);
    expect(checkSpot(area, [], shapeOf, 'ban-tra', at(-5.5, 8.3)).ok).toBe(true);
    expect(checkSpot(area, [], shapeOf, 'ban-tra', at(12.5, -10))).toMatchObject({ ok: false, label: 'Ngoài chỗ đặt' });
  });

  it('R-NHA-7: Mai ngoài đảo / trên Bến mây → không đặt được', () => {
    expect(checkSpot(area, [], shapeOf, 'mai', at(0, 17)).ok).toBe(false);
    expect(checkSpot(area, [], shapeOf, 'mai', at(-26, 0)).ok).toBe(false);
    expect(checkSpot(area, [], shapeOf, 'mai', at(-18, 0)).ok).toBe(false); // ngoài đảo nhà thu nhỏ (V-128)
    expect(checkSpot(area, [], shapeOf, 'mai', at(19, -2))).toMatchObject({ label: 'Ngoài chỗ đặt' }); // mây phía đông
    expect(checkSpot(area, [], shapeOf, 'mai', at(46, 1))).toMatchObject({ label: 'Ngoài chỗ đặt' }); // chỗ đảo nông trại cũ (V-137)
    expect(checkSpot(area, [], shapeOf, 'mai', at(9.8, -5))).toMatchObject({ ok: false, label: 'Lối đi' }); // vòng "Nông trại" (cổng đông)
  });

  it('R-NHA-3 (V-137): món đặt trên đảo nông trại cũ (nay là cảnh riêng — sân nhà chỗ đó là mây) → tự dời về đảo nhà, đủ món, túi không đổi', () => {
    const old: PlacedDecor[] = [
      { item: 'mai', scene: 'nha-ta', x: 46, z: 1, rot: 0 },
      { item: 'ban-tra', scene: 'nha-ta', x: 30, z: -12, rot: 90 },
      { item: 'den-long', scene: 'nha-ta', x: 38, z: 8, rot: 0 },
    ];
    const r = settleScene(area, old, shapeOf);
    expect(r.changed).toBe(true);
    expect(r.items).toHaveLength(3);
    for (const p of r.items) {
      expect(p.scene).toBe('nha-ta');
      expect(Math.hypot(p.x - cx, p.z - cz)).toBeLessThan(R); // trên đảo nhà
      expect(checkSpot(area, r.items.filter((q) => q !== p), shapeOf, p.item, at(p.x, p.z, p.rot)).ok).toBe(true);
      expect(p.rot).toBe(old.find((o) => o.item === p.item)!.rot);
    }
  });

  it('R-NHA-3: 12 ô cũ → món đúng chỗ ô; ô nay không hợp lệ tự dời tới chỗ hợp lệ gần nhất (≤ 8 m); không mất cái nào', () => {
    const placed: Record<string, string> = {};
    for (const s of LEGACY_SLOTS) placed[s.id] = s.scene === 'nha-ta' ? 'mai' : 'tranh-chu';
    const owned = { mai: 9, 'tranh-chu': 3 };
    const moved = migrateHome([], placed, owned);
    const { items } = settleScene(area, moved, shapeOf);
    const yard = items.filter((p) => p.scene === 'nha-ta');
    const home = { items, owned };
    expect(yard).toHaveLength(9);
    expect(inBag(home, 'mai')).toBe(0);
    // san-3 (−4; 8) — cỏ trước sân giữa bàn trà và lối trục: Mai đứng đúng chỗ ô (lưới 0,5) (vuon-3 (−9; 6) nay sát bộ bàn trà — V-177); san-1 (−19; −3,2) nay ngoài đảo nhà thu nhỏ (V-128) → dời vào
    // mép tây đảo nhà; vuon-4 (19,5; 0) nay là khoảng mây giữa hai đảo → dời sang chỗ hợp lệ gần nhất
    expect(yard).toContainEqual({ item: 'mai', scene: 'nha-ta', x: -4, z: 8, rot: 0 });
    expect(yard.some((p) => p.x <= -18)).toBe(false);
    expect(yard.some((p) => p.x > 15 && p.x < 24)).toBe(false);
    for (const p of yard) {
      expect(checkSpot(area, yard.filter((q) => q !== p), shapeOf, 'mai', at(p.x, p.z)).ok).toBe(true);
      const slot = LEGACY_SLOTS.filter((s) => s.scene === 'nha-ta').map((s) => Math.hypot(s.x - p.x, s.z - p.z));
      expect(Math.min(...slot)).toBeLessThanOrEqual(8 + 0.3);
    }
    expect(items.filter((p) => p.scene === 'nha-ta-trong')).toHaveLength(3);
  });

  it('R-NHA-3: món đặt trước V-82 nay đè luống / nhà chính → tự dời ra chỗ trống gần nhất, đủ món, túi không đổi', () => {
    const old: PlacedDecor[] = [
      { item: 'mai', scene: 'nha-ta', x: -3, z: 0, rot: 0 },
      { item: 'ban-tra', scene: 'nha-ta', x: 0, z: -11, rot: 90 },
    ];
    const r = settleScene(area, old, shapeOf);
    expect(r.changed).toBe(true);
    expect(r.items).toHaveLength(2);
    for (const p of r.items) {
      expect(checkSpot(area, r.items.filter((q) => q !== p), shapeOf, p.item, at(p.x, p.z, p.rot)).ok).toBe(true);
      expect(p.rot).toBe(old.find((o) => o.item === p.item)!.rot);
    }
    expect(inBag({ items: r.items, owned: { mai: 1, 'ban-tra': 1 } }, 'ban-tra')).toBe(0);
  });
});

describe('Nhà của ta — bố cục "Trục giữa": nhà cuối lối trục, vườn hai bên lối (V-82)', () => {
  const house = spec.buildings.find((b) => b.id === 'chinh-phong')!;
  const door = spec.portals.find((p) => p.scene === 'nha-ta-trong')!;
  const inside = loadScene('nha-ta-trong').spec;
  const room = inside.buildings[0];
  const doorAt = { x: (door.area.from[0] + door.area.to[0]) / 2, z: (door.area.from[1] + door.area.to[1]) / 2 };
  const [sx, sz] = spec.player.start;

  it('R-NHA-5: nhà chính (0; −11,5) kín, nhìn nam, cuối lối trục, lưng dựa tường + trúc dày sau tường (V-177); cả nhà trong đảo; một lối lát trục x 0, không lối nhánh, không rào vườn', () => {
    expect([house.x, house.z, house.w, house.d, house.kind, house.closed, house.rotY ?? 0]).toEqual([0, -11.5, 10.5, 6, 'nha-o', true, 0]);
    expect(spec.galleries).toEqual([]);
    for (const [ax, az] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      expect(Math.hypot(house.x + (ax * house.w) / 2 - cx, house.z + (az * house.d) / 2 - cz)).toBeLessThan(R - 3.5);
    }
    // lưng nhà cách rặng trúc sau tường (V-177: trúc dày sau tường bắc + ngoài tường hai bên, đồi thấp sau cùng) ≤ 4 m
    const trucs = spec.trees.groves.filter((g) => g.kind === 'truc-mao');
    const behind = trucs.reduce((a, b) => (b.z < a.z ? b : a));
    expect(behind.w).toBeGreaterThan(20);
    expect(house.z - house.d / 2 - behind.z).toBeLessThanOrEqual(4);
    expect(trucs.filter((g) => Math.abs(g.x) > 12)).toHaveLength(trucs.length - 1); // còn lại: ngoài tường hai bên
    expect(hf.heightAt(-6, -20)).toBeGreaterThan(0.5); // sau tường là đồi thấp
    // lối lát (không kể lối đất) nằm trên trục x 0, chạy từ Bến mây tới sân trước nhà; lối đất chỉ nối sân ↔ vòng "Nông trại" (V-137)
    const paved = spec.paths.filter((p) => !p.dirt);
    expect(paved.every((p) => p.from[0] === 0 && p.to[0] === 0)).toBe(true);
    expect(Math.min(...paved.flatMap((p) => [p.from[1], p.to[1]]))).toBeLessThanOrEqual(house.z + house.d / 2 + 3);
    expect(spec.paths.filter((p) => p.dirt).every((p) => p.from[1] === ringAt(toFarm)[1] && p.to[1] === ringAt(toFarm)[1])).toBe(true);
    expect(spec.garden.layout).toBe('mo');
    expect(fenceSegments(spec.garden)).toEqual([]);
  });

  it('R-NHA-5, R-VUON-1: quãng đi từ chỗ xuất hiện — luống gần ≤ 6 m, luống xa ≤ 15 m (V-177: gom bên trái lối), cửa nhà ≤ 16 m đi thẳng không rẽ', () => {
    const d = spec.garden.plots.map((p) => Math.hypot(p.x - sx, p.z - sz));
    expect(Math.min(...d)).toBeLessThanOrEqual(6);
    expect(Math.max(...d)).toBeLessThanOrEqual(15);
    expect(doorAt.x).toBe(sx); // cùng trục: đi thẳng, 0 rẽ
    expect(sz - doorAt.z).toBeLessThanOrEqual(16);
    // đi thẳng bắc từ chỗ xuất hiện tới vòng cửa — địa hình không chặn, cả lối phẳng
    expect(walk(sx, sz, 0, -1, sz - doorAt.z).z).toBeCloseTo(doorAt.z, 1);
  });

  it('R-NHA-1, R-HANH-4: vào nhà chính bằng nút "Vào nhà" ở vòng sáng nhỏ trước cửa (V-96) → gian trong; gian trong 14 × 10, ra bằng nút "Ra sân" trên thảm trước cửa hồi tây (V-71), vào đứng (−3,8; 2,6) quay vào phòng; ra đứng (0; −6,1) quay ra sân', () => {
    expect(door).toMatchObject({ area: { from: [-0.75, -7.65], to: [0.75, -6.15] }, arrive: { at: [0, -6.1], rotY: 0 }, label: 'Vào nhà', marker: false, via: 'nut', ring: 0.75 });
    const front = house.z + house.d / 2;
    expect(door.area.from[1]).toBeGreaterThan(front); // vòng ngoài mặt tiền (z −8,5), trên sân trước cửa
    expect([room.kind, room.w, room.d]).toEqual(['gian-trong', 14, 10]);
    const out = inside.portals[0];
    expect(out).toMatchObject({ scene: 'nha-ta', arrive: { at: [-3.8, 2.6], rotY: 90 }, label: 'Ra sân', marker: false, via: 'nut' });
    // vùng hiện nút = thảm trước cửa hồi tây (mặt trong tường x −6,76), phủ tâm cửa
    expect(out.area.from[0]).toBeLessThan(-room.w / 2 + 0.3);
    expect(out.area.to[0]).toBeLessThanOrEqual(-5);
    expect(out.area.from[1]).toBeLessThan(GIAN_TRONG_DOOR_Z);
    expect(out.area.to[1]).toBeGreaterThan(GIAN_TRONG_DOOR_Z);
    expect(inside.player.start).toEqual([-3.8, 2.6]);
    expect(inside.site).toMatchObject({ name: 'Nhà của ta', loadName: 'Trong nhà' });
  });

  it('R-HANH-4: đứng ở chỗ ra (0; −6,1) và lối trục tới cửa đều phẳng (y 0)', () => {
    for (const [x, z] of [[0, -6.1], [0, -4.9], [0, 2], [3, -6]] as [number, number][]) {
      expect(hf.heightAt(x, z)).toBeCloseTo(0, 2);
      expect(hf.slopeAt(x, z)).toBeLessThan(1);
    }
  });
});
