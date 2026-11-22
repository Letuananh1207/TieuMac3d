import { readFileSync } from 'node:fs';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Colliders } from '../collision/colliders';
import { CROP_LOOKS, CROP_STAGES, cropPart, CropLayer } from './cayTrong';
import { DEFAULT_SCENE } from './spec';
import { resolveSceneSpec } from './specCheck';
import { borderBoxes, checkGarden, fenceSegments, GARDEN_PLOT_IDS, gardenZone, inBox, tapPlan } from './vuonLayout';
import { addGarden } from './vuonLuong';

const NHA = resolveSceneSpec(JSON.parse(readFileSync(new URL('../../../design/scene/nha-ta.json', import.meta.url), 'utf8')));
const g = NHA.spec.garden;

describe('vườn rau — bố cục "Trục giữa" (R-VUON-1, V-82)', () => {
  it('R-VUON-1: cảnh mặc định có rào (như cũ); Nhà của ta (V-177 gia viên mới, V-183 gộp một khối): vườn không rào, 8 luống (V-219: bỏ cột trái) gom bên trái lối trục (V-221 sang đông, V-236 về tây), một khối luống 2 cột × 4 hàng trong một viền cuội (o-1, o-2 hàng gần chỗ xuất hiện, o-10, o-11 gần nhà), đặc tả không lỗi', () => {
    expect(DEFAULT_SCENE.garden.enabled).toBe(false);
    expect(DEFAULT_SCENE.garden.layout).toBe('rao');
    expect(NHA.problems).toEqual([]);
    expect(g.enabled).toBe(true);
    expect(g.layout).toBe('mo');
    expect(g.plots.map((p) => p.id)).toEqual(GARDEN_PLOT_IDS);
    expect(g.plots.filter((p) => p.x < 0)).toHaveLength(8);
    expect(new Set(g.plots.map((p) => p.x))).toEqual(new Set([-3.4, -6]));
    expect(new Set(g.plots.map((p) => p.z))).toEqual(new Set([5.55, 2.95, 0.35, -2.25]));
    // thứ tự mã giữ như cũ (dữ liệu cây đang trồng không lệch): o-1 … o-5 nửa gần chỗ xuất hiện, o-7 … o-11 nửa gần nhà
    expect(g.plots.slice(0, 4).every((p) => p.z >= 2.95)).toBe(true);
    expect(g.plots.slice(4).every((p) => p.z <= 0.35)).toBe(true);
    // hàng cách đều 2,6 m → khe đất 1 m giữa mọi luống (không còn dải cỏ giữa hai khối)
    expect([...new Set(g.plots.map((p) => p.z))].sort((a, b) => b - a).map((z, i, a) => (i ? +(a[i - 1] - z).toFixed(6) : 2.6))).toEqual([2.6, 2.6, 2.6, 2.6]);
    // lối trục rộng 2,6 m (x ±1,3) không đè luống, chừa ≥ 1 m; lối giữa các luống ≥ 1 m
    for (const p of g.plots) expect(Math.abs(p.x) - g.size / 2).toBeGreaterThanOrEqual(1.3 + 1);
    expect(fenceSegments(g)).toEqual([]);
    expect(borderBoxes(g)).toEqual([{ x0: -7.15, x1: -2.25, z0: -3.4, z1: 6.7 }]); // một viền cuội bao cả khối
  });

  it('R-VUON-1: viền đá cuội + luống không chặn người; không còn thùng thu mua (V-121) — mép lối bên phải trống', () => {
    const c = new Colliders();
    addGarden(new THREE.Scene(), c, g, NHA.spec.look);
    expect(c.boxes).toHaveLength(0);
    expect('bin' in g).toBe(false);
    for (const [x, z] of [[2.2, 0], [-3.4, 3.2], [-7.3, 0.6], [-6, -0.9], [-6, 4.1]]) {
      const q = { x, z };
      c.resolve(q, 0.4);
      expect(q).toEqual({ x, z });
    }
    const b = { x: 2.3, z: 5 }; // chỗ thùng cũ
    c.resolve(b, 0.4);
    expect(b).toEqual({ x: 2.3, z: 5 });
  });

  it('R-VUON-1: kiểm đặc tả — thiếu luống, luống ngoài viền, hai luống sát (< 1 m) → báo lỗi', () => {
    const plots = g.plots.slice(2).concat({ id: 'o-1', x: 30, z: 0 }, { id: 'o-2', x: -3.4, z: 3.95 });
    const bad = { ...NHA.spec, garden: { ...g, plots: plots.filter((p) => p.id !== 'o-11') } };
    const out = checkGarden(bad);
    expect(out.some((m) => m.includes('cần đủ 8 luống'))).toBe(true);
    expect(out.some((m) => m.includes('khung viền'))).toBe(true);
    expect(out.some((m) => m.includes('lối giữa hai luống'))).toBe(true);
    expect(checkGarden({ ...NHA.spec, garden: { ...g, border: [] } }).some((m) => m.includes('garden.border'))).toBe(true);
  });

  it('R-VUON-2: chạm luống — trong vườn (vùng luống nới 2,5 m — V-177, chỗ xuất hiện + lối trục ngoài vùng) → mở ngay; xa hơn mà ≤ 25 m → tự đi tới rồi mở; > 25 m → không', () => {
    const z = gardenZone(g);
    for (const [v, want] of [[z.x0, -9.3], [z.x1, -0.1], [z.z0, -5.55], [z.z1, 8.85]]) expect(v).toBeCloseTo(want, 6);
    const o11 = g.plots.find((p) => p.id === 'o-11')!;
    const o2 = g.plots.find((p) => p.id === 'o-2')!;
    expect([o11.x, o11.z]).toEqual([-6, -2.25]);
    expect(tapPlan(g, { x: -1.5, z: 2 }, o11)).toBe('mo-ngay');
    expect(tapPlan(g, { x: 0, z: 2 }, o11)).toBe('di-toi'); // trên lối trục
    expect(tapPlan(g, { x: 0, z: 6.5 }, o11)).toBe('di-toi'); // chỗ xuất hiện (ngay ngoài vùng)
    expect(tapPlan(g, { x: 0, z: -7 }, o2)).toBe('di-toi'); // sân trước nhà
    expect(tapPlan(g, { x: 20, z: -20 }, o11)).toBe('khong'); // cách 31 m
    expect(inBox(z, 0, -7)).toBe(false); // đi lên sân trước nhà → ra khỏi vườn → vòng đóng
    // vườn có rào (cảnh cũ): chỉ trong rào mới mở
    const rao = { ...g, layout: 'rao' as const, fence: { from: [-8, -5] as [number, number], to: [8, 5] as [number, number], gate: 0, gateWidth: 1.6, height: 0.6 } };
    expect(tapPlan(rao, { x: 0, z: 6.5 }, o11)).toBe('khong');
    expect(tapPlan(rao, { x: 0, z: 2 }, o11)).toBe('mo-ngay');
  });
});

describe('cây trên luống (R-VUON-4)', () => {
  it('R-VUON-4: 8 cây × 3 dáng có hình trong gói Kenney; vừa gieo = ụ đất; cây lạ → lá', () => {
    expect(Object.keys(CROP_LOOKS)).toEqual(['cai', 'cu-cai', 'ngo', 'lua', 'bi', 'cuc', 'dua', 'tra']);
    for (const crop of Object.keys(CROP_LOOKS)) {
      for (const stage of CROP_STAGES) {
        const f = new URL(`../../../design/models/thuc-vat/vuon/${cropPart({ crop, stage }).shape}.glb`, import.meta.url);
        expect(readFileSync(f, 'utf8').length).toBeGreaterThan(0);
      }
    }
    expect(cropPart({ crop: 'lua', stage: 'vua-gieo' }).shape).toBe('dat');
    expect(cropPart({ crop: 'la', stage: 'chin' }).shape).toBe('la-b');
  });

  it('R-VUON-4: mọi cây gộp một lưới; cùng dáng → không dựng lại', () => {
    const scene = new THREE.Scene();
    const layer = new CropLayer(scene, [{ x: 0, y: 0, z: 0, size: 1.6 }, { x: 2, y: 0, z: 0, size: 1.6 }], NHA.spec.look, 1.6);
    layer.show([{ crop: 'cai', stage: 'chin' }, null]);
    const geo = layer.mesh.geometry;
    expect(layer.triangles).toBeGreaterThan(0);
    layer.show([{ crop: 'cai', stage: 'chin' }, null]);
    expect(layer.mesh.geometry).toBe(geo);
    layer.show([null, null]);
    expect(layer.triangles).toBe(0);
    expect(scene.children.filter((o) => o instanceof THREE.Mesh)).toHaveLength(1);
  });
});
