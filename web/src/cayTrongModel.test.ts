import { readFileSync, statSync } from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import { describe, expect, it } from 'vitest';
import { clumpOffsets } from './scene/cayTrong';
import { gameHeight, MAX_WIDTH, MODEL_LOOKS, modelScale, REAL_TO_GAME } from './scene/cayTrongModel';
import { CROPS } from './zones/vuon';

const file = (id: string): URL => new URL(`../../design/models/cay-${id}.glb`, import.meta.url);

async function triangles(url: URL): Promise<number> {
  await MeshoptDecoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
  const doc = await io.readBinary(new Uint8Array(readFileSync(url)));
  let n = 0;
  for (const mesh of doc.getRoot().listMeshes()) for (const p of mesh.listPrimitives()) n += (p.getIndices()?.getCount() ?? 0) / 3;
  return n;
}

describe('cây trồng model Tripo (V-20261122-209)', () => {
  it('R-VUON-4: đủ 8 cây có model, mỗi file ≤ 3 300 tam giác, ≤ 300 KB (nhiều cây cùng lúc trên điện thoại)', async () => {
    for (const c of CROPS) {
      expect(MODEL_LOOKS[c.id], c.id).toBeDefined();
      expect(statSync(file(c.id)).size, c.id).toBeLessThanOrEqual(300 * 1024);
      expect(await triangles(file(c.id)), c.id).toBeLessThanOrEqual(3300);
    }
  });

  it('R-VUON-4: khóm chín nằm trong luống (phần thấy ≈ 0,8 khối bao), đang lớn nhỏ hơn chín', () => {
    const size = 1.6;
    for (const [id, look] of Object.entries(MODEL_LOOKS)) {
      for (const model of [{ width: 1, height: 1 }, { width: 1, height: 0.6 }]) {
        const half = (modelScale(look, model, size, 'chin') * 0.8) / 2;
        for (const [dx, dz] of clumpOffsets(look.count, size)) {
          expect(Math.abs(dx) + half, id).toBeLessThanOrEqual(size / 2 + 0.01);
          expect(Math.abs(dz) + half, id).toBeLessThanOrEqual(size / 2 + 0.01);
        }
        expect(modelScale(look, model, size, 'lon'), id).toBeLessThan(modelScale(look, model, size, 'chin'));
      }
    }
  });

  it('V-226: cỡ theo chiều cao thật × 1,75 (so nhân vật 2,1 m), kẹp bề ngang; ngô kẹp 2,2 m; đỉnh cây (topOf) = cao × hệ số', () => {
    expect(REAL_TO_GAME).toBeCloseTo(1.75);
    expect(gameHeight(MODEL_LOOKS.ngo)).toBeCloseTo(2.2);
    expect(gameHeight(MODEL_LOOKS.lua)).toBeCloseTo(0.9 * 1.75);
    const model = { width: 0.9, height: 1 };
    expect(modelScale(MODEL_LOOKS.lua, model, 1.6, 'chin') * model.height).toBeCloseTo(gameHeight(MODEL_LOOKS.lua));
    // luống nhỏ hơn (bảng mẫu) co theo tỉ lệ
    expect(modelScale(MODEL_LOOKS.lua, model, 0.8, 'chin')).toBeCloseTo(modelScale(MODEL_LOOKS.lua, model, 1.6, 'chin') / 2);
    // bề ngang bị kẹp khi cây bè (cao theo bảng sẽ tràn luống)
    const wide = { width: 3, height: 1 };
    expect(modelScale(MODEL_LOOKS.lua, wide, 1.6, 'chin') * wide.width).toBeCloseTo(MAX_WIDTH[MODEL_LOOKS.lua.count] * 1.6);
  });
});
