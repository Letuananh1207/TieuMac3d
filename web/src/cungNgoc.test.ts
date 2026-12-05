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
const { phaNgay, checkDayNight } = await import('./scene/ngayDem');

const spec = loadScene('bong-lai').spec;
const sea = spec.seaFloor;
const p = sea.palace;
const colliders = new Colliders();
const scene3d = new THREE.Scene();
const world = buildWorld(scene3d, colliders, spec);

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
      if (seen.has(k) || Math.abs(ni * STEP - 2) > 46 || Math.abs(nj * STEP - 32) > 48) continue; // map V-277: x −40…44, z −12…77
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

  it('R-HANH-10: bãi hạc (0,5; 68), chỗ xuất phát (−0,75; 68) và cổng "Chợ Đêm Đèn Hoa" (−8,5; 71,2) ở mép nam (V-277); đi bộ tới tâm vùng cổng', () => {
    expect(spec.stoneYard).toMatchObject({ enabled: true, center: [0.5, 68] });
    expect(start).toEqual([-0.75, 68]);
    expect(spec.portals).toHaveLength(1);
    const r = portalRect(spec.portals[0]);
    expect(spec.portals[0].label).toBe('Chợ Đêm Đèn Hoa');
    expect([(r.minX + r.maxX) / 2, (r.minZ + r.maxZ) / 2]).toEqual([-8.5, 71.2]);
    expect(at(-8.5, 71.2)).toBe(true);
    // tới từ Chợ Đêm: nhìn về bắc (lệch ≤ 15°) — thấy cổng + trục + cung
    expect(Math.abs(spec.portals[0].arrive.rotY - 180)).toBeLessThanOrEqual(15);
    // chỗ đứng khi từ Chợ Đêm tới không vướng cột san hô
    expect(clearanceAt(colliders, ...spec.portals[0].arrive.at)).toBeGreaterThan(0.5);
  });

  it('R-HANH-10: Cung Vỏ Sò (22; 33) đông Quảng Trường (V-337) trên nền san hô hai bậc (mỗi bậc 0,5 m) — bước lên được tới trước cửa, mặt nền cao 1 m', () => {
    expect(p).toMatchObject({ enabled: true, x: 22, z: 33, plinthR: 10, plinthH: 1 });
    // cửa quay tây ra quảng trường; nền không lấn quảng trường, lối nhánh đông bắc, bãi Chòi Tuần Biển
    const [dx] = palaceToWorld(p, 0, p.plinthR);
    expect(dx).toBeLessThan(p.x - p.plinthR + 0.5);
    const plaza = sea.plazas[0];
    expect(Math.hypot(p.x - plaza.x, p.z - plaza.z)).toBeGreaterThan(plaza.r + p.plinthR + 1.5);
    expect(at(...palaceToWorld(p, 0, p.plinthR + 1))).toBe(true); // lối cát ngắn từ quảng trường tới bậc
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
    expect(at(-16, 40)).toBe(true); // bãi trống tây giữa hai nha môn
    expect(at(0.5, 36)).toBe(true); // trên trục cát
  });

  it('R-HANH-10: ranh đi được x −40 … 44, z −12 … 77 (V-277) — không ra ngoài vùng sương', () => {
    expect(spec.bounds).toMatchObject({ enabled: true, from: [-40, -12], to: [44, 77] });
    expect(at(0, 79)).toBe(false);
    expect(at(-43, 20)).toBe(false);
    expect(at(-38, 20)).toBe(true);
  });
});

describe('Long Cung — cảnh (V-110)', () => {
  it('R-NGAY-7: đáy biển theo giờ thật (không giờ cố định); không đàn chim, không đảo nổi, không núi xa', () => {
    expect(spec.dayNight.enabled).toBe(true);
    expect(spec.dayNight.gioCoDinh).toBe(-1);
    expect(spec.flocks).toEqual([]);
    expect(spec.floating.islands).toEqual([]);
    expect(spec.farMountains.layers).toEqual([]);
  });

  it('R-BANDO-2: bản đồ lớn — 7 tên khu (V-277 thêm Phố San Hô, V-332 Thuỷ Tinh Giảng Điện) + 4 tên đình / lầu (V-275), dấu cổng "Chợ Đêm Đèn Hoa", không vòng trận', () => {
    const m = buildAreaMap(spec, { sceneNames: {} });
    expect(m.labels.filter((l) => l.kind === 'khu').map((l) => l.text)).toEqual(['Cung Vỏ Sò', 'Bãi Hạc', 'Quảng Trường', 'Phố San Hô', 'Thuỷ Trại', 'Chòi Tuần Biển', 'Thuỷ Tinh Giảng Điện']); // + giảng điện V-332
    // đình / lầu ghi tên nhà (không trùng tên khu)
    expect(m.labels.filter((l) => l.kind === 'nha').map((l) => l.text)).toEqual(['Thuỷ Tạ', 'Lầu Trống', 'Lầu Chuông', 'Ngọc Các']);
    expect(m.icons.filter((i) => i.kind === 'son-mon')).toHaveLength(0); // V-279: bỏ cổng Long Cung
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

describe('Long Cung theo giờ (V-319)', () => {
  const mats = (): THREE.Material[] => {
    const out = new Set<THREE.Material>();
    scene3d.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      for (const x of Array.isArray(m) ? m : m ? [m] : []) out.add(x);
    });
    return [...out];
  };
  const hex = (m: THREE.Material): string => `#${(m as THREE.MeshBasicMaterial).color.getHexString()}`;
  const at = (gio: number): void => world.dayNight!.apply(phaNgay(gio, spec.dayNight.moc), 0);
  const beam = (): THREE.MeshBasicMaterial => mats().find((m) => m.userData.mauGio) as THREE.MeshBasicMaterial;
  const bio = (): THREE.Material[] => mats().filter((m) => m.userData.lampOpacity !== undefined && m.blending === THREE.AdditiveBlending);
  const selfLit = (): THREE.MeshLambertMaterial[] => mats().filter((m): m is THREE.MeshLambertMaterial => m instanceof THREE.MeshLambertMaterial && m.userData.lamp === 'den' && m.emissive.getHexString() === spec.seaFloor.night.coralGlow.slice(1));

  it('R-NGAY-7: bảng màu đêm dưới biển hợp lệ, không tối đen (R-NGAY-4); trời đêm xanh thẫm chứ không đen', () => {
    expect(checkDayNight(spec.dayNight)).toEqual([]);
    for (const h of [spec.dayNight.dem.sky.horizon, spec.dayNight.dem.fog]) {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
      expect((r + g + b) / 765).toBeGreaterThan(0.18); // sRGB — không đen kịt
      expect(b).toBeGreaterThan(r + 40); // xanh thẫm / tím than
    }
  });

  it('R-NGAY-7: 10:00 vệt nắng xanh ngọc, không quầng sinh vật / phù du, san hô không tự sáng', () => {
    at(10);
    expect(hex(beam())).toBe(spec.seaFloor.colors.beam);
    expect(bio().length).toBeGreaterThanOrEqual(2);
    for (const m of bio()) expect(m.visible).toBe(false);
    expect(selfLit().length).toBeGreaterThan(0);
    for (const m of selfLit()) expect(m.emissiveIntensity).toBe(0);
  });

  it('R-NGAY-7: 17:50 vệt nắng ngả đỏ cam; 21:00 ánh trăng bạc mờ hơn, san hô / rong tự sáng, quầng sinh vật + phù du hiện', () => {
    at(17.85);
    const dusk = beam().color;
    expect(dusk.r).toBeGreaterThan(dusk.b);
    const dayOpacity = spec.seaFloor.beamOpacity;
    at(21);
    expect(hex(beam())).toBe(spec.seaFloor.night.beamDem);
    expect(beam().opacity).toBeCloseTo(dayOpacity * spec.seaFloor.night.beamDemOpacity, 5);
    for (const m of bio()) expect(m.visible).toBe(true);
    for (const m of selfLit()) expect(m.emissiveIntensity).toBeGreaterThan(0.5);
    at(11); // trả về ngày cho test khác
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

  it('R-TRO-1: bốn chỗ vào là NPC chủ trò ở bốn góc quanh trục (V-277 giãn): Hang Cá (−24; 12) tây bắc, Bến Câu (−24; 53) tây nam, Án Ngọc (28; 16) đông bắc, Bãi Trai (28; 53) đông nam', () => {
    expect(spec.troTuVung).toEqual([
      { game: 'cau-ca', cap: 4, x: -24, z: 53, rotY: 0, name: 'Bến Câu', npc: 'quy-thua-tuong' },
      { game: 'dua-ca', cap: 4, x: -24, z: 12, rotY: 0, name: 'Hang Cá', npc: 'cua-tuong' },
      { game: 'xau-chuoi', cap: 4, x: 28, z: 16, rotY: 0, name: 'Án Ngọc', npc: 'long-nu' },
      { game: 'mo-ngoc', cap: 4, x: 28, z: 53, rotY: 0, name: 'Bãi Trai', npc: 'tom-binh' },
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
    for (const z of [48, 40, 24, 16]) expect(at(0.4, z)).toBe(true); // trục (z 29 là bệ Định Hải giữa quảng trường — đi vòng)
    expect(at(-10.6, 52.4)).toBe(true); // lối nhánh tây nam
    expect(at(13.1, 52.5)).toBe(true); // lối nhánh đông nam
    expect(at(-10.8, 21.2)).toBe(true); // lối nhánh tây bắc
    expect(at(13.2, 23)).toBe(true); // lối nhánh đông bắc
    expect(at(13, 44)).toBe(true); // giữa hai lối nhánh đông (giữa Cung Vỏ Sò và Phố San Hô — V-337)
    expect(clearanceAt(colliders, 1, 11)).toBeGreaterThan(0.4); // lối vào giảng điện (cuối trục) vẫn trống — V-337
  });

  it('R-TRO-1: cụm vật chặn (lưới phơi, ba hang, án ngọc, vỏ trai); các chỗ cách nhau ≥ 30 m (V-277) — không co cụm', () => {
    expect(clearanceAt(colliders, -24.82, 54.55)).toBeLessThanOrEqual(0); // lưới phơi trên sàn Thuỷ Tạ (bến gỗ riêng bỏ — V-275)
    expect(clearanceAt(colliders, -26.46, 10.28)).toBeLessThanOrEqual(0); // hang giữa
    expect(clearanceAt(colliders, 27.14, 16.4)).toBeLessThanOrEqual(0); // án ngọc
    expect(spec.chuTro.cum.map((c) => c.kieu)).toEqual(['ben-cau', 'hang-ca', 'an-ngoc', 'bai-trai']);
    const cum = spec.chuTro.cum;
    for (let i = 0; i < cum.length; i++) for (let j = i + 1; j < cum.length; j++) expect(Math.hypot(cum[i].x - cum[j].x, cum[i].z - cum[j].z)).toBeGreaterThanOrEqual(30); // V-277: 18 → 30 m
    // Bãi Trai: Tôm Binh Tuần Biển (chủ trò Mò ngọc), hai Tôm Binh lùa cá (trang trí) đứng hai bên Cua Tướng
    const tom = spec.npcs.filter((n) => n.id === 'tom-binh');
    expect(tom.map((n) => [n.x, n.z, !!n.trangTri])).toEqual([
      [-24.5, 13.25, true],
      [-23, 11.1, true],
      [28, 53, false],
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
