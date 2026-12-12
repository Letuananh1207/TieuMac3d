// Âm phát âm từ vựng (R-AM-5, kế hoạch V-80 gđ 2): design/am/tu-vung/{tu,cau}/*.mp3 (nguồn đã duyệt — sinh bằng
// `.claude/skills/tai-nguyen/scripts/am-tu.sh`) → chép vào web/public/am/{tu,cau}/ (Vite chép nguyên tên vào dist/am/,
// copy-to-app đưa sang app/assets/scene/am/ — WebView localhost và trình duyệt đọc cùng bản, offline) → sinh
// web/src/zones/tuVung/am.g.ts (tên tệp có âm — `am` / `amCau` của từ). Chỉ đọc / chép file, không mạng.
// Âm giảng tiếng Việt của buổi giảng (R-AM-6, V-243): design/am/giang/<mã>.mp3 (tạo bằng `npm run am:giang`) → web/public/am/giang/ +
// web/src/zones/lopHocGiang.g.ts (mã câu có âm). Âm thoại truyện (R-AM-11): design/am/thoai/ → public/am/thoai/ + zones/truyen/am.g.ts. Chạy trong `npm run dev` / `build` / `build:design` (sau hinh) hoặc `npm run am`.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(WEB, '../design/am/tu-vung');
const OUT = join(WEB, 'public/am');
const TS = join(WEB, 'src/zones/tuVung/am.g.ts');
const GIANG_SRC = join(WEB, '../design/am/giang');
const GIANG_TS = join(WEB, 'src/zones/lopHocGiang.g.ts');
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
  const ten = existsSync(dir) ? readdirSync(dir).filter((t) => /^[0-9a-f]+(-[0-9a-f]+)*(_[0-9a-z]+)?\.mp3$/.test(t)).sort() : [];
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

// âm giảng tiếng Việt (R-AM-6): chép + ghi mã câu có âm
const giang = existsSync(GIANG_SRC) ? readdirSync(GIANG_SRC).filter((t) => /^[0-9a-f]{8}\.mp3$/.test(t)).sort() : [];
const giangOut = join(OUT, 'giang');
mkdirSync(giangOut, { recursive: true });
const giuGiang = new Set(giang);
for (const t of readdirSync(giangOut)) if (!giuGiang.has(t)) rmSync(join(giangOut, t), { force: true });
let giangTong = 0;
for (const t of giang) {
  ghi(join(giangOut, t), readFileSync(join(GIANG_SRC, t)));
  giangTong += statSync(join(GIANG_SRC, t)).size;
}
ghi(
  GIANG_TS,
  `// Sinh bởi web/scripts/am.mjs từ design/am/giang/ — không sửa tay (\`npm run am\`).
// Mã câu lời giảng tiếng Việt (\`maLoi\`) có file âm; file ở public/am/giang/<mã>.mp3 (R-AM-6).

export const AM_GIANG: readonly string[] = [${list(giang.map((t) => t.slice(0, -4)))}];
`,
);
console.log(`am: ${giang.length} âm giảng tiếng Việt (${(giangTong / 1024 / 1024).toFixed(2)} MB) → public/am/giang/`);

// ngâm đọc bia Vườn Bia (R-AM-8, V-329): giọng người thật giấy phép mở (design/am/bia/NGUON.md) → public/am/bia/ +
// web/src/zones/biaNgam.g.ts (tên tệp = mã điểm chữ câu đầu bia)
const BIA_SRC = join(WEB, '../design/am/bia');
const BIA_TS = join(WEB, 'src/zones/biaNgam.g.ts');
const bia = existsSync(BIA_SRC) ? readdirSync(BIA_SRC).filter((t) => /^[0-9a-f]+(-[0-9a-f]+)*\.mp3$/.test(t)).sort() : [];
const biaOut = join(OUT, 'bia');
mkdirSync(biaOut, { recursive: true });
const giuBia = new Set(bia);
for (const t of readdirSync(biaOut)) if (!giuBia.has(t)) rmSync(join(biaOut, t), { force: true });
let biaTong = 0;
for (const t of bia) {
  ghi(join(biaOut, t), readFileSync(join(BIA_SRC, t)));
  biaTong += statSync(join(BIA_SRC, t)).size;
}
ghi(
  BIA_TS,
  `// Sinh bởi web/scripts/am.mjs từ design/am/bia/ — không sửa tay (\`npm run am\`).
// Bia có âm ngâm đọc (tên tệp = \`tenTepBia\`); file ở public/am/bia/<tên>.mp3 (R-AM-8).

export const AM_BIA: readonly string[] = [${list(bia.map((t) => t.slice(0, -4)))}];
`,
);
console.log(`am: ${bia.length} âm ngâm bia (${(biaTong / 1024 / 1024).toFixed(2)} MB) → public/am/bia/`);

// âm thoại truyện Hồi 1 (R-AM-11, V-363): câu tiếng Trung + 16 âm tiết Nghe thanh (TTS offline — `am-tu.sh --bo thoai`) →
// public/am/thoai/ + web/src/zones/truyen/am.g.ts (mã âm `hoi1-<tên>`, `thanh-<âm tiết><thanh>`)
const THOAI_SRC = join(WEB, '../design/am/thoai');
const THOAI_TS = join(WEB, 'src/zones/truyen/am.g.ts');
const thoai = existsSync(THOAI_SRC) ? readdirSync(THOAI_SRC).filter((t) => /^(hoi1|thanh)-[a-z0-9-]+\.mp3$/.test(t)).sort() : [];
const thoaiOut = join(OUT, 'thoai');
mkdirSync(thoaiOut, { recursive: true });
const giuThoai = new Set(thoai);
for (const t of readdirSync(thoaiOut)) if (!giuThoai.has(t)) rmSync(join(thoaiOut, t), { force: true });
let thoaiTong = 0;
for (const t of thoai) {
  ghi(join(thoaiOut, t), readFileSync(join(THOAI_SRC, t)));
  thoaiTong += statSync(join(THOAI_SRC, t)).size;
}
ghi(
  THOAI_TS,
  `// Sinh bởi web/scripts/am.mjs từ design/am/thoai/ — không sửa tay (\`npm run am\`).
// Mã âm thoại truyện có file (R-AM-11); file ở public/am/thoai/<mã>.mp3.

export const AM_THOAI: readonly string[] = [${list(thoai.map((t) => t.slice(0, -4)))}];
`,
);
console.log(`am: ${thoai.length} âm thoại truyện (${(thoaiTong / 1024 / 1024).toFixed(2)} MB) → public/am/thoai/`);
