/**
 * Âm thoại truyện Hồi 1 (R-AM-11, V-363): câu tiếng Trung `CAU` (mã `hoi1-<tên>`) + 16 âm tiết Nghe thanh (`thanh-<âm tiết><thanh>`),
 * sinh bằng TTS offline (`am-tu.sh --bo thoai` → nguồn duyệt `design/am/thoai/`), `npm run am` chép sang `public/am/thoai/` và ghi danh
 * sách mã có file vào `am.g.ts` (file sinh). Mã chưa có file → không phát (chỉ hiện chữ, không lỗi). Thuần.
 */
import { AM_THOAI } from './am.g';

const CO: ReadonlySet<string> = new Set(AM_THOAI);

/** Mã âm [ma] đã đóng gói chưa. */
export const coAmThoai = (ma: string): boolean => CO.has(ma);

/** Đường dẫn tương đối (từ `index.html`) của âm thoại; chưa có âm → `null`. */
export const amThoaiPath = (ma: string): string | null => (CO.has(ma) ? `am/thoai/${ma}.mp3` : null);
