/**
 * Cầu nối giới tính nhân vật chính (docs/bridge.md `setGender` — R-NV-1/2; đọc ở `getProgress.gender`). Flutter là nguồn thật
 * (`app/lib/journey/nhan_vat.dart`); không có Flutter → người gọi dùng ví thử (`TrialStore.setGender` — R-TIEN-7).
 */
import type { SceneEvent } from './flutterBridge';
import { parseGenderReply, type Gender, type GenderResult } from '../zones/gioiTinh';

/** Chọn giới tính lần đầu (`setGender`): Flutter ghi ngay. `null` = không có Flutter / lỗi / bản cũ. */
export async function setGender(gender: Gender): Promise<GenderResult | null> {
  const h = window.flutter_inappwebview;
  if (!h || typeof h.callHandler !== 'function') return null;
  try {
    return parseGenderReply(await h.callHandler('sceneEvent', { type: 'setGender', payload: { gender } } satisfies SceneEvent));
  } catch {
    return null;
  }
}
