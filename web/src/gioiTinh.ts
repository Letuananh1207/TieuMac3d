/**
 * Ghép giới tính nhân vật chính lúc vào cảnh (R-NV-1…4, V-251): `?gioi=nam|nu` ép cho lần chạy (thử trên trình duyệt, không lưu) →
 * giới đã lưu (Flutter `getProgress.gender`; không có Flutter → ví thử — R-TIEN-7) → chưa có (máy mới) vào như **Nam** tới khi có
 * màn chọn (R-NV-1 — chờ thiết kế `docs/phieu_thiet_ke/2026-11-22-chon-gioi-tinh.md`; lúc đó mở màn ở đây rồi `setGender`).
 * `main.ts` chỉ gọi `gioiLucVao` trước khi nạp nhân vật.
 */
import type { TrialStore } from './bridge/browserStore';
import type { JourneyProgress } from './bridge/flutterBridge';
import { enterGender, genderFromUrl, type Gender } from './zones/gioiTinh';

/** Giới tính dùng cho lần vào cảnh này. `?gioi=` có thì không chờ cầu nối. */
export async function gioiLucVao(search: string, progressAsk: Promise<JourneyProgress | null>, trialAsk: Promise<TrialStore | null>): Promise<Gender> {
  const forced = genderFromUrl(search);
  if (forced) return forced;
  const trial = await trialAsk;
  const saved = trial ? trial.wallet.gioi : ((await progressAsk)?.gender ?? 'nam'); // Flutter lỗi / không trả lời → Nam
  return enterGender(null, saved);
}
