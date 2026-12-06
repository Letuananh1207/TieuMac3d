/**
 * Vòng công cụ quanh luống kiểu 摩尔 (V-73 đổi hướng 2026-11-16, R-VUON-2/3/13) — thuần, không DOM / three. Chạm một luống →
 * vòng nổi quanh luống đó: ô giữa **Tay** (thu), quanh theo chiều kim đồng hồ từ trên **Hạt giống · Bình tưới · Bắt sâu ·
 * Nhổ cỏ · Phân bón**; ô sáng = làm được ngay ở luống này, mờ = không (kèm lý do tiếng Việt); Hạt giống / Phân bón có số.
 * Ô Hạt giống mở **lưới hạt** (chỉ loại đang có) → chọn loại → gieo đúng luống đó.
 * Mỗi lần một luống (không lướt). HUD vòng chờ thiết kế (phiếu `2026-11-15-vuon-mole`); tạm ghép ở `gardenWork.ts` bằng
 * click luống + phím 1–6 / E / Esc + Console.
 */
import { canWater, CROPS, cropOf, plotOf, plotState, remainingMs, type Crop, type CropId, type Garden, type GardenAct } from './vuon';
import { hasBug, weedsOf } from './vuon';
import { BUG_FLOAT, FERT_FLOAT, harvestFloat, remainText, SOW_FLOAT, WATER_FLOAT, WEED_FLOAT, type FloatText } from './vuonHud';
import type { RiceSlot } from './ruongVong';

/** 6 ô của vòng (V-163: không còn ô Mở ô — cả 12 luống mở sẵn). */
export type SlotId = 'tay' | 'hat' | 'binh' | 'sau' | 'co' | 'phan';
export type ToolId = SlotId;
/** Ô của mọi biến thể vòng: luống (`SlotId`) hoặc thửa ruộng (`RiceSlot` — `ruongVong.ts`, thiết kế 2026-12-06.7). */
export type AnySlot = SlotId | RiceSlot;

/** Mã động tác nhân vật (trùng `WorkId` ở `player/lamVuonDang.ts` — zones không import player). */
export type WorkKind = 'gieo' | 'tuoi' | 'bat' | 'nho' | 'bon' | 'thu';

/**
 * Bố cục vòng (phím 1 … 6 trên máy tính theo thứ tự này). `at`: `null` = ô giữa; số = góc (độ) theo chiều kim đồng hồ từ
 * đỉnh vòng (5 ô quanh cách nhau 72°). Tên chỉ tiếng Việt (R-HUD-4).
 */
export const RING: readonly { id: ToolId; name: string; work: WorkKind; at: number | null }[] = [
  { id: 'tay', name: 'Tay', work: 'thu', at: null },
  { id: 'hat', name: 'Hạt giống', work: 'gieo', at: 0 },
  { id: 'binh', name: 'Bình tưới', work: 'tuoi', at: 72 },
  { id: 'sau', name: 'Bắt sâu', work: 'bat', at: 144 },
  { id: 'co', name: 'Nhổ cỏ', work: 'nho', at: 216 },
  { id: 'phan', name: 'Phân bón', work: 'bon', at: 288 },
];

export interface RingSlot {
  id: AnySlot;
  name: string;
  /** phím máy tính (1 = ô giữa) */
  key: number;
  /** `null` = ô giữa; số = góc (độ) theo chiều kim đồng hồ từ đỉnh */
  at: number | null;
  /** sáng = làm được ngay ở luống này; mờ = không */
  lit: boolean;
  /** ô mờ: lý do (chạm ô mờ → câu báo này); ô sáng `null` */
  why: string | null;
  /** số góc ô: Hạt giống = tổng số hạt, Phân bón = số bao; ô khác `null` */
  count: number | null;
  /** chữ trên ô thay số (vòng ruộng: lượt giữ nước "n/2" — viên co theo chữ); thiếu / `null` = không */
  tag?: string | null;
}

export interface RingView {
  plot: string;
  slots: RingSlot[];
}

export const EMPTY_SEED_BAG = 'Túi hạt trống — mua hạt ở cửa hàng gia viên';
export const EMPTY_FERT = 'Hết phân bón — mua ở cửa hàng gia viên';
export const outOfSeed = (crop: CropId): string => `Hết hạt ${cropOf(crop)?.name ?? ''}`.trim();

/** Tổng số hạt trong túi. */
const seedTotal = (g: Garden): number => CROPS.reduce((s, c) => s + (g.seeds[c.id] ?? 0), 0);

/** Lưới hạt (R-VUON-3): chỉ loại đang có, theo thứ tự bảng cây (phím 1 … n). */
export const seedGrid = (g: Garden): { crop: CropId; name: string; count: number }[] =>
  CROPS.filter((c) => (g.seeds[c.id] ?? 0) > 0).map((c) => ({ crop: c.id, name: c.name, count: g.seeds[c.id]! }));

/** Kết quả thử một việc lên luống: được → thao tác `gardenAct` + động tác; không → câu báo. */
export type Fit = { ok: true; act: GardenAct; work: WorkKind } | { ok: false; why: string };

const yes = (act: GardenAct, work: WorkKind): Fit => ({ ok: true, act, work });
const nope = (why: string): Fit => ({ ok: false, why });

/**
 * Việc [tool] (Hạt giống: với loại [crop]) làm được lên luống [id] không (R-VUON-2/3/5/10/11/12) — kiểm như luật, câu báo
 * cho người chơi. Kiểm lại lúc bắt đầu làm (vườn có thể đã đổi).
 */
export function fits(g: Garden, id: string, tool: ToolId, now: number, speed = 1, crop?: CropId): Fit {
  const st = plotState(g, id, now, speed);
  const p = plotOf(g, id);
  const c = cropOf(p.crop);
  switch (tool) {
    case 'hat':
      if (st !== 'trong') return nope('Luống đã có cây');
      if (!crop) return nope(EMPTY_SEED_BAG);
      if ((g.seeds[crop] ?? 0) <= 0) return nope(outOfSeed(crop));
      return yes({ act: 'sow', plot: id, crop }, 'gieo');
    case 'tay':
      if (st === 'chin') return yes({ act: 'harvest', plot: id }, 'thu');
      return nope(!c ? 'Luống trống — chọn Hạt giống để gieo' : `${c.name} · còn ${remainText(remainingMs(p, now, speed))}`);
    case 'binh':
      if (canWater(p, now, speed)) return yes({ act: 'water', plot: id }, 'tuoi');
      return nope(!c ? 'Luống trống' : st === 'chin' ? 'Cây đã chín — dùng Tay để thu' : 'Đất còn ẩm');
    case 'sau':
      return hasBug(p, id, now, speed) ? yes({ act: 'bug', plot: id }, 'bat') : nope(!c ? 'Luống trống' : 'Không có sâu');
    case 'co':
      return weedsOf(p, id, now, speed) ? yes({ act: 'weed', plot: id }, 'nho') : nope(!c ? 'Luống trống' : 'Không có cỏ');
    case 'phan':
      if (!c) return nope('Luống trống');
      if (st === 'chin') return nope('Cây đã chín — dùng Tay để thu');
      if (p.boost > 0) return nope('Cây này bón rồi');
      if (g.fert <= 0) return nope(EMPTY_FERT);
      return yes({ act: 'fert', plot: id }, 'bon');
  }
}

/** Ô Hạt giống: sáng khi luống trống và túi có hạt (chọn → lưới hạt). */
function seedSlotWhy(g: Garden, id: string, now: number, speed: number): string | null {
  if (plotState(g, id, now, speed) !== 'trong') return 'Luống đã có cây';
  return seedTotal(g) > 0 ? null : EMPTY_SEED_BAG;
}

/** Vòng công cụ của luống [id] lúc [now] (R-VUON-2). */
export function ringView(g: Garden, id: string, now: number, speed = 1): RingView {
  const slots = RING.map(({ id: tool, name, at }, i): RingSlot => {
    const why = tool === 'hat' ? seedSlotWhy(g, id, now, speed) : ((f) => (f.ok ? null : f.why))(fits(g, id, tool, now, speed));
    const count = tool === 'hat' ? seedTotal(g) : tool === 'phan' ? g.fert : null;
    return { id: tool, name, key: i + 1, at, lit: why === null, why, count };
  });
  return { plot: id, slots };
}

/** Chọn một ô của vòng: việc làm ngay · mở lưới hạt · không được (câu báo, vòng vẫn mở). */
export type Pick =
  | { kind: 'job'; plot: string; act: GardenAct; work: WorkKind }
  | { kind: 'grid'; seeds: ReturnType<typeof seedGrid> }
  | { kind: 'no'; why: string };

/** Chọn ô [slot] trên vòng luống [id] (R-VUON-2/3). */
export function pickSlot(g: Garden, id: string, slot: SlotId, now: number, speed = 1): Pick {
  if (slot === 'hat') {
    const why = seedSlotWhy(g, id, now, speed);
    return why ? { kind: 'no', why } : { kind: 'grid', seeds: seedGrid(g) };
  }
  const f = fits(g, id, slot, now, speed);
  return f.ok ? { kind: 'job', plot: id, act: f.act, work: f.work } : { kind: 'no', why: f.why };
}

/** Chọn loại [crop] trong lưới hạt → gieo đúng luống [id] (R-VUON-3). */
export function pickSeed(g: Garden, id: string, crop: CropId, now: number, speed = 1): Pick {
  const f = fits(g, id, 'hat', now, speed, crop);
  return f.ok ? { kind: 'job', plot: id, act: f.act, work: f.work } : { kind: 'no', why: f.why };
}

/**
 * Chọn việc mới khi đang bận việc khác (R-VUON-13): rảnh → `di` (đi làm ngay); đang đi tới → `doi` (bỏ việc cũ, đi việc
 * mới); đang diễn → `cho` (diễn xong mới làm — chỉ nhớ việc chọn sau cùng).
 */
export const whenChosen = (phase: 'walk' | 'work' | null): 'di' | 'doi' | 'cho' => (phase === 'work' ? 'cho' : phase === 'walk' ? 'doi' : 'di');

/** Khoảng đứng từ tâm luống (m): ra mép luống về phía người chơi (R-VUON-13). */
export const STAND_OFF = 1.05;

/** Điểm đứng cạnh luống tâm [plot] gần [from] nhất (trên đường nối tâm → người chơi), mặt nhìn về tâm luống. */
export function standSpot(plot: { x: number; z: number }, from: { x: number; z: number }, off = STAND_OFF): { x: number; z: number; faceX: number; faceZ: number } {
  let dx = from.x - plot.x;
  let dz = from.z - plot.z;
  const len = Math.hypot(dx, dz);
  if (len < 1e-6) {
    dx = 0;
    dz = 1;
  } else {
    dx /= len;
    dz /= len;
  }
  return { x: plot.x + dx * off, z: plot.z + dz * off, faceX: plot.x, faceZ: plot.z };
}

/**
 * Luật của một biến thể vòng (`gardenWork.ts` dùng chung cho luống và thửa ruộng — thiết kế 2026-12-06.7): vẽ vòng, chọn ô, kiểm
 * lại việc chờ, chữ nổi. Luống: [LUONG_RULES]; thửa ruộng: `RICE_RULES` ở `ruongVong.ts`.
 */
export interface RingRules {
  view(g: Garden, id: string, now: number, speed: number): RingView;
  pick(g: Garden, id: string, slot: AnySlot, now: number, speed: number): Pick;
  /** kiểm lại việc chờ [work] (đã chọn lúc đang diễn) trước khi làm */
  refit(g: Garden, id: string, work: WorkKind, act: GardenAct, now: number, speed: number): Fit;
  /** chữ nổi khi thu / gặt ([before] = vườn trước khi thu) */
  harvestFloat(before: Garden, id: string, crop: Crop, got: number): FloatText;
  /** chữ nổi khi làm xong việc khác thu; `null` = không */
  float(work: WorkKind): FloatText | null;
  /** ô Hạt giống mở lưới hạt (chỉ luống) */
  grid: boolean;
}

/** Chữ nổi khi làm xong (thu tính riêng). */
const LUONG_FLOAT: Readonly<Record<Exclude<WorkKind, 'thu'>, FloatText>> = { gieo: SOW_FLOAT, tuoi: WATER_FLOAT, bat: BUG_FLOAT, nho: WEED_FLOAT, bon: FERT_FLOAT };
/** Động tác → ô vòng luống. */
const LUONG_TOOL_OF: Readonly<Record<WorkKind, ToolId>> = { gieo: 'hat', tuoi: 'binh', bat: 'sau', nho: 'co', bon: 'phan', thu: 'tay' };

export const LUONG_RULES: RingRules = {
  view: (g, id, now, speed) => ringView(g, id, now, speed),
  pick: (g, id, slot, now, speed) => pickSlot(g, id, slot as SlotId, now, speed),
  refit: (g, id, work, act, now, speed) => fits(g, id, LUONG_TOOL_OF[work], now, speed, act.act === 'sow' ? act.crop : undefined),
  harvestFloat,
  float: (work) => (work === 'thu' ? null : LUONG_FLOAT[work]),
  grid: true,
};
