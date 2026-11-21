import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Colliders } from '../collision/colliders';
import { addHoaDao, hoaDaoGeometry, SPARKLES } from './hoaDao';
import { GROUND_FADE, MAX_PETALS, PetalRain, petalsPerTree, treeActive, withTreeParam, type PetalTree } from './hoaDaoCanh';
import { triangleCount } from './khoiMem';
import { DEFAULT_SCENE, TREE_KINDS } from './spec';
import { resolveSceneSpec } from './specCheck';
import { addTrees } from './trees';

const T = DEFAULT_SCENE.trees;
const B = T.blossom;
const two = [
  { x: -9.4, z: -9.2, scale: 1.5, collide: true },
  { x: 9.2, z: -9.6, scale: 1.5, collide: true },
];
const tree: PetalTree = { x: 0, y: 0, z: 0, r: 3, bottom: 3.4, top: 6.6 };

describe('hoa đào (V-187): hình cây', () => {
  it('gần 2 500–4 000 tam giác (chỉ 1–2 cây / cảnh), xa ≤ 600 và ít hơn gần', () => {
    const near = triangleCount(hoaDaoGeometry(B, false));
    const far = triangleCount(hoaDaoGeometry(B, true));
    expect(near).toBeGreaterThanOrEqual(2500);
    expect(near).toBeLessThanOrEqual(4000);
    expect(far).toBeLessThanOrEqual(600);
    expect(far).toBeLessThan(near);
  });

  it('có màu đỉnh, đỉnh tán cao hơn 4 m, cánh đọng nằm sát đất', () => {
    const g = hoaDaoGeometry(B, false);
    expect(g.getAttribute('color')).toBeTruthy();
    g.computeBoundingBox();
    expect(g.boundingBox!.max.y).toBeGreaterThan(4);
    const none = hoaDaoGeometry(B, false, 0);
    expect(triangleCount(g) - triangleCount(none)).toBe(B.ground * 2);
  });
});

describe('hoa đào (V-187): cánh rơi', () => {
  it('R-HIEU-1: số cánh mỗi cây kẹp ≤ MAX_PETALS; mức Thấp (detail 0,5) thưa một nửa', () => {
    expect(petalsPerTree(44, 1)).toBe(44);
    expect(petalsPerTree(44, 0.5)).toBe(22);
    expect(petalsPerTree(500, 1)).toBe(MAX_PETALS);
    expect(new PetalRain([tree], 500, [0, 0]).count).toBe(MAX_PETALS);
  });

  it('camera xa cây quá fadeDist → tắt (cỡ 0); lại gần → bật', () => {
    expect(treeActive(tree, { x: 0, y: 5, z: 20 }, 32)).toBe(true);
    expect(treeActive(tree, { x: 0, y: 5, z: 40 }, 32)).toBe(false);
    expect(treeActive(tree, undefined, 32)).toBe(true);
    const rain = new PetalRain([tree], 20, [0.2, 0]);
    expect(rain.setActive({ x: 0, y: 60, z: 0 }, 32)).toBe(0);
    for (let i = 0; i < rain.count; i++) expect(rain.size(i)).toBe(0);
    expect(rain.setActive({ x: 0, y: 5, z: 10 }, 32)).toBe(1);
    expect(rain.size(0)).toBe(1);
  });

  it('cánh rơi xuống, chạm đất nhỏ dần tới mất rồi sinh lại trong tán; không bay xa quá', () => {
    const rain = new PetalRain([tree], 30, [0.22, 0.06], 3);
    let landed = false;
    let maxD = 0;
    let lo = Infinity;
    let hi = -Infinity;
    let bigOnGround = 0;
    for (let f = 0; f < 60 * 40; f++) {
      rain.step(1 / 60);
      for (let i = 0; i < rain.count; i++) {
        lo = Math.min(lo, rain.y[i]);
        hi = Math.max(hi, rain.y[i]);
        maxD = Math.max(maxD, Math.hypot(rain.x[i], rain.z[i]));
        if (rain.onGround[i] > GROUND_FADE * 0.5) {
          landed = true;
          bigOnGround = Math.max(bigOnGround, rain.size(i));
        }
      }
    }
    expect(lo).toBeGreaterThanOrEqual(tree.y);
    expect(hi).toBeLessThanOrEqual(tree.top + 0.01);
    expect(landed).toBe(true);
    expect(bigOnGround).toBeLessThan(0.51);
    expect(maxD).toBeLessThan(tree.r + 6);
  });
});

describe('hoa đào (V-187): dựng trong cảnh', () => {
  it('2 cây: 5 lưới (tán gần / xa, đĩa hồng, cánh, lấp lánh); cánh ≤ 2 × MAX_PETALS', () => {
    const scene = new THREE.Scene();
    const parts = addHoaDao(scene, T, two, DEFAULT_SCENE.look, 1)!;
    expect(parts.meshes.length).toBe(5);
    expect(parts.petals.count).toBe(2 * petalsPerTree(B.petals, 1));
    expect(parts.petals.count).toBeLessThanOrEqual(2 * MAX_PETALS);
    expect(parts.sparkles!.count).toBe(2 * SPARKLES);
    parts.update(1 / 60, { x: 0, z: 0 }, { x: 0, y: 8, z: 10 });
    expect(parts.petals.visible).toBe(true);
  });

  it('R-HIEU-1: mức Thấp không lấp lánh, cánh một nửa; camera xa → ẩn cánh', () => {
    const scene = new THREE.Scene();
    const parts = addHoaDao(scene, T, two, DEFAULT_SCENE.look, 0.5)!;
    expect(parts.sparkles).toBeNull();
    expect(parts.petals.count).toBe(2 * petalsPerTree(B.petals, 0.5));
    parts.update(0.3, { x: 0, z: 0 }, { x: 0, y: 120, z: 0 });
    expect(parts.petals.visible).toBe(false);
  });

  it('không có cây hoa-dao → không thêm gì (cảnh cũ giữ nguyên)', () => {
    expect(addHoaDao(new THREE.Scene(), T, [], DEFAULT_SCENE.look)).toBeNull();
  });

  it('addTrees: kiểu hoa-dao đặt cây + va chạm thân', () => {
    const scene = new THREE.Scene();
    const colliders = new Colliders();
    const before = scene.children.length;
    addTrees(scene, colliders, { ...T, ring: { ...T.ring, count: 0 }, yard: [{ x: 3, z: 4, scale: 1.4, kind: 'hoa-dao' }] }, undefined, DEFAULT_SCENE.look);
    expect(scene.children.length - before).toBeGreaterThanOrEqual(4);
    const p = { x: 3.05, z: 4 };
    colliders.resolve(p, 0.3);
    expect(Math.hypot(p.x - 3, p.z - 4)).toBeGreaterThan(0.4); // bị đẩy ra khỏi thân
  });
});

describe('hoa đào (V-187): đặc tả', () => {
  it('mặc định hợp lệ; petals quá giới hạn bị báo', () => {
    expect(resolveSceneSpec({}).problems).toEqual([]);
    const bad = resolveSceneSpec({ trees: { blossom: { petals: 500 } } });
    expect(bad.problems.some((p) => p.includes('trees.blossom.petals'))).toBe(true);
    expect(resolveSceneSpec({ trees: { yard: [{ x: 1, z: 1, scale: 1, kind: 'hoa-dao' }] } }).problems).toEqual([]);
  });

  it('Canvas 3D ?cay=hoa-dao&cay-so=2: giữ 2 cây to nhất, đổi kiểu', () => {
    const yard: { x: number; z: number; scale: number; kind?: string }[] = [{ x: 1, z: 0, scale: 1.5 }, { x: 2, z: 0, scale: 1.2 }, { x: 3, z: 0, scale: 1.5 }, { x: 4, z: 0, scale: 1.3 }];
    const spec = { trees: { yard } };
    const out = withTreeParam(spec, new URLSearchParams('cay=hoa-dao&cay-so=2'), TREE_KINDS);
    expect(out.trees.yard.map((t) => [t.x, t.kind])).toEqual([
      [1, 'hoa-dao'],
      [3, 'hoa-dao'],
    ]);
    expect(withTreeParam(spec, new URLSearchParams('cay=la'), TREE_KINDS)).toBe(spec);
  });
});
