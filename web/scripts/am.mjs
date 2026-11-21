// Âm phát âm từ vựng (R-AM-5, kế hoạch V-80 gđ 2): design/am/tu-vung/{tu,cau}/*.mp3 (nguồn đã duyệt — sinh bằng
// `.claude/skills/tai-nguyen/scripts/am-tu.sh`) → chép vào web/public/am/{tu,cau}/ (Vite chép nguyên tên vào dist/am/,
// copy-to-app đưa sang app/assets/scene/am/ — WebView localhost và trình duyệt đọc cùng bản, offline) → sinh
// web/src/zones/tuVung/am.g.ts (tên tệp có âm — `am` / `amCau` của từ). Chỉ đọc / chép file, không mạng.
// Chạy trong `npm run dev` / `build` / `build:design` (sau hinh) hoặc `npm run am`.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(WEB, '../design/am/tu-vung');
const OUT = join(WEB, 'public/am');
const TS = join(WEB, 'src/zones/tuVung/am.g.ts');
/** Trần dung lượng âm (byte) — kế hoạch ≈ 5 MB cho HSK 1–2; vượt thì báo (vẫn chép). */
const TRAN = 8 * 1024 * 1024;

/** Ghi khi khác (giữ giờ sửa — Vite / Flutter không nạp lại vô cớ). */
function ghi(file, data) {
  if (existsSync(file) && readFileSync(file).equals(Buffer.from(data))) return;
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, data);
}

const tep = {};
let tong = 0;
for (const loai of ['tu', 'cau']) {
  const dir = join(SRC, loai);
  const ten = existsSync(dir) ? readdirSync(dir).filter((t) => /^[0-9a-f]+(-[0-9a-f]+)*\.mp3$/.test(t)).sort() : [];
  tep[loai] = ten.map((t) => t.slice(0, -4));
  const out = join(OUT, loai);
  mkdirSync(out, { recursive: true });
  const giu = new Set(ten);
  for (const t of readdirSync(out)) if (!giu.has(t)) rmSync(join(out, t), { force: true });
  for (const t of ten) {
    ghi(join(out, t), readFileSync(join(dir, t)));
    tong += statSync(join(dir, t)).size;
  }
}

/** Mảng chuỗi, 6 tên mỗi dòng (file sinh ngắn, khỏi cảnh báo W-DAI). */
const list = (a) => {
  const rows = [];
  for (let i = 0; i < a.length; i += 6) rows.push(`  ${a.slice(i, i + 6).map((t) => `'${t}',`).join(' ')}`);
  return rows.length ? `\n${rows.join('\n')}\n` : '';
};
ghi(
  TS,
  `// Sinh bởi web/scripts/am.mjs từ design/am/tu-vung/ — không sửa tay (\`npm run am\`).
// Tên tệp (mã điểm — \`tenTepAm\`) có âm từ / âm câu ví dụ; file ở public/am/{tu,cau}/<tên>.mp3.

export const AM_TEP_TU: readonly string[] = [${list(tep.tu)}];
export const AM_TEP_CAU: readonly string[] = [${list(tep.cau)}];
`,
);

const mb = (tong / 1024 / 1024).toFixed(2);
if (tong > TRAN) console.warn(`am: âm từ vựng ${mb} MB > trần ${TRAN / 1024 / 1024} MB — giảm kbps (am-tu.sh --kbps)`);
console.log(`am: ${tep.tu.length} âm từ + ${tep.cau.length} âm câu (${mb} MB) → public/am/`);
