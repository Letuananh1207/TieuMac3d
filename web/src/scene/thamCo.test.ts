import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { grassBlocked, grassOnBuilt } from './coLoaiTru';
import { loadScene, HOME_SCENE } from './loadSpec';
import { checkLook, DEFAULT_LOOK, withLawnParam } from './look';
import { buildHeightfield } from './terrainHeight';
import { addLawnExtras, lawnMask, maskAt } from './thamCo';

// V-348: mẫu so mặt cỏ (A / B / C) — mặc định giữ cảnh cũ, bật bằng `look.lawn.style` / Canvas 3D `?co=a|b|c`
describe('mặt cỏ (V-348, thamCo.ts)', () => {
  const spec = loadScene(HOME_SCENE).spec;
  const hf = buildHeightfield(spec.terrain, spec.paths);

  it('mặc định `cu` — cảnh cũ không đổi; ?co= chỉ đổi kiểu, sai giá trị thì bỏ qua', () => {
    expect(DEFAULT_LOOK.lawn.style).toBe('cu');
    expect(spec.look.lawn.style).toBe('cu');
    expect(withLawnParam(spec, null)).toBe(spec);
    expect(withLawnParam(spec, 'zz')).toBe(spec);
    expect(withLawnParam(spec, 'a').look.lawn.style).toBe('tu-nhien');
    expect(withLawnParam(spec, 'c').look.lawn.style).toBe('diem-xuyet');
    expect(spec.look.lawn.style).toBe('cu'); // không sửa đặc tả gốc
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

  it('kiểu cũ không rải thêm gì; C rải khóm / ba lá / hoa dại ngoài mọi nền công trình (R-VA-7)', () => {
    const s0 = new THREE.Scene();
    expect(addLawnExtras(s0, spec, hf, 1, grassBlocked(spec))).toEqual({ tris: 0, draws: 0 });
    expect(s0.children.length).toBe(0);
    const c = withLawnParam(spec, 'c');
    const s1 = new THREE.Scene();
    const added = addLawnExtras(s1, c, hf, 1, grassBlocked(c));
    expect(added.tris).toBeGreaterThan(0);
    expect(added.tris).toBeLessThan(40000); // ngân sách điện thoại
    expect(grassOnBuilt(c, s1)).toEqual([]);
  });
});
