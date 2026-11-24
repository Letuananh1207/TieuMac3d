import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from './collision/colliders';
import { canStep } from './player/controller';
import { clearanceAt } from './scene/routeCheck';

/**
 * Long Cung (V-110, cảnh `bong-lai`): cảnh thật đủ lớp (Cung Vỏ Sò trên nền san hô hai bậc, hang đá, vỏ trai,
 * cột cửa lặn — R-HANH-10, R-VA-1, R-VA-3). Từ bãi hạc đi bộ tới cổng "Chợ Đêm Đèn Hoa" và lên nền cung tới trước cửa.
 */
// canvas 2D giả (biển, vôi, ngói vẽ bằng canvas): mọi lệnh vẽ trả lại chính nó
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : key === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }) });
vi.stubGlobal('window', { devicePixelRatio: 1, innerWidth: 390, innerHeight: 844, addEventListener: () => {} });

const { loadScene } = await import('./scene/loadSpec');
const { buildWorld } = await import('./scene/world');
const { portalRect } = await import('./scene/portals');
const { buildAreaMap } = await import('./zones/areaMap');
const { palaceToWorld, DEFAULT_SEA_FLOOR } = await import('./scene/cungNgocSpec');
const { DEFAULT_SCENE } = await import('./scene/spec');
const { addSeaFloor } = await import('./scene/vat_cung_ngoc');

const spec = loadScene('bong-lai').spec;
const sea = spec.seaFloor;
const p = sea.palace;
const colliders = new Colliders();
const world = buildWorld(new THREE.Scene(), colliders, spec);

const STEP = 0.5;
const key = (i: number, j: number): string => `${i},${j}`;
/** Ô lưới 0,5 m tới được từ (x0, z0): đứng được (cách vật cản > 0,45 m) và bước được sang (dốc / bậc — `canStep`). */
function reach(x0: number, z0: number): Set<string> {
  const seen = new Set<string>([key(Math.round(x0 / STEP), Math.round(z0 / STEP))]);
  const queue: [number, number][] = [[Math.round(x0 / STEP), Math.round(z0 / STEP)]];
  while (queue.length) {
    const [i, j] = queue.pop()!;
    for (const [di, dj] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const ni = i + di;
      const nj = j + dj;
      const k = key(ni, nj);
      if (seen.has(k) || Math.abs(ni * STEP) > 40 || Math.abs(nj * STEP - 18) > 40) continue;
      if (clearanceAt(colliders, ni * STEP, nj * STEP) <= 0.45) continue;
      if (!canStep(world.surface, i * STEP, j * STEP, ni * STEP, nj * STEP)) continue;
      seen.add(k);
      queue.push([ni, nj]);
    }
  }
  return seen;
}

describe('Long Cung — đi được (V-110)', () => {
  const start = spec.player.start;
  const ok = reach(start[0], start[1]);
  const at = (x: number, z: number): boolean => ok.has(key(Math.round(x / STEP), Math.round(z / STEP)));

  it('R-HANH-10: giữ bãi hạc (0; 39), chỗ xuất phát (−1,25; 39) và cổng "Chợ Đêm Đèn Hoa" (−9; 42,2); đi bộ tới tâm vùng cổng', () => {
    expect(spec.stoneYard).toMatchObject({ enabled: true, center: [0, 39] });
    expect(start).toEqual([-1.25, 39]);
    expect(spec.portals).toHaveLength(1);
    const r = portalRect(spec.portals[0]);
    expect(spec.portals[0].label).toBe('Chợ Đêm Đèn Hoa');
    expect([(r.minX + r.maxX) / 2, (r.minZ + r.maxZ) / 2]).toEqual([-9, 42.2]);
    expect(at(-9, 42.2)).toBe(true);
    // chỗ đứng khi từ Chợ Đêm tới không vướng cột san hô
    expect(clearanceAt(colliders, ...spec.portals[0].arrive.at)).toBeGreaterThan(0.5);
  });

  it('R-HANH-10: Cung Vỏ Sò (4; 4) trên nền san hô hai bậc (mỗi bậc 0,5 m) — bước lên được tới trước cửa, mặt nền cao 1 m', () => {
    expect(p).toMatchObject({ enabled: true, x: 4, z: 4, plinthR: 10, plinthH: 1 });
    const [sx, sz] = palaceToWorld(p, 0, p.plinthR + 2); // trước bậc tím, ngoài nền
    const [tx, tz] = palaceToWorld(p, 0, p.plinthR - 2.5); // trên nền, trước cửa
    expect(at(sx, sz)).toBe(true);
    expect(at(tx, tz)).toBe(true);
    expect(world.surface.heightAt(tx, tz)).toBeCloseTo(1, 5);
    expect(world.surface.heightAt(...palaceToWorld(p, 0, p.plinthR - 0.4))).toBeCloseTo(0.5, 5);
    // đi vòng sang hông nền cũng lên được (nền bậc quanh)
    expect(at(...palaceToWorld(p, p.plinthR - 1.5, 4))).toBe(true);
  });

  it('R-HANH-10: cửa vòm chỉ để nhìn — thân ốc, môi cửa, cột, đèn ngọc chặn; không vào trong ốc', () => {
    expect(at(...palaceToWorld(p, 0, 4))).toBe(false); // lòng cửa
    expect(at(...palaceToWorld(p, p.shellAt[0], p.shellAt[1]))).toBe(false); // tâm thân ốc
    expect(clearanceAt(colliders, ...palaceToWorld(p, 0, 5))).toBeLessThanOrEqual(0.45);
  });

  it('R-VA-1: hang đá, vỏ trai, cột cửa lặn chặn; bãi cát, lối cát san hô, san hô, rong đi qua được', () => {
    for (const c of sea.caves) expect(at(c.x, c.z)).toBe(false);
    for (const c of sea.clams) expect(at(c.x, c.z)).toBe(false);
    for (const c of sea.pillars) expect(at(c.x, c.z)).toBe(false);
    expect(sea.caves.length).toBeGreaterThanOrEqual(4);
    expect(at(13, 22)).toBe(true); // giữa bãi cát đông
    expect(at(0.4, 28)).toBe(true); // trên trục cát
  });

  it('R-HANH-10: ranh đi được — không ra ngoài vùng sương', () => {
    expect(at(0, 52)).toBe(false);
    expect(at(-34, 20)).toBe(false);
  });
});

describe('Long Cung — cảnh (V-110)', () => {
  it('R-NGAY-1: đáy biển luôn sáng — giờ cố định 11:00; không đàn chim, không đảo nổi, không núi xa', () => {
    expect(spec.dayNight.enabled).toBe(true);
    expect(spec.dayNight.gioCoDinh).toBe(11);
    expect(spec.flocks).toEqual([]);
    expect(spec.floating.islands).toEqual([]);
    expect(spec.farMountains.layers).toEqual([]);
  });

  it('R-BANDO-2: bản đồ lớn — 5 tên khu + 4 tên đình / lầu (V-275), dấu cổng "Chợ Đêm Đèn Hoa", không vòng trận', () => {
    const m = buildAreaMap(spec, { sceneNames: {} });
    expect(m.labels.filter((l) => l.kind === 'khu').map((l) => l.text)).toEqual(['Cung Vỏ Sò', 'Bãi Hạc', 'Quảng Trường', 'Thuỷ Trại', 'Chòi Tuần Biển']);
    // đình / lầu ghi tên nhà (không trùng tên khu); cổng Long Cung là dấu cổng
    expect(m.labels.filter((l) => l.kind === 'nha').map((l) => l.text)).toEqual(['Thuỷ Tạ', 'Lầu Trống', 'Lầu Chuông', 'Ngọc Các']);
    expect(m.icons.filter((i) => i.kind === 'son-mon')).toHaveLength(1);
    expect(m.icons.filter((i) => i.kind === 'cong-canh')).toHaveLength(1);
    expect(m.icons.some((i) => i.kind === 'vong-tran')).toBe(false);
  });

  it('đặc tả mặc định không có đáy biển — cảnh cũ không thêm vật nào', () => {
    expect(DEFAULT_SCENE.seaFloor).toBe(DEFAULT_SEA_FLOOR);
    const scene = new THREE.Scene();
    const c = new Colliders();
    const out = addSeaFloor(scene, c, DEFAULT_SCENE, () => 0);
    expect(scene.children).toHaveLength(0);
    expect(out.pads).toEqual([]);
    expect(c.circles).toHaveLength(0);
  });
});

describe('Long Cung — chỗ vào trò = NPC chủ trò Long Cung (V-262, V-264, V-275 đợt 0)', () => {
  const ok = reach(spec.player.start[0], spec.player.start[1]);
  const at = (x: number, z: number): boolean => ok.has(key(Math.round(x / STEP), Math.round(z / STEP)));
  /** điểm cách NPC `d` m theo hướng mặt (rotY 0 nhìn +z) */
  const truocMat = (n: { x: number; z: number; rotY?: number }, d: number): [number, number] => {
    const a = ((n.rotY ?? 0) * Math.PI) / 180;
    return [n.x + Math.sin(a) * d, n.z + Math.cos(a) * d];
  };
  const chuTro = (t: { npc?: string }) => spec.npcs.find((q) => q.id === t.npc && !q.trangTri)!;

  it('R-TRO-1: bốn chỗ vào là NPC chủ trò ở bốn góc quanh trục: Hang Cá (−14; 10) tây bắc, Bến Câu (−16; 31) tây nam, Án Ngọc (19; 14) đông bắc, Bãi Trai (20; 33) đông nam', () => {
    expect(spec.troTuVung).toEqual([
      { game: 'cau-ca', cap: 4, x: -16, z: 31, rotY: 0, name: 'Bến Câu', npc: 'quy-thua-tuong' },
      { game: 'dua-ca', cap: 4, x: -14, z: 10, rotY: 0, name: 'Hang Cá', npc: 'cua-tuong' },
      { game: 'xau-chuoi', cap: 4, x: 19, z: 14, rotY: 0, name: 'Án Ngọc', npc: 'long-nu' },
      { game: 'mo-ngoc', cap: 4, x: 20, z: 33, rotY: 0, name: 'Bãi Trai', npc: 'tom-binh' },
    ]);
    // NPC chủ trò đứng đúng chỗ vào; cụm vật cùng tâm, cùng hướng với NPC
    for (const t of spec.troTuVung) {
      const n = chuTro(t);
      expect(n).toMatchObject({ x: t.x, z: t.z });
      expect(spec.chuTro.cum.find((c) => c.x === t.x && c.z === t.z)?.rotY).toBe(n.rotY);
    }
  });

  it('R-TRO-1: trục cát thẳng bắc – nam (bãi hạc → bậc cung) + mỗi chủ trò một lối nhánh; NPC quay mặt dọc lối nhánh về trục (lệch ≤ 10°), lối dừng trước mặt 2,3 m', () => {
    const truc = spec.paths[0];
    expect(Math.abs(truc.from[0] - truc.to[0])).toBeLessThanOrEqual(1);
    expect(truc.to[1]).toBeLessThan(16);
    for (const t of spec.troTuVung) {
      const n = chuTro(t);
      const [fx, fz] = truocMat(n, 2.3);
      const lo = spec.paths.find((q) => Math.hypot(q.to[0] - fx, q.to[1] - fz) < 0.3);
      expect([t.name, !!lo]).toEqual([t.name, true]);
      const huong = (Math.atan2(lo!.from[0] - n.x, lo!.from[1] - n.z) * 180) / Math.PI;
      const lech = Math.abs((((n.rotY ?? 0) - huong + 540) % 360) - 180);
      expect([t.name, lech <= 10]).toEqual([t.name, true]);
      // đầu lối nhánh nằm trên trục
      expect(Math.abs(lo!.from[0] - 0.45)).toBeLessThanOrEqual(0.4);
    }
  });

  it('R-TRO-1: đứng trước mặt NPC 2,3 m đi tới được từ bãi hạc; trước mặt thoáng (không vật chặn trong 1,5 … 3 m); trục, lối nhánh, bậc tím vẫn trống', () => {
    for (const t of spec.troTuVung) {
      const n = chuTro(t);
      expect([t.name, at(...truocMat(n, 2.3))]).toEqual([t.name, true]);
      // Long Nữ đứng sau án ngọc (quầy chắn ngay trước mặt) — thoáng từ 2,3 m
      for (const d of t.game === 'xau-chuoi' ? [2.3, 2.6, 3] : [1.5, 2, 2.5, 3]) expect([t.name, d, clearanceAt(colliders, ...truocMat(n, d)) > 0.3]).toEqual([t.name, d, true]);
    }
    for (const z of [32, 26, 16]) expect(at(0.4, z)).toBe(true); // trục (z 20 là bệ Định Hải giữa quảng trường — đi vòng)
    expect(at(-6, 30.5)).toBe(true); // lối nhánh tây nam
    expect(at(8, 31)).toBe(true); // lối nhánh đông nam
    expect(at(-6, 15.8)).toBe(true); // lối nhánh tây bắc
    expect(at(9, 17)).toBe(true); // lối nhánh đông bắc
    expect(at(13, 22)).toBe(true); // giữa hai lối nhánh đông
    expect(clearanceAt(colliders, 1, 11)).toBeGreaterThan(0.4); // bậc tím trước cửa vẫn trống
  });

  it('R-TRO-1: cụm vật chặn (lưới phơi, ba hang, án ngọc, vỏ trai); các chỗ cách nhau ≥ 18 m — không co cụm', () => {
    expect(clearanceAt(colliders, -16.82, 32.55)).toBeLessThanOrEqual(0); // lưới phơi trên sàn Thuỷ Tạ (bến gỗ riêng bỏ — V-275)
    expect(clearanceAt(colliders, -16.46, 8.28)).toBeLessThanOrEqual(0); // hang giữa
    expect(clearanceAt(colliders, 18.09, 14.28)).toBeLessThanOrEqual(0); // án ngọc
    expect(spec.chuTro.cum.map((c) => c.kieu)).toEqual(['ben-cau', 'hang-ca', 'an-ngoc', 'bai-trai']);
    const cum = spec.chuTro.cum;
    for (let i = 0; i < cum.length; i++) for (let j = i + 1; j < cum.length; j++) expect(Math.hypot(cum[i].x - cum[j].x, cum[i].z - cum[j].z)).toBeGreaterThanOrEqual(18);
    // Bãi Trai: Tôm Binh Tuần Biển (chủ trò Mò ngọc), hai Tôm Binh lùa cá (trang trí) đứng hai bên Cua Tướng
    const tom = spec.npcs.filter((n) => n.id === 'tom-binh');
    expect(tom.map((n) => [n.x, n.z, !!n.trangTri])).toEqual([
      [-14.5, 11.25, true],
      [-13, 9.1, true],
      [20, 33, false],
    ]);
  });

  it('R-TRO-1: mỗi chủ trò ở nha môn của mình (tên trên bản đồ — khu hoặc đình V-275): Bến Câu ở Thuỷ Tạ, Hang Cá ở Thuỷ Trại, Án Ngọc ở Ngọc Các, Bãi Trai ở Chòi Tuần Biển', () => {
    const khu = (x: number, z: number): string | undefined => spec.site.areas.find((a) => x >= a.from[0] && x <= a.to[0] && z >= a.from[1] && z <= a.to[1])?.name;
    const dinh = (x: number, z: number): string | undefined => spec.buildings.find((b) => Math.hypot(b.x - x, b.z - z) < 5)?.title;
    expect(spec.troTuVung.map((t) => [t.name, khu(t.x, t.z) ?? dinh(t.x, t.z)])).toEqual([
      ['Bến Câu', 'Thuỷ Tạ'],
      ['Hang Cá', 'Thuỷ Trại'],
      ['Án Ngọc', 'Ngọc Các'],
      ['Bãi Trai', 'Chòi Tuần Biển'],
    ]);
  });
});
