/**
 * Ghép giới tính nhân vật chính lúc vào cảnh (R-NV-1…4, V-251): `?gioi=nam|nu` ép cho lần chạy (thử trên trình duyệt, không lưu) →
 * giới đã lưu (Flutter `getProgress.gender`; không có Flutter → ví thử — R-TIEN-7) → chưa có (máy mới) → **màn Chọn đệ tử**
 * (`ui/chonDeTu.ts`, thiết kế 2026-11-22.37) → lưu (`setGender` / ví thử) → vào cảnh; màn chọn ở lại làm màn tải tới khung hình đầu.
 * `main.ts` chỉ gọi `gioiLucVao` trước khi nạp nhân vật.
 */
import type { TrialStore } from './bridge/browserStore';
import type { JourneyProgress } from './bridge/flutterBridge';
import { setGender } from './bridge/genderBridge';
import { ChonDeTu } from './ui/chonDeTu';
import { genderAfterChoice, genderFromUrl, type Gender } from './zones/gioiTinh';

/** Màn tải của trang (`LoadingScreen`): tên nơi đến + theo tiến độ dựng cảnh. */
type ManTai = { readonly name: string; watch(fn: (percent: number, done: boolean) => void): () => void };

/** Giới tính dùng cho lần vào cảnh này. `?gioi=` có thì không chờ cầu nối. Máy mới → đợi người chơi chọn trên màn Chọn đệ tử. */
export async function gioiLucVao(
  search: string,
  progressAsk: Promise<JourneyProgress | null>,
  trialAsk: Promise<TrialStore | null>,
  loading: ManTai,
): Promise<Gender> {
  const forced = genderFromUrl(search);
  if (forced) return forced;
  const trial = await trialAsk;
  const saved = trial ? trial.wallet.gioi : ((await progressAsk)?.gender ?? 'nam'); // Flutter lỗi / không trả lời → Nam
  if (saved) return saved;
  const man = new ChonDeTu(loading.name);
  void man.mo();
  const want = await man.chon;
  man.theoTai((fn) => loading.watch(fn));
  return genderAfterChoice(want, trial ? trial.setGender(want) : await setGender(want));
}
