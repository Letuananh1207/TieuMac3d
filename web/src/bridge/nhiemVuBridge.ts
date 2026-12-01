/**
 * Cầu nối tuyến nhiệm vụ (docs/bridge.md `getNhiemVu`, `nhiemVuAct` — R-NHIEM-10, V-281). Chỉ gọi khi có Flutter (không có → trang
 * dùng ví thử `TrialWallet.nv` + `apNv`, không gọi tới đây). Lỗi / bản cũ → `null`.
 */
import { docNv, type NhiemVuLuu, type NvAct } from '../zones/nhiemVu/luu';
import { HANDLER } from './flutterBridge';

const host = () => {
  const h = window.flutter_inappwebview;
  return h && typeof h.callHandler === 'function' ? h : null;
};

/** Bản lưu nhiệm vụ (`getNhiemVu`); không có Flutter / lỗi / bản cũ → `null`. */
export async function getNhiemVu(): Promise<NhiemVuLuu | null> {
  const h = host();
  if (!h) return null;
  try {
    const r = await h.callHandler(HANDLER, { type: 'getNhiemVu', payload: {} });
    return r && typeof r === 'object' ? docNv(r) : null;
  } catch {
    return null;
  }
}

/** Câu trả lời `nhiemVuAct`. */
export type NvReply = { ok: true; luu: NhiemVuLuu } | { ok: false; reason: string };

/** Ghi một thao tác (`nhiemVuAct`); `null` = không ghi được (không có Flutter / lỗi / bản cũ). */
export async function nhiemVuAct(a: NvAct): Promise<NvReply | null> {
  const h = host();
  if (!h) return null;
  try {
    const r = await h.callHandler(HANDLER, { type: 'nhiemVuAct', payload: a });
    if (!r || typeof r !== 'object') return null;
    const o = r as Record<string, unknown>;
    if (o.ok === true) return { ok: true, luu: docNv(o.state) };
    if (o.ok === false) return { ok: false, reason: typeof o.reason === 'string' ? o.reason : 'bad' };
    return null;
  } catch {
    return null;
  }
}
