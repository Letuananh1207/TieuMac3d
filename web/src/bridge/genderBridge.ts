/**
 * Cầu nối giới tính + tên nhân vật chính (docs/bridge.md `setGender` — R-NV-1/2, `setName` — R-NV-5/8; đọc ở `getProgress.gender` /
 * `name`). Flutter là nguồn thật
 * (`app/lib/journey/nhan_vat.dart`); không có Flutter → người gọi dùng ví thử (`TrialStore.setGender` — R-TIEN-7).
 */
import type { SceneEvent } from './flutterBridge';
import { parseGenderReply, type Gender, type GenderResult } from '../zones/gioiTinh';
import { parseTenReply, type KetQuaTen } from '../zones/tenNhanVat';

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

/** Đặt / đổi tên (`setName`): Flutter kiểm lại rồi ghi ngay. `null` = không có Flutter / lỗi / bản cũ → ví thử (`TrialStore.setName`). */
export async function setName(name: string): Promise<KetQuaTen | null> {
  const h = window.flutter_inappwebview;
  if (!h || typeof h.callHandler !== 'function') return null;
  try {
    return parseTenReply(await h.callHandler('sceneEvent', { type: 'setName', payload: { name } } satisfies SceneEvent));
  } catch {
    return null;
  }
}
