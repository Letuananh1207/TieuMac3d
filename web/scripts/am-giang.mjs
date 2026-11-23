// Tạo âm lời giảng tiếng Việt của buổi giảng (R-AM-6, V-243): `npm run am:giang [-- --cap 1 | --cap 0 (khoá Bộ thủ, V-261)] [--chi bai-01,bai-02] [--ghi-de] [--liet-ke] [--nguon google|azure] [--thu 5] [--giong <tên>]`.
// Nguồn mặc định **Google Cloud TTS** (V-248): khoá `GOOGLE_TTS_API_KEY=…` trong `C:ai3d	tsgoogle.env` (biến GOOGLE_TTS_ENV đổi tệp), giọng nam
// `vi-VN-Chirp3-HD-*` (không có thì Neural2-D), tốc độ 0,95, MP3 24 kHz; hậu kỳ ffmpeg (cắt lặng đầu/cuối, chuẩn âm lượng) nếu có ffmpeg.
// `--thu N`: chỉ N câu đầu → `C:/ai3d/tts/so-viet/google/` để nghe thử (không đụng design/). Azure giữ cho sau (`--nguon azure`).
// Câu lấy từ kịch bản tự sinh `web/src/zones/lopHocGiang.ts` (`loiVietBai` — cùng nguồn với app; mã tệp = `maLoi`, băm nội dung) →
// Azure TTS giọng nam `vi-VN-NamMinhNeural`, chậm −10 %, MP3 mono 48 kbps → `design/am/giang/<mã>.mp3` (người dùng nghe duyệt —
// `design/am/giang/danh-sach.tsv`). Câu đã có tệp thì bỏ qua (trừ `--ghi-de`). Mặc định chỉ **HSK 1** (đóng gói trước — người dùng duyệt).
// Khoá: tệp `C:\ai3d\tts\azure.env` (hoặc biến AZURE_TTS_ENV trỏ tệp khác) dạng `AZURE_SPEECH_KEY=…` + `AZURE_SPEECH_REGION=…` — không
// commit, không in ra. **Chưa có khoá → báo rồi thoát 0** (buổi giảng vẫn chạy: phần Việt im lặng, chữ trên bảng).
// Chỉ chạy lúc làm (cần mạng); app chạy offline với tệp đã đóng gói (`npm run am` chép sang web/public/am/giang/).
import { build } from 'esbuild';
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { chonGiong, docEnv, khoaGoogle } from './am-giang-lib.mjs';

const WEB = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const nguon = opt('--nguon') ?? 'google';
const thu = opt('--thu') ? Number(opt('--thu')) : 0;
const OUT = thu ? 'C:/ai3d/tts/so-viet/google' : join(WEB, '../design/am/giang');
const ENV = nguon === 'azure' ? process.env.AZURE_TTS_ENV || 'C:/ai3d/tts/azure.env' : process.env.GOOGLE_TTS_ENV || 'C:/ai3d/tts/google.env';
const VOICE = 'vi-VN-NamMinhNeural';
const cap = Number(opt('--cap') ?? 1);
const chi = opt('--chi')?.split(',').map((s) => s.trim()).filter(Boolean);
const ghiDe = args.includes('--ghi-de') || thu > 0;

const out = await build({
  stdin: {
    contents: "export { loiVietBai, maLoi } from './src/zones/lopHocGiang.ts';\nexport { BAI_HOC } from './src/zones/tuVung/bai.ts';\nexport { BUOI_BO_THU } from './src/zones/boThu/buoi.ts';\n",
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

const bai = [...mod.BAI_HOC, ...mod.BUOI_BO_THU].filter((b) => (chi ? chi.includes(b.id) : b.cap === cap));
/** câu → bài đầu tiên dùng câu đó (danh sách nghe duyệt) */
const cau = new Map();
for (const b of bai) for (const t of mod.loiVietBai(b)) if (!cau.has(t)) cau.set(t, b.id);
const rows = [...cau].slice(0, thu || undefined).map(([text, id]) => ({ ma: mod.maLoi(text), bai: id, text }));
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
  const kv = docEnv(readFileSync(ENV, 'utf8'));
  if (nguon === 'google') {
    const key = khoaGoogle(kv);
    return key ? { key } : null;
  }
  const key = kv.AZURE_SPEECH_KEY || kv.SPEECH_KEY || kv.AZURE_TTS_KEY;
  const region = kv.AZURE_SPEECH_REGION || kv.SPEECH_REGION || kv.AZURE_TTS_REGION;
  return key && region ? { key, region } : null;
}

const k = khoa();
if (!k) {
  console.log(
    nguon === 'azure'
      ? `am-giang: chưa có khoá Azure (${ENV}: AZURE_SPEECH_KEY + AZURE_SPEECH_REGION) — bỏ qua.`
      : `am-giang: chưa có khoá Google — bật Cloud Text-to-Speech API, tạo API key, lưu 1 dòng GOOGLE_TTS_API_KEY=… vào ${ENV} (ngoài repo) rồi chạy lại — bỏ qua.`,
  );
  console.log(` Buổi giảng vẫn chạy: phần Việt im lặng, chữ trên bảng.`);
  process.exit(0);
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ssml = (text) =>
  `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="vi-VN"><voice name="${VOICE}"><prosody rate="-10%">${esc(text)}</prosody></voice></speak>`;

mkdirSync(OUT, { recursive: true });
// danh sách nghe duyệt: gộp với danh sách cũ (giữ câu của bài khác)
const LIST = join(OUT, 'danh-sach.tsv');
const ghiList = !thu;
const old = existsSync(LIST)
  ? readFileSync(LIST, 'utf8')
      .split('\n')
      .slice(1)
      .filter(Boolean)
      .map((l) => l.split('\t'))
  : [];
const all = new Map(old.map(([ma, b, text]) => [ma, [ma, b, text]]));
for (const r of rows) all.set(r.ma, [r.ma, r.bai, r.text]);
if (ghiList) writeFileSync(LIST, ['mã\tbài\tcâu', ...[...all.values()].sort((a, b) => a[1].localeCompare(b[1]) || a[2].localeCompare(b[2])).map((r) => r.join('\t'))].join('\n') + '\n', 'utf8');

/** Hậu kỳ: cắt lặng đầu/cuối + chuẩn âm lượng (ffmpeg; không có thì giữ nguyên). */
function hauKy(file) {
  const tmp = file + '.tmp.mp3';
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', file, '-af',
    'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.08,areverse,loudnorm=I=-18:TP=-2:LRA=7',
    '-ar', '24000', '-ac', '1', '-b:a', '48k', tmp]);
  if (r.status === 0) {
    // Windows: tệp vừa ghi có thể bị khoá chốc lát (quét virus / chỉ mục) → rename EPERM; thử lại rồi chép đè.
    for (let i = 0; ; i++) {
      try { renameSync(tmp, file); return; } catch (e) {
        if (i >= 5) { copyFileSync(tmp, file); rmSync(tmp, { force: true }); return; }
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 200 * (i + 1));
      }
    }
  }
  if (existsSync(tmp)) rmSync(tmp, { force: true });
}

let giong = VOICE;
if (nguon === 'google') {
  const lv = await fetch(`https://texttospeech.googleapis.com/v1/voices?languageCode=vi-VN&key=${k.key}`);
  if (!lv.ok) {
    console.error(`am-giang: không lấy được danh sách giọng Google (${lv.status}) — kiểm khoá / bật Text-to-Speech API.`);
    process.exit(1);
  }
  giong = chonGiong((await lv.json()).voices, opt('--giong'));
  console.log(`am-giang: giọng Google ${giong}`);
}

let ok = 0;
for (const r of thieu) {
  const res =
    nguon === 'azure'
      ? await fetch(`https://${k.region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
          method: 'POST',
          headers: {
            'Ocp-Apim-Subscription-Key': k.key,
            'Content-Type': 'application/ssml+xml',
            'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
            'User-Agent': 'hoc-xa-am-giang',
          },
          body: ssml(r.text),
        })
      : await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${k.key}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            input: { text: r.text },
            voice: { languageCode: 'vi-VN', name: giong },
            audioConfig: { audioEncoding: 'MP3', sampleRateHertz: 24000, speakingRate: 0.95 },
          }),
        });
  if (!res.ok) {
    console.error(`am-giang: lỗi ${res.status} ở câu ${r.ma} (${r.bai}) — dừng.`);
    process.exit(1);
  }
  const file = join(OUT, `${r.ma}.mp3`);
  if (nguon === 'azure') writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  else writeFileSync(file, Buffer.from((await res.json()).audioContent, 'base64'));
  if (nguon === 'google') hauKy(file);
  ok++;
  if (ok % 20 === 0) console.log(`am-giang: ${ok} / ${thieu.length}`);
}
console.log(`am-giang: đã tạo ${ok} tệp → design/am/giang/ (danh sách nghe duyệt: danh-sach.tsv) — duyệt rồi \`npm run am\` để đóng gói.`);
