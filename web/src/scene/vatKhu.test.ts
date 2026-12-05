import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from '../collision/colliders';

/**
 * Từ gắn theo **khu** (R-VAT-2, L-?1 "菜 vẫn lệch"): vườn rau 菜, ao / nước 水 / 鱼, luống chè 茶, cửa vào nhà 门 — bong bóng neo vào
 * **một phần tử thấy được của khu gần người chơi nhất** (luống có rau, mép nước, đoạn luống chè, cánh cửa thật), không phải tâm khu
 * (rơi vào lối đi giữa hai mảnh vườn). Khu không có phần tử thấy được (mọi luống trống) → không hiện từ.
 */
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : key === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }) });
vi.stubGlobal('window', { devicePixelRatio: 1, innerWidth: 390, innerHeight: 844, addEventListener: () => {} });

const { HOME_SCENE, loadScene, REGION_SCENES } = await import('./loadSpec');
const { buildWorld } = await import('./world');
const { spotGan } = await import('./vatNeo');
const { vatTuSpots } = await import('./vatTu');
const { teaSegments } = await import('./luongCheLayout');

const TOL = 0.3;
const flat = (): number => 0;

function world(id: string) {
  const spec = loadScene(id).spec;
  return { spec, w: buildWorld(new THREE.Scene(), new Colliders(), spec) };
}

describe('R-VAT-2 (L-?1): từ theo khu neo vào phần tử thấy được gần nhất', () => {
  it('R-VAT-2 (L-?1): Nhà của ta — mọi luống trống → không có bong bóng 菜; có rau → 菜 trên đúng luống có rau (≤ 0,3 m), không trên lối giữa', () => {
    const { spec, w } = world('nha-ta');
    const rau = vatTuSpots(spec).find((s) => s.kind === 'rau');
    expect(rau).toBeDefined();
    const plots = spec.garden.plots;
    const player = { x: 0, z: 1.3 }; // đứng trên lối đá trục giữa hai mảnh vườn (ảnh người dùng)
    w.garden!.crops.show(plots.map(() => null));
    expect(spotGan(rau!, player, w.vatNeo, flat)).toBeNull();
    // chỉ luống o-4 (phía đông) đang lớn
    const i = 3;
    w.garden!.crops.show(plots.map((_, k) => (k === i ? { crop: 'cai', stage: 'lon' } : null)));
    const n = spotGan(rau!, player, w.vatNeo, flat);
    expect(n).not.toBeNull();
    expect(Math.hypot(n!.x - plots[i].x, n!.z - plots[i].z)).toBeLessThanOrEqual(TOL);
    expect(n!.y).toBeGreaterThan(0.2);
    expect(n!.y).toBeLessThan(2);
    // hai luống có rau → luống gần người chơi hơn
    w.garden!.crops.show(plots.map((_, k) => (k === 0 || k === 3 ? { crop: 'cai', stage: 'chin' } : null)));
    const near = spotGan(rau!, { x: plots[0].x + 0.5, z: plots[0].z + 2 }, w.vatNeo, flat);
    expect(Math.hypot(near!.x - plots[0].x, near!.z - plots[0].z)).toBeLessThanOrEqual(TOL);
    // vừa gieo (ụ đất) chưa phải rau; cúc / lúa không phải 菜
    w.garden!.crops.show(plots.map((_, k) => (k === 0 ? { crop: 'cai', stage: 'vua-gieo' } : k === 1 ? { crop: 'cuc', stage: 'chin' } : k === 2 ? { crop: 'lua', stage: 'lon' } : null)));
    expect(spotGan(rau!, player, w.vatNeo, flat)).toBeNull();
  });

  it('R-VAT-2 (V-202): Nhà của ta — 西瓜 chỉ trên luống dưa hấu đang chín; dưa đang lớn / cây khác → không có', () => {
    const { spec, w } = world('nha-ta');
    const dua = vatTuSpots(spec).find((s) => s.kind === 'dua');
    expect(dua).toMatchObject({ key: 'khu:dua', khu: { loai: 'song' } });
    const plots = spec.garden.plots;
    const player = { x: 0, z: 1.3 };
    w.garden!.crops.show(plots.map((_, k) => (k === 1 ? { crop: 'dua', stage: 'lon' } : k === 2 ? { crop: 'cai', stage: 'chin' } : null)));
    expect(spotGan(dua!, player, w.vatNeo, flat)).toBeNull();
    w.garden!.crops.show(plots.map((_, k) => (k === 1 ? { crop: 'dua', stage: 'chin' } : null)));
    const n = spotGan(dua!, player, w.vatNeo, flat);
    expect(n).not.toBeNull();
    expect(Math.hypot(n!.x - plots[1].x, n!.z - plots[1].z)).toBeLessThanOrEqual(TOL);
  });

  it('R-VAT-2 (V-202): từ trên NPC đi theo phần lúc chạy (đầu NPC); NPC đang thoại → không phần → không hiện', () => {
    const spec = loadScene(HOME_SCENE).spec;
    const thay = vatTuSpots(spec).find((s) => s.key === 'npc:su-phu')!;
    let at: { x: number; z: number; top: number; r: number }[] = [{ x: 30, z: 5, top: 1.8, r: 0.4 }];
    const src = { get: () => null, parts: (k: string) => (k === 'npc:su-phu' ? at : null) };
    const n = spotGan(thay, { x: 29, z: 5 }, src, flat);
    // theo NPC (đã đi tới 30, 5), không theo toạ độ đặc tả
    expect(n).toMatchObject({ kind: 'thay', x: 30, z: 5 });
    expect(n!.y).toBeCloseTo(2.1);
    at = []; // đang thoại / NPC ẩn
    expect(spotGan(thay, { x: 29, z: 5 }, src, flat)).toBeNull();
  });

  it('R-VAT-2 (L-?1): Nhà của ta — 门 trên cánh cửa thật của nhà (gian giữa mặt tiền), không lơ lửng giữa sân trước cửa', () => {
    const { spec, w } = world('nha-ta');
    const cua = vatTuSpots(spec).filter((s) => s.kind === 'cua');
    expect(cua.length).toBe(1);
    const b = spec.buildings.find((x) => x.id === 'chinh-phong')!;
    const n = spotGan(cua[0], { x: 0, z: -4 }, w.vatNeo, flat)!;
    const front = b.z + b.d / 2 - 0.11; // mặt ngoài tường trước (nha_o.ts: d/2 − WALL/2)
    expect(Math.abs(n.x - b.x)).toBeLessThanOrEqual(TOL);
    expect(Math.abs(n.z - front)).toBeLessThanOrEqual(TOL);
    expect(n.y).toBeGreaterThan(2.3); // trên lanh tô cửa
    expect(n.y).toBeLessThan(3.4); // dưới biển + mái
  });

  it('R-VAT-2 (L-?1): gian trong — 门 trên hai cánh cửa ra ở hồi tây', () => {
    const { spec, w } = world('nha-ta-trong');
    const cua = vatTuSpots(spec).filter((s) => s.kind === 'cua');
    expect(cua.length).toBe(1);
    const n = spotGan(cua[0], { x: -3.8, z: 2.6 }, w.vatNeo, flat)!;
    expect(Math.abs(n.z - 2.6)).toBeLessThanOrEqual(TOL);
    expect(n.x).toBeLessThan(-6.2);
    expect(n.y).toBeGreaterThan(2.5);
    expect(n.y).toBeLessThan(3.2);
  });

  it('R-VAT-2 (L-?1): Khởi Nguyên Trấn — 水 giữa mặt ao nhỏ (không trên bờ / đầu nhân vật), 茶 trên đoạn luống chè gần nhất', () => {
    const { spec, w } = world(HOME_SCENE);
    const spots = vatTuSpots(spec);
    const pond = spec.water[2]; // ao trấn 10 × 6
    const player = { x: pond.x + 1, z: pond.z + (pond.d ?? 0) / 2 + 2 }; // bờ nam, cách mép 2 m
    const nuoc = spots.filter((s) => s.kind === 'nuoc').map((s) => spotGan(s, player, w.vatNeo, flat)!);
    const p = nuoc.reduce((a, b) => (Math.hypot(b.x - pond.x, b.z - pond.z) < Math.hypot(a.x - pond.x, a.z - pond.z) ? b : a));
    expect(Math.hypot(p.x - pond.x, p.z - pond.z)).toBeLessThanOrEqual(TOL);
    const tra = spots.find((s) => s.kind === 'tra' && !s.key?.startsWith('nha:'))!; // không phải Trà lâu (nhà 茶)
    const segs = spec.teaRows.flatMap((r) => teaSegments(r, spec.teaStyle));
    const at = { x: segs[0].x - 1, z: segs[0].z + 0.6 };
    const t = spotGan(tra, at, w.vatNeo, flat)!;
    const best = segs.reduce((a, s) => (Math.hypot(s.x - at.x, s.z - at.z) < Math.hypot(a.x - at.x, a.z - at.z) ? s : a));
    expect(Math.hypot(t.x - best.x, t.z - best.z)).toBeLessThanOrEqual(TOL);
    expect(t.y).toBeGreaterThan(best.height);
  });

  it('R-VAT-2 (L-?1): Chợ Đêm — kênh dài 46 m: 水 ở mặt nước ngay phía người chơi, trong lòng kênh, không ở tâm kênh xa', () => {
    const { spec, w } = world('giang-nam');
    const canal = spec.water[0];
    const s = vatTuSpots(spec).find((x) => x.kind === 'nuoc' && x.x === canal.x && x.z === canal.z)!;
    const player = { x: canal.x - 15, z: canal.z - (canal.d ?? 0) / 2 - 1.5 }; // bờ bắc, đầu tây kênh
    const n = spotGan(s, player, w.vatNeo, flat)!;
    expect(Math.abs(n.x - player.x)).toBeLessThanOrEqual(TOL);
    expect(n.z).toBeGreaterThan(canal.z - (canal.d ?? 0) / 2); // trong lòng kênh
    expect(n.z).toBeLessThan(canal.z - (canal.d ?? 0) / 2 + 1.5); // sát bờ phía người chơi
  });

  it('R-VAT-2 (L-?1), R-LANG-11: ao làng (chỗ câu — V-335) — 鱼 giữa mặt ao cá', () => {
    const { spec, w } = world('lang-que');
    const ca = vatTuSpots(spec).find((s) => s.kind === 'ca')!;
    const p = spec.farm.pond;
    const n = spotGan(ca, { x: p.x, z: p.z - p.r - 2 }, w.vatNeo, flat)!;
    expect(Math.hypot(n.x - p.x, n.z - p.z)).toBeLessThanOrEqual(TOL);
  });

  it('R-VAT-2 (L-?1): rà mọi map — không còn từ nào neo tâm khu (vườn, nước, chè, ao cá, cửa vào nhà đều có khu / dấu)', () => {
    for (const id of [HOME_SCENE, ...REGION_SCENES]) {
      const spec = loadScene(id).spec;
      for (const s of vatTuSpots(spec)) {
        if (['rau', 'nuoc', 'ca', 'tra'].includes(s.kind) && !s.key?.startsWith('nha:') && !s.key?.startsWith('prop:')) expect(s.khu, `${id} ${s.kind}`).toBeDefined();
        if (s.kind === 'cua') expect(s.key, `${id} cửa`).toBeDefined();
      }
    }
  });
});
