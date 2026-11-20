// Xoá "mắt sau lưng": Tripo (ảnh 4 góc) đôi khi chiếu texture mặt trước ra sau lưng con vật → 2 chấm đen trên lưng
// (bò con 2026-11-19, gà trắng 2026-11-20). Hình khối / UV giữ nguyên, chỉ tô lại texture màu.
//   cd web && npm run model:xoa-mat-sau -- <file.glb> [--truoc +z|-z|+x|-x|tu] [--tu-cao 0.4] [--ra <file.glb>] [--thu] [--ep]
// --truoc: hướng mặt trước của model (mặc định −z: con vật Tripo bò con, gà đều nhìn −z của file — soát ảnh 4goc, mỏ / mõm
//   ở ô thứ 3). "tu" = đoán: hướng có (chấm tối mặt trước − chấm tối lưng) lớn nhất — chỉ gợi ý, in điểm từng hướng.
// An toàn: mặt sau nhiều chấm tối hơn mặt trước → nhiều khả năng --truoc sai (sắp xoá mắt THẬT) → không ghi, trừ --ep.
// Ảnh <ra>-4goc.png: model chiếu thẳng từ +z, +x, −z, −x — hàng trên trước khi xoá, hàng dưới sau (soát mắt sau lưng mất,
// mắt trước còn).
// --tu-cao: chỉ xét tam giác có tâm cao từ tỉ lệ này của khung bao trở lên (0 = đáy, 1 = đỉnh; mặc định 0.4).
// Tam giác "sau" = pháp tuyến · hướng trước < −0,25. Vùng UV của chúng (trừ chỗ chung với tam giác trước) → tìm chấm tối
// nhỏ, gần tròn, tối hơn hẳn nền quanh → tô trung vị màu vòng quanh (nở 3 px, viền mềm 2 px).
// Ra: <file>-sach.glb (hoặc --ra), ảnh <file>-tex-truoc.png / -tex-sau.png (khoanh đỏ chấm đã xoá) cạnh file ra.
// --thu: chỉ báo + ảnh khoanh, không ghi glb. Lõi thuần: xoa-mat-sau-lib.mjs (test xoa-mat-sau-lib.test.mjs).
import { resolve } from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';
import { chup4Goc, doanTruoc, HUONG, xoaMatSau } from './xoa-mat-sau-lib.mjs';

const args = process.argv.slice(2);
const VAL = ['--truoc', '--tu-cao', '--ra'];
const opt = (n, d) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : d);
const input = args.find((a, i) => !a.startsWith('--') && !(i > 0 && VAL.includes(args[i - 1])));
const truocTen = opt('truoc', '-z');
const ep = args.includes('--ep');
let nghi = false;
let thu = args.includes('--thu');
if (!input || !(truocTen in HUONG || truocTen === 'tu')) {
  console.error('Cách dùng: npm run model:xoa-mat-sau -- <file.glb> [--truoc +z|-z|+x|-x|tu] [--tu-cao 0.4] [--ra <file.glb>] [--thu]');
  process.exit(1);
}
const tuCao = Number(opt('tu-cao', 0.4));
const inPath = resolve(input);
const goc = inPath.replace(/\.glb$/i, '');
const outPath = resolve(opt('ra', `${goc}-sach.glb`));
const anhGoc = outPath.replace(/(-sach)?\.glb$/i, '');

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
const doc = await io.read(inPath);
const root = doc.getRoot();

// gom lưới theo texture màu (thường 1 texture): toạ độ ra thế giới (bỏ qua xương — tư thế gốc)
const nhom = new Map();
for (const node of root.listNodes()) {
  const mesh = node.getMesh();
  if (!mesh) continue;
  const M = node.getWorldMatrix();
  for (const p of mesh.listPrimitives()) {
    const tex = p.getMaterial()?.getBaseColorTexture();
    const P = p.getAttribute('POSITION'), UV = p.getAttribute('TEXCOORD_0');
    if (!tex || !P || !UV) continue;
    const g = nhom.get(tex) ?? { pos: [], uv: [], index: [] };
    const base = g.pos.length / 3;
    const v = [], t = [];
    for (let i = 0; i < P.getCount(); i++) {
      P.getElement(i, v);
      g.pos.push(M[0] * v[0] + M[4] * v[1] + M[8] * v[2] + M[12], M[1] * v[0] + M[5] * v[1] + M[9] * v[2] + M[13], M[2] * v[0] + M[6] * v[1] + M[10] * v[2] + M[14]);
      UV.getElement(i, t);
      g.uv.push(t[0], t[1]);
    }
    const I = p.getIndices();
    if (I) for (let i = 0; i < I.getCount(); i++) g.index.push(base + I.getScalar(i));
    else for (let i = 0; i < P.getCount(); i++) g.index.push(base + i);
    nhom.set(tex, g);
  }
}
if (!nhom.size) { console.error('Không có lưới nào có texture màu + UV — không có gì để xoá.'); process.exit(1); }

let tong = 0;
let so = 0;
for (const [texture, g] of nhom) {
  const m = { pos: Float32Array.from(g.pos), uv: Float32Array.from(g.uv), index: Uint32Array.from(g.index) };
  const anh = Buffer.from(texture.getImage());
  const { data, info } = await sharp(anh).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const tex = { w: info.width, h: info.height, data };
  let truoc = HUONG[truocTen];
  if (truocTen === 'tu') {
    const d = doanTruoc(m, tex, { tuCao });
    console.log(`đoán hướng trước: ${d.ten} (chấm trước − chấm lưng: ${Object.entries(d.diem).map(([k, v]) => `${k} ${v}`).join(', ')})`);
    truoc = HUONG[d.ten];
  }
  const truocAnh = Buffer.from(data);
  const kq = xoaMatSau(m, tex, truoc, { tuCao, thu: true });
  const ngo = kq.cham.length > kq.chamTruoc.length;
  if (ngo && !ep) thu = true;
  if (!thu) Object.assign(kq, { cham: xoaMatSau(m, tex, truoc, { tuCao }).cham });
  console.log(`texture ${texture.getName() || '#' + so} ${tex.w}×${tex.h}: ${kq.sau} tam giác sau-trên, ${kq.truoc} trước, mặt nạ ${kq.matNaPx} px → ${kq.cham.length} chấm ${thu ? 'sẽ xoá' : 'đã xoá'} (mặt trước: ${kq.chamTruoc.length} chấm tối giữ nguyên)`);
  if (ngo) {
    nghi = true;
    console.warn(`CẢNH BÁO: mặt sau nhiều chấm tối hơn mặt trước (${truocTen}: ${kq.chamTruoc.length} < ${kq.cham.length}) — model có thể nhìn hướng khác, đang xoá mắt THẬT. Thử --truoc khác (vd. +z / tu)${ep ? '' : '; không ghi glb (--ep để vẫn ghi)'}.`);
  }
  for (const c of kq.cham)
    console.log(`  chấm (${c.x.toFixed(0)}, ${c.y.toFixed(0)}) r ${c.r.toFixed(1)} px, ${c.dienTich} px, sáng ${c.sang.toFixed(0)} / nền ${c.nen.toFixed(0)}${c.mau ? ` → rgb(${c.mau.join(',')})` : ''}`);
  tong += kq.cham.length;
  // ảnh soát: trước (mặt nạ sau-lưng phủ xanh mờ) và sau (khoanh đỏ chấm đã xoá)
  const raw = { raw: { width: tex.w, height: tex.h, channels: 4 } };
  const phu = Buffer.from(truocAnh);
  for (let i = 0; i < tex.w * tex.h; i++) if (kq.mask[i]) { phu[i * 4] *= 0.75; phu[i * 4 + 1] = Math.min(255, phu[i * 4 + 1] * 0.75 + 50); }
  const vong = kq.cham.map((c) => `<circle cx="${c.x}" cy="${c.y}" r="${c.r + 8}" fill="none" stroke="red" stroke-width="3"/>`).join('');
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${tex.w}" height="${tex.h}">${vong}</svg>`);
  const hau = so ? `-${so}` : '';
  await sharp(phu, raw).composite([{ input: svg }]).png().toFile(`${anhGoc}-tex-truoc${hau}.png`);
  await sharp(Buffer.from(data), raw).composite([{ input: svg }]).png().toFile(`${anhGoc}-tex-sau${hau}.png`);
  const S = 256, hai = Buffer.concat([chup4Goc(m, { ...tex, data: truocAnh }, S), chup4Goc(m, tex, S)]);
  await sharp(hai, { raw: { width: 4 * S, height: 2 * S, channels: 4 } }).png().toFile(`${anhGoc}-4goc${hau}.png`);
  if (!thu && kq.cham.length) {
    const jpg = texture.getMimeType() !== 'image/png';
    const s = sharp(Buffer.from(data), raw);
    texture.setImage(jpg ? await s.removeAlpha().jpeg({ quality: 90 }).toBuffer() : await s.png().toBuffer());
  }
  so++;
}
console.log(`ảnh soát: ${anhGoc}-tex-truoc.png (xanh = vùng xét), ${anhGoc}-tex-sau.png (đỏ = chấm đã xoá), ${anhGoc}-4goc.png (+z +x −z −x; trên trước, dưới sau)`);
if (thu) console.log(`KHÔNG ghi glb (${nghi && !args.includes('--thu') ? 'nghi --truoc sai' : '--thu'}): ${tong} chấm.`);
else {
  await io.write(outPath, doc);
  console.log(`${tong} chấm đã xoá → ${outPath}`);
}
