/**
 * Cầu nối mở đầu người chơi mới (docs/bridge.md `setIntro` — R-LANG-3/4; đọc ở `getProgress.intro`). Flutter là nguồn thật
 * (`app/lib/journey/mo_dau.dart`); không có Flutter → người gọi ghi ví thử (`TrialStore.setIntro` — R-TIEN-7).
 */
import type { SceneEvent } from './flutterBridge';
import { parseIntroReply } from '../zones/moDau';

/** Ghi **đã mở đầu** (`setIntro`). `null` = không có Flutter / lỗi / bản cũ. */
export async function setIntro(): Promise<boolean | null> {
  const h = window.flutter_inappwebview;
  if (!h || typeof h.callHandler !== 'function') return null;
  try {
    return parseIntroReply(await h.callHandler('sceneEvent', { type: 'setIntro', payload: {} } satisfies SceneEvent));
  } catch {
    return null;
  }
}
