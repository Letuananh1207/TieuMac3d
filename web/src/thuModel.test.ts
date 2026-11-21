/** Vịt · ngỗng · thỏ model Tripo (V-20261122-197 — R-NONG-17): file có mặt, không-sáng, nhìn +z; dựng instance đúng chiều cao. */
import { existsSync, readFileSync } from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { buildThuModel } from './scene/thuDan';
import { THU_HEIGHT, THU_KINDS } from './scene/thuHinh';

const file = (k: string): URL => new URL(`../../design/models/${k}.glb`, import.meta.url);

describe('vịt · ngỗng · thỏ model (V-20261122-197)', () => {
  it('R-NONG-17: dựng lưới instance co đúng chiều cao loài, giữ hướng file (không quay như gà)', () => {
    for (const k of THU_KINDS) {
      const g = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1, 0.8).translate(0, 0.5, 0), new THREE.MeshBasicMaterial());
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2).translate(0, 0.8, 0.5), new THREE.MeshBasicMaterial());
      g.add(body, head);
      const parts = buildThuModel(g, THU_HEIGHT[k], 6);
      expect(parts).toHaveLength(2);
      expect(parts[0].count).toBe(0);
      expect(parts[0].frustumCulled).toBe(false);
      const box = new THREE.Box3();
      for (const im of parts) {
        im.geometry.computeBoundingBox();
        box.union(im.geometry.boundingBox!);
      }
      expect(box.max.y - box.min.y).toBeCloseTo(THU_HEIGHT[k], 5);
      parts[1].geometry.computeBoundingBox();
      expect(parts[1].geometry.boundingBox!.min.z).toBeGreaterThan(0); // đầu vẫn ở +z
    }
  });

  for (const k of THU_KINDS)
    it.skipIf(!existsSync(file(k)))(`R-NONG-17: ${k}.glb không-sáng, có texture, ≤ 20 000 tam giác; vịt / ngỗng đầu ở +z`, async () => {
      await MeshoptDecoder.ready;
      const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
      const doc = await io.readBinary(new Uint8Array(readFileSync(file(k))));
      const root = doc.getRoot();
      expect(root.listMaterials().every((m) => m.listExtensions().some((e) => e.extensionName === 'KHR_materials_unlit'))).toBe(true);
      expect(root.listTextures().length).toBeGreaterThan(0);
      expect(root.listSkins()).toHaveLength(0);
      let tri = 0;
      const pts: THREE.Vector3[] = [];
      const el = [0, 0, 0];
      for (const node of root.listNodes()) {
        const mesh = node.getMesh();
        if (!mesh) continue;
        const m = new THREE.Matrix4().fromArray(node.getWorldMatrix());
        for (const prim of mesh.listPrimitives()) {
          const pos = prim.getAttribute('POSITION')!;
          tri += (prim.getIndices()?.getCount() ?? pos.getCount()) / 3;
          for (let i = 0; i < pos.getCount(); i++) pts.push(new THREE.Vector3().fromArray(pos.getElement(i, el)).applyMatrix4(m));
        }
      }
      expect(tri).toBeLessThanOrEqual(20000);
      if (k === 'tho') return; // thỏ: tai dựng giữa đầu — đỉnh cao không cho biết hướng
      const box = new THREE.Box3().setFromPoints(pts);
      const H = box.max.y - box.min.y;
      const neck = pts.filter((p) => p.y > box.min.y + 0.6 * H);
      expect(neck.reduce((t, p) => t + p.z, 0) / neck.length).toBeGreaterThan((box.min.z + box.max.z) / 2); // đầu + cổ phía +z
    });
});
