/**
 * Cầu nối điểm trò chơi (docs/bridge.md `getDiem`, `doiQua` — R-DIEM-4/6, V-265). Chỉ gọi khi có Flutter (không có → trang dùng ví
 * thử `walletRules.doiQuaTrial`, không gọi tới đây). Lỗi / bản cũ → `null`.
 */
import { parseDiemXem, type DiemXem } from '../zones/diemTro';
import { HANDLER } from './flutterBridge';

const host = () => {
  const h = window.flutter_inappwebview;
  return h && typeof h.callHandler === 'function' ? h : null;
};

/** Quỹ điểm từng trò (`getDiem`); không có Flutter / lỗi / bản cũ → `null`. */
export async function getDiem(): Promise<DiemXem | null> {
  const h = host();
  if (!h) return null;
  try {
    return parseDiemXem(await h.callHandler(HANDLER, { type: 'getDiem', payload: {} }));
  } catch {
    return null;
  }
}

/** Câu trả lời `doiQua` (docs/bridge.md). */
export type DoiQuaReply = { ok: true; tong: number } | { ok: false; reason: string; thieu: number; tong: number };

/** Đổi quà [qua] bằng điểm của trò [game] (`doiQua`); `null` = không đổi được (không có Flutter / lỗi / bản cũ). */
export async function doiQuaFlutter(game: string, qua: string): Promise<DoiQuaReply | null> {
  const h = host();
  if (!h) return null;
  try {
    const r = await h.callHandler(HANDLER, { type: 'doiQua', payload: { game, qua } });
    if (!r || typeof r !== 'object') return null;
    const o = r as Record<string, unknown>;
    const n = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0);
    if (o.ok === true) return { ok: true, tong: n(o.tong) };
    if (o.ok === false) return { ok: false, reason: typeof o.reason === 'string' ? o.reason : 'bad', thieu: n(o.thieu), tong: n(o.tong) };
    return null;
  } catch {
    return null;
  }
}
