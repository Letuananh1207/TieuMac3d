import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { grassBlocked, grassOnBuilt } from './coLoaiTru';
import { loadScene, HOME_SCENE } from './loadSpec';
import { checkLook, DEFAULT_LOOK, withLawnParam } from './look';
import { buildHeightfield } from './terrainHeight';
import { addLawnExtras, lawnMask, maskAt } from './thamCo';

// V-348: mặt cỏ — mặc định (DEFAULT_LOOK) giữ cảnh cũ; các cảnh cỏ chốt `ve-tay-reu` (B + rêu) qua đặc tả; Canvas 3D `?co=cu|a|b|c`
describe('mặt cỏ (V-348, thamCo.ts)', () => {
  const spec = loadScene(HOME_SCENE).spec;
  const hf = buildHeightfield(spec.terrain, spec.paths);

  it('mặc định `cu`; cảnh cỏ chốt `ve-tay-reu`, sa mạc / kiểu nhìn cũ giữ `cu`; ?co= chỉ đổi kiểu, sai giá trị bỏ qua', () => {
    expect(DEFAULT_LOOK.lawn.style).toBe('cu');
    for (const id of [HOME_SCENE, 'giang-nam', 'lang-que', 'truong-thanh', 'tu-cam-thanh', 'bong-lai']) expect(loadScene(id).spec.look.lawn.style, id).toBe('ve-tay-reu');
    for (const id of ['to-lua', 'rung-truc', 'nha-ta']) expect(loadScene(id).spec.look.lawn.style, id).toBe('cu');
    expect(withLawnParam(spec, null)).toBe(spec);
    expect(withLawnParam(spec, 'zz')).toBe(spec);
    expect(withLawnParam(spec, 'a').look.lawn.style).toBe('tu-nhien');
    expect(withLawnParam(spec, 'cu').look.lawn.style).toBe('cu');
    expect(spec.look.lawn.style).toBe('ve-tay-reu'); // không sửa đặc tả gốc
    expect(checkLook({ ...DEFAULT_LOOK, lawn: { ...DEFAULT_LOOK.lawn, style: 'x' as never } }).join()).toContain('look.lawn.style');
  });

  it('mặt nạ: trong sân lát là nền, sát mép sẫm hơn xa mép, có bóng dưới cây sân', () => {
    const m = lawnMask(spec, hf);
    expect(maskAt(m, 30, -7).built).toBe(true); // sân lát vườn đá (terrain.plateaus, 30; −7)
    const nearEdge = maskAt(m, 23.9, -7).edge; // bồn cỏ ngay ngoài mép tây sân lát (mép x = 24,5)
    const far = maskAt(m, 21, -9).edge;
    expect(nearEdge).toBeGreaterThan(far);
    const t = spec.trees.yard[0];
    expect(maskAt(m, t.x, t.z).shade).toBeGreaterThan(0.5);
  });

  it('kiểu cũ / A không rải thêm gì; B rải khóm mép ngoài mọi nền công trình (R-VA-7), trong ngân sách', () => {
    const s0 = new THREE.Scene();
    expect(addLawnExtras(s0, withLawnParam(spec, 'cu'), hf, 1, grassBlocked(spec))).toEqual({ tris: 0, draws: 0 });
    expect(addLawnExtras(s0, withLawnParam(spec, 'a'), hf, 1, grassBlocked(spec))).toEqual({ tris: 0, draws: 0 });
    expect(s0.children.length).toBe(0);
    const c = withLawnParam(spec, 'c');
    const s1 = new THREE.Scene();
    const added = addLawnExtras(s1, c, hf, 1, grassBlocked(c));
    expect(added.tris).toBeGreaterThan(0);
    expect(added.tris).toBeLessThan(12000); // ngân sách điện thoại (4 tam giác / khóm)
    expect(grassOnBuilt(c, s1)).toEqual([]);
  });
});
