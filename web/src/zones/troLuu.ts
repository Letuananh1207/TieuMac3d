/**
 * Tiến độ trò từ vựng theo vùng (R-TRO-3/7/8, V-262): sao từng màn + từ sai ván gần nhất, thưởng **+1 mỗi sao mới** trong trần
 * trò chơi 60 / ngày (R-TIEN-3). **Chép** `app/lib/journey/tro.dart` (gốc — Flutter lưu + thưởng, `troAct`); trang chỉ tự tính khi
 * không có Flutter (ví thử R-TIEN-7). Đổi luật → sửa cả hai, test hai phía cùng ví dụ sổ. Thuần, không DOM.
 */
/** Mã trò (docs/bridge.md `troAct.game`); trò mới thêm vào đây + `troGames` của `tro.dart`. Mò ngọc trai (`mo-ngoc`) — R-TRO-16. */
export const TRO_MA = ['cau-ca', 'dua-ca', 'xau-chuoi', 'mo-ngoc'] as const;
export type TroMa = (typeof TRO_MA)[number];

/** Tên trò trên nút / thẻ / lý do thưởng (R-HUD-4 — chỉ tiếng Việt). */
export const TEN_TRO: Record<TroMa, string> = { 'cau-ca': 'Câu cá', 'dua-ca': 'Đưa cá về hang', 'xau-chuoi': 'Xâu chuỗi ngọc', 'mo-ngoc': 'Mò ngọc trai' };

/** Nhãn ngắn trên nút vào trò (viên thuốc dưới nút tròn — R-TRO-1). */
export const NHAN_NUT_TRO: Record<TroMa, string> = { 'cau-ca': 'Câu cá', 'dua-ca': 'Đưa cá', 'xau-chuoi': 'Xâu ngọc', 'mo-ngoc': 'Mò ngọc' };

/** Tiến độ một trò ở một cấp. */
export interface TroCap {
  /** sao cao nhất từng màn (chỉ số 0 = màn 1), 0 = chưa qua */
  sao: number[];
  /** mã từ sai ván gần nhất, khoá = số màn (bắt đầu 1) */
  sai: Record<string, string[]>;
}

/** Tiến độ mọi trò: mã trò → cấp (chuỗi) → tiến độ. */
export type TroLuu = Partial<Record<TroMa, Record<string, TroCap>>>;

export const laTroMa = (v: unknown): v is TroMa => typeof v === 'string' && (TRO_MA as readonly string[]).includes(v);

const saoHop = (v: unknown): number => (typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 3 ? v : 0);

function docCap(v: unknown): TroCap {
  const o = v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
  const sao = Array.isArray(o.sao) ? o.sao.map(saoHop) : [];
  while (sao.length && sao[sao.length - 1] === 0) sao.pop();
  const sai: Record<string, string[]> = {};
  if (o.sai && typeof o.sai === 'object' && !Array.isArray(o.sai)) {
    for (const [k, list] of Object.entries(o.sai as Record<string, unknown>)) {
      if (!/^[1-9]\d{0,3}$/.test(k) || !Array.isArray(list)) continue;
      const ids = list.filter((x): x is string => typeof x === 'string' && x.length > 0 && x.length <= 16);
      if (ids.length) sai[k] = ids.slice(0, 40);
    }
  }
  return { sao, sai };
}

/** Đọc tiến độ (`getTro.tro`, ví thử); hỏng / mã lạ bỏ (R-TRO-8). */
export function parseTroLuu(raw: unknown): TroLuu {
  const out: TroLuu = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [ma, theoCap] of Object.entries(raw as Record<string, unknown>)) {
    if (!laTroMa(ma) || !theoCap || typeof theoCap !== 'object' || Array.isArray(theoCap)) continue;
    const caps: Record<string, TroCap> = {};
    for (const [cap, v] of Object.entries(theoCap as Record<string, unknown>)) if (/^[0-9]$/.test(cap)) caps[cap] = docCap(v);
    out[ma] = caps;
  }
  return out;
}

/** Tiến độ của trò [ma] ở cấp [cap] (chưa có → rỗng). */
export function troCap(luu: TroLuu, ma: TroMa, cap: number): TroCap {
  return luu[ma]?.[String(cap)] ?? { sao: [], sai: {} };
}

/** Màn [man] (bắt đầu 1) đã mở chưa: màn 1 luôn mở, màn n cần màn n − 1 ≥ 1 sao (R-TRO-3). */
export const manDaMo = (sao: readonly number[], man: number): boolean => man === 1 || (man > 1 && (sao[man - 2] ?? 0) > 0);

/** Một ván vừa xong (`troAct {act: 'xong'}`). */
export interface VanXong {
  game: TroMa;
  cap: number;
  man: number;
  sao: number;
  sai: readonly string[];
}

export type KetThucVan =
  | { ok: true; luu: TroLuu; amount: number; capped: boolean; saoMoi: number }
  | { ok: false; reason: 'khoa' | 'bad' };

/**
 * Ghi một ván vừa xong (R-TRO-7/8): giữ sao cao nhất, ghi từ sai ván này, thưởng +1 mỗi sao mới cắt cho vừa trần
 * (`earnedToday` = Văn tiền trò hôm nay, [tran] = trần ngày `GAME_DAILY_CAP` của `walletRules.ts`). Màn chưa mở → `khoa`; sai dạng → `bad`.
 */
export function ketThucVan(luu: TroLuu, v: VanXong, earnedToday: number, tran: number): KetThucVan {
  const okSo = (n: number, lo: number, hi: number) => Number.isInteger(n) && n >= lo && n <= hi;
  if (!laTroMa(v.game) || !okSo(v.cap, 0, 9) || !okSo(v.man, 1, 9999) || !okSo(v.sao, 0, 3)) return { ok: false, reason: 'bad' };
  const cu = troCap(luu, v.game, v.cap);
  if (!manDaMo(cu.sao, v.man)) return { ok: false, reason: 'khoa' };
  const saoCu = cu.sao[v.man - 1] ?? 0;
  const saoMoi = Math.max(0, v.sao - saoCu);
  const sao = [...cu.sao];
  while (sao.length < v.man) sao.push(0);
  sao[v.man - 1] = Math.max(saoCu, v.sao);
  while (sao.length && sao[sao.length - 1] === 0) sao.pop();
  const sai = { ...cu.sai };
  const ids = [...new Set(v.sai.filter((x) => typeof x === 'string' && x.length > 0))];
  if (ids.length) sai[String(v.man)] = ids;
  else delete sai[String(v.man)];
  const room = Math.max(0, tran - earnedToday);
  const amount = Math.min(saoMoi, room);
  return {
    ok: true,
    luu: { ...luu, [v.game]: { ...(luu[v.game] ?? {}), [String(v.cap)]: { sao, sai } } },
    amount,
    capped: earnedToday + amount >= tran,
    saoMoi,
  };
}

/** Câu trả lời `troAct` (docs/bridge.md) — Flutter hoặc ví thử. */
export type TroActReply =
  | { ok: true; tro: TroLuu; amount: number; balance: number; gameToday: number; capped: boolean }
  | { ok: false; reason: string; balance: number | null };

/** Đọc câu trả lời `troAct`; sai dạng → `null`. */
export function parseTroActReply(raw: unknown): TroActReply | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const n = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? Math.floor(v) : null);
  if (o.ok === true) {
    const balance = n(o.balance);
    if (balance === null) return null;
    return { ok: true, tro: parseTroLuu(o.tro), amount: Math.max(0, n(o.amount) ?? 0), balance, gameToday: n(o.gameToday) ?? 0, capped: o.capped === true };
  }
  if (o.ok === false) return { ok: false, reason: typeof o.reason === 'string' ? o.reason : 'bad', balance: n(o.balance) };
  return null;
}

/** Lý do trên xu thưởng (R-TIEN-5, R-TRO-7): "Câu cá · Màn 12"; đủ trần → nhãn đủ thưởng. */
export function troRewardLabel(game: TroMa, man: number, amount: number): string {
  return amount > 0 ? `${TEN_TRO[game]} · Màn ${man}` : 'Hôm nay trò chơi đã đủ thưởng';
}
