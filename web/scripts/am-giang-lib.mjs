// Phần thuần của am-giang.mjs (V-248): đọc tệp env, chọn giọng Google. Không in khoá.

/** Đọc `KEY=value` từ nội dung tệp env (bỏ dấu nháy, bỏ `export`). */
export function docEnv(text) {
  const kv = {};
  for (const line of text.split(/\r?\n/)) {
    const m = /^\s*(?:export\s+)?([A-Za-z0-9_]+)\s*=\s*["']?([^"']*?)["']?\s*$/.exec(line);
    if (m) kv[m[1]] = m[2].trim();
  }
  return kv;
}

/** Khoá API Google từ bảng env (hai tên đều nhận). */
export function khoaGoogle(kv) {
  return kv.GOOGLE_TTS_API_KEY || kv.GOOGLE_TTS_KEY || null;
}

/** Chọn giọng nam tiếng Việt từ `voices` của API: Chirp3-HD nam → Neural2-D. `ten` ép tên cụ thể. */
export function chonGiong(voices, ten) {
  const vi = (voices ?? []).filter((v) => (v.languageCodes ?? []).includes('vi-VN'));
  if (ten) return vi.find((v) => v.name === ten)?.name ?? ten;
  const nam = (v) => v.ssmlGender === 'MALE';
  const chirp = vi.filter((v) => /Chirp3-HD/.test(v.name) && nam(v)).map((v) => v.name).sort();
  // Người dùng chọn Charon cho Mặc Ông (2026-11-22, nghe so 7 giọng).
  if (chirp.includes('vi-VN-Chirp3-HD-Charon')) return 'vi-VN-Chirp3-HD-Charon';
  if (chirp.length) return chirp[0];
  return vi.find((v) => v.name === 'vi-VN-Neural2-D')?.name ?? 'vi-VN-Neural2-D';
}
