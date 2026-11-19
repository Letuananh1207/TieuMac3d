// Bỏ bến gỗ khỏi model Tripo ao cá (V-122): bến của model (≈ 4,6 × 2,1 m sau co) quá to — `aoCa.ts` dựng bến code nhỏ
// thay (`farm.pond.model.rimOnly`). Làm một lần trên bản gốc Tripo, ghi đè `design/models/ao-ca.glb`:
//   cd web && node scripts/ao-ca-bo-ben.mjs <ao-ca-final.glb> [--ra <file.glb>]
// Cách cắt: đổi đỉnh sang toạ độ cảnh như lúc nạp (căn tâm, co theo `pond.model.fit`, xoay `rotY`) → xoá mọi tam giác có
// trọng tâm trong hộp bến (bờ tây, cả phần trên bờ lẫn trên nước) → lấp chỗ trống bằng bản sao vùng bờ bắc xoay 90° quanh
// tâm ao (vòng đá + lòng ao + viền cỏ, giữ UV — cùng chỗ trên ảnh màu) → vòng đá khép kín. Không giảm lưới, không đụng UV
// phần còn lại. Khung bao giữ nguyên (kiểm) để cỡ / vị trí sau co không đổi.
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { clearNodeTransform, dequantize, meshopt, prune } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const input = args[0];
const ra = args.indexOf('--ra');
const out = resolve(ra >= 0 ? args[ra + 1] : join(WEB, '../design/models/ao-ca.glb'));
if (!input) {
  console.error('Cách dùng: node scripts/ao-ca-bo-ben.mjs <ao-ca-final.glb> [--ra <file.glb>]');
  process.exit(1);
}
const nhaTa = JSON.parse(readFileSync(join(WEB, '../design/scene/nha-ta.json'), 'utf8'));
const M = nhaTa.farm.pond.model;
/** hộp bến cũ, toạ độ cảnh so với tâm ao (m; bến chạy theo +x từ bờ tây), nới 0,3 m */
const BOX = { x0: -7.4, x1: -1.0, z0: -1.7, z1: 2.3 };
const FILL = Math.PI / 2; // góc xoay bản sao (three: x' = cos·x + sin·z) — lấy vùng bờ bắc đặt vào bờ tây

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(resolve(input));
await doc.transform(dequantize());
for (const node of doc.getRoot().listNodes()) if (node.getMesh()) clearNodeTransform(node);

const prims = doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives());
if (prims.length !== 1) throw new Error(`cần đúng 1 primitive, có ${prims.length}`);
const prim = prims[0];
const pos = prim.getAttribute('POSITION');
const P = pos.getArray();
const n = pos.getCount();
const bbox = () => {
  const a = pos.getArray();
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < a.length; i += 3) for (let c = 0; c < 3; c++) ((lo[c] = Math.min(lo[c], a[i + c])), (hi[c] = Math.max(hi[c], a[i + c])));
  return [lo, hi];
};
const [lo0, hi0] = bbox();
const cx = (lo0[0] + hi0[0]) / 2;
const cz = (lo0[2] + hi0[2]) / 2;
const k = M.fit / Math.max(hi0[0] - lo0[0], hi0[2] - lo0[2]);
const ry = (M.rotY * Math.PI) / 180;
/** toạ độ ngang cảnh (so với tâm ao) của điểm model (x, z) */
const scene = (x, z) => {
  const u = (x - cx) * k;
  const v = (z - cz) * k;
  return [Math.cos(ry) * u + Math.sin(ry) * v, -Math.sin(ry) * u + Math.cos(ry) * v];
};
const inBox = ([x, z]) => x > BOX.x0 && x < BOX.x1 && z > BOX.z0 && z < BOX.z1;
const rot = (x, z, a) => [cx + Math.cos(a) * (x - cx) + Math.sin(a) * (z - cz), cz - Math.sin(a) * (x - cx) + Math.cos(a) * (z - cz)];

const idx = prim.getIndices().getArray();
const keep = [];
const copy = [];
for (let t = 0; t < idx.length; t += 3) {
  let x = 0;
  let z = 0;
  for (let j = 0; j < 3; j++) ((x += P[idx[t + j] * 3] / 3), (z += P[idx[t + j] * 3 + 2] / 3));
  if (!inBox(scene(x, z))) keep.push(idx[t], idx[t + 1], idx[t + 2]);
  const [rx, rz] = rot(x, z, FILL);
  if (inBox(scene(rx, rz)) && !inBox(scene(x, z))) copy.push(idx[t], idx[t + 1], idx[t + 2]);
}
// bản sao: đỉnh mới (vị trí xoay, thuộc tính khác chép nguyên — UV trỏ cùng chỗ ảnh màu)
const remap = new Map();
for (const v of copy) if (!remap.has(v)) remap.set(v, n + remap.size);
const m = remap.size;
for (const sem of prim.listSemantics()) {
  const acc = prim.getAttribute(sem);
  const size = acc.getElementSize();
  const src = acc.getArray();
  const dst = new src.constructor((n + m) * size);
  dst.set(src);
  for (const [v, nv] of remap) {
    for (let c = 0; c < size; c++) dst[nv * size + c] = src[v * size + c];
    if (sem === 'POSITION') {
      const [x, z] = rot(src[v * 3], src[v * 3 + 2], FILL);
      dst[nv * 3] = x;
      dst[nv * 3 + 2] = z;
    }
    if (sem === 'NORMAL') {
      const [x, z] = [src[v * 3], src[v * 3 + 2]];
      dst[nv * 3] = Math.cos(FILL) * x + Math.sin(FILL) * z;
      dst[nv * 3 + 2] = -Math.sin(FILL) * x + Math.cos(FILL) * z;
    }
  }
  acc.setArray(dst);
}
const tris = new Uint32Array(keep.length + copy.length);
tris.set(keep);
tris.set(copy.map((v) => remap.get(v)), keep.length);
prim.getIndices().setArray(tris);

const [lo1, hi1] = bbox();
const drift = Math.max(...[0, 2].flatMap((c) => [Math.abs(lo1[c] - lo0[c]), Math.abs(hi1[c] - lo0[c] - (hi0[c] - lo0[c]))])) * k;
console.log(`tam giác: ${idx.length / 3} → xoá ${idx.length / 3 - keep.length / 3}, chép lấp ${copy.length / 3} → ${tris.length / 3}`);
console.log(`khung bao lệch ngang ${drift.toFixed(3)} m (sau co); cao ${((hi0[1] - lo0[1]) * k).toFixed(3)} → ${((hi1[1] - lo1[1]) * k).toFixed(3)} m (trước dẹt sy)`);
if (drift > 0.02) throw new Error('khung bao đổi — cỡ / vị trí ao sau co sẽ lệch');
await doc.transform(prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
mkdirSync(dirname(out), { recursive: true });
await io.write(out, doc);
console.log(`ghi ${out}`);
