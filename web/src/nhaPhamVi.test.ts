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
 * bỏ cầu treo + đảo đông. V-335 (R-LANG-2): map Nông trại gộp lại vào khu nhà — khu chuồng là đảo nối liền phía đông tường sân, đi bộ
 * qua cổng tre tường đông (bỏ vòng "Nông trại"); đường cũ `nong-trai` mở khu nhà, đứng ở khu chuồng. Địa hình (heightfield + `canStep`)
 * — chưa tính lan can / nhà / cây (chặn thêm, không mở thêm lối).
 */
const spec = loadScene('nha-ta').spec;
const hf = buildHeightfield(spec.terrain, spec.paths);
const [home] = spec.terrain.edge.islands;
const [cx, cz, R] = [home.x, home.z, home.r];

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
  it('R-NHA-5, R-LANG-2: từ 9 chỗ trên đảo nhà + 5 chỗ ở khu chuồng (V-335 — cùng cảnh) đi thẳng 8 hướng 60 m → luôn dừng trên đất (ra ngoài mép < 2 m), không rơi xuống vực', () => {
    const cases: [typeof spec, Ground, [number, number][]][] = [
      [spec, hf, [[0, 6.5], [0, 10], [0, -4], [-11, -4], [11, -4], [-9, 4], [9, 4], [0, 18], [14.4, -5], [20, -10], [25.9, -5], [30, 4], [36, -3.5], [28, -14]]],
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

  it('R-NHA-5 (V-177 gia viên mới): tường vôi trắng mái ngói xám sau nhà + hai bên sân (trong đảo, trên nền phẳng), cổng tre mái rơm phía đông (V-180) mở sang khu chuồng (V-335 — bỏ vòng "Nông trại" + ô chặn V-200 / V-208), phía nam mở ra Bến mây', () => {
    expect(spec.walls).toMatchObject({ enabled: false, style: 'voi' });
    const boxes = plasterWallBoxes(spec.walls, spec.wallSegments);
    const house = spec.buildings.find((b) => b.id === 'chinh-phong')!;
    const back = boxes.filter((b) => b.w > 20);
    expect(back).toHaveLength(1);
    expect(back[0].z).toBeLessThan(house.z - house.d / 2 - 1.5); // sau nhà, chừa mái model (sâu ≈ 8,5 m)
    for (const sx of [-1, 1]) expect(boxes.some((b) => Math.sign(b.x) === sx && b.d > 5)).toBe(true);
    // cổng tre (V-180) ở khe đông (z −5); V-335: cổng mở — không ô chặn, lối đi lọt giữa hai trụ ≥ 2 m
    const seg = spec.wallSegments.find((w) => w.gate)!;
    const gate = seg.gate!;
    expect(seg.from[0]).toBe(11.5);
    expect(gate).toMatchObject({ kind: 'tre', at: -5, signs: { tay: '' }, blocked: false });
    expect(2 * gateOpening({ kind: 'tre', width: gate.width, height: 0 })).toBeGreaterThanOrEqual(2); // nửa lối × 2
    expect(boxes.filter((b) => b.h === 0)).toHaveLength(0);
    expect(spec.portalRing).toBe(PORTAL_RING); // cỡ chung mọi vòng cổng (R-HANH-4, V-208)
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
    // rào nam sân (không kể rào quanh khu chuồng ngoài tường đông — nongRao.test.ts, V-335)
    const south = spec.fences.filter((f) => (Math.abs(f.from[0]) > 2.8 || Math.abs(f.to[0]) > 2.8) && Math.max(Math.abs(f.from[0]), Math.abs(f.to[0])) <= 11.5 && f.from[1] > 0);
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

  it('R-NHA-1, R-NONG-1, R-LANG-2 (V-335): không còn vòng "Nông trại" — từ sân đi bộ theo lối đất qua cổng tre tường đông sang khu chuồng (cùng cảnh), phẳng; đường cũ `nong-trai` (?vung= / ?qua=) mở khu nhà, đứng ở khu chuồng không kẹt va chạm', () => {
    expect(spec.bridges).toEqual([]);
    expect(spec.portals.map((p) => p.scene)).toEqual(['lang-que', 'nha-ta-trong']);
    expect(spec.terrain.edge.islands.filter((i) => !i.to)).toHaveLength(1); // đảo nhà + doi Bến mây + dải khu chuồng (V-335)
    const dirt = spec.paths.find((q) => q.dirt && q.from[1] === -5)!;
    expect(dirt).toMatchObject({ from: [1.3, -5], to: [25.9, -5] });
    for (let x = 2; x <= 25; x += 1) expect(hf.heightAt(x, -5), `lối đất x ${x}`).toBeCloseTo(0, 1);
    const c = new Colliders();
    for (const b of plasterWallBoxes(spec.walls, spec.wallSegments)) c.add(b.x, b.z, b.w, b.d, b.h);
    addFences(new THREE.Scene(), c, spec);
    const p = { x: 5, z: -5 };
    for (let i = 0; i < 400; i++) {
      p.x += 0.05;
      c.resolve(p, 0.5);
    }
    expect(p.x).toBeGreaterThan(24); // qua cổng, tới đầu dãy chuồng
    expect(p.z).toBeCloseTo(-5, 1);
    // đường cũ: `nong-trai` → khu nhà (bí danh), đứng ở chỗ tới khu chuồng — trên đất phẳng, trong khu chuồng, không trong hộp va chạm
    const old = loadScene('nong-trai');
    expect([old.id, old.aliasOf]).toEqual(['nha-ta', 'nong-trai']);
    const arrive = old.spec.farm.arrive!;
    const [ax, az] = arrive.at;
    expect(hf.heightAt(ax, az)).toBeCloseTo(0, 1);
    expect(ax).toBeGreaterThan(11.5 + 1.5); // ngoài khung cổng
    const q = { x: ax, z: az };
    c.resolve(q, 0.5);
    expect(q).toEqual({ x: ax, z: az });
    expect(loadScene('khong-co').id).toBe('tong-mon'); // mã lạ vẫn về trấn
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
    expect(checkSpot(area, [], shapeOf, 'mai', at(19, -2))).toMatchObject({ label: 'Ngoài chỗ đặt' }); // khu chuồng ngoài tường đông (V-335)
    expect(checkSpot(area, [], shapeOf, 'mai', at(46, 1))).toMatchObject({ label: 'Ngoài chỗ đặt' }); // mây
    expect(checkSpot(area, [], shapeOf, 'mai', at(9.8, -5))).toMatchObject({ ok: false, label: 'Lối đi' }); // lối đất ra cổng tre đông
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

  it('R-LANG-2 (V-335): bản lưu nhiều đời (ô cũ trước V-69 · món trước V-82 · đảo nông trại cũ V-128 · món nay rơi vào khu chuồng) → không mất món: đặt + túi = số có; món sân đều hợp lệ, không món nào ở khu chuồng; gian trong giữ nguyên', () => {
    const legacy: Record<string, string> = {};
    for (const s of LEGACY_SLOTS) legacy[s.id] = s.scene === 'nha-ta' ? 'mai' : 'tranh-chu';
    const owned = { mai: 10, 'tranh-chu': 3, 'ban-tra': 2, 'den-long': 2, 'chau-lan': 1 };
    const later: PlacedDecor[] = [
      { item: 'ban-tra', scene: 'nha-ta', x: 0, z: -11, rot: 90 }, // trước V-82: đè nhà chính
      { item: 'den-long', scene: 'nha-ta', x: 46, z: 1, rot: 0 }, // đảo nông trại cũ (V-128) — nay mây
      { item: 'ban-tra', scene: 'nha-ta', x: 30, z: -10, rot: 0 }, // nay đè chuồng gà (V-335)
      { item: 'den-long', scene: 'nha-ta', x: 25.9, z: -5, rot: 0 }, // nay trên lối đất khu chuồng
      { item: 'chau-lan', scene: 'nha-ta', x: 20, z: 4, rot: 180 }, // nay giữa khu chuồng
    ];
    const items0 = [...migrateHome([], legacy, owned), ...later];
    const inside0 = items0.filter((p) => p.scene === 'nha-ta-trong');
    const { items } = settleScene(area, items0, shapeOf);
    const home = { items, owned };
    for (const id of Object.keys(owned)) {
      const n = items.filter((p) => p.item === id).length;
      expect(n + inBag(home, id), id).toBe(owned[id as keyof typeof owned]);
    }
    expect(items.filter((p) => p.scene === 'nha-ta-trong')).toEqual(inside0);
    const yard = items.filter((p) => p.scene === 'nha-ta');
    expect(yard.length).toBeGreaterThanOrEqual(later.length); // chỗ còn rộng: không món nào phải cất túi
    for (const p of yard) {
      expect(p.x, `${p.item} (${p.x}; ${p.z})`).toBeLessThan(11.5); // không còn món ở khu chuồng / ngoài tường đông
      expect(checkSpot(area, yard.filter((q) => q !== p), shapeOf, p.item, at(p.x, p.z, p.rot)).ok).toBe(true);
    }
  });

  it('R-LANG-2, R-NHA-3 (V-335): sân hết chỗ (đã đủ trần món) → món không còn chỗ hợp lệ được cất vào túi, không xoá', () => {
    const full: PlacedDecor[] = [];
    for (let x = -10; x <= 10 && full.length < area.maxItems; x += 2) {
      for (let z = -2; z <= 10 && full.length < area.maxItems; z += 2) {
        if (checkSpot(area, full, shapeOf, 'mai', at(x, z)).ok) full.push({ item: 'mai', scene: 'nha-ta', x, z, rot: 0 });
      }
    }
    const extra: PlacedDecor[] = [{ item: 'ban-tra', scene: 'nha-ta', x: 30, z: -10, rot: 0 }]; // đè chuồng gà — phải dời mà sân đã đủ
    const owned = { mai: full.length, 'ban-tra': 1 };
    expect(full.length).toBeGreaterThanOrEqual(10);
    const capped = { ...area, maxItems: full.length }; // sân đã đủ trần món
    const { items, changed } = settleScene(capped, [...full, ...extra], shapeOf);
    const home = { items, owned };
    expect(changed).toBe(true);
    expect(items.filter((p) => p.item === 'ban-tra')).toHaveLength(0);
    expect(inBag(home, 'ban-tra')).toBe(1); // về túi
    expect(items.filter((p) => p.item === 'mai').length + inBag(home, 'mai')).toBe(full.length);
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
    // lối lát (không kể lối đất) nằm trên trục x 0, chạy từ Bến mây tới sân trước nhà; lối đất trong sân chỉ nối sân ↔ cổng tre đông
    // (z −5 — V-137, V-335); khu chuồng ngoài tường có lối đất riêng
    const paved = spec.paths.filter((p) => !p.dirt);
    expect(paved.every((p) => p.from[0] === 0 && p.to[0] === 0)).toBe(true);
    expect(Math.min(...paved.flatMap((p) => [p.from[1], p.to[1]]))).toBeLessThanOrEqual(house.z + house.d / 2 + 3);
    expect(spec.paths.filter((p) => p.dirt).every((p) => (p.from[1] === -5 && p.to[1] === -5) || Math.min(p.from[0], p.to[0]) > 11.5)).toBe(true);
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
