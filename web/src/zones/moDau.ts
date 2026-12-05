/**
 * Mở đầu người chơi mới ở Thôn Hạnh Hoa (R-LANG-3/4, V-335): dấu **đã mở đầu**, chọn cảnh lúc vào. **Bản chép** của
 * `app/lib/journey/mo_dau.dart` (Dart là nguồn thật khi có Flutter — `getProgress.intro` / `setIntro`); chạy ở ví thử khi không có
 * Flutter (R-TIEN-7). **Đổi luật → sửa cả hai**, test cùng ví dụ sổ `LANG.md`. Thuần — không DOM, không three.
 */

/** Mã cảnh làng (đặc tả `design/scene/lang-que.json` — chờ concept). */
export const LANG_QUE = 'lang-que';
/** Cảnh tỉnh dậy của người chơi mới: gian trong nhà mình (R-LANG-3). */
export const CANH_TINH_DAY = 'nha-ta-trong';

/** Đã mở đầu chưa (R-LANG-4): đã lưu `true` / `false` → giữ; chưa có mà đã có dữ liệu → `true`; máy mới → `false`. */
export function pickIntro(saved: unknown, hasOldData: boolean): boolean {
  return typeof saved === 'boolean' ? saved : hasOldData;
}

/** Đọc `getProgress.intro`: Flutter bản cũ không gửi / giá trị lạ → `true` (không ép người cũ vào mở đầu). */
export function parseIntro(v: Record<string, unknown>): boolean {
  return typeof v.intro === 'boolean' ? v.intro : true;
}

/** Câu trả lời `setIntro`: `{ok: true, intro: true}` → `true`; khác → `null` (không ghi được). */
export function parseIntroReply(v: unknown): boolean | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  return o.ok === true && o.intro === true ? true : null;
}

/** `?mo-dau` — ép chạy mở đầu một lần để thử (không lưu, R-LANG-4). */
export const moDauFromUrl = (search: string): boolean => new URLSearchParams(search).has('mo-dau');

/**
 * Cảnh vào lúc mở app (R-LANG-3): URL đã chọn cảnh (`?vung=`) → theo URL (`null`); chưa mở đầu (hoặc `?mo-dau`) **và làng đã có cảnh**
 * → gian trong nhà mình; còn lại → `null` (như hiện nay — Khởi Nguyên Trấn).
 */
export function canhLucVao(search: string, intro: boolean, langCoCanh: boolean): string | null {
  if (new URLSearchParams(search).has('vung')) return null;
  return langCoCanh && (!intro || moDauFromUrl(search)) ? CANH_TINH_DAY : null;
}
