/**
 * Âm phát âm đóng gói (R-AM-5): MP3 sinh bằng TTS mã nguồn mở chạy offline trên máy người dùng (Kokoro-82M-v1.1-zh,
 * Apache-2.0 — `design/am/LICENSES.md`; script `.claude/skills/tai-nguyen/scripts/am-tu.sh`), nguồn duyệt
 * `design/am/tu-vung/{tu,cau}/`, `npm run am` chép sang `web/public/am/` (→ `dist/am/` → `app/assets/scene/am/`) và ghi
 * danh sách tệp có âm vào `am.g.ts` (file sinh).
 *
 * Quy cách file: MP3 mono 48 kbps, 24 kHz, đầu / cuối lặng ≈ 0,05 s, âm lượng chuẩn hoá; giọng chuẩn phổ thông, từ đọc
 * thanh như sổ (sổ đã ghi biến điệu 一 / 不), câu ví dụ đọc biến điệu tự nhiên. Tên file theo **mã điểm Unicode** của chữ
 * (ASCII, không trùng như pinyin 他 / 她 / 它): `am/tu/670b-53cb.mp3` (朋友), câu ví dụ `am/cau/670b-53cb.mp3`.
 * Danh sách cần đọc: `npm run tu:am-list`. Không có file → loa mờ, câu nghe đổi sang câu chữ.
 */
import { AM_TEP_CAU, AM_TEP_TU } from './am.g';

const TEP_TU: ReadonlySet<string> = new Set(AM_TEP_TU);
const TEP_CAU: ReadonlySet<string> = new Set(AM_TEP_CAU);

/** Mã từ [id] có file âm từ / âm câu ví dụ không. */
export const coAmTu = (id: string): boolean => TEP_TU.has(tenTepAm(id));
export const coAmCau = (id: string): boolean => TEP_CAU.has(tenTepAm(id));

/**
 * Tên tệp (không thư mục) của một mã từ: mã điểm hex từng chữ Hán (và chữ / số Latin như `AI眼镜` — khác tệp của 眼镜), nối "-"
 * ("…" bỏ qua); mã có hậu tố mục trùng (`长#zhang3`,
 * `多#2` — R-TU-4) thêm "_" + hậu tố (`957f_zhang3`) để hai mục cùng chữ không chung tệp.
 */
export function tenTepAm(id: string): string {
  const [chu, hauTo] = id.split('#');
  const ma = [...chu]
    .filter((c) => /[\p{Script=Han}A-Za-z0-9]/u.test(c))
    .map((c) => c.codePointAt(0)!.toString(16))
    .join('-');
  return hauTo ? `${ma}_${hauTo.toLowerCase().replace(/[^0-9a-z]/g, '')}` : ma;
}

/** Đường dẫn tương đối (từ `index.html`) của âm từ / âm câu. */
export const amTuPath = (id: string) => `am/tu/${tenTepAm(id)}.mp3`;
export const amCauPath = (id: string) => `am/cau/${tenTepAm(id)}.mp3`;
