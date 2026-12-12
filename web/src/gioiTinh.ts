/**
 * Ghép nhân vật chính lúc vào cảnh — giới tính (R-NV-1…4, V-251) + tên (R-NV-5…8, V-364): `?gioi=nam|nu` / `?ten=<tên>` ép cho lần
 * chạy (thử trên trình duyệt, không lưu) → đã lưu (Flutter `getProgress.gender` / `name`; không có Flutter → ví thử — R-TIEN-7) →
 * chưa có giới (máy mới) → **màn Chọn đệ tử** (`ui/chonDeTu.ts`, thiết kế 2026-11-22.37) → lưu (`setGender` / ví thử) → vào cảnh; màn
 * chọn ở lại làm màn tải tới khung hình đầu. Bước Đặt tên (R-NV-5/8) chờ thiết kế 2026-12-12-dat-ten — tới khi có: chưa có tên →
 * vào cảnh với `ten: null` (như trước). `main.ts` chỉ gọi `nhanVatLucVao` trước khi nạp nhân vật.
 */
import type { TrialStore } from './bridge/browserStore';
import type { JourneyProgress } from './bridge/flutterBridge';
import { setGender } from './bridge/genderBridge';
import { ChonDeTu } from './ui/chonDeTu';
import { genderAfterChoice, genderFromUrl, type Gender } from './zones/gioiTinh';
import { tenTuUrl } from './zones/tenNhanVat';

/** Màn tải của trang (`LoadingScreen`): tên nơi đến + theo tiến độ dựng cảnh. */
type ManTai = { readonly name: string; watch(fn: (percent: number, done: boolean) => void): () => void };

/** Nhân vật chính cho lần vào cảnh này: giới tính + tên (`null` = chưa đặt). */
export interface NhanVatVao {
  gioi: Gender;
  ten: string | null;
}

/** Giới tính + tên cho lần vào cảnh này. Máy mới → đợi người chơi chọn trên màn Chọn đệ tử. */
export async function nhanVatLucVao(
  search: string,
  progressAsk: Promise<JourneyProgress | null>,
  trialAsk: Promise<TrialStore | null>,
  loading: ManTai,
): Promise<NhanVatVao> {
  const trial = await trialAsk;
  const ten = tenTuUrl(search) ?? (trial ? trial.wallet.ten : ((await progressAsk)?.name ?? null));
  const forced = genderFromUrl(search);
  if (forced) return { gioi: forced, ten };
  const saved = trial ? trial.wallet.gioi : ((await progressAsk)?.gender ?? 'nam'); // Flutter lỗi / không trả lời → Nam
  if (saved) return { gioi: saved, ten };
  const man = new ChonDeTu(loading.name);
  void man.mo();
  const want = await man.chon;
  man.theoTai((fn) => loading.watch(fn));
  return { gioi: genderAfterChoice(want, trial ? trial.setGender(want) : await setGender(want)), ten };
}
