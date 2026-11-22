// Tạo âm lời giảng tiếng Việt của buổi giảng (R-AM-6, V-243): `npm run am:giang [-- --cap 1] [--chi bai-01,bai-02] [--ghi-de] [--liet-ke]`.
// Câu lấy từ kịch bản tự sinh `web/src/zones/lopHocGiang.ts` (`loiVietBai` — cùng nguồn với app; mã tệp = `maLoi`, băm nội dung) →
// Azure TTS giọng nam `vi-VN-NamMinhNeural`, chậm −10 %, MP3 mono 48 kbps → `design/am/giang/<mã>.mp3` (người dùng nghe duyệt —
// `design/am/giang/danh-sach.tsv`). Câu đã có tệp thì bỏ qua (trừ `--ghi-de`). Mặc định chỉ **HSK 1** (đóng gói trước — người dùng duyệt).
// Khoá: tệp `C:\ai3d\tts\azure.env` (hoặc biến AZURE_TTS_ENV trỏ tệp khác) dạng `AZURE_SPEECH_KEY=…` + `AZURE_SPEECH_REGION=…` — không
// commit, không in ra. **Chưa có khoá → báo rồi thoát 0** (buổi giảng vẫn chạy: phần Việt im lặng, chữ trên bảng).
// Chỉ chạy lúc làm (cần mạng); app chạy offline với tệp đã đóng gói (`npm run am` chép sang web/public/am/giang/).
import { build } from 'esbuild';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(WEB, '../design/am/giang');
const ENV = process.env.AZURE_TTS_ENV || 'C:/ai3d/tts/azure.env';
const VOICE = 'vi-VN-NamMinhNeural';

const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const cap = Number(opt('--cap') ?? 1);
const chi = opt('--chi')?.split(',').map((s) => s.trim()).filter(Boolean);
const ghiDe = args.includes('--ghi-de');

const out = await build({
  stdin: {
    contents: "export { loiVietBai, maLoi } from './src/zones/lopHocGiang.ts';\nexport { BAI_HOC } from './src/zones/tuVung/bai.ts';\n",
    resolveDir: WEB,
    loader: 'ts',
  },
  bundle: true,
  format: 'esm',
  platform: 'node',
  write: false,
  logLevel: 'error',
});
const mod = await import('data:text/javascript;base64,' + Buffer.from(out.outputFiles[0].text).toString('base64'));

const bai = mod.BAI_HOC.filter((b) => (chi ? chi.includes(b.id) : b.cap === cap));
/** câu → bài đầu tiên dùng câu đó (danh sách nghe duyệt) */
const cau = new Map();
for (const b of bai) for (const t of mod.loiVietBai(b)) if (!cau.has(t)) cau.set(t, b.id);
const rows = [...cau].map(([text, id]) => ({ ma: mod.maLoi(text), bai: id, text }));
const thieu = rows.filter((r) => ghiDe || !existsSync(join(OUT, `${r.ma}.mp3`)));
console.log(`am-giang: ${bai.length} bài, ${rows.length} câu, cần tạo ${thieu.length}`);
if (args.includes('--liet-ke')) {
  for (const r of rows) console.log(`${r.ma}\t${r.bai}\t${r.text}`);
  process.exit(0);
}
if (thieu.length === 0) process.exit(0);

/** Đọc khoá từ tệp env — không in giá trị. */
function khoa() {
  if (!existsSync(ENV)) return null;
  const kv = {};
  for (const line of readFileSync(ENV, 'utf8').split(/\r?\n/)) {
    const m = /^\s*(?:export\s+)?([A-Z_]+)\s*=\s*"?([^"]*)"?\s*$/.exec(line);
    if (m) kv[m[1]] = m[2].trim();
  }
  const key = kv.AZURE_SPEECH_KEY || kv.SPEECH_KEY || kv.AZURE_TTS_KEY;
  const region = kv.AZURE_SPEECH_REGION || kv.SPEECH_REGION || kv.AZURE_TTS_REGION;
  return key && region ? { key, region } : null;
}

const k = khoa();
if (!k) {
  console.log(`am-giang: chưa có khoá Azure (${ENV}: AZURE_SPEECH_KEY + AZURE_SPEECH_REGION) — bỏ qua. Buổi giảng vẫn chạy: phần Việt im lặng, chữ trên bảng.`);
  process.exit(0);
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ssml = (text) =>
  `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="vi-VN"><voice name="${VOICE}"><prosody rate="-10%">${esc(text)}</prosody></voice></speak>`;

mkdirSync(OUT, { recursive: true });
// danh sách nghe duyệt: gộp với danh sách cũ (giữ câu của bài khác)
const LIST = join(OUT, 'danh-sach.tsv');
const old = existsSync(LIST)
  ? readFileSync(LIST, 'utf8')
      .split('\n')
      .slice(1)
      .filter(Boolean)
      .map((l) => l.split('\t'))
  : [];
const all = new Map(old.map(([ma, b, text]) => [ma, [ma, b, text]]));
for (const r of rows) all.set(r.ma, [r.ma, r.bai, r.text]);
writeFileSync(LIST, ['mã\tbài\tcâu', ...[...all.values()].sort((a, b) => a[1].localeCompare(b[1]) || a[2].localeCompare(b[2])).map((r) => r.join('\t'))].join('\n') + '\n', 'utf8');

let ok = 0;
for (const r of thieu) {
  const res = await fetch(`https://${k.region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': k.key,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
      'User-Agent': 'hoc-xa-am-giang',
    },
    body: ssml(r.text),
  });
  if (!res.ok) {
    console.error(`am-giang: lỗi ${res.status} ở câu ${r.ma} (${r.bai}) — dừng.`);
    process.exit(1);
  }
  writeFileSync(join(OUT, `${r.ma}.mp3`), Buffer.from(await res.arrayBuffer()));
  ok++;
  if (ok % 20 === 0) console.log(`am-giang: ${ok} / ${thieu.length}`);
}
console.log(`am-giang: đã tạo ${ok} tệp → design/am/giang/ (danh sách nghe duyệt: danh-sach.tsv) — duyệt rồi \`npm run am\` để đóng gói.`);
