import { existsSync, readFileSync } from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { GLB_HEIGHT } from './player/glbCharacter';
import { DEFAULT_FARM } from './scene/nongSpec';

const GLB = new URL('../../design/models/ao-ca.glb', import.meta.url);
/**
 * Số co model ao của map Nông trại cũ (`nong-trai.json` trước V-335). V-335 (R-LANG-11): ao riêng bỏ — câu ở ao làng (khu `ao`, chỉ đồ
 * câu), model ao chưa dùng ở cảnh nào; giữ số + kiểm để khi dựng lại ao bằng model vẫn đúng cỡ.
 */
const POND_MODEL = { ...DEFAULT_FARM.pond.model, fit: 12.36, rotY: -63, y: -0.61, sy: 0.47, rimOnly: true };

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

/** Khung bao model. */
const bbox = async (file: URL): Promise<THREE.Box3> => new THREE.Box3().setFromPoints(await points(file));

describe('model Tripo ao cá (V-117)', () => {
  it.skipIf(!existsSync(GLB))('R-NONG-1: sau co theo đặc tả, phần nhô trên nền (đá, cọc bến) ≤ 0,45 × chiều cao nhân vật', async () => {
    const m = POND_MODEL;
    const size = (await bbox(GLB)).getSize(new THREE.Vector3());
    const k = m.fit / Math.max(size.x, size.z);
    const top = size.y * k * m.sy + m.y; // như aoCa.ts: đáy model ở nền + y
    expect(top).toBeGreaterThan(0);
    expect(top).toBeLessThanOrEqual(0.45 * GLB_HEIGHT);
    expect(m.y).toBeLessThan(0); // viền cỏ của model chìm dưới nền
  });

  it.skipIf(!existsSync(GLB))('R-NONG-1: model đã cắt bến cũ (V-122) — lối bến trên mặt nước không còn gì nhô trên mặt nước', async () => {
    const m = POND_MODEL;
    const pts = await points(GLB);
    const box = new THREE.Box3().setFromPoints(pts);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    const k = m.fit / Math.max(size.x, size.z);
    // lối bến cũ tính trong hệ model như lúc cắt bến (V-122: xoay 14°, co 14,37 m → bến ở bờ tây); V-150 ao xoay / co lại
    // để bố cục mới — lối bến xoay / co theo model
    const a = THREE.MathUtils.degToRad(14);
    const g = m.fit / 14.37;
    let high = 0;
    for (const p of pts) {
      const u = (p.x - c.x) * k;
      const v = (p.z - c.z) * k;
      const x = Math.cos(a) * u + Math.sin(a) * v; // như aoCa.ts: xoay quanh tâm ao, bến cũ ở bờ tây (x âm)
      const z = -Math.sin(a) * u + Math.cos(a) * v;
      const y = (p.y - box.min.y) * k * m.sy + m.y;
      if (x > -4.8 * g && x < -1.2 * g && Math.abs(z) < g) high = Math.max(high, y);
    }
    expect(high).toBeLessThan(0.06); // mặt nước ao ở nền + 0,06
  });
});

