import { existsSync, readFileSync } from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { GLB_HEIGHT } from './player/glbCharacter';
import { resolveSceneSpec } from './scene/specCheck';

const GLB = new URL('../../design/models/ao-ca.glb', import.meta.url);
const nhaTa = resolveSceneSpec(JSON.parse(readFileSync(new URL('../../design/scene/nha-ta.json', import.meta.url), 'utf8')));

/** Khung bao model (toạ độ cảnh của file, đã nhân biến đổi nút). */
async function bbox(file: URL): Promise<THREE.Box3> {
  await MeshoptDecoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
  const doc = await io.readBinary(new Uint8Array(readFileSync(file)));
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  const el = [0, 0, 0];
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    const m = new THREE.Matrix4().fromArray(node.getWorldMatrix());
    for (const prim of mesh.listPrimitives()) {
      const pos = prim.getAttribute('POSITION');
      if (!pos) continue;
      for (let i = 0; i < pos.getCount(); i++) box.expandByPoint(v.fromArray(pos.getElement(i, el)).applyMatrix4(m));
    }
  }
  return box;
}

describe('model Tripo ao cá (V-117)', () => {
  it.skipIf(!existsSync(GLB))('R-NONG-1: sau co theo đặc tả, phần nhô trên nền (đá, cọc bến) ≤ 0,45 × chiều cao nhân vật', async () => {
    const m = nhaTa.spec.farm.pond.model;
    const size = (await bbox(GLB)).getSize(new THREE.Vector3());
    const k = m.fit / Math.max(size.x, size.z);
    const top = size.y * k * m.sy + m.y; // như aoCa.ts: đáy model ở nền + y
    expect(top).toBeGreaterThan(0);
    expect(top).toBeLessThanOrEqual(0.45 * GLB_HEIGHT);
    expect(m.y).toBeLessThan(0); // viền cỏ của model chìm dưới nền
  });
});
