import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from './collision/colliders';
import { canStep } from './player/controller';
import { clearanceAt } from './scene/routeCheck';

/**
 * Long Cung — công trình (V-275 đợt 1, concept 2026-11-24.12; R-HANH-10, R-TRO-1, R-NPC-12, R-NGOI-1, R-VA-1, R-HUD-4): cổng bài
 * phường biển trống, quảng trường (bệ Định Hải, 4 cột rồng, lầu trống / lầu chuông), phố 4 nhà ốc kín + đèn minh châu, bốn nha
 * môn (Thuỷ Tạ có ghế, Thuỷ Trại, Ngọc Các, Chòi Tuần Biển). Cảnh thật đủ lớp.
 */
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : key === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }) });
vi.stubGlobal('window', { devicePixelRatio: 1, innerWidth: 390, innerHeight: 844, addEventListener: () => {} });

const { loadScene } = await import('./scene/loadSpec');
const { buildWorld } = await import('./scene/world');
const { DEFAULT_SCENE } = await import('./scene/spec');
const { addSeaTown } = await import('./scene/congTrinhBien');

const spec = loadScene('bong-lai').spec;
const sea = spec.seaFloor;
const colliders = new Colliders();
const world = buildWorld(new THREE.Scene(), colliders, spec);

const STEP = 0.5;
const key = (i: number, j: number): string => `${i},${j}`;
function reach(x0: number, z0: number): Set<string> {
  const seen = new Set<string>([key(Math.round(x0 / STEP), Math.round(z0 / STEP))]);
  const queue: [number, number][] = [[Math.round(x0 / STEP), Math.round(z0 / STEP)]];
  while (queue.length) {
    const [i, j] = queue.pop()!;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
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
const ok = reach(spec.player.start[0], spec.player.start[1]);
const at = (x: number, z: number): boolean => ok.has(key(Math.round(x / STEP), Math.round(z / STEP)));
const blocked = (x: number, z: number): boolean => clearanceAt(colliders, x, z) <= 0;
const building = (id: string) => spec.buildings.find((b) => b.id === id)!;

describe('Long Cung — cổng + quảng trường + phố (V-275 đợt 1)', () => {
  it('R-HANH-10, R-HUD-4: cổng bài phường ba gian ở (0,3; 33,6) trên trục — biển trống (không chữ), đi qua lòng cổng được, trụ chặn', () => {
    expect(spec.gates).toHaveLength(1);
    expect(spec.gates[0]).toMatchObject({ x: 0.3, z: 33.6, blank: true });
    expect(spec.gates[0].hanTitle).toBeUndefined();
    expect(at(0.4, 33.6)).toBe(true);
    expect(blocked(0.3 - 1.85, 33.6)).toBe(true); // trụ trong
    expect(blocked(0.3 + 1.85, 33.6)).toBe(true);
    expect(spec.gates[0].roof).toBe('cong'); // mái cong vểnh, không đầu đao gai
  });

  it('R-HANH-10: quảng trường tròn (0,6; 20) — bệ Định Hải giữa chặn, đi vòng được; 4 cột rồng chặn; lầu trống tây / lầu chuông đông là đình đi vào được', () => {
    expect(sea.plazas).toEqual([{ x: 0.6, z: 20, r: 6 }]);
    expect(blocked(0.6, 20)).toBe(true);
    for (const [x, z] of [[0.6, 22.5], [-2.2, 20], [3.4, 20], [0.6, 17.4]] as const) expect([x, z, at(x, z)]).toEqual([x, z, true]);
    expect(sea.dragonPillars).toHaveLength(4);
    for (const p of sea.dragonPillars) expect(blocked(p.x, p.z)).toBe(true);
    const trong = building('lau-trong');
    const chuong = building('lau-chuong');
    expect(trong.x).toBeLessThan(0);
    expect(chuong.x).toBeGreaterThan(0);
    for (const b of [trong, chuong]) {
      expect(b.kind).toBe('dinh');
      expect(blocked(b.x, b.z)).toBe(true); // trống / chuông giữa lầu
      expect(at(b.x, b.z + 1.2)).toBe(true); // đứng trong lầu (lối vào nam)
    }
    expect(sea.bells.map((b) => b.kind)).toEqual(['trong', 'chuong']);
  });

  it('R-HANH-10: phố — 4 nhà ốc kín (chặn, không vào được) hai bên trục giữa cổng và quảng trường + 8 đèn minh châu', () => {
    expect(sea.shellHouses).toHaveLength(4);
    for (const h of sea.shellHouses) {
      expect(blocked(h.x, h.z)).toBe(true);
      expect(h.z).toBeGreaterThan(24);
      expect(h.z).toBeLessThan(33.6);
    }
    expect(sea.shellHouses.filter((h) => h.x < 0.5)).toHaveLength(2);
    expect(sea.lamps).toHaveLength(8);
    expect(world.surface.heightAt(0.4, 30)).toBeCloseTo(0, 5); // trục không có bậc / sàn chắn
  });

  it('R-VA-1: lối trục, bốn lối nhánh vẫn thông sau khi thêm công trình', () => {
    for (const z of [35, 32, 29, 26, 23]) expect([z, at(0.4, z)]).toEqual([z, true]);
    for (const [x, z] of [[-6, 30.5], [-11, 30.7], [8, 31.2], [14, 32], [-6, 15.8], [-10, 12.7], [9, 17], [14, 15.5]] as const) expect([x, z, at(x, z)]).toEqual([x, z, true]);
  });
});

describe('Long Cung — bốn nha môn (V-275 đợt 1)', () => {
  const npc = (id: string) => spec.npcs.find((n) => n.id === id && !n.trangTri)!;
  /** có công trình (đình / trại / chòi) sau lưng NPC trong `d` m — NPC không đứng chơi vơi (R-NPC-12) */
  const framed = (n: { x: number; z: number; rotY?: number }, pts: { x: number; z: number }[], d: number): boolean => {
    const a = ((n.rotY ?? 0) * Math.PI) / 180;
    return pts.some((p) => {
      const dx = p.x - n.x;
      const dz = p.z - n.z;
      return Math.hypot(dx, dz) <= d && dx * Math.sin(a) + dz * Math.cos(a) < 0;
    });
  };

  it('R-NPC-12: mỗi chủ trò có công trình của mình ngay sau lưng (≤ 6 m): Thuỷ Tạ, Thuỷ Trại, Ngọc Các, Chòi Tuần Biển', () => {
    expect(framed(npc('quy-thua-tuong'), [building('thuy-ta')], 6)).toBe(true);
    expect(framed(npc('cua-tuong'), sea.camps.map((c) => ({ x: c.x, z: c.z - 0.01 })), 1.5)).toBe(true);
    expect(framed(npc('long-nu'), [building('ngoc-cac')], 6)).toBe(true);
    expect(framed({ ...npc('tom-binh') }, sea.towers, 6)).toBe(true);
  });

  it('R-NGOI-1: Thuỷ Tạ (đình 4 cột mái lam ngọc trên sàn gỗ nhô ra vực xanh) có 2 ghế tựa ngồi được; sàn gỗ cao 0,28 bước lên được', () => {
    const ta = building('thuy-ta');
    expect(ta).toMatchObject({ kind: 'dinh', benches: true, roof: 'cong' });
    const seats = world.seats.filter((s) => Math.hypot(s.x - ta.x, s.z - ta.z) < 2.5);
    expect(seats).toHaveLength(2);
    expect(at(ta.x, ta.z)).toBe(true); // giữa đình — tới được (ngồi ghế trong tầm 1,2 m)
    // Quy Thừa Tướng ngồi trên sàn (sàn nâng NPC + cụm vật), sàn nhô ra trên vực xanh
    const quy = spec.npcs.find((q) => q.id === 'quy-thua-tuong')!;
    expect(world.surface.heightAt(quy.x, quy.z)).toBeCloseTo(0.28, 5);
    expect(spec.chuTro.cum.find((q) => q.kieu === 'ben-cau')?.san).toBe(0.28);
    const d = sea.decks[0];
    expect(world.surface.heightAt(d.x - d.w / 2 + 0.3, d.z - d.d / 2 + 0.3)).toBeCloseTo(0.28, 5);
    expect(at(d.x - d.w / 2 + 0.4, d.z + d.d / 2 - 0.4)).toBe(true);
    const pit = sea.pits[0];
    expect(Math.hypot(pit.x - ta.x, pit.z - ta.z)).toBeLessThan(7); // vực xanh cạnh thuỷ tạ
    expect(pit.z + pit.r).toBeGreaterThan(d.z - d.d / 2 + 0.5); // sàn nhô ra trên vực
  });

  it('R-VA-1: Thuỷ Trại — trụ cổng, lều, giá binh khí, rào chặn; Ngọc Các — cột lầu chặn, nền tròn bước lên được; Chòi Tuần — cọc + thang chặn', () => {
    const c = sea.camps[0];
    const a = ((c.rotY ?? 0) * Math.PI) / 180;
    const w = (lx: number, lz: number): [number, number] => [c.x + lx * Math.cos(a) + lz * Math.sin(a), c.z - lx * Math.sin(a) + lz * Math.cos(a)];
    expect(blocked(...w(c.w / 2, 0))).toBe(true);
    expect(blocked(...w(-c.w / 2, 0))).toBe(true);
    expect(blocked(...w(c.w / 2 - 1.45, -c.d + 1.8))).toBe(true); // lều (hai bên sau, ngoài hàng hang)
    expect(blocked(...w(-(c.w / 2 - 1.45), -c.d + 1.8))).toBe(true);
    expect(at(...w(0, -c.d))).toBe(false); // rào sau: cọc dày, không lách qua
    const nc = building('ngoc-cac');
    expect(nc).toMatchObject({ kind: 'dinh', sides: 6, eaves: 2 });
    const r = sea.rounds[0];
    expect(world.surface.heightAt(r.x - r.r + 0.3, r.z)).toBeCloseTo(0.28, 5);
    expect(at(r.x - r.r + 0.3, r.z + 1.5)).toBe(true);
    const t = sea.towers[0];
    expect(blocked(t.x + t.size / 2, t.z + t.size / 2)).toBe(true);
  });

  it('đặc tả mặc định không có công trình — cảnh cũ không thêm vật nào', () => {
    const scene = new THREE.Scene();
    const c = new Colliders();
    const out = addSeaTown(scene, c, DEFAULT_SCENE.seaFloor, () => 0, '#888888');
    expect(scene.children).toHaveLength(0);
    expect(out.pads).toEqual([]);
    expect(c.circles).toHaveLength(0);
    expect(DEFAULT_SCENE.gates.some((g) => g.blank)).toBe(false);
  });
});
