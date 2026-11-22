/**
 * Bản đồ truyền tống (R-HANH-2, thiết kế 2026-11-13.9): 7 nơi trên tấm giấy `design/scene/ban-do/ban-do.json`
 * (toạ độ px theo ảnh 2048 × 1152), trạng thái từng nơi, nơi nào bị chạm. Thuần: không three, không DOM.
 */
import { hoverBandStrokes, type BandStroke } from './hoverBand';

/** Một nơi trên giấy: tâm (x, y) px, vùng chạm bán kính r px. */
export interface MapPlace {
  id: string;
  han: string;
  ten: string;
  x: number;
  y: number;
  r: number;
  /** đường bao vùng đất của nơi trên tranh (px tranh) — viền khi trỏ (R-BANDO-7) */
  vung?: ReadonlyArray<readonly [number, number]>;
}

/** `mo` đi được · `oDay` đang ở đây · `sapMo` chưa có cảnh. Không khoá vùng theo tiến độ (R-HANH-1). */
export type PlaceState = 'mo' | 'oDay' | 'sapMo';

export interface JourneyMapData {
  width: number;
  height: number;
  places: MapPlace[];
  /** số đo lớp trạng thái (`trangThai` của ban-do.json) — `scene/banDo.ts` vẽ theo */
  style: Record<string, unknown>;
  /** nét dải viền khi trỏ một nơi (px tranh, dải ≈ 1 % bề rộng tranh — R-BANDO-7) */
  hoverBand: BandStroke[];
}

/** Nơi trên bản đồ → mã cảnh: tông môn là `tong-mon` (scene/loadSpec.ts `HOME_SCENE`), vùng trùng mã. */
const HOME_PLACE = 'van-uyen';

// Vite đọc file lúc build (glob: chưa có file thì rỗng, không lỗi build) — như design/scene/scene.json.
const found = import.meta.glob('../../../design/scene/ban-do/ban-do.json', { eager: true, import: 'default' });
const raw = Object.values(found)[0] as { rong?: number; cao?: number; noi?: MapPlace[]; trangThai?: Record<string, unknown> } | undefined;

/**
 * Đường bao vùng đất của từng nơi trên tranh `ban-do-nen.webp` (px 2048 × 1152, V-241 — đo tay theo mép vùng màu / mép
 * đảo trên tranh; tách tự động từ điểm ảnh bị răng cưa / tràn vì màu các vùng phấn quá gần nhau). Dùng vẽ viền khi trỏ
 * (R-BANDO-7). Tạm đặt ở code — nên chuyển vào `ban-do.json` (trường `vung` mỗi nơi) khi `/ui-design` cập nhật tranh;
 * đổi tranh → đo lại.
 */
export const PLACE_OUTLINES: Readonly<Record<string, ReadonlyArray<readonly [number, number]>>> = {
  'to-lua': [[0, 90], [120, 78], [250, 70], [380, 64], [470, 68], [540, 85], [552, 120], [540, 170], [548, 215], [585, 262], [635, 310], [658, 350], [640, 395], [612, 430], [600, 470], [598, 520], [590, 550], [540, 560], [470, 552], [445, 530], [400, 520], [300, 515], [255, 515], [250, 490], [150, 485], [0, 480]],
  'truong-thanh': [[560, 95], [660, 82], [768, 80], [900, 72], [1024, 68], [1150, 80], [1212, 100], [1212, 250], [1205, 380], [1170, 420], [1128, 460], [1100, 478], [900, 482], [700, 478], [605, 470], [612, 430], [640, 395], [658, 350], [635, 310], [585, 262], [548, 215], [540, 170], [552, 120]],
  'tu-cam-thanh': [[1212, 100], [1400, 98], [1600, 96], [1725, 95], [1740, 140], [1735, 250], [1752, 330], [1755, 420], [1740, 490], [1600, 500], [1400, 505], [1360, 545], [1290, 540], [1210, 515], [1130, 490], [1128, 460], [1170, 420], [1205, 380], [1212, 250]],
  'rung-truc': [[600, 555], [700, 548], [880, 552], [905, 505], [1100, 500], [1198, 505], [1205, 560], [1248, 612], [1278, 662], [1268, 762], [1248, 862], [1218, 932], [1188, 982], [1100, 995], [900, 995], [760, 985], [720, 975], [700, 932], [640, 862], [600, 762], [590, 640], [598, 600]],
  'giang-nam': [[1198, 505], [1400, 505], [1600, 500], [1725, 498], [1690, 540], [1640, 560], [1590, 640], [1598, 762], [1608, 912], [1638, 1032], [1660, 1120], [1500, 1092], [1378, 1072], [1248, 1052], [1160, 1032], [1188, 982], [1218, 932], [1248, 862], [1268, 762], [1278, 662], [1248, 612], [1205, 560]],
  'bong-lai': [[1790, 525], [1860, 500], [1950, 505], [2010, 540], [2040, 600], [2045, 680], [2000, 735], [1920, 745], [1840, 725], [1795, 680], [1780, 600]],
  'van-uyen': [[0, 515], [255, 518], [300, 520], [445, 532], [470, 555], [540, 562], [590, 555], [585, 620], [600, 700], [610, 760], [640, 800], [660, 870], [600, 900], [480, 915], [300, 905], [150, 890], [0, 880]],
  'nha-ta': [[155, 905], [200, 890], [265, 900], [285, 935], [292, 980], [270, 1000], [220, 1010], [165, 995], [150, 960]],
};

export const JOURNEY_MAP: JourneyMapData = {
  width: raw?.rong ?? 2048,
  height: raw?.cao ?? 1152,
  places: (raw?.noi ?? [])
    .filter((p) => typeof p.id === 'string' && [p.x, p.y, p.r].every((v) => typeof v === 'number') && typeof p.ten === 'string')
    .map((p) => ({ ...p, vung: PLACE_OUTLINES[p.id] })),
  style: raw?.trangThai ?? {},
  hoverBand: hoverBandStrokes(0.01 * (raw?.rong ?? 2048)),
};

/**
 * Tên hiển thị của một nơi (R-HANH-1, V-50): nguồn duy nhất là `ten` trong `ban-do.json` — chuỗi giao diện ghép tên
 * vùng thì gọi hàm này, không viết cứng. Nhận mã nơi trên bản đồ hoặc mã cảnh (`tong-mon` = `van-uyen`); không có thì
 * trả lại mã.
 */
export function placeName(id: string, places: readonly MapPlace[] = JOURNEY_MAP.places): string {
  const key = id === 'tong-mon' ? HOME_PLACE : id;
  return places.find((p) => p.id === key)?.ten ?? id;
}

/** Mã cảnh của một nơi trên bản đồ. */
export function placeScene(placeId: string, home: string): string {
  return placeId === HOME_PLACE ? home : placeId;
}

/**
 * Trạng thái từng nơi (R-HANH-1/2). `here` = mã cảnh đang ở; `hasScene` = vùng có cảnh. Tông môn luôn đi được;
 * vùng có cảnh đi được, chưa có cảnh là "sắp mở" — không khoá theo tiến độ học.
 */
export function placeStates(
  places: MapPlace[],
  here: string,
  home: string,
  hasScene: ReadonlySet<string>,
): Record<string, PlaceState> {
  const out: Record<string, PlaceState> = {};
  for (const p of places) {
    const scene = placeScene(p.id, home);
    if (scene === here) out[p.id] = 'oDay';
    else if (scene === home) out[p.id] = 'mo';
    else out[p.id] = hasScene.has(scene) ? 'mo' : 'sapMo';
  }
  return out;
}

/** Điểm (x, y) nằm trong đa giác `poly` (tia ngang, chẵn lẻ). */
export function insidePolygon(poly: ReadonlyArray<readonly [number, number]>, x: number, y: number): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Nơi có vùng chạm chứa điểm (px, py) của giấy; nhiều nơi chồng nhau thì lấy nơi gần tâm nhất. */
export function placeAt(places: MapPlace[], px: number, py: number): MapPlace | null {
  let best: MapPlace | null = null;
  let bestD = Infinity;
  for (const p of places) {
    const d = Math.hypot(px - p.x, py - p.y);
    if (d < p.r && d < bestD) {
      best = p;
      bestD = d;
    }
  }
  return best;
}
