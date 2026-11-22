/**
 * Trỏ vào bản đồ (R-BANDO-6, R-BANDO-7 — như bản đồ thế giới 摩尔庄园 bản web, `docs/tham_khao/moly/ban-do-hover.png`):
 * khu / nơi nào dưới con trỏ, nội dung thẻ thông tin (tên + tối đa [CARD_LINES] dòng NPC / nơi trong khu + gợi ý), chỗ
 * đặt thẻ cạnh con trỏ không tràn màn. Thuần — không three, không DOM. Chữ chỉ tiếng Việt (R-HUD-4).
 */
import type { AreaMap, MapLabel, MapRect, MapShape } from './areaMap';
import { DIALOGS } from './dialogs';
import type { PlaceState } from './journeyMap';

/** Thẻ hiện tối đa chừng này dòng (NPC trước, rồi nơi / tiện ích). */
export const CARD_LINES = 4;

export interface HoverLine {
  /** `npc` nhân vật · `noi` nhà / tiện ích / cổng */
  kind: 'npc' | 'noi';
  text: string;
}

export interface HoverCard {
  title: string;
  lines: HoverLine[];
  /** dòng gợi ý cuối thẻ ("Nhấp để đi tới", "Bạn đang ở đây", "Sắp mở"); không có → `null` */
  hint: string | null;
}

/** Một NPC trên bản đồ: tên hiển thị + chỗ đứng (m). */
export interface HoverNpc {
  name: string;
  x: number;
  z: number;
}

type AreaShape = Extract<MapShape, { kind: 'khu' }>;

const inside = (r: MapRect, x: number, z: number): boolean => Math.abs(x - r.x) <= r.w / 2 && Math.abs(z - r.z) <= r.d / 2;

/** Hình chữ nhật của khu thứ `index` (`site.areas`), không có → `null`. */
export function areaRect(map: Pick<AreaMap, 'shapes'>, index: number): MapRect | null {
  const s = map.shapes.find((q): q is AreaShape => q.kind === 'khu' && q.index === index);
  return s ? { x: s.x, z: s.z, w: s.w, d: s.d } : null;
}

/** Khu chứa điểm (x, z) m; hai khu chồng mép → khu nhỏ hơn (cụ thể hơn); ngoài mọi khu → `null`. */
export function areaAt(map: Pick<AreaMap, 'shapes'>, x: number, z: number): number | null {
  let best: AreaShape | null = null;
  for (const s of map.shapes) {
    if (s.kind !== 'khu' || !inside(s, x, z)) continue;
    if (!best || s.w * s.d < best.w * best.d) best = s;
  }
  return best ? best.index : null;
}

/** Ghép dòng: bỏ trùng chữ, NPC trước, cắt còn [CARD_LINES]. */
function pack(npcs: string[], places: string[]): HoverLine[] {
  const seen = new Set<string>();
  const out: HoverLine[] = [];
  const add = (kind: HoverLine['kind'], text: string): void => {
    const t = text.trim();
    if (!t || seen.has(t)) return;
    seen.add(t);
    out.push({ kind, text: t });
  };
  for (const n of npcs) add('npc', n);
  for (const p of places) add('noi', p);
  return out.slice(0, CARD_LINES);
}

/** Chữ của nhãn trong thẻ: cổng ghi "Đường tới …" (cửa cùng một nơi giữ nhãn cửa: "Vào nhà"). */
function placeText(l: MapLabel, site: string): string {
  if (l.kind !== 'cong') return l.text;
  return l.text === site || /^(Vào|Ra|Về) /.test(l.text) ? l.text : `Đường tới ${l.text}`;
}

/**
 * Thẻ của khu thứ `index` trên bản đồ lớn (R-BANDO-6): tên khu; NPC đứng trong khu; nhà, bàn chơi, cổng sang cảnh,
 * vòng trận trong khu. `me` (chỗ nhân vật) trong khu → gợi ý "Bạn đang ở đây". Bản đồ lớn không đưa đi đâu
 * (R-BANDO-5) → không có "Nhấp để đi tới".
 */
export function areaCard(map: AreaMap, index: number, npcs: readonly HoverNpc[] = [], me: { x: number; z: number } | null = null): HoverCard | null {
  const r = areaRect(map, index);
  const title = map.labels.find((l) => l.kind === 'khu' && l.area === index)?.text;
  if (!r || !title) return null;
  const inR = (p: { x: number; z: number }): boolean => inside(r, p.x, p.z) && areaAt(map, p.x, p.z) === index;
  const places: string[] = [];
  for (const kind of ['nha', 'cho', 'cong'] as const) {
    for (const l of map.labels) if (l.kind === kind && inR(l)) places.push(placeText(l, map.name));
  }
  if (map.icons.some((i) => i.kind === 'vong-tran' && inR(i))) places.push('Vòng trận');
  if (map.icons.some((i) => i.kind === 'tap-hoa' && inR(i))) places.push('Tạp hoá');
  return {
    title,
    lines: pack(npcs.filter(inR).map((n) => n.name), places),
    hint: me && inR(me) ? 'Bạn đang ở đây' : null,
  };
}

/** Tên hiện của NPC (tên trên khung thoại — `zones/dialogs.ts`); NPC không có lời thoại → `undefined`. */
export function npcDisplayName(id: string): string | undefined {
  return DIALOGS.find((d) => d.npc === id)?.name;
}

/** Những gì có ở một cảnh — cho thẻ bản đồ truyền tống: tên NPC + nhà (thiếu nhà thì tên khu). */
export interface SceneHighlights {
  npcs: string[];
  places: string[];
}

export function sceneHighlights(
  spec: { npcs: readonly { id: string }[]; buildings: readonly { title: string }[]; site: { areas: readonly { name: string }[] } },
  npcName: (id: string) => string | undefined,
): SceneHighlights {
  const npcs = spec.npcs.map((n) => npcName(n.id)).filter((n): n is string => !!n);
  const places = spec.buildings.length ? spec.buildings.map((b) => b.title) : spec.site.areas.map((a) => a.name);
  return { npcs, places };
}

/**
 * Thẻ một nơi trên bản đồ truyền tống (R-BANDO-7): tên nơi; NPC / nhà ở đó (nơi chưa có cảnh → không dòng); gợi ý theo
 * trạng thái — đi được: "Nhấp để đi tới" (chuột) / "Chạm để đi tới"; đang ở: "Bạn đang ở đây"; chưa có cảnh: "Sắp mở".
 */
export function placeCard(name: string, state: PlaceState, info: SceneHighlights | null, mouse = true): HoverCard {
  const hint = state === 'mo' ? (mouse ? 'Nhấp để đi tới' : 'Chạm để đi tới') : state === 'oDay' ? 'Bạn đang ở đây' : 'Sắp mở';
  return { title: name, lines: state === 'sapMo' || !info ? [] : pack(info.npcs, info.places), hint };
}

/**
 * Góc trên trái của thẻ `w` × `h` px **bên phải** con trỏ (px, py) trong màn `vw` × `vh` (như bản đồ 摩尔 — V-241): cách
 * `gap`, mép trên ngang con trỏ lùi lên `lift`; tràn phải → lật sang trái con trỏ; tràn dưới → đẩy lên, sát mép trên →
 * đẩy xuống; luôn cách mép ít nhất `margin`.
 */
export function cardPosition(px: number, py: number, w: number, h: number, vw: number, vh: number, gap = 22, margin = 8, lift = 24): { x: number; y: number } {
  let x = px + gap;
  if (x + w > vw - margin) x = px - gap - w;
  x = Math.min(Math.max(margin, x), Math.max(margin, vw - margin - w));
  const y = Math.min(Math.max(margin, py - lift), Math.max(margin, vh - margin - h));
  return { x, y };
}

/**
 * Góc trên trái của nhãn tên viên `w` × `h` px ngay dưới con trỏ (V-241, như 摩尔): lệch về phía không có thẻ — thẻ bên
 * phải (`cardLeft` false) → nhãn kéo sang trái (mép phải nhãn quá con trỏ `over` px); thẻ lật trái → nhãn sang phải.
 */
export function pillPosition(px: number, py: number, w: number, h: number, vw: number, vh: number, cardLeft: boolean, below = 22, over = 14, margin = 8): { x: number; y: number } {
  const x0 = cardLeft ? px - over : px + over - w;
  let y = py + below;
  if (y + h > vh - margin) y = py - below - h;
  return { x: Math.min(Math.max(margin, x0), Math.max(margin, vw - margin - w)), y: Math.max(margin, y) };
}

/** Chạm (không chuột) trên bản đồ lớn: chạm khu khác → chọn khu đó; chạm lại khu đang chọn / ra ngoài khu → bỏ chọn. */
export function tapSelect(current: number | null, tapped: number | null): number | null {
  return tapped === current ? null : tapped;
}
