/**
 * Dạng lưu của tuyến nhiệm vụ (R-NHIEM-10 — Flutter khoá `nhiem-vu.tuyen`, chép ở `app/lib/journey/nhiem_vu.dart`; trình duyệt: ví
 * thử `TrialWallet.nv`). Chỉ lưu thứ **không tính lại được** từ tiến độ học: mục tiêu, sự kiện (gặp / đến / bán măng / câu đố xong),
 * việc phụ đã nhận / trả, chương đã trả (ngày giờ VN), danh hiệu đang đeo, viện đã chọn (R-VIEN-2 — Vảy không lưu, R-VIEN-3). Thao tác `nhiemVuAct` (docs/bridge.md) áp bằng `apNv`.
 * Thuần.
 */
import { laVien, type VienMa } from '../truyen/vien';
import { laMucTieu, type MucTieu } from './kieu';

export interface NhiemVuLuu {
  /** mục tiêu HSK; `null` = chưa chọn */
  mt: MucTieu | null;
  /** đã nói chuyện: `npc@canh` */
  gap: string[];
  /** đã đến cảnh */
  den: string[];
  /** sự kiện có tên: `ban-mang`, câu đố xong `do:<việc>#<bước>` */
  su: string[];
  /** việc phụ: đã nhận / đã trả */
  phu: Record<string, 'nhan' | 'xong'>;
  /** chương đã trả → ngày giờ VN */
  chuong: Record<string, number>;
  /** danh hiệu đang đeo (mã chương); `null` = mặc định cao nhất */
  deo: string | null;
  /** viện đã chọn ở Lễ Bốn Chuông; `null` = chưa (bản lưu cũ không có → `null`) */
  vien: VienMa | null;
}

export const nvMoi = (): NhiemVuLuu => ({ mt: null, gap: [], den: [], su: [], phu: {}, chuong: {}, deo: null, vien: null });

/** Mã hợp lệ: chữ thường, số, `-`, `@`, `:`, `#` (≤ 80 ký tự). Flutter kiểm cùng dạng. */
const MA = /^[a-z0-9][a-z0-9@:#-]{0,79}$/;
export const laMaNv = (v: unknown): v is string => typeof v === 'string' && MA.test(v);
const TRAN = 400;

const maDs = (v: unknown): string[] => (Array.isArray(v) ? [...new Set(v.filter(laMaNv))].slice(0, TRAN) : []);

/** Đọc bản lưu / câu trả lời `getNhiemVu`; hỏng / lạ → như mới (R-NHIEM-10). */
export function docNv(raw: unknown): NhiemVuLuu {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return nvMoi();
  const o = raw as Record<string, unknown>;
  const phu: NhiemVuLuu['phu'] = {};
  if (o.phu && typeof o.phu === 'object' && !Array.isArray(o.phu)) {
    for (const [k, v] of Object.entries(o.phu)) if (laMaNv(k) && (v === 'nhan' || v === 'xong')) phu[k] = v;
  }
  const chuong: NhiemVuLuu['chuong'] = {};
  if (o.chuong && typeof o.chuong === 'object' && !Array.isArray(o.chuong)) {
    for (const [k, v] of Object.entries(o.chuong)) if (laMaNv(k) && typeof v === 'number' && Number.isInteger(v) && v >= 0) chuong[k] = v;
  }
  return {
    mt: laMucTieu(o.mt) ? o.mt : null,
    gap: maDs(o.gap),
    den: maDs(o.den),
    su: maDs(o.su),
    phu,
    chuong,
    deo: laMaNv(o.deo) ? o.deo : null,
    vien: laVien(o.vien) ? o.vien : null,
  };
}

/** Thao tác `nhiemVuAct` (docs/bridge.md). */
export type NvAct =
  | { act: 'muc-tieu'; cap: MucTieu }
  | { act: 'gap'; npc: string; canh: string }
  | { act: 'den'; canh: string }
  | { act: 'su'; su: string }
  | { act: 'nhan'; viec: string }
  | { act: 'tra'; viec: string; chuong?: boolean }
  | { act: 'deo'; danhHieu: string | null }
  | { act: 'vien'; vien: VienMa };

export type NvKetQua = { ok: true; luu: NhiemVuLuu } | { ok: false; reason: 'bad' | 'da-xong' | 'chua-nhan' };

const them = (ds: readonly string[], v: string): string[] => (ds.includes(v) || ds.length >= TRAN ? [...ds] : [...ds, v]);

/**
 * Áp một thao tác lên bản lưu (Flutter làm y hệt — `nhiem_vu.dart` `apNv`). Không kiểm luật trò chơi (đủ điều kiện trả chưa…) —
 * trang kiểm trước khi gửi (luật một nguồn ở TS — kế hoạch Q6); ở đây chỉ kiểm dạng + nhận trước trả. [today] = ngày giờ VN.
 */
export function apNv(l: NhiemVuLuu, a: NvAct, today: number): NvKetQua {
  switch (a.act) {
    case 'muc-tieu':
      return laMucTieu(a.cap) ? { ok: true, luu: { ...l, mt: a.cap } } : { ok: false, reason: 'bad' };
    case 'gap':
      return laMaNv(a.npc) && laMaNv(a.canh) ? { ok: true, luu: { ...l, gap: them(l.gap, `${a.npc}@${a.canh}`) } } : { ok: false, reason: 'bad' };
    case 'den':
      return laMaNv(a.canh) ? { ok: true, luu: { ...l, den: them(l.den, a.canh) } } : { ok: false, reason: 'bad' };
    case 'su':
      return laMaNv(a.su) ? { ok: true, luu: { ...l, su: them(l.su, a.su) } } : { ok: false, reason: 'bad' };
    case 'nhan':
      if (!laMaNv(a.viec)) return { ok: false, reason: 'bad' };
      if (l.phu[a.viec]) return { ok: false, reason: 'da-xong' };
      return { ok: true, luu: { ...l, phu: { ...l.phu, [a.viec]: 'nhan' } } };
    case 'tra':
      if (!laMaNv(a.viec)) return { ok: false, reason: 'bad' };
      if (a.chuong) {
        if (l.chuong[a.viec] !== undefined) return { ok: false, reason: 'da-xong' };
        return { ok: true, luu: { ...l, chuong: { ...l.chuong, [a.viec]: today } } };
      }
      if (l.phu[a.viec] === 'xong') return { ok: false, reason: 'da-xong' };
      if (l.phu[a.viec] !== 'nhan') return { ok: false, reason: 'chua-nhan' };
      return { ok: true, luu: { ...l, phu: { ...l.phu, [a.viec]: 'xong' } } };
    case 'deo':
      if (a.danhHieu === null) return { ok: true, luu: { ...l, deo: null } };
      return laMaNv(a.danhHieu) && l.chuong[a.danhHieu] !== undefined ? { ok: true, luu: { ...l, deo: a.danhHieu } } : { ok: false, reason: 'bad' };
    case 'vien':
      // chọn một lần (đổi viện ở Lễ Khai Giảng năm sau — chưa có ở thử kín, R-VIEN-2)
      if (!laVien(a.vien)) return { ok: false, reason: 'bad' };
      return l.vien !== null ? { ok: false, reason: 'da-xong' } : { ok: true, luu: { ...l, vien: a.vien } };
  }
}

/** Đọc thao tác từ dữ liệu cầu nối (sai dạng → `null`). */
export function docNvAct(v: unknown): NvAct | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const s = (k: string): string | null => (laMaNv(o[k]) ? (o[k] as string) : null);
  switch (o.act) {
    case 'muc-tieu':
      return laMucTieu(o.cap) ? { act: 'muc-tieu', cap: o.cap } : null;
    case 'gap': {
      const npc = s('npc');
      const canh = s('canh');
      return npc && canh ? { act: 'gap', npc, canh } : null;
    }
    case 'den': {
      const canh = s('canh');
      return canh ? { act: 'den', canh } : null;
    }
    case 'su': {
      const su = s('su');
      return su ? { act: 'su', su } : null;
    }
    case 'nhan':
    case 'tra': {
      const viec = s('viec');
      if (!viec) return null;
      return o.act === 'nhan' ? { act: 'nhan', viec } : { act: 'tra', viec, ...(o.chuong === true ? { chuong: true } : {}) };
    }
    case 'deo':
      return o.danhHieu === null ? { act: 'deo', danhHieu: null } : laMaNv(o.danhHieu) ? { act: 'deo', danhHieu: o.danhHieu } : null;
    case 'vien':
      return laVien(o.vien) ? { act: 'vien', vien: o.vien } : null;
    default:
      return null;
  }
}
