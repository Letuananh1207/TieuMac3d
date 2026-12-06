#!/usr/bin/env node
// Bụi chè cho Đồi Chè (V-341) từ cây chè nông trại `design/models/cay-tra.glb` (Tripo — không sửa file gốc):
//   cd web && node scripts/model-bui-che.mjs ../design/models/cay-tra.glb --ra ../design/models/thuc-vat/bui-che.glb [--tam-giac 1200] [--sai-so 0.05] [--giu-canh]
// Làm: texture → màu đỉnh COLOR_0 (tuyến tính), bỏ UV / texture; bỏ ụ đất dưới chân (tam giác thấp, màu nâu, xa trục gốc)
// và cành trơ nâu phía trên;
// bớt hoa trắng (giữ tỉ lệ `--hoa`, phần còn lại tô màu lá quanh đó); hàn đỉnh, giảm còn ~`--tam-giac` tam giác
// (meshoptimizer), nén meshopt. Chạy offline (gói npm đã ghim).
import { mkdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, dequantize, flatten, meshopt, prune, simplify, weld } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : def;
};
const input = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const outArg = opt('ra');
const target = Number(opt('tam-giac', '1200'));
const keepFlowers = Number(opt('hoa', '0.25'));
if (!input || !outArg) {
  console.error('Cách dùng: node scripts/model-bui-che.mjs <cay-tra.glb> --ra <bui-che.glb> [--tam-giac 1200] [--sai-so 0.05] [--giu-canh] [--hoa 0.25]');
  process.exit(1);
}
const out = resolve(outArg);
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const prims = (doc) => doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives());
const tris = (doc) => prims(doc).reduce((n, p) => n + Math.floor((p.getIndices()?.getCount() ?? 0) / 3), 0);
const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

const doc = await io.read(resolve(input));
console.log(`Vào: ${input} · ${tris(doc)} tam giác`);
await doc.transform(dequantize(), flatten());

for (const prim of prims(doc)) {
  const tex = prim.getMaterial()?.getBaseColorTexture();
  const uv = prim.getAttribute('TEXCOORD_0');
  if (!tex || !uv) continue;
  const { data, info } = await sharp(Buffer.from(tex.getImage())).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const n = uv.getCount();
  const col = new Float32Array(n * 3);
  const t = [0, 0];
  for (let i = 0; i < n; i++) {
    uv.getElement(i, t);
    const px = Math.min(info.width - 1, Math.floor((((t[0] % 1) + 1) % 1) * info.width));
    const py = Math.min(info.height - 1, Math.floor((((t[1] % 1) + 1) % 1) * info.height));
    const k = (py * info.width + px) * info.channels;
    for (let c = 0; c < 3; c++) col[i * 3 + c] = toLinear(data[k + c] / 255);
  }
  prim.setAttribute('COLOR_0', doc.createAccessor().setType('VEC3').setArray(col).setBuffer(uv.getBuffer()));
  prim.setAttribute('TEXCOORD_0', null);
  const mat = prim.getMaterial();
  mat.setBaseColorTexture(null).setBaseColorFactor([1, 1, 1, 1]).setMetallicFactor(0).setRoughnessFactor(1);
  for (const ext of mat.listExtensions()) mat.setExtension(ext.extensionName, null);
}
for (const t of doc.getRoot().listTextures()) t.dispose();
await doc.transform(dedup(), weld());

// toạ độ thế giới sau flatten: node có thể đã gộp; đọc trực tiếp POSITION
let droppedSoil = 0;
let flowers = 0;
let kept = 0;
for (const prim of prims(doc)) {
  const pos = prim.getAttribute('POSITION');
  const col = prim.getAttribute('COLOR_0');
  const idx = prim.getIndices();
  const [x0, y0, z0] = pos.getMin([]);
  const [x1, y1, z1] = pos.getMax([]);
  const H = y1 - y0;
  const R = Math.max(x1 - x0, z1 - z0) / 2;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const p = [];
  const c = [];
  const brown = (q) => q[0] > q[1] * 1.15 && q[0] > q[2] * 1.3;
  // ụ đất: tam giác có trọng tâm thấp (≤ 22 % chiều cao), màu nâu, xa trục gốc (> 12 % bán kính) — gốc giữ lại
  const keep = [];
  for (let t = 0; t < idx.getCount(); t += 3) {
    const ids = [idx.getScalar(t), idx.getScalar(t + 1), idx.getScalar(t + 2)];
    let sy = 0, sr = 0, nb = 0;
    for (const id of ids) {
      pos.getElement(id, p);
      col.getElement(id, c);
      sy += p[1] / 3;
      sr += Math.hypot(p[0] - cx, p[2] - cz) / 3;
      if (brown(c)) nb++;
    }
    const soil = sy < y0 + H * 0.22 && nb >= 2 && sr > R * 0.12;
    // cành trơ: tam giác nâu cao hơn gốc (> 35 % chiều cao) — lá che, bỏ cho tán dày đọc ra lá (`--giu-canh` để giữ)
    const branch = !args.includes('--giu-canh') && nb >= 2 && sy > y0 + H * 0.35;
    if (soil || branch) droppedSoil++;
    else keep.push(...ids);
  }
  idx.setArray(new Uint32Array(keep));
  // hoa trắng: đỉnh sáng, ít sắc → giữ `keepFlowers`, còn lại tô màu lá
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const leaf = [0.06, 0.16, 0.05];
  for (let i = 0; i < col.getCount(); i++) {
    col.getElement(i, c);
    const mx = Math.max(...c), mn = Math.min(...c);
    if (mx > 0.45 && mx - mn < 0.25 * mx) {
      flowers++;
      if (rnd() > keepFlowers) col.setElement(i, leaf);
    } else kept++;
  }
  console.log(`cỡ: cao ${H.toFixed(3)}, bán kính ${R.toFixed(3)}`);
}
console.log(`Bỏ ${droppedSoil} tam giác ụ đất + cành trơ · ${flowers} đỉnh hoa (giữ ~${Math.round(keepFlowers * 100)} %)`);
// đường nối UV: đỉnh trùng chỗ khác màu → hàn không được, giảm tam giác kẹt. Lấy màu trung bình theo vị trí rồi mới hàn.
for (const prim of prims(doc)) {
  const pos = prim.getAttribute('POSITION');
  const col = prim.getAttribute('COLOR_0');
  const sum = new Map();
  const p = [];
  const c = [];
  const key = (i) => (pos.getElement(i, p), p.map((v) => Math.round(v * 1e4)).join(','));
  for (let i = 0; i < pos.getCount(); i++) {
    col.getElement(i, c);
    const k = key(i);
    const a = sum.get(k) ?? [0, 0, 0, 0];
    a[0] += c[0]; a[1] += c[1]; a[2] += c[2]; a[3]++;
    sum.set(k, a);
  }
  for (let i = 0; i < pos.getCount(); i++) {
    const a = sum.get(key(i));
    col.setElement(i, [a[0] / a[3], a[1] / a[3], a[2] / a[3]]);
  }
  prim.setAttribute('NORMAL', null);
}
await doc.transform(prune(), weld());
const before = tris(doc);
await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: Math.min(1, target / before), error: Number(opt('sai-so', '0.05')) }));
await doc.transform(prune(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
mkdirSync(dirname(out), { recursive: true });
await io.write(out, doc);
console.log(`Ra:  ${out} · ${tris(doc)} tam giác (trước giảm ${before}) · ${(statSync(out).size / 1024).toFixed(1)} KB · 0 texture`);
