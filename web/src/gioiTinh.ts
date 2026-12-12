/**
 * Ghép nhân vật chính lúc vào cảnh — giới tính (R-NV-1…4, V-251) + tên (R-NV-5…8, V-364): `?gioi=nam|nu` / `?ten=<tên>` ép cho lần
 * chạy (thử trên trình duyệt, không lưu) → đã lưu (Flutter `getProgress.gender` / `name`; không có Flutter → ví thử — R-TIEN-7) →
 * chưa có giới (máy mới) → **màn Chọn đệ tử** (`ui/chonDeTu.ts`): chọn giới → bước Đặt tên → hộp xác nhận gộp → lưu (`setGender` +
 * `setName` / ví thử) → vào cảnh; có giới mà chưa có tên (người chơi cũ, hoặc `?gioi=` ép mà chưa đặt) → **chỉ bước tên** (R-NV-8).
 * Màn chọn ở lại làm màn tải tới khung hình đầu. `luuTen` dùng chung cho hộp Đổi tên ở Sổ. `main.ts` chỉ gọi `nhanVatLucVao`.
 */
import type { TrialStore } from './bridge/browserStore';
import type { JourneyProgress } from './bridge/flutterBridge';
import { setGender, setName } from './bridge/genderBridge';
import { ChonDeTu } from './ui/chonDeTu';
import { genderAfterChoice, genderFromUrl, type Gender } from './zones/gioiTinh';
import { chonTen, tenTuUrl, type KetQuaTen } from './zones/tenNhanVat';

/** Màn tải của trang (`LoadingScreen`): tên nơi đến + theo tiến độ dựng cảnh. */
type ManTai = { readonly name: string; watch(fn: (percent: number, done: boolean) => void): () => void };

/** Nhân vật chính cho lần vào cảnh này: giới tính + tên (`null` = chưa đặt). */
export interface NhanVatVao {
  gioi: Gender;
  ten: string | null;
}

/** Giới tính + tên cho lần vào cảnh này. Máy mới / chưa có tên → đợi người chơi trên màn Chọn đệ tử. */
export async function nhanVatLucVao(
  search: string,
  progressAsk: Promise<JourneyProgress | null>,
  trialAsk: Promise<TrialStore | null>,
  loading: ManTai,
): Promise<NhanVatVao> {
  const trial = await trialAsk;
  const ten = tenTuUrl(search) ?? (trial ? trial.wallet.ten : ((await progressAsk)?.name ?? null));
  const saved = genderFromUrl(search) ?? (trial ? trial.wallet.gioi : ((await progressAsk)?.gender ?? 'nam')); // Flutter lỗi / không trả lời → Nam
  if (saved && ten) return { gioi: saved, ten };
  const man = new ChonDeTu(loading.name, saved ?? undefined);
  void man.mo();
  const v = await man.chon;
  man.theoTai((fn) => loading.watch(fn));
  const gioi = saved ?? genderAfterChoice(v.gioi, trial ? trial.setGender(v.gioi) : await setGender(v.gioi));
  const r = await luuTen(v.ten, trial);
  return { gioi, ten: r.name }; // Flutter từ chối (hiếm — trang đã kiểm cùng luật) → chưa có tên, lần sau hỏi lại
}

/**
 * Lưu tên (đặt lần đầu / đổi ở Sổ — R-NV-5/8): chuẩn hoá NFC trước khi gửi (Dart không có bảng NFC). Flutter `setName`; không có
 * Flutter → ví thử. Flutter lỗi / bản cũ không trả lời → dùng tên cho lần chạy này (chưa lưu — lần sau hỏi lại).
 */
export async function luuTen(want: string, trial: TrialStore | null): Promise<KetQuaTen> {
  const ten = want.normalize('NFC');
  if (trial) return trial.setName(ten);
  return (await setName(ten)) ?? chonTen(null, ten);
}
