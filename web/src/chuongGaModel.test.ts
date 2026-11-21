import { existsSync, readFileSync } from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { GLB_HEIGHT } from './player/glbCharacter';
import { DEFAULT_FARM } from './scene/nongSpec';
import { resolveSceneSpec } from './scene/specCheck';

const GLB = new URL('../../design/models/chuong-ga.glb', import.meta.url);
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

/** Đỉnh sau khi đặt như `placeFarmModel` (nongTrai.ts): toạ độ so với tâm sân, y so với nền. */
async function placed(): Promise<THREE.Vector3[]> {
  const m = nongTrai.spec.farm.coop.model!;
  const pts = await points(GLB);
  const box = new THREE.Box3().setFromPoints(pts);
  const size = box.getSize(new THREE.Vector3());
  const c = box.getCenter(new THREE.Vector3());
  const k = m.fit / size.x;
  const kz = (m.fitZ ?? m.fit) / size.z;
  const cut = m.cut ?? Infinity;
  const top = m.syTop ?? m.sy;
  return pts.map((p) => {
    const h = (p.y - box.min.y) * k;
    return new THREE.Vector3((p.x - c.x) * k, (h <= cut ? h * m.sy : cut * m.sy + (h - cut) * top) + m.y, (p.z - c.z) * kz);
  });
}

const q = (a: number[], f: number): number => [...a].sort((x, y) => x - y)[Math.floor(f * (a.length - 1))];

describe('model Tripo chuồng gà (V-118)', () => {
  it('R-NONG-1: mặc định không có model (cảnh cũ giữ chuồng code); Nông trại bật model, sân giữ 7 × 5 m, cửa rào quay tây (V-150)', () => {
    expect(DEFAULT_FARM.coop.model).toBeNull();
    const f = nongTrai.spec.farm.coop;
    expect(nongTrai.problems).toEqual([]);
    expect(f.model).not.toBeNull();
    // model gốc: cửa rào nam, ngang 7 (x) × sâu 5 (z); xoay 270° → cửa rào tây (về chỗ xuất hiện), sân trên bản đồ 5 (x) × 7 (z)
    expect(f.model!.rotY).toBe(270);
    expect([f.model!.fit, f.model!.fitZ]).toEqual([7, 5]);
    expect([f.w, f.d]).toEqual([5, 7]);
    // ổ rơm + ô chòi (toạ độ bản đồ, sau xoay) ở nửa đông sân — xa cửa rào tây
    expect(f.model!.nest[0]).toBeGreaterThan(0);
    expect(f.model!.hut[0]).toBeGreaterThan(-0.5);
  });

  it.skipIf(!existsSync(GLB))('R-NONG-1: sau co, chòi cao ≤ 1,3 × nhân vật, rào ≈ 0,4–0,6 × nhân vật, nền sân của model chìm dưới nền', async () => {
    const pts = await placed();
    const m = nongTrai.spec.farm.coop.model!;
    const f = { w: m.fit, d: m.fitZ ?? m.fit }; // hệ model gốc (trước xoay `rotY`)
    const topY = Math.max(...pts.map((p) => p.y));
    expect(topY).toBeLessThanOrEqual(1.3 * GLB_HEIGHT + 0.01);
    expect(topY).toBeGreaterThan(GLB_HEIGHT);
    // rào: đỉnh ở dải mép ngoài (bỏ khúc chòi sát rào bắc)
    const fence = pts.filter((p) => (Math.abs(p.x) > f.w / 2 - 0.3 || Math.abs(p.z) > f.d / 2 - 0.3) && Math.abs(p.x) > 1.8).map((p) => p.y);
    const rail = q(fence, 0.99);
    expect(rail).toBeGreaterThanOrEqual(0.4 * GLB_HEIGHT);
    expect(rail).toBeLessThanOrEqual(0.6 * GLB_HEIGHT);
    // nền sân (giữa sân, phía nam chòi): phần lớn đỉnh dưới nền → không trùng mặt nền
    const yard = pts.filter((p) => Math.abs(p.x) < 2.5 && p.z > 0.5 && p.z < 2).map((p) => p.y);
    expect(q(yard, 0.5)).toBeLessThan(0);
  });
});
