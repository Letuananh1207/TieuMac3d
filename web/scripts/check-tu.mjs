// Kiểm dữ liệu từ vựng (R-TU-4): `npm run tu:check` (chạy trong `npm run build`; lỗi → thoát 1).
// Nạp mọi cấp (`napMoiCap`) rồi đối chiếu với bảng chuẩn HSK 3.0 `data/hsk30/hsk30.tsv` (các cấp đang có dữ liệu).
// `npm run tu:am-list` (= `--am-list [--cap <n>] [--chua-am] [--ra <file.tsv>]`; `--cap` chỉ một cấp, `--chua-am` chỉ từ chưa có âm): danh sách văn bản cần đọc cho file âm (R-AM-5) — mỗi dòng
// `<loại>\t<tên tệp>\t<chữ>\t<pinyin>\t<âm tiết số thanh>` (loại `tu` / `cau`; cột 5 "xie4 xie5" — `amTietSo`), đọc bởi
// `.claude/skills/tai-nguyen/scripts/am-tu.sh` (TTS sinh âm — R-AM-5).
// Sổ mở rộng giáo trình 新HSK教程4 (`web/src/zones/giaoTrinh/hskK4Them.ts`, V-321 — từ cấp 5+ / ngoài danh sách) cũng được kiểm
// (định dạng, pinyin, câu có từ) và có trong `--am-list` (khi không lọc `--cap`).
// Logic ở `web/src/zones/tuVung/kiem.ts` (có test vitest); script chỉ nạp bằng esbuild rồi in.
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = await build({
  stdin: {
    contents:
      "export { kiemTuVung } from './src/zones/tuVung/kiem.ts';\n" +
      "export { TU_VUNG, TU_SO, napMoiCap, CAP_CO_DU_LIEU } from './src/zones/tuVung/tu.ts';\n" +
      "export { tenTepAm } from './src/zones/tuVung/am.ts';\n" +
      "export { amTietSo, thanhCua } from './src/zones/tuVung/thanh.ts';\n" +
      "export { coAmTu, coAmCau } from './src/zones/tuVung/am.ts';\n" +
      "export { HSK_K4_THEM } from './src/zones/giaoTrinh/hskK4Them.ts';\n",
    resolveDir: web,
    loader: 'ts',
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  write: false,
  logLevel: 'error',
});
const mod = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));
const args = process.argv.slice(2);
await mod.napMoiCap();
const capCo = new Set(mod.CAP_CO_DU_LIEU);
const nguon = readFileSync(resolve(web, '../data/hsk30/hsk30.tsv'), 'utf8')
  .split(/\r?\n/)
  .filter((l) => l && !l.startsWith('#') && !l.startsWith('ma_nguon\t'))
  .map((l) => l.split('\t'))
  .map((c) => ({ chu: c[1], cap: Number(c[3]) }))
  .filter((m) => capCo.has(m.cap));
/** Từ có chữ Latin (3D打印机, AI眼镜): bỏ phần Latin khỏi pinyin để tách âm tiết / đếm chữ Hán. */
const boLatin = (s) => s.replace(/\b(3D|AI)\b\s*/g, '');
/** Sổ mở rộng giáo trình 4 → dạng `Tu` (cấp null → 7 chỉ để kiểm phạm vi câu). */
const THEM = mod.HSK_K4_THEM.map(([cap, id, pinyin, meaning, exHan, exPinyin, exMeaning]) => ({
  id,
  han: id.split('#')[0],
  pinyin,
  thanh: mod.thanhCua(boLatin(pinyin)) ?? [],
  meaning,
  example: { han: exHan, pinyin: exPinyin, meaning: exMeaning },
  cap: cap ?? 7,
  bai: '',
  am: mod.coAmTu(id),
  amCau: mod.coAmCau(id),
}));
const arg = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined);

if (args.includes('--am-list')) {
  const rows = [];
  const capChi = arg('--cap');
  for (const t of [...mod.TU_SO, ...(capChi === undefined ? THEM : [])]) {
    if (capChi !== undefined && t.cap !== Number(capChi)) continue;
    if (args.includes('--chua-am') && t.am && t.amCau) continue;
    const so = (p) => (mod.amTietSo(boLatin(p)) ?? []).join(' ');
    rows.push(['tu', `${mod.tenTepAm(t.id)}.mp3`, t.han, t.pinyin, so(t.pinyin)].join('\t'));
    rows.push(['cau', `${mod.tenTepAm(t.id)}.mp3`, t.example.han, t.example.pinyin, so(t.example.pinyin)].join('\t'));
  }
  const ra = arg('--ra');
  if (ra) {
    writeFileSync(ra, rows.join('\n') + '\n', 'utf8');
    console.log(`Đã ghi ${rows.length} dòng (${rows.length / 2} từ + câu ví dụ) → ${ra}`);
  } else {
    console.log(rows.join('\n'));
  }
  process.exit(0);
}

const r = mod.kiemTuVung(mod.TU_SO, undefined, nguon);
{
  // sổ mở rộng: kiểm chung với sổ (bắt trùng mã), chỉ giữ lỗi / cảnh báo của từ mở rộng
  const kiemThem = THEM.map((t) => ({ ...t, pinyin: boLatin(t.pinyin), example: { ...t.example, pinyin: boLatin(t.example.pinyin) } }));
  const ma = new Set(THEM.map((t) => t.id));
  const r2 = mod.kiemTuVung([...mod.TU_SO, ...kiemThem], []);
  const cua = (dong) => ma.has(dong.split(/[: ]/)[0]);
  r.loi.push(...r2.loi.filter(cua));
  for (const t of THEM) if (!t.example.han.includes(t.han)) r.loi.push(`${t.id}: câu ví dụ không có từ (sổ mở rộng)`);
  r.canhBao.push(...r2.canhBao.filter(cua));
  r.thieuAm += THEM.filter((t) => !t.am).length;
}
const verbose = args.includes('-v');
if (verbose) for (const c of r.canhBao) console.log(`  cảnh báo: ${c}`);
console.log(
  `Từ vựng: sổ ${mod.TU_SO.length} từ + ${THEM.length} từ mở rộng giáo trình 4 (${[...capCo].map((c) => `HSK ${c}: ${mod.TU_SO.filter((t) => t.cap === c).length}`).join(' · ')}) · giáo trình ${mod.TU_VUNG.length} từ · ${r.canhBao.length} cảnh báo${verbose ? '' : ' (-v để xem)'} · ${r.thieuAm} từ chưa có âm (R-AM-5)`,
);
if (r.loi.length) {
  for (const l of r.loi) console.error(`  LỖI: ${l}`);
  console.error(`tu:check: ${r.loi.length} lỗi — sửa web/src/zones/sach/*.ts hoặc web/src/zones/tuVung/bai.ts`);
  process.exit(1);
}
