/**
 * Cầu nối trò từ vựng 2D (docs/bridge.md `getTro`, `troAct`, `setOrientation` — R-TRO-7/8/9, V-262). Chỉ gọi khi có Flutter
 * (không có → trang dùng ví thử `walletRules.troTrialAct`, không gọi tới đây). Lỗi / bản cũ → `null`.
 */
import { parseTroActReply, parseTroLuu, type TroActReply, type TroLuu, type VanXong } from '../zones/troLuu';
import { HANDLER } from './flutterBridge';

const host = () => {
  const h = window.flutter_inappwebview;
  return h && typeof h.callHandler === 'function' ? h : null;
};

/** Tiến độ trò đã lưu (`getTro`); không có Flutter / lỗi / bản cũ → `null` (chỉ xem). */
export async function getTro(): Promise<{ tro: TroLuu; gameToday: number } | null> {
  const h = host();
  if (!h) return null;
  try {
    const r = await h.callHandler(HANDLER, { type: 'getTro', payload: {} });
    if (!r || typeof r !== 'object') return null;
    const o = r as Record<string, unknown>;
    return { tro: parseTroLuu(o.tro), gameToday: typeof o.gameToday === 'number' ? o.gameToday : 0 };
  } catch {
    return null;
  }
}

/** Hết một ván (`troAct {act: 'xong'}`): Flutter ghi sao + thưởng sao mới. `null` = không lưu. */
export async function troAct(v: VanXong): Promise<TroActReply | null> {
  const h = host();
  if (!h) return null;
  try {
    return parseTroActReply(await h.callHandler(HANDLER, { type: 'troAct', payload: { act: 'xong', ...v, sai: [...v.sai] } }));
  } catch {
    return null;
  }
}

/** Khoá ngang khi mở màn trò (`'ngang'`), trả xoay tự do khi đóng (`null`) — R-TRO-9. Không có Flutter → không làm gì. */
export function setOrientation(lock: 'ngang' | null): void {
  const h = host();
  if (h) void h.callHandler(HANDLER, { type: 'setOrientation', payload: { lock } }).catch(() => undefined);
}
