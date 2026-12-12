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
  /** khung nhãn tên in trên tranh [x0, y0, x1, y1] px — chạm nhãn luôn ra nơi này (đứng trước `vung`) */
  nhan?: readonly [number, number, number, number];
  /** nhãn phụ dưới tên: cấp học ("HSK 3", "214 bộ thủ" — R-BANDO-8), làng "Quê nhà" */
  cap?: string;
  /** khung nhãn cấp [x0, y0, x1, y1] px tranh — chạm nhãn cấp cũng ra nơi này (như `nhan`) */
  capNhan?: readonly [number, number, number, number];
  /** độ lệch ghim "đang ở đây" riêng của nơi này (px tranh, từ tâm x/y) — thiếu thì theo `trangThai.oDay.ghim` chung */
  ghim?: { dx: number; dy: number };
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
 * Đường bao vùng đất của từng nơi trên tranh `ban-do-nen.webp` (px 2048 × 1152, V-241): đo tay theo mép vùng màu / mép
 * đảo, ôm cả nhãn tên (chạm nhãn vẫn trúng). Tách tự động từ điểm ảnh bị răng cưa / tràn vì màu các vùng quá gần nhau.
 * Dùng vẽ viền khi trỏ và làm vùng nhận chuột / chạm (R-BANDO-7, R-HANH-2). Tạm đặt ở code — nên chuyển vào
 * `ban-do.json` (trường `vung` mỗi nơi) khi `/ui-design` cập nhật tranh; đổi tranh → đo lại.
 */
export const PLACE_OUTLINES: Readonly<Record<string, ReadonlyArray<readonly [number, number]>>> = {
  'to-lua': [[0, 90], [120, 78], [250, 70], [380, 64], [470, 68], [540, 85], [552, 120], [540, 170], [548, 215], [585, 262], [635, 310], [658, 350], [640, 395], [612, 430], [600, 470], [598, 520], [590, 550], [540, 560], [470, 552], [445, 530], [400, 520], [300, 515], [255, 515], [250, 490], [150, 485], [0, 480]],
  'truong-thanh': [[560, 95], [660, 82], [768, 80], [900, 72], [1024, 68], [1150, 80], [1212, 100], [1212, 250], [1205, 380], [1170, 420], [1128, 460], [1100, 478], [900, 482], [700, 478], [605, 470], [612, 430], [640, 395], [658, 350], [635, 310], [585, 262], [548, 215], [540, 170], [552, 120]],
  'tu-cam-thanh': [[1212, 100], [1400, 98], [1600, 96], [1725, 95], [1740, 140], [1735, 250], [1752, 330], [1755, 420], [1740, 490], [1600, 500], [1400, 505], [1360, 545], [1290, 540], [1210, 515], [1130, 490], [1128, 460], [1170, 420], [1205, 380], [1212, 250]],
  'rung-truc': [[600, 555], [700, 548], [880, 552], [905, 505], [1100, 500], [1198, 505], [1205, 560], [1248, 612], [1278, 662], [1268, 762], [1248, 862], [1218, 932], [1188, 982], [1100, 995], [900, 995], [760, 985], [720, 975], [700, 932], [640, 862], [600, 762], [590, 640], [598, 600]],
  'giang-nam': [[1198, 505], [1400, 505], [1600, 500], [1725, 498], [1690, 540], [1640, 560], [1590, 640], [1598, 762], [1608, 912], [1638, 1032], [1660, 1120], [1500, 1092], [1378, 1072], [1248, 1052], [1160, 1032], [1188, 982], [1218, 932], [1248, 862], [1268, 762], [1278, 662], [1248, 612], [1205, 560]],
  'bong-lai': [[1790, 525], [1860, 500], [1950, 505], [2010, 540], [2040, 600], [2045, 680], [2000, 735], [1940, 748], [1930, 705], [1800, 712], [1660, 708], [1640, 672], [1665, 645], [1760, 640], [1782, 600]],
  'van-uyen': [[0, 515], [255, 518], [300, 520], [445, 532], [470, 555], [540, 562], [590, 555], [585, 620], [600, 700], [610, 760], [640, 800], [660, 870], [600, 900], [480, 915], [300, 905], [150, 890], [0, 880]],
  'lang-que': [[95, 985], [100, 955], [115, 928], [150, 915], [200, 902], [250, 902], [300, 922], [334, 955], [332, 988], [290, 1012], [222, 1040], [150, 1015]], // V-350: đảo Thôn Hạnh Hoa
};

/**
 * Khung nhãn tên in trên tranh (px tranh [x0, y0, x1, y1], đo theo `ban-do-nen.webp`, L-37): chạm / nhấp vào nhãn tên luôn
 * ra nơi đó, đứng trước đường bao — vài nhãn tràn sang vùng đất bên cạnh ("Chợ" của Chợ Đêm Đèn Hoa nằm trên đồng xanh
 * Thung Trúc) hoặc ra ngoài đường bao (Nhà của ta). Đổi tranh → đo lại.
 */
export const PLACE_LABELS: Readonly<Record<string, readonly [number, number, number, number]>> = {
  'to-lua': [80, 325, 570, 385],
  'truong-thanh': [765, 275, 1090, 330],
  'tu-cam-thanh': [1250, 335, 1615, 395],
  'rung-truc': [635, 780, 1090, 840],
  'giang-nam': [1185, 830, 1620, 890],
  'bong-lai': [1727, 650, 1993, 712], // "Long Cung" (V-271 — vẽ lại nhãn trên tranh, giữa dưới cung vỏ sò)
  'van-uyen': [233, 838, 637, 906], // "Học Viện Vũ Môn" (V-356 — vẽ lại nhãn trên tranh bằng ban-do/ve-hoc-vien-vu-mon.py, cùng cỡ, cùng chân chữ)
  'lang-que': [29, 995, 414, 1065], // "Thôn Hạnh Hoa" (V-350 — vẽ lại góc tranh bằng ban-do/ve-thon-hanh-hoa.py, chỗ đảo "Nhà của ta" cũ)
};

/**
 * Cấp học của từng nơi (R-BANDO-8, chốt 2026-11-23 — V-261, HSK 3.0): học viện = 214 bộ thủ, mỗi vùng một dải HSK; Thôn Hạnh
 * Hoa không có lớp → nhãn phụ "Quê nhà" (V-350). Nhãn nhỏ luôn hiện ngay dưới tên nơi trên bản đồ truyền tống (cả nơi
 * "sắp mở"). Chữ Việt + số (R-HUD-4).
 */
export const PLACE_LEVELS: Readonly<Record<string, string>> = {
  'van-uyen': '214 bộ thủ',
  'rung-truc': 'HSK 1–2',
  'giang-nam': 'HSK 3',
  'bong-lai': 'HSK 4',
  'tu-cam-thanh': 'HSK 5',
  'truong-thanh': 'HSK 6',
  'to-lua': 'HSK 7–9',
  'lang-que': 'Quê nhà',
};

/**
 * Cỡ chữ nhãn cấp (px tranh 2048 rộng): tên in trên tranh ≈ 50 px; 46 px → ≈ 7,9 px trên giấy dọc (≈ 352 px rộng — cỡ
 * tối thiểu còn đọc được, gần bằng tên ≈ 8,6 px), ≈ 10 px trên giấy ngang điện thoại.
 */
export const LEVEL_FONT_PX = 46;
const LEVEL_GAP = 4; // cách mép dưới khung tên
const LEVEL_PAD = 16; // lề ngang hai bên chữ (quầng giấy)

/** Khung nhãn cấp: giữa theo bề ngang khung tên `nhan`, ngay dưới; bề rộng ước theo số ký tự (≈ 0,6 cỡ chữ / ký tự). */
export function levelBox(nhan: readonly [number, number, number, number], text: string, font = LEVEL_FONT_PX): [number, number, number, number] {
  const w = Math.round(text.length * font * 0.6) + LEVEL_PAD * 2;
  const cx = (nhan[0] + nhan[2]) / 2;
  const y0 = nhan[3] + LEVEL_GAP;
  return [Math.round(cx - w / 2), y0, Math.round(cx + w / 2), y0 + Math.round(font * 1.25)];
}

function withLevel(p: MapPlace): MapPlace {
  const cap = PLACE_LEVELS[p.id];
  return cap && p.nhan ? { ...p, cap, capNhan: levelBox(p.nhan, cap) } : p;
}

export const JOURNEY_MAP: JourneyMapData = {
  width: raw?.rong ?? 2048,
  height: raw?.cao ?? 1152,
  places: (raw?.noi ?? [])
    .filter((p) => typeof p.id === 'string' && [p.x, p.y, p.r].every((v) => typeof v === 'number') && typeof p.ten === 'string')
    .map((p) => withLevel({ ...p, vung: PLACE_OUTLINES[p.id], nhan: PLACE_LABELS[p.id] })),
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

/**
 * Nơi dưới điểm (px, py) của giấy (rê + nhấp — R-HANH-2, R-BANDO-7): nơi có đường bao `vung` → trong đa giác đó; chưa có
 * đường bao → trong vòng tròn `r` (dự phòng). Nhiều nơi chồng nhau thì lấy nơi gần tâm nhất. Trúng khung nhãn tên `nhan`
 * hoặc nhãn cấp `capNhan` của nơi nào thì ra nơi đó trước (L-37, R-BANDO-8).
 */
export function placeAt(places: MapPlace[], px: number, py: number): MapPlace | null {
  const inBox = (b: readonly number[] | undefined): boolean => !!b && px >= b[0] && px <= b[2] && py >= b[1] && py <= b[3];
  const label = places.find((p) => inBox(p.nhan) || inBox(p.capNhan));
  if (label) return label;
  let best: MapPlace | null = null;
  let bestD = Infinity;
  for (const p of places) {
    const d = Math.hypot(px - p.x, py - p.y);
    const hit = p.vung && p.vung.length >= 3 ? insidePolygon(p.vung, px, py) : d < p.r;
    if (hit && d < bestD) {
      best = p;
      bestD = d;
    }
  }
  return best;
}
