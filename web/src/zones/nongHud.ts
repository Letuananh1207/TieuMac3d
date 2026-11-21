/**
 * Chữ + nút nông trại (R-NONG-1…8) — thuần, test được (`nongHud.test.ts`): công trình gần nhất, nút nổi theo trạng thái,
 * vòng câu cá (phao nhấp 2–6 s → chìm 1,2 s), tấm báo, thẻ chi tiết túi đồ có từ đã học. Nơi ghép: `web/src/nongTrai.ts`.
 */
import {
  FISH_FOOD,
  HAY,
  NONG_NAMES,
  NONG_PRICES,
  NONG_WORDS,
  PEN_PRODUCT,
  kindLives,
  kindProduct,
  penKinds,
  penReady,
  penReadyCount,
  pondFish,
  VINE_MINUTES,
  vineFrac,
  vineStage,
  type NongAct,
  type NongItem,
  type NongProduct,
  type NongReason,
  type NongState,
  type Pen,
  type Thu,
  type Vine,
} from './nong';
import { THU_NAMES } from './nongLoai';
import { isHungry, lifeLeft, PRODUCE_MS, settleNong } from './nongNo';
import { FEED_NAMES } from './thungThucAn';
import { remainText } from './vuonHud';

/** Tầm hiện nút quanh rào sân gà / chuồng bò (m — R-NONG-1). */
export const PEN_RANGE = 1.8;
/** Phao nhấp ngẫu nhiên trong khoảng này (s) rồi chìm [BITE_S] s (R-NONG-3). */
export const WAIT_MIN_S = 2;
export const WAIT_MAX_S = 6;
export const BITE_S = 1.2;

export interface Rect {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}

/** Khoảng cách từ (x, z) tới ô [r] (trong ô = 0). */
export function rectDist(r: Rect, x: number, z: number): number {
  const dx = Math.max(r.x0 - x, 0, x - r.x1);
  const dz = Math.max(r.z0 - z, 0, z - r.z1);
  return Math.hypot(dx, dz);
}

/** `ao` = cạnh biển "Ao cá" (nút "Xem ao" — R-NONG-9); `thung` = cạnh thùng thức ăn (R-NONG-14). */
export type FarmSpot = 'ga' | 'bo' | 'ben' | 'ao' | 'thung' | Vine;

/** Tầm hiện nút "Thùng thức ăn" quanh thùng (m — R-NONG-14); chạm cảnh trong [FEEDER_TAP] m quanh thùng = mở bảng. */
export const FEEDER_RANGE = 1.2;
export const FEEDER_TAP = 0.6;

/** Tầm hiện nút "Xem ao" quanh biển "Ao cá" (m — R-NONG-9). */
export const SIGN_RANGE = 1.5;
/** Chạm cảnh trong tầm này quanh biển "Ao cá" (m) = bật / tắt cấm câu (R-NONG-16). */
export const SIGN_TAP = 0.9;

/** Hộp xác nhận cấm câu (R-NONG-16) — mở câu không hỏi. */
export const LOCK_ASK = { title: 'Cấm câu để cá lớn?', sub: 'Đệm câu khoá lại · cá vẫn ăn và lớn', yes: 'Đồng ý', no: 'Huỷ' } as const;

/** Tầm hiện nút "Câu cá" quanh vùng một chỗ câu (bến / đệm ngồi câu) (m — R-NONG-1). */
export const FISH_RANGE = 0.3;

/** Chỗ câu đang đứng (R-NONG-1, R-NONG-3): chỉ số vùng gần nhất trong tầm [FISH_RANGE]; không chỗ nào → −1. */
export function fishSpotAt(p: { x: number; z: number }, fish: readonly Rect[]): number {
  let best = -1;
  let bd = Infinity;
  fish.forEach((r, i) => {
    const d = rectDist(r, p.x, p.z) + 1e-3 * Math.hypot(p.x - (r.x0 + r.x1) / 2, p.z - (r.z0 + r.z1) / 2);
    if (rectDist(r, p.x, p.z) <= FISH_RANGE && d < bd) [best, bd] = [i, d];
  });
  return best;
}

/**
 * Công trình đang đứng gần (R-NONG-1): trên / sát một chỗ câu (bến hoặc đệm ngồi câu — `fish`) → `ben`; cạnh thùng thức ăn ≤ 1,2 m
 * → `thung` (R-NONG-14 — trước chuồng gà); cạnh biển "Ao cá" ≤ 1,5 m → `ao`; dưới giàn → gốc bên mình; cạnh rào ≤ 1,8 m → chuồng gần hơn.
 */
export function farmSpotAt(
  p: { x: number; z: number },
  a: { coop: Rect; pen: Rect; fish: readonly Rect[]; trellis?: Rect | null; trellisX: number; sign?: Rect | null; feeder?: Rect | null },
): FarmSpot | null {
  if (fishSpotAt(p, a.fish) >= 0) return 'ben';
  if (a.feeder && rectDist(a.feeder, p.x, p.z) <= FEEDER_RANGE) return 'thung';
  if (a.sign && rectDist(a.sign, p.x, p.z) <= SIGN_RANGE) return 'ao';
  if (a.trellis && rectDist(a.trellis, p.x, p.z) === 0) return p.x < a.trellisX ? 'bau' : 'dua-leo';
  const dc = rectDist(a.coop, p.x, p.z);
  const dp = rectDist(a.pen, p.x, p.z);
  if (Math.min(dc, dp) > PEN_RANGE) return null;
  return dc <= dp ? 'ga' : 'bo';
}

/** Pha câu cá ở trang (R-NONG-3). */
export type FishPhase = { kind: 'idle' } | { kind: 'wait'; left: number } | { kind: 'bite'; left: number };

/** Một bước câu: [dt] giây trôi; [rand] 0…1 cho lần chờ kế. Hết lúc chìm → về `idle` với `missed`. */
export function fishTick(f: FishPhase, dt: number): { phase: FishPhase; missed: boolean } {
  if (f.kind === 'wait') return f.left - dt <= 0 ? { phase: { kind: 'bite', left: BITE_S }, missed: false } : { phase: { kind: 'wait', left: f.left - dt }, missed: false };
  if (f.kind === 'bite') return f.left - dt <= 0 ? { phase: { kind: 'idle' }, missed: true } : { phase: { kind: 'bite', left: f.left - dt }, missed: false };
  return { phase: f, missed: false };
}

export const castPhase = (rand: number): FishPhase => ({ kind: 'wait', left: WAIT_MIN_S + rand * (WAIT_MAX_S - WAIT_MIN_S) });

/** Nút ở công trình: chữ + việc khi bấm (`act` gửi luật; `cast` / `hook` / `early` chỉ ở trang). */
export interface FarmButton {
  label: string;
  sub?: string;
  /** hình vật phẩm (Lúa = hình cây vườn) */
  item?: NongItem | 'lua';
  off?: boolean;
  hot?: boolean;
  act: NongAct | 'cast' | 'hook' | 'early' | 'view' | 'thung' | null;
  /** nút nhỏ riêng bên phải (biển "Ao cá": "Cấm câu" / "Mở câu" — R-NONG-16) */
  side?: { label: string; act: 'cam' | 'mo' };
}

const PEN_TEXT: Record<Pen, { take: string; what: string; animal: string; food: string }> = {
  ga: { take: 'Nhặt trứng', what: 'trứng', animal: 'Gà', food: FEED_NAMES.thoc },
  bo: { take: 'Lấy sữa', what: 'sữa', animal: 'Bò', food: FEED_NAMES['co-kho'] },
};

/** Tên loài trên nút "… đói" (R-NONG-2/4/17). */
const KIND_NAME: Record<Pen | Thu, string> = { ga: 'Gà', bo: 'Bò', ...THU_NAMES };

/**
 * Nút chuồng (R-NONG-2/4/17 — chuồng chung, R-NONG-18): có sản phẩm → nhặt hết (chuồng gà: trứng gà + vịt + ngỗng; chuồng bò: sữa,
 * lông thỏ); không → con đói đầu tiên / còn bao lâu (con gần xong nhất).
 */
function penButton(pen: Pen, s0: NongState, now: number): FarmButton {
  const s = settleNong(s0, now);
  const t = PEN_TEXT[pen];
  const n = penReadyCount(s, pen);
  const got = penReady(s, pen);
  if (n > 0 && pen === 'ga') return { label: t.take, sub: `${n} ${t.what}`, item: got[0].item, act: { act: 'take', pen } };
  if (n > 0) {
    const milk = got.find((r) => r.item === 'sua')?.n ?? 0;
    const wool = got.find((r) => r.item === 'long-tho')?.n ?? 0;
    const label = milk && wool ? 'Thu chuồng' : milk ? t.take : 'Lấy lông thỏ';
    const sub = [milk ? `${milk} sữa` : '', wool ? `${wool} lông` : ''].filter(Boolean).join(' · ');
    return { label, sub, item: got[0].item, act: { act: 'take', pen } };
  }
  const kinds = penKinds(pen).filter((k) => kindLives(s, k).length > 0);
  const lives = kinds.flatMap((k) => kindLives(s, k));
  const what = pen === 'bo' && kinds.length && !kinds.includes('bo') ? 'lông' : t.what;
  const item = kinds.length ? kindProduct(kinds[0]) : PEN_PRODUCT[pen];
  if (!lives.length) return { label: `Chưa có ${what}`, item, off: true, act: null };
  const hungry = kinds.find((k) => kindLives(s, k).some((l) => isHungry(l, now)));
  if (hungry) return { label: `${KIND_NAME[hungry]} đói`, sub: `đổ ${t.food} vào thùng`, item, off: true, act: null };
  const left = Math.min(...lives.map((l) => lifeLeft(l, PRODUCE_MS)));
  return { label: `Chưa có ${what}`, sub: `còn ${remainText(left)}`, item, off: true, act: null };
}
const VINE_NAME: Record<Vine, string> = { bau: 'bầu', 'dua-leo': 'dưa leo' };

/** Nút theo trạng thái (R-NONG-2…6, R-NONG-14). [now] ms, [fish] pha câu. */
export function farmButton(spot: FarmSpot, s: NongState, now: number, fish: FishPhase, speed = 1): FarmButton {
  if (spot === 'ga' || spot === 'bo') return penButton(spot, s, now);
  if (spot === 'thung') return { label: 'Thùng thức ăn', sub: 'đổ thức ăn', item: HAY, act: 'thung' };
  if (spot === 'ben') {
    if (fish.kind === 'bite') return { label: 'Giật cần!', hot: true, item: 'ca-chep', act: 'hook' };
    if (fish.kind === 'wait') return { label: 'Đang chờ cá…', sub: 'đợi phao chìm', act: 'early' };
    if (s.camCau) return { label: 'Ao đang cấm câu', sub: 'mở ở biển Ao cá', item: 'ca-diec', off: true, act: null };
    const n = pondFish(s).length;
    if (n <= 0) return { label: 'Ao chưa có cá', sub: 'thả cá giống', item: 'ca-diec', off: true, act: null };
    return { label: 'Câu cá', sub: `ao ${n} con`, item: 'ca-diec', act: 'cast' };
  }
  if (spot === 'ao') {
    // nút cạnh biển chỉ mở bảng ao (R-NONG-9); V-144: không còn số đói
    // V-172: nút nhỏ riêng bên phải bật / tắt cấm câu (R-NONG-16) — không lẫn với "Xem ao"
    const side = s.camCau ? { label: 'Mở câu', act: 'mo' as const } : { label: 'Cấm câu', act: 'cam' as const };
    return { label: 'Xem ao', sub: `ao ${pondFish(s).length} con`, item: 'ca-vang', act: 'view', side };
  }
  const st = vineStage(s, spot, now, speed);
  const name = VINE_NAME[spot];
  if (st === 'trong') return { label: `Gieo ${name}`, item: spot, act: { act: 'sow', vine: spot } };
  if (st === 'chin') return { label: `Hái ${name}`, item: spot, act: { act: 'pick', vine: spot } };
  const left = Math.max(0, (1 - vineFrac(s, spot, now, speed)) * VINE_MINUTES[spot] * 60000 / speed);
  return { label: NONG_NAMES[spot], sub: `còn ${remainText(left)}`, item: spot, off: true, act: null };
}

/** Tấm báo khi bị từ chối (R-NONG-3) — `null` = không báo (nút đã phản ánh). */
export function refuseToast(spot: FarmSpot, reason: NongReason): { title: string; sub: string | null; item: NongItem | 'lua' } | null {
  if (spot === 'ben' && reason === 'locked') return { title: 'Ao đang cấm câu', sub: 'Mở câu ở biển "Ao cá" bên bờ', item: 'ca-diec' };
  if (spot === 'ben') return reason === 'empty' ? { title: 'Ao chưa có cá — thả cá giống', sub: 'Mua cá giống ở Cửa hàng nông trại rồi thả từ Kho nông trại', item: 'ca-diec' } : null;
  return null;
}

/** Chữ nổi nhặt ở chuồng chung (R-NONG-17): "+4 Trứng gà · +1 Trứng vịt". */
export const takeText = (parts: readonly { item: NongProduct; n: number }[]): string => parts.map((p) => `+${p.n} ${NONG_NAMES[p.item]}`).join(' · ');

/** Chữ nổi sau khi làm được. */
export function doneFloat(a: NongAct, got: number, item?: NongProduct): string {
  switch (a.act) {
    case 'do':
      return `+${got} ${FEED_NAMES[a.item]} vào thùng`;
    case 'take':
      return `+${got} ${NONG_NAMES[PEN_PRODUCT[a.pen]]}`;
    case 'fish':
      return `+1 ${NONG_NAMES[item ?? 'ca-diec']}`;
    case 'sow':
      return 'Đã gieo';
    case 'cam':
      return 'Đã cấm câu';
    case 'mo':
      return 'Đã mở câu';
    case 'pick':
      return `+${got} ${NONG_NAMES[a.vine]}`;
    case 'sell':
    case 'buy':
    case 'tha':
      return '';
  }
}


/** Hàng bán ở thùng (R-NONG-7): sản phẩm có trong kho theo thứ tự giá bảng; Cỏ khô không bán. */
export function farmStoreRows(s: NongState): { item: NongProduct; name: string; count: number; price: number }[] {
  return (Object.keys(NONG_PRICES) as NongProduct[]).filter((k) => (s.kho[k] ?? 0) > 0).map((k) => ({ item: k, name: NONG_NAMES[k], count: s.kho[k]!, price: NONG_PRICES[k] }));
}

/** Ô túi đồ ngăn Nông sản (R-NONG-8): sản phẩm + Cỏ khô theo thứ tự; số ≤ 0 bỏ. */
export function farmBagItems(kho: NongState['kho'] | null | undefined): { item: NongItem; name: string; n: number }[] {
  const order: NongItem[] = [...(Object.keys(NONG_PRICES) as NongProduct[]), HAY, FISH_FOOD];
  return order.filter((k) => (kho?.[k] ?? 0) > 0).map((k) => ({ item: k, name: NONG_NAMES[k], n: Math.floor(kho![k]!) }));
}

/** Thẻ chi tiết túi đồ (R-NONG-8): giá / công dụng + từ HSK chỉ khi đã học. */
export function farmDetail(item: NongItem, learned: ReadonlySet<string>): { price: string; word: string | null } {
  const price = item === HAY ? 'Cho bò con ăn' : item === FISH_FOOD ? 'Cho cá ăn' : `bán ${NONG_PRICES[item]} / cái`;
  const w = NONG_WORDS[item];
  return { price, word: w && learned.has(w) ? w : null };
}
