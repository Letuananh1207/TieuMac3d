/**
 * Điểm trò chơi riêng từng trò + đổi quà (R-DIEM-1…7, V-265). **Chép** `app/lib/journey/diem_tro.dart` (gốc — Flutter lưu + tính,
 * `earnGame` / `troAct` / `getDiem` / `doiQua`); trang chỉ tự tính khi không có Flutter (ví thử R-TIEN-7). Đổi luật → sửa cả hai, test
 * hai phía cùng ví dụ sổ (`diemTro.test.ts` ↔ `app/test/rules/diem_test.dart`). **Tên đơn vị điểm một chỗ** (`DIEM_TRO`). Thuần, không DOM.
 */

/** Mã trò có quỹ điểm → tên trò + đơn vị (người dùng 2026-11-24 — `docs/tham_khao/moly/diem-tro-choi.md`). Trò mới thêm một dòng + `diemTro` của Dart. */
export const DIEM_TRO = {
  co: { ten: 'Cờ caro', don: 'Quân cờ' },
  'dan-cam': { ten: 'Đàn cầm', don: 'Nốt nhạc' },
  'cau-ca': { ten: 'Câu chữ ghép từ', don: 'Vảy cá' },
  'dua-ca': { ten: 'Cua về vỏ', don: 'Bọt biển' },
  'xau-chuoi': { ten: 'Dây ngọc thành câu', don: 'Hạt ngọc' },
  'mo-ngoc': { ten: 'Lặn theo tiếng tù và', don: 'Ngọc trai' },
} as const satisfies Record<string, { ten: string; don: string }>;

export type DiemMa = keyof typeof DIEM_TRO;
export const laDiemMa = (v: unknown): v is DiemMa => typeof v === 'string' && Object.prototype.hasOwnProperty.call(DIEM_TRO, v);

/** Tên đơn vị điểm của trò ("Vảy cá"). */
export const donDiem = (ma: DiemMa): string => DIEM_TRO[ma].don;

/** Mỗi trò nhận tối đa chừng này mỗi ngày giờ VN (R-DIEM-3). */
export const DIEM_TRAN_NGAY = 30;

/** Điểm gốc theo kết quả (R-DIEM-2): cờ / đàn thắng 3 · hoà 2 · thua 1; lạ → 0. */
export function diemKetQua(game: string, outcome: string): number {
  if (game !== 'co' && game !== 'dan-cam') return 0;
  return ({ thang: 3, hoa: 2, thua: 1 } as Record<string, number>)[outcome] ?? 0;
}

/** Điểm gốc trò có sao (R-DIEM-2, R-TRO-7): sao đạt + 1 mỗi sao mới; thua (0 sao) → 0. */
export const diemSao = (sao: number, saoMoi: number): number => (sao <= 0 ? 0 : sao + Math.max(0, saoMoi));

/** Quỹ một trò: tổng, đã nhận ngày `ngay` (mã ngày VN — `maNgayVN`). */
export interface Quy {
  tong: number;
  ngay: number;
  homNay: number;
}

/** Điểm đã lưu: quỹ từng trò + quà một lần đã đổi. */
export interface DiemLuu {
  quy: Partial<Record<DiemMa, Quy>>;
  doi: Partial<Record<DiemMa, string[]>>;
}

export const diemTrong = (): DiemLuu => ({ quy: {}, doi: {} });
export const quyCua = (l: DiemLuu, ma: DiemMa): Quy => l.quy[ma] ?? { tong: 0, ngay: -1, homNay: 0 };
export const homNayCua = (l: DiemLuu, ma: DiemMa, today: number): number => (quyCua(l, ma).ngay === today ? quyCua(l, ma).homNay : 0);

const so = (v: unknown, lo = 0): number => (typeof v === 'number' && Number.isInteger(v) && v >= lo ? v : lo);

/** Đọc bản lưu (ví thử); hỏng / trò lạ / số âm bỏ (R-DIEM-4). */
export function parseDiemLuu(raw: unknown): DiemLuu {
  const out = diemTrong();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  const o = raw as Record<string, unknown>;
  if (o.quy && typeof o.quy === 'object') {
    for (const [k, v] of Object.entries(o.quy as Record<string, unknown>)) {
      if (!laDiemMa(k) || !v || typeof v !== 'object') continue;
      const q = v as Record<string, unknown>;
      out.quy[k] = { tong: so(q.tong), ngay: so(q.ngay, -1), homNay: so(q.homNay) };
    }
  }
  if (o.doi && typeof o.doi === 'object') {
    for (const [k, v] of Object.entries(o.doi as Record<string, unknown>)) {
      if (!laDiemMa(k) || !Array.isArray(v)) continue;
      const ids = [...new Set(v.filter((x): x is string => typeof x === 'string' && !!quaCuaTro(k, x)))];
      if (ids.length) out.doi[k] = ids;
    }
  }
  return out;
}

/** Một lần cộng điểm (dạng `earnGame` / `troAct` của docs/bridge.md). */
export interface DiemCong {
  game: DiemMa;
  don: string;
  /** vừa cộng (0 khi đủ trần) */
  diem: number;
  tong: number;
  homNay: number;
  /** hôm nay đã đủ 30 */
  du: boolean;
}

/** Cộng [goc] điểm gốc cho trò [ma] ngày [today] (R-DIEM-3): cắt cho vừa trần 30. */
export function congDiem(l: DiemLuu, ma: DiemMa, goc: number, today: number): { luu: DiemLuu; cong: DiemCong } {
  const q = quyCua(l, ma);
  const da = homNayCua(l, ma, today);
  const diem = goc > 0 ? Math.min(goc, Math.max(0, DIEM_TRAN_NGAY - da)) : 0;
  const du = da + diem >= DIEM_TRAN_NGAY;
  if (diem === 0) return { luu: l, cong: { game: ma, don: donDiem(ma), diem: 0, tong: q.tong, homNay: da, du } };
  const moi: Quy = { tong: q.tong + diem, ngay: today, homNay: da + diem };
  return { luu: { quy: { ...l.quy, [ma]: moi }, doi: l.doi }, cong: { game: ma, don: donDiem(ma), diem, tong: moi.tong, homNay: moi.homNay, du } };
}

/** Đọc phần điểm trong câu trả lời `earnGame` / `troAct`; thiếu / sai dạng → `null` (không dòng điểm). */
export function parseDiemCong(raw: unknown): DiemCong | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const n = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? Math.floor(v) : null);
  const diem = n(o.diem);
  const tong = n(o.tong);
  if (!laDiemMa(o.game) || diem === null || tong === null) return null;
  return { game: o.game, don: donDiem(o.game), diem, tong, homNay: n(o.homNay) ?? 0, du: o.du === true };
}

/**
 * Dòng điểm trên thẻ kết quả (R-DIEM-7, thiết kế 2026-12-02.2 "Dòng điểm trên thẻ kết quả"): (a) "+3 Quân cờ"; (b) trò có sao có sao mới →
 * dòng phụ "gồm n sao mới" ([saoMoi]); (c) vừa chạm trần → [du] "· Hôm nay đã đủ 30"; (d) đủ trần từ trước → "Hôm nay đã đủ 30 Vảy cá"
 * (`off`, không dấu +); (e) 0 không vì trần → `null`. [game] để vẽ hình đơn vị.
 */
export interface DiemDong {
  game: DiemMa;
  text: string;
  off: boolean;
  du: string | null;
  phu: string | null;
}

export function diemLine(c: DiemCong | null, saoMoi = 0): DiemDong | null {
  if (!c) return null;
  if (c.diem > 0) {
    return {
      game: c.game,
      text: `+${c.diem} ${c.don}`,
      off: false,
      du: c.du ? `· Hôm nay đã đủ ${DIEM_TRAN_NGAY}` : null,
      phu: saoMoi > 0 ? `gồm ${saoMoi} sao mới` : null,
    };
  }
  return c.du ? { game: c.game, text: `Hôm nay đã đủ ${DIEM_TRAN_NGAY} ${c.don}`, off: true, du: null, phu: null } : null;
}

/** Loại quà (R-DIEM-6) — chuỗi cầu nối. */
export type QuaLoai = 'trang-phuc' | 'trong-nha' | 'vuon' | 'vat-nuoi';

/** Một món quà: `id` = mã món trong kho đích, `gia` bằng đơn vị của trò. */
export interface Qua {
  game: DiemMa;
  id: string;
  ten: string;
  loai: QuaLoai;
  gia: number;
}

/**
 * Bảng quà (R-DIEM-6) — như `quaDiem` của Dart. Đợt 1: hai món có sẵn của Câu cá; đợt 2 (V-286, concept 2026-12-03.2): 15 đồ trang trí
 * (mã = mã vật trong `zones/decor.ts`). Trang phục (7 món) thêm khi có model (V-287).
 */
export const QUA_DIEM: readonly Qua[] = [
  { game: 'cau-ca', id: 'ca-chep-giong', ten: 'Cá chép giống', loai: 'vat-nuoi', gia: 15 },
  { game: 'cau-ca', id: 'ca-vang-giong', ten: 'Cá vàng giống', loai: 'vat-nuoi', gia: 25 },
  { game: 'cau-ca', id: 'den-ca-chep', ten: 'Đèn cá chép', loai: 'vuon', gia: 90 },
  { game: 'dua-ca', id: 'co-lenh', ten: 'Cờ lệnh cam', loai: 'vuon', gia: 40 },
  { game: 'dua-ca', id: 'trong-cua', ten: 'Trống cua đỏ', loai: 'trong-nha', gia: 70 },
  { game: 'dua-ca', id: 'be-ca-tron', ten: 'Bể cá tròn', loai: 'trong-nha', gia: 140 },
  { game: 'dua-ca', id: 'non-bo-san-ho', ten: 'Hòn non bộ san hô', loai: 'vuon', gia: 200 },
  { game: 'xau-chuoi', id: 'den-ngoc', ten: 'Đèn ngọc xà cừ', loai: 'trong-nha', gia: 120 },
  { game: 'xau-chuoi', id: 'ruong-xa-cu', ten: 'Rương xà cừ', loai: 'trong-nha', gia: 180 },
  { game: 'mo-ngoc', id: 'den-vo-so', ten: 'Đèn vỏ sò', loai: 'vuon', gia: 80 },
  { game: 'mo-ngoc', id: 'vo-trai-lon', ten: 'Vỏ trai khổng lồ có ngọc', loai: 'vuon', gia: 200 },
  { game: 'co', id: 'hop-quan-co', ten: 'Hộp quân cờ trúc', loai: 'trong-nha', gia: 40 },
  { game: 'co', id: 'tranh-danh-co', ten: 'Tranh hai lão đánh cờ', loai: 'trong-nha', gia: 80 },
  { game: 'co', id: 'ban-co-go', ten: 'Bàn cờ gỗ có đệm', loai: 'trong-nha', gia: 130 },
  { game: 'co', id: 'ban-co-da', ten: 'Bàn cờ đá dưới tùng', loai: 'vuon', gia: 220 },
  { game: 'dan-cam', id: 'chuong-gio', ten: 'Chuông gió trúc', loai: 'vuon', gia: 50 },
  { game: 'dan-cam', id: 'co-cam', ten: 'Cổ cầm trên án', loai: 'trong-nha', gia: 180 },
];

export const quaCuaTro = (ma: string, id: string): Qua | undefined => QUA_DIEM.find((q) => q.game === ma && q.id === id);
/** Trang phục đổi một lần; đồ trang trí + vật nuôi đổi nhiều lần. */
export const motLan = (q: Qua): boolean => q.loai === 'trang-phuc';

export type DoiKetQua =
  | { ok: true; luu: DiemLuu; qua: Qua; tong: number }
  | { ok: false; reason: 'thieu' | 'da-doi' | 'bad'; thieu: number; tong: number };

/** Đổi quà [id] bằng điểm của trò [ma] (R-DIEM-6); [daCo] = trang phục đã có sẵn → `da-doi`. Nơi gọi cho quà vào đúng kho. */
export function doiQua(l: DiemLuu, ma: string, id: string, daCo = false): DoiKetQua {
  const q = quaCuaTro(ma, id);
  const tong = laDiemMa(ma) ? quyCua(l, ma).tong : 0;
  if (!q || !laDiemMa(ma)) return { ok: false, reason: 'bad', thieu: 0, tong };
  if (motLan(q) && (daCo || (l.doi[ma] ?? []).includes(id))) return { ok: false, reason: 'da-doi', thieu: 0, tong };
  if (tong < q.gia) return { ok: false, reason: 'thieu', thieu: q.gia - tong, tong };
  const cu = quyCua(l, ma);
  const doi = motLan(q) ? { ...l.doi, [ma]: [...(l.doi[ma] ?? []), id] } : l.doi;
  return { ok: true, luu: { quy: { ...l.quy, [ma]: { ...cu, tong: tong - q.gia } }, doi }, qua: q, tong: tong - q.gia };
}

/** Quỹ như `getDiem.diem` (tổng + hôm nay); đọc câu trả lời `getDiem` sai dạng → `null`. */
export type DiemXem = Partial<Record<DiemMa, { tong: number; homNay: number }>>;

export function diemXem(l: DiemLuu, today: number): DiemXem {
  const out: DiemXem = {};
  for (const ma of Object.keys(l.quy) as DiemMa[]) out[ma] = { tong: quyCua(l, ma).tong, homNay: homNayCua(l, ma, today) };
  return out;
}

export function parseDiemXem(raw: unknown): DiemXem | null {
  if (!raw || typeof raw !== 'object') return null;
  const d = (raw as Record<string, unknown>).diem;
  if (!d || typeof d !== 'object') return null;
  const out: DiemXem = {};
  for (const [k, v] of Object.entries(d as Record<string, unknown>)) {
    if (!laDiemMa(k) || !v || typeof v !== 'object') continue;
    const o = v as Record<string, unknown>;
    out[k] = { tong: so(o.tong), homNay: so(o.homNay) };
  }
  return out;
}

/** Quà một lần đã đổi trong câu trả lời `getDiem` (`doi`); sai dạng → rỗng. */
export function parseDiemDoi(raw: unknown): DiemLuu['doi'] {
  if (!raw || typeof raw !== 'object') return {};
  return parseDiemLuu({ doi: (raw as Record<string, unknown>).doi }).doi;
}

/**
 * Lời chủ trò khi chọn "Đổi quà" lúc bảng quà chưa có (R-DIEM-5): "Cháu đang có 42 Vảy cá. …"; [goi] = cách NPC gọi người chơi
 * ("Cháu" / "Em" / `{Goi}` — R-NPC-11, `{Goi}` thay ở khung thoại); [tong] `null` = chưa biết.
 */
export function loiDoiQua(ma: DiemMa, tong: number | null, goi: string): string {
  const don = donDiem(ma);
  const co = tong === null ? `${goi} cứ chơi để gom ${don} nhé.` : `${goi} đang có ${tong} ${don}.`;
  return `${co} Quầy quà sắp mở — ${don} cứ giữ đó, không mất đâu.`;
}
