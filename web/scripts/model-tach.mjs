// Cắt model Tripo thành MÓN trang phục (kế hoạch docs/tasks/2026-11-22-trang-phuc.md mục A, cách (c); quyết định 0007).
//   cd web && node scripts/model-tach.mjs <in.glb> --vung than,tay --ten <mã>     # món lưới có xương (Tripo đủ người + Rig Mixamo)
//   node scripts/model-tach.mjs <in.glb> --cung --ten <mã> [--tam-giac 1500]       # món vật cứng (Tripo công trình, không rig)
//   node scripts/model-tach.mjs ../design/models/nhan-vat.glb --soat-vung           # chỉ ảnh soát vùng của nhân vật (không ghi model)
// Lưới: mỗi tam giác về vùng của xương có trọng số lớn nhất (player/vungXuong.ts — Đầu / Tay / Thân / Chân, mức Chân dò từ khe
//   gấu áo – cổ giày); giữ vùng --vung (+ --chong <n> vòng tam giác kề che khe), giữ nguyên xương + inverseBindMatrices (app gắn
//   lưới vào bộ xương nhân vật chính theo tên — player/trangPhucRig.ts). Mặc định không giảm; --tam-giac <n> giảm không hàn đỉnh,
//   khoá mép (hàn rồi giảm thì cắt đường UV → xé màu).
// Cứng: --bo-duoi <tỉ lệ> bỏ tam giác thấp hơn tỉ lệ đó của chiều cao (quai nón), giảm về --tam-giac.
// Cả hai: ảnh màu cắt theo khung UV đang dùng, thu về --tex (mặc định 512 — ngân sách món ≤ 512²), JPEG 88; bỏ pháp tuyến /
//   texture nhám; vật liệu không-sáng (KHR_materials_unlit, như nhân vật chính); nén meshopt. Ghi design/models/do/<mã>.glb
//   (--ra đổi chỗ) + ảnh soát 4 góc <ra>-soat.png (--anh <thư mục>, mặc định cạnh file Tripo). Nhớ dòng design/models/LICENSES.md.
import { mkdirSync, statSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, KHRMaterialsUnlit } from '@gltf-transform/extensions';
import { compactPrimitive, dedup, meshopt, prune, simplify, weld } from '@gltf-transform/functions';
import { build } from 'esbuild';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import sharp from 'sharp';
import { Matrix4, Vector3 } from 'three';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..');
const bundled = await build({ stdin: { contents: "export * from './src/player/vungXuong.ts';", resolveDir: WEB, loader: 'ts' }, bundle: true, format: 'esm', platform: 'node', write: false, logLevel: 'error' });
const { THU_TU_VUNG, chiaVung, chonTamGiac, mucChan } = await import(`data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].text).toString('base64')}`);

const args = process.argv.slice(2);
const VALUED = ['--vung', '--ten', '--ra', '--tex', '--chong', '--chan-y', '--tam-giac', '--bo-duoi', '--anh'];
const opt = (n, d) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
const input = args.find((a, i) => !a.startsWith('--') && !(i > 0 && VALUED.includes(args[i - 1])));
const cung = args.includes('--cung');
const soatVung = args.includes('--soat-vung');
const ten = opt('ten');
if (!input || (!soatVung && !ten)) {
  console.error('Cách dùng: node scripts/model-tach.mjs <in.glb> (--vung than,tay | --cung | --soat-vung) --ten <mã> [--ra <file.glb>] [--tex 512] [--chong 0] [--chan-y <y>] [--tam-giac 1500] [--bo-duoi <tỉ lệ>] [--anh <thư mục>]');
  process.exit(1);
}
const out = resolve(opt('ra', join(WEB, '../design/models/do', `${ten}.glb`)));
const anhDir = resolve(opt('anh', dirname(resolve(input))));
const TEX = Number(opt('tex', 512));

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(resolve(input));
const root = doc.getRoot();
const prim = root.listMeshes()[0]?.listPrimitives()[0];
if (!prim || root.listMeshes().length !== 1 || root.listMeshes()[0].listPrimitives().length !== 1) {
  console.error('Cần đúng 1 lưới 1 primitive (model Tripo).');
  process.exit(1);
}
const tris = () => root.listMeshes().reduce((n, m) => n + m.listPrimitives().reduce((k, p) => k + (p.getIndices()?.getCount() ?? 0) / 3, 0), 0);
console.log(`Vào: ${basename(input)} · ${(statSync(input).size / 1024).toFixed(0)} KB · ${tris()} tam giác · xương ${root.listSkins()[0]?.listJoints().length ?? 0}`);

/** Vị trí tư thế gốc (khung model) của mọi đỉnh: có xương → Σ w · world · IBM; không → world của nút. */
function restPositions() {
  const P = prim.getAttribute('POSITION');
  const n = P.getCount();
  const pos = new Float32Array(n * 3);
  const skin = root.listSkins()[0];
  const v = new Vector3();
  if (!skin) {
    const node = root.listNodes().find((x) => x.getMesh());
    const m = new Matrix4().fromArray(node.getWorldMatrix());
    for (let i = 0; i < n; i++) pos.set(v.fromArray(P.getElement(i, [])).applyMatrix4(m).toArray(), i * 3);
    return { pos };
  }
  const joints = skin.listJoints();
  const ibm = skin.getInverseBindMatrices();
  const jm = joints.map((j, i) => new Matrix4().fromArray(j.getWorldMatrix()).multiply(new Matrix4().fromArray(ibm.getElement(i, []))));
  const J = prim.getAttribute('JOINTS_0');
  const W = prim.getAttribute('WEIGHTS_0');
  const jo = new Uint16Array(n * 4);
  const we = new Float32Array(n * 4);
  const acc = new Vector3();
  for (let i = 0; i < n; i++) {
    const p = P.getElement(i, []);
    const jj = J.getElement(i, []);
    const ww = W.getElement(i, []);
    jo.set(jj, i * 4);
    we.set(ww, i * 4);
    acc.set(0, 0, 0);
    let s = 0;
    for (let k = 0; k < 4; k++) {
      if (!ww[k]) continue;
      acc.add(v.fromArray(p).applyMatrix4(jm[jj[k]]).multiplyScalar(ww[k]));
      s += ww[k];
    }
    pos.set(acc.divideScalar(s || 1).toArray(), i * 3);
  }
  const names = joints.map((j) => j.getName());
  const y = (re) => {
    const ys = joints.filter((j) => re.test(j.getName())).map((j) => j.getWorldTranslation()[1]);
    return ys.reduce((a, b) => a + b, 0) / (ys.length || 1);
  };
  return { pos, joints: jo, weights: we, names, footY: y(/(Left|Right)Foot$/), kneeY: y(/(Left|Right)Leg$/) };
}

const tex0 = root.listMaterials()[0]?.getBaseColorTexture();
const texRaw = async () => {
  const t = root.listMaterials()[0]?.getBaseColorTexture();
  if (!t) return null;
  const { data, info } = await sharp(Buffer.from(t.getImage())).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
};
const VUNG_MAU = { tay: [230, 120, 40], than: [60, 170, 90], dau: [120, 120, 230], chan: [210, 60, 160] };

if (!cung) {
  const rest = restPositions();
  if (!rest.joints) {
    console.error('Model không có xương — món lưới cần Tripo Rig (Mixamo); vật cứng dùng --cung.');
    process.exit(1);
  }
  const index = prim.getIndices().getArray();
  const luoi = { pos: rest.pos, joints: rest.joints, weights: rest.weights, index };
  const chanY = opt('chan-y') ? Number(opt('chan-y')) : mucChan(luoi, rest.names, rest.footY, rest.kneeY);
  const vung = chiaVung(luoi, rest.names, chanY);
  const dem = THU_TU_VUNG.map((_, i) => vung.filter((v) => v === i).length);
  console.log(`Mức Chân ${chanY.toFixed(3)} (cổ chân ${rest.footY.toFixed(3)} · gối ${rest.kneeY.toFixed(3)}) · vùng ${THU_TU_VUNG.map((v, i) => `${v} ${dem[i]}`).join(' · ')} = ${dem.reduce((a, b) => a + b, 0)}`);
  if (soatVung) {
    // khung bao từng vùng (tư thế gốc) — thước cho GAN_CUNG (player/trangPhucRig.ts)
    for (const [i, ten] of THU_TU_VUNG.entries()) {
      const lo = [Infinity, Infinity, Infinity];
      const hi = [-Infinity, -Infinity, -Infinity];
      vung.forEach((r, t) => {
        if (r !== i) return;
        for (let k = 0; k < 3; k++) for (let a = 0; a < 3; a++) {
          const c = rest.pos[index[t * 3 + k] * 3 + a];
          lo[a] = Math.min(lo[a], c);
          hi[a] = Math.max(hi[a], c);
        }
      });
      console.log(`  ${ten}: x ${lo[0].toFixed(3)}…${hi[0].toFixed(3)} · y ${lo[1].toFixed(3)}…${hi[1].toFixed(3)} · z ${lo[2].toFixed(3)}…${hi[2].toFixed(3)}`);
    }
    const file = join(anhDir, `${basename(input, '.glb')}-vung.png`);
    await anhSoat(file, rest.pos, index, await texRaw(), prim.getAttribute('TEXCOORD_0'), (t) => VUNG_MAU[THU_TU_VUNG[vung[t]]], chanY);
    console.log(`Ảnh soát vùng: ${file} (cam Tay · xanh lá Thân · xanh dương Đầu · hồng Chân; vạch đỏ = mức Chân)`);
    process.exit(0);
  }
  const giu = (opt('vung', 'than,tay')).split(',').filter((v) => THU_TU_VUNG.includes(v));
  const keep = chonTamGiac(index, vung, giu, Number(opt('chong', 0)));
  const kept = [];
  keep.forEach((k, t) => k && kept.push(index[t * 3], index[t * 3 + 1], index[t * 3 + 2]));
  const idxAcc = prim.getIndices();
  idxAcc.setArray(new Uint32Array(kept));
  compactPrimitive(prim);
  console.log(`Giữ vùng ${giu.join(' + ')}${Number(opt('chong', 0)) ? ` (+${opt('chong')} vòng chồng)` : ''}: ${kept.length / 3} tam giác`);
  // --tam-giac (tuỳ, món lưới): giảm KHÔNG hàn đỉnh + khoá mép → đường UV (đỉnh tách) giữ nguyên, không xé màu (giày cỏ 6 238 → 2 494)
  if (opt('tam-giac')) {
    const budget = Number(opt('tam-giac'));
    if (tris() > budget) await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: budget / tris(), error: 0.01, lockBorder: true }));
    console.log(`Giảm (khoá mép): ${tris()} tam giác`);
  }
} else {
  await doc.transform(dedup(), weld());
  const boDuoi = Number(opt('bo-duoi', 0));
  if (boDuoi > 0) {
    const { pos } = restPositions();
    let minY = Infinity;
    let maxY = -Infinity;
    for (let i = 1; i < pos.length; i += 3) [minY, maxY] = [Math.min(minY, pos[i]), Math.max(maxY, pos[i])];
    const cut = minY + boDuoi * (maxY - minY);
    const index = prim.getIndices().getArray();
    const kept = [];
    for (let t = 0; t < index.length; t += 3) {
      const y = (pos[index[t] * 3 + 1] + pos[index[t + 1] * 3 + 1] + pos[index[t + 2] * 3 + 1]) / 3;
      if (y >= cut) kept.push(index[t], index[t + 1], index[t + 2]);
    }
    console.log(`Bỏ dưới ${(boDuoi * 100).toFixed(0)} % cao: ${index.length / 3 - kept.length / 3} tam giác`);
    prim.getIndices().setArray(new Uint32Array(kept));
    compactPrimitive(prim);
  }
  const budget = Number(opt('tam-giac', 1500));
  for (const error of [0.001, 0.005, 0.01, 0.02]) {
    if (tris() <= budget) break;
    await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: (budget * 0.95) / tris(), error }));
  }
}

// ảnh màu: cắt theo khung UV đang dùng (pad 4 px), thu về ≤ TEX, JPEG; UV đổi theo khung mới
if (tex0) {
  const uv = prim.getAttribute('TEXCOORD_0');
  let [u0, v0, u1, v1] = [1, 1, 0, 0];
  for (let i = 0; i < uv.getCount(); i++) {
    const [u, v] = uv.getElement(i, []);
    [u0, v0, u1, v1] = [Math.min(u0, u), Math.min(v0, v), Math.max(u1, u), Math.max(v1, v)];
  }
  const img = sharp(Buffer.from(tex0.getImage()));
  const { width: W, height: H } = await img.metadata();
  const L = Math.max(0, Math.floor(u0 * W) - 4);
  const T = Math.max(0, Math.floor(v0 * H) - 4);
  const R = Math.min(W, Math.ceil(u1 * W) + 4);
  const B = Math.min(H, Math.ceil(v1 * H) + 4);
  const k = Math.min(1, TEX / Math.max(R - L, B - T));
  const w = Math.max(8, Math.round((R - L) * k));
  const h = Math.max(8, Math.round((B - T) * k));
  tex0.setImage(await sharp(Buffer.from(tex0.getImage())).extract({ left: L, top: T, width: R - L, height: B - T }).resize(w, h).jpeg({ quality: 88 }).toBuffer());
  tex0.setMimeType('image/jpeg');
  const arr = uv.getArray().slice();
  for (let i = 0; i < arr.length; i += 2) {
    arr[i] = (arr[i] * W - L) / (R - L);
    arr[i + 1] = (arr[i + 1] * H - T) / (B - T);
  }
  uv.setArray(arr);
  console.log(`Ảnh màu ${W}×${H} → cắt ${R - L}×${B - T} → ${w}×${h}`);
}
const unlit = doc.createExtension(KHRMaterialsUnlit);
for (const m of root.listMaterials()) {
  m.setNormalTexture(null);
  m.setMetallicRoughnessTexture(null);
  m.setExtension('KHR_materials_unlit', unlit.createUnlit());
}
for (const p of root.listMeshes().flatMap((m) => m.listPrimitives())) p.setAttribute('NORMAL', null);
for (const a of root.listAnimations()) a.dispose();
await doc.transform(prune());

const file = join(anhDir, `${ten}-soat.png`);
{
  const { pos } = restPositions();
  await anhSoat(file, pos, prim.getIndices().getArray(), await texRaw(), prim.getAttribute('TEXCOORD_0'), null);
}
await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'medium' }));
mkdirSync(dirname(out), { recursive: true });
await io.write(out, doc);
console.log(`Ra:  ${out} · ${(statSync(out).size / 1024).toFixed(0)} KB · ${tris()} tam giác · ảnh soát ${file}`);
console.log('Nhớ: một dòng design/models/LICENSES.md; thử trên Canvas 3D ?dang=trang-phuc.');

/**
 * Ảnh soát 4 góc (trước · trái · sau · phải, chiếu thẳng, tư thế gốc): màu texture, [mau] (tam giác → rgb) tô đè 55 %; [vach]
 * = độ cao vẽ vạch đỏ ngang.
 */
async function anhSoat(file, pos, index, tex, uvAcc, mau, vach) {
  const S = 360;
  let [x0, x1, y0, y1, z0, z1] = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity];
  for (let i = 0; i < pos.length; i += 3) {
    [x0, x1] = [Math.min(x0, pos[i]), Math.max(x1, pos[i])];
    [y0, y1] = [Math.min(y0, pos[i + 1]), Math.max(y1, pos[i + 1])];
    [z0, z1] = [Math.min(z0, pos[i + 2]), Math.max(z1, pos[i + 2])];
  }
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  const s = (0.88 * S) / Math.max(y1 - y0, x1 - x0, z1 - z0);
  // [ngang ảnh, độ sâu (lớn = gần máy)] theo góc; mặt trước nhân vật nhìn +z
  const views = [
    (x, z) => [x - cx, z],
    (x, z) => [-(z - cz), x],
    (x, z) => [-(x - cx), -z],
    (x, z) => [z - cz, -x],
  ];
  const buf = Buffer.alloc(S * 4 * S * 3, 225);
  const uvs = uvAcc ? Float32Array.from({ length: uvAcc.getCount() * 2 }, (_, k) => uvAcc.getElement(k >> 1, [])[k & 1]) : null; // getElement: bỏ lượng tử hoá
  views.forEach((view, vi) => {
    const zb = new Float32Array(S * S).fill(-Infinity);
    const P = (i) => {
      const [u, d] = view(pos[i * 3], pos[i * 3 + 2]);
      return [S / 2 + u * s, S * 0.94 - (pos[i * 3 + 1] - y0) * s, d];
    };
    for (let t = 0; t < index.length; t += 3) {
      const ids = [index[t], index[t + 1], index[t + 2]];
      const [a, b, c] = ids.map(P);
      const area = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
      if (Math.abs(area) < 1e-9) continue;
      const tint = mau ? mau(t / 3) : null;
      for (let py = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))); py <= Math.min(S - 1, Math.ceil(Math.max(a[1], b[1], c[1]))); py++)
        for (let px = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))); px <= Math.min(S - 1, Math.ceil(Math.max(a[0], b[0], c[0]))); px++) {
          const w1 = ((px - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (py - a[1])) / area;
          const w2 = ((b[0] - a[0]) * (py - a[1]) - (px - a[0]) * (b[1] - a[1])) / area;
          const w0 = 1 - w1 - w2;
          if (w0 < 0 || w1 < 0 || w2 < 0) continue;
          const d = w0 * a[2] + w1 * b[2] + w2 * c[2];
          if (d <= zb[py * S + px]) continue;
          zb[py * S + px] = d;
          let col = [200, 200, 200];
          if (tex && uvs) {
            const u = w0 * uvs[ids[0] * 2] + w1 * uvs[ids[1] * 2] + w2 * uvs[ids[2] * 2];
            const v = w0 * uvs[ids[0] * 2 + 1] + w1 * uvs[ids[1] * 2 + 1] + w2 * uvs[ids[2] * 2 + 1];
            const tx = Math.min(tex.w - 1, Math.max(0, Math.floor(u * tex.w)));
            const ty = Math.min(tex.h - 1, Math.max(0, Math.floor(v * tex.h)));
            const o = (ty * tex.w + tx) * 3;
            col = [tex.data[o], tex.data[o + 1], tex.data[o + 2]];
          }
          if (tint) col = col.map((c, k) => c * 0.45 + tint[k] * 0.55);
          buf.set(col.map(Math.round), (py * S * 4 + vi * S + px) * 3);
        }
    }
    if (vach !== undefined) {
      const py = Math.round(S * 0.94 - (vach - y0) * s);
      for (let px = 0; px < S; px++) if (py >= 0 && py < S) buf.set([230, 20, 20], (py * S * 4 + vi * S + px) * 3);
    }
  });
  mkdirSync(dirname(file), { recursive: true });
  await sharp(buf, { raw: { width: S * 4, height: S, channels: 3 } }).png().toFile(file);
}
