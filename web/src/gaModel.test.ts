import { existsSync, readFileSync } from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { GLB_HEIGHT } from './player/glbCharacter';
import { henLegWeight, henPose } from './scene/gaDang';
import { whiteness } from './scene/gaModel';
import { checkFarm, DEFAULT_FARM } from './scene/nongSpec';
import { resolveSceneSpec } from './scene/specCheck';

const GLB = new URL('../../design/models/ga.glb', import.meta.url);
const nongTrai = resolveSceneSpec(JSON.parse(readFileSync(new URL('../../design/scene/nong-trai.json', import.meta.url), 'utf8')));

/** Mọi đỉnh model (toạ độ cảnh của file, đã nhân biến đổi nút). */
async function points(file: URL): Promise<THREE.Vector3[]> {
  await MeshoptDecoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
  const doc = await io.readBinary(new Uint8Array(readFileSync(file)));
  const out: THREE.Vector3[] = [];
  const el = [0, 0, 0];
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    const m = new THREE.Matrix4().fromArray(node.getWorldMatrix());
    for (const prim of mesh.listPrimitives()) {
      const pos = prim.getAttribute('POSITION');
      if (!pos) continue;
      for (let i = 0; i < pos.getCount(); i++) out.push(new THREE.Vector3().fromArray(pos.getElement(i, el)).applyMatrix4(m));
    }
  }
  return out;
}

describe('gà model Tripo (V-20261120-133)', () => {
  it('R-NONG-1: mặc định không có gà model (cảnh cũ giữ gà khối); Nhà của ta bật, gà cao ≈ 0,5 m (tới gối người), 4 con', () => {
    expect(DEFAULT_FARM.coop.chickenModel).toBeNull();
    expect(nongTrai.problems).toEqual([]);
    const c = nongTrai.spec.farm.coop;
    expect(c.chickens).toBe(4);
    const gm = c.chickenModel!;
    expect(gm).not.toBeNull();
    expect(gm.height).toBeGreaterThanOrEqual(0.2 * GLB_HEIGHT);
    expect(gm.height).toBeLessThanOrEqual(0.3 * GLB_HEIGHT);
  });

  it('R-NONG-1: kiểm đặc tả bắt số sai', () => {
    const bad = { ...nongTrai.spec.farm, coop: { ...nongTrai.spec.farm.coop, chickenModel: { height: 3, brown: 'nau', bob: 0, sway: 0, peck: 2, legSwing: 0 } } };
    const p = checkFarm(bad);
    expect(p.some((s) => s.includes('chickenModel.height'))).toBe(true);
    expect(p.some((s) => s.includes('chickenModel.brown'))).toBe(true);
    expect(p.some((s) => s.includes('peck / legSwing'))).toBe(true);
  });

  it('R-NONG-1: gà nâu chỉ nhuộm vùng trắng — mào đỏ, mỏ / chân cam, mắt đen giữ màu', () => {
    const lin = (hex: string): number[] => new THREE.Color(hex).toArray();
    const w = (hex: string): number => whiteness(...(lin(hex) as [number, number, number]));
    expect(w('#f4f0e6')).toBeGreaterThan(0.9); // lông trắng
    expect(w('#cfc9bc')).toBeGreaterThan(0.6); // lông trắng chỗ tối
    expect(w('#e8483c')).toBe(0); // mào
    expect(w('#f0a030')).toBe(0); // mỏ / chân
    expect(w('#1a1a1a')).toBe(0); // mắt
  });

  it('R-NONG-1: chân bước — hai chân ngược dấu, thân không xoay; đứng yên chân thẳng, mổ thì cúi', () => {
    const h = 0.5;
    expect(henLegWeight(0.05, 0.01, h)).toBe(1);
    expect(henLegWeight(-0.05, 0.01, h)).toBe(-1);
    expect(henLegWeight(0.05, 0.2, h)).toBe(0);
    const gm = nongTrai.spec.farm.coop.chickenModel!;
    const walk = henPose(Math.PI / 2, 1, 0, gm);
    expect(walk.leg).toBeCloseTo(gm.legSwing);
    expect(walk.lift).toBeCloseTo(gm.bob);
    const still = henPose(Math.PI / 2, 0, 0, gm);
    expect([still.leg, still.lift, still.roll, still.pitch]).toEqual([0, 0, 0, 0]);
    expect(henPose(0, 0, Math.PI / 18, gm).pitch).toBeCloseTo(gm.peck);
  });

  it.skipIf(!existsSync(GLB))('R-NONG-1: file gà mặt nhìn −z (mào phía −z), có 2 chân tách trái / phải chạm đất', async () => {
    const pts = await points(GLB);
    const box = new THREE.Box3().setFromPoints(pts);
    const H = box.max.y - box.min.y;
    const top = pts.filter((p) => p.y > box.min.y + 0.85 * H);
    expect(top.reduce((t, p) => t + p.z, 0) / top.length).toBeLessThan(0);
    const legs = pts.map((p) => ({ p, w: henLegWeight(p.x, p.y - box.min.y, H) })).filter((v) => v.w !== 0);
    expect(legs.filter((v) => v.w > 0).length).toBeGreaterThan(50);
    expect(legs.filter((v) => v.w < 0).length).toBeGreaterThan(50);
    // chỉ chân: các đỉnh có trọng số nằm trong bề ngang bàn chân, không phải bụng
    expect(Math.max(...legs.map((v) => Math.abs(v.p.x)))).toBeLessThan(0.3 * H);
  });
});
