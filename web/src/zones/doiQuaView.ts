/**
 * Dữ liệu bảng Đổi quà ở NPC chủ trò (R-DIEM-5/6, thiết kế 2026-12-02.2 `DoiQua-*` — `design/docs/screen_specs.md` mục "Điểm trò +
 * bảng Đổi quà"). Thuần, không DOM: `ui/doiQuaPanel.ts` vẽ, `doiQua.ts` ghép. Luật đổi ở `diemTro.ts` (`doiQua`) — ở đây chỉ dựng chữ,
 * trạng thái nút (Đổi / Còn thiếu n / Đã có) và dòng phụ theo kho đích.
 */
import { DIEM_TRAN_NGAY, DIEM_TRO, donDiem, motLan, QUA_DIEM, type DiemMa, type Qua, type QuaLoai } from './diemTro';

/** Nhãn loại (viên màu trên thẻ). */
export const LOAI_NHAN: Readonly<Record<QuaLoai, string>> = {
  'trang-phuc': 'Trang phục',
  'trong-nha': 'Trong nhà',
  vuon: 'Vườn',
  'vat-nuoi': 'Vật nuôi',
};

/** Nơi nhận sau khi đổi (thông báo "Đã đổi …" — dòng phụ). */
export const NOI_NHAN: Readonly<Record<QuaLoai, string>> = {
  'trang-phuc': 'Mặc ở Túi đồ',
  'trong-nha': 'Trong túi · về nhà để đặt',
  vuon: 'Trong túi · về nhà để đặt',
  'vat-nuoi': 'Vào Kho nông trại',
};

/** Số món đang có ở kho đích (đọc từ ví thử hoặc `getOutfit` / `getHome` / `getNong`). */
export interface QuaKho {
  /** trang phục đã có (mã món) */
  phuc: ReadonlySet<string>;
  /** đồ trang trí trong túi: mã → số */
  tui: Readonly<Record<string, number>>;
  /** vật nuôi chưa thả trong Kho nông trại: mã → số */
  nong: Readonly<Record<string, number>>;
}

export const khoTrong = (): QuaKho => ({ phuc: new Set(), tui: {}, nong: {} });

export type QuaNut = { k: 'doi' } | { k: 'thieu'; n: number } | { k: 'co' };

export interface QuaThe {
  qua: Qua;
  nhan: string;
  phu: string;
  nut: QuaNut;
}

/** Trang phục đã có (đổi rồi hoặc có sẵn) → "Đã có". */
const daCo = (q: Qua, doi: readonly string[], kho: QuaKho): boolean => motLan(q) && (doi.includes(q.id) || kho.phuc.has(q.id));

/** Một thẻ món: nút theo điểm đang có [tong]; dòng phụ theo loại. */
export function theQua(q: Qua, tong: number, doi: readonly string[], kho: QuaKho): QuaThe {
  const co = daCo(q, doi, kho);
  const nut: QuaNut = co ? { k: 'co' } : tong >= q.gia ? { k: 'doi' } : { k: 'thieu', n: q.gia - tong };
  const phu =
    q.loai === 'trang-phuc'
      ? co
        ? 'Đã đổi · mặc ở Túi đồ'
        : 'Đổi một lần'
      : q.loai === 'vat-nuoi'
        ? `Trong kho: ${kho.nong[q.id] ?? 0}`
        : `Trong túi: ${kho.tui[q.id] ?? 0}`;
  return { qua: q, nhan: LOAI_NHAN[q.loai], phu, nut };
}

export interface BangQua {
  game: DiemMa;
  tieuDe: string;
  don: string;
  tong: number;
  /** "Hôm nay 12 / 30" · "Hôm nay đã đủ 30" */
  homNay: string;
  du: boolean;
  /** vạch ngọc 0…1 */
  vach: number;
  soMon: string;
  /** loại có trong bảng theo thứ tự món ("Vật nuôi · Trang phục · Vườn") */
  loai: string;
  mon: QuaThe[];
  /** 0 điểm → ô gợi ý "Chơi … để có …" */
  goiY: string | null;
  chan: string;
}

/** Quà của trò [ma] theo thứ tự danh mục. */
export const quaCua = (ma: DiemMa): Qua[] => QUA_DIEM.filter((q) => q.game === ma);

export function bangQua(ma: DiemMa, quy: { tong: number; homNay: number }, doi: readonly string[], kho: QuaKho): BangQua {
  const ten = DIEM_TRO[ma].ten;
  const don = donDiem(ma);
  const ds = quaCua(ma);
  const du = quy.homNay >= DIEM_TRAN_NGAY;
  return {
    game: ma,
    tieuDe: `Quà ${ten}`,
    don,
    tong: quy.tong,
    homNay: du ? `Hôm nay đã đủ ${DIEM_TRAN_NGAY}` : `Hôm nay ${quy.homNay} / ${DIEM_TRAN_NGAY}`,
    du,
    vach: Math.min(1, Math.max(0, quy.homNay / DIEM_TRAN_NGAY)),
    soMon: `${ds.length} MÓN`,
    loai: [...new Set(ds.map((q) => LOAI_NHAN[q.loai]))].join(' · '),
    mon: ds.map((q) => theQua(q, quy.tong, doi, kho)),
    goiY: quy.tong === 0 ? `Chơi ${ten} để có ${don} — mỗi sao 1, sao mới thêm 1, tối đa ${DIEM_TRAN_NGAY} mỗi ngày.` : null,
    chan: `${don} chỉ đổi quà ${ten} · không đổi ra Văn tiền`,
  };
}

/** Hộp xác nhận "Đổi {món}?": Đang có / Giá / Còn lại. */
export function xacNhanQua(q: Qua, tong: number): { tieuDe: string; noi: string; co: number; gia: number; conLai: number; nut: string } {
  const noi = q.loai === 'vat-nuoi' ? 'vào Kho nông trại' : q.loai === 'trang-phuc' ? 'vào Túi đồ' : 'vào túi, về nhà để đặt';
  return { tieuDe: `Đổi ${q.ten}?`, noi: `${LOAI_NHAN[q.loai]} · ${noi}`, co: tong, gia: q.gia, conLai: tong - q.gia, nut: `Đổi · ${q.gia}` };
}
