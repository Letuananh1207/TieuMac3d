/**
 * Cầu nối trang phục (docs/bridge.md `getOutfit`, `outfitAct` — R-TP-2, R-TP-3, R-TP-6). Flutter là nguồn thật (lưu + mua —
 * `app/lib/journey/outfit.dart`, `wallet.dart` `buyOutfit`); không có Flutter → người gọi dùng ví thử (`zones/walletRules.ts`
 * `outfitTrialAct` — R-TIEN-7).
 */
import { hasFlutter, type SceneEvent } from './flutterBridge';
import { parseOutfit, parseOutfitReply, type OutfitAct, type OutfitState } from '../zones/trangPhuc';

const HANDLER = 'sceneEvent';

const host = () => {
  const h = window.flutter_inappwebview;
  return h && typeof h.callHandler === 'function' ? h : null;
};

/** Đọc câu trả lời `getOutfit`; sai dạng → `null`. */
export function parseOutfitSnapshot(v: unknown): { outfit: OutfitState; balance: number } | null {
  if (!v || typeof v !== 'object' || !('outfit' in v)) return null;
  const o = v as Record<string, unknown>;
  if (typeof o.balance !== 'number') return null;
  return { outfit: parseOutfit(o.outfit), balance: o.balance };
}

/** Hỏi Flutter đồ đã có + đang mặc (`getOutfit`). `null` = không có Flutter / lỗi / bản cũ → ví thử. */
export async function getOutfit(): Promise<ReturnType<typeof parseOutfitSnapshot>> {
  if (!(await hasFlutter())) return null;
  try {
    return parseOutfitSnapshot(await host()?.callHandler(HANDLER, { type: 'getOutfit', payload: {} } satisfies SceneEvent));
  } catch {
    return null;
  }
}

/** Một thao tác trang phục (`outfitAct`): Flutter tính + ghi ngay. `null` = không có Flutter / lỗi / bản cũ. */
export async function outfitAct(a: OutfitAct): Promise<ReturnType<typeof parseOutfitReply>> {
  const h = host();
  if (!h) return null;
  try {
    return parseOutfitReply(await h.callHandler(HANDLER, { type: 'outfitAct', payload: a } satisfies SceneEvent));
  } catch {
    return null;
  }
}
