// Danh sách âm thoại truyện Hồi 1 (R-AM-11, V-363): câu tiếng Trung `CAU` (`web/src/zones/truyen/cau.ts` — lời đã duyệt
// `docs/tasks/2026-12-12-hoi-1-loi-thoai.md`) + 16 âm tiết trò Nghe thanh (`ngheThanh.ts` — `AM_TIET` × 4 thanh). Mỗi dòng
// `<loại>\t<tên tệp>\t<chữ đọc>\t<pinyin>\t<âm tiết số thanh>` như `tu:am-list` (loại `cau` = câu, đọc chậm 0,9; `tu` = âm tiết,
// đọc 1,0), đọc bởi `.claude/skills/tai-nguyen/scripts/am-tu.sh --bo thoai` → `design/am/thoai/<mã âm>.mp3` (tên phẳng).
//   node scripts/am-thoai-list.mjs [--ra <file.tsv>]
// Chữ đọc chỉ là đầu vào máy đọc (không hiện trong app): "……" / "·" → dấu phẩy (ngắt), câu chỉ có pinyin (`bonThanh`) và âm tiết
// Nghe thanh → chữ cùng âm cùng thanh (bảng `CHU_AM`); máy đọc theo pinyin (am_tu.py đối chiếu từng âm tiết — pinyin là nguồn sự thật).
import { build } from 'esbuild';
import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const web = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = await build({
  stdin: {
    contents:
      "export { CAU } from './src/zones/truyen/cau.ts';\n" +
      "export { AM_TIET, THANH, coDau, maAmThanh } from './src/zones/truyen/ngheThanh.ts';\n" +
      "export { amTietSo } from './src/zones/tuVung/thanh.ts';\n",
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

/** Chữ Hán cùng âm, cùng thanh cho máy đọc âm tiết đơn (衣 thay 一 — khỏi biến điệu). */
const CHU_AM = {
  ma: ['妈', '麻', '马', '骂'],
  ba: ['八', '拔', '把', '爸'],
  da: ['搭', '答', '打', '大'],
  yi: ['衣', '姨', '椅', '意'],
};
const chuCua = (so) => {
  const m = /^([a-z]+)([1-4])$/.exec(so);
  const c = m && CHU_AM[m[1]]?.[Number(m[2]) - 1];
  if (!c) throw new Error(`am-thoai-list: không có chữ đọc cho âm tiết ${so} — thêm vào CHU_AM`);
  return c;
};
/** Pinyin bỏ dấu ngắt ("……", "·") trước khi tách âm tiết. */
const soCua = (py) => {
  const s = mod.amTietSo(py.replace(/[…·]/g, ' ').replace(/\s+/g, ' ').trim());
  if (!s) throw new Error(`am-thoai-list: không tách được pinyin "${py}"`);
  return s;
};
/** Chữ đọc: "……" / "·" → "，", bỏ "，" thừa trước dấu cuối câu. */
const chuDoc = (han) =>
  han
    .replace(/\s*·\s*/g, '，')
    .replace(/…+/g, '，')
    .replace(/，([。！？])/g, '$1')
    .replace(/，$/, '。');

const rows = [];
const daCo = new Set();
for (const c of Object.values(mod.CAU)) {
  if (daCo.has(c.am)) continue;
  daCo.add(c.am);
  const so = soCua(c.py);
  const han = c.han ? chuDoc(c.han) : `${so.map(chuCua).join('，')}。`;
  rows.push(['cau', `${c.am}.mp3`, han, c.py, so.join(' ')].join('\t'));
}
for (const am of mod.AM_TIET)
  for (const t of mod.THANH) rows.push(['tu', `${mod.maAmThanh(am, t)}.mp3`, chuCua(`${am}${t}`), mod.coDau(am, t), `${am}${t}`].join('\t'));

const ra = process.argv.includes('--ra') ? process.argv[process.argv.indexOf('--ra') + 1] : undefined;
if (ra) {
  writeFileSync(ra, rows.join('\n') + '\n', 'utf8');
  console.log(`Đã ghi ${rows.length} dòng (${daCo.size} câu Hồi 1 + ${rows.length - daCo.size} âm tiết Nghe thanh) → ${ra}`);
} else console.log(rows.join('\n'));
