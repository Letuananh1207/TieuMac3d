/**
 * Học Đường (`hoc-duong`): giảng đường một tầng vào được — nền đá trắng + bậc + lan can, cột son, cửa bức bàn, mái yết sơn ngói
 * xám, hoành phi tên (`giangDuong` ở `dien.ts`). Trong: nội thất lớp học (`noi_that.ts` `lop-hoc`: bảng đen trống, bục giảng, ba
 * hàng án thấp + đệm đỏ). Mái + mặt trước mờ khi đứng trong (R-HUD-2), va chạm theo phần (R-VA-3).
 * - Có `b.court` (V-255, bãi cỏ cạnh chân Thiên Bậc — concept `design/concept/hoc-duong-moi/`): gian giảng cuối sân trong (`san_trong.ts`),
 *   kệ cuộn / sách hai vách phía bục, không vách đá.
 * - Không có (kiểu cũ V-206 — concept `design/concept/lop-hoc/`): vách sau đá có thác nhỏ ở góc trái, kệ sát tường trái.
 * Hình ngoài có thể thay bằng model Tripo (`buildings[].model`, `scene/hocDuongModel.ts`).
 */
import * as THREE from 'three';
import { COURT_DEFAULTS, DEFAULT_SCENE, type BuildingSpec } from '../spec';
import { hk, STEP_DEPTH, stepCount, type Style } from './chi_tiet';
import { columnXs, giangDuong, hallFloor } from './dien';
import { box, column } from './hinh';
import { addInterior, shelf, type BoardSize, type LocalBox } from './noi_that';
import { sanTrong } from './san_trong';
import { frontRamp, type Shell } from './vao_trong';

/** Tên nhóm hình ngoài (mái + mặt trước) — `hocDuongModel.ts` ẩn nhóm này khi model đã nạp. */
export const HOC_DUONG_OUTER = 'hoc-duong-ngoai';

/** Màu đồ trong lớp (đồ vật — như màu đồ đạc ở `noi_that.ts`). */
const ROCK = ['#6f6a61', '#7d786e', '#5f5b53'];
const MOSS = '#5d7a3e';
const FALL = '#b9dfee';
const POOL = '#7fb2c4';

/** Bề ngang cửa giữa chừa trong tường trước (như `rooms.ts` lớp học). */
const DOOR = 2.4;
/** Bậc lên nền rộng 4 m; lan can chừa khe 4,4 m (`dien.ts` `hallBody`). */
const STEP_WIDTH = 4;
const RAIL_GAP = 4.4;
/** Thành bậc hai bên (L-36): lấp khe giữa mép bậc và đầu lan can nền — chỉ lên bậc được từ phía trước. */
const STEP_WALL = (RAIL_GAP - STEP_WIDTH) / 2;

/** Cỡ bảng Học Đường mặc định (đặc tả `camera.lecture.board` — V-243). */
const BOARD: BoardSize = DEFAULT_SCENE.camera.lecture.board;

/** Chỗ thầy đứng trên bục, cạnh trái bảng (toạ độ nhà) — khớp `noi_that.ts` `lopHoc`; mốc giảng / chỉ bảng (R-LOP-8). */
export function teacherSpot(b: Pick<BuildingSpec, 'w' | 'd'>, style: Style, board: BoardSize = BOARD): { x: number; z: number; y: number } {
  const zi = -(b.d - 0.8) / 2 + 0.25;
  return { x: -board.w / 2 - 0.6, z: zi + 0.7, y: hallFloor(style) + 0.2 };
}

/** Một mốc đứng / ngồi: toạ độ nhà, độ cao chân tính từ chân nhà, hướng mặt (0 = nhìn ra cửa +z). */
export interface Spot {
  x: number;
  z: number;
  y: number;
  rotY: number;
}

/**
 * Mốc buổi giảng (R-LOP-8/9, toạ độ nhà): bảng (tâm mặt trước), chỗ thầy viết (trước nửa trái bảng, quay vào bảng), chỗ thầy giảng
 * (trái bảng, chếch nhìn lớp), chỗ ngồi học trò (án hàng đầu bên phải lối giữa, nhìn bảng), đường thầy / trò từ ngoài cửa vào (theo lối
 * giữa — không qua án / bục ngoài lối).
 */
export interface LectureSpots {
  board: { x: number; y: number; z: number; w: number; h: number };
  write: Spot;
  teach: Spot;
  seat: Spot;
  /** ngoài cửa giữa (hiên) → trong cửa → lối giữa → bục (chỗ giảng) */
  teacherIn: [number, number][];
  /** ngoài cửa → trong cửa → lối giữa → chỗ ngồi */
  studentIn: [number, number][];
}

/** Án hàng đầu: cách mặt trong tường sau 2,85 m; cột án đầu cách trục 2,6 m (`noi_that.ts`); bồ đoàn sau án 0,6 m. */
const ROW0 = 2.85;
const DESK_X = 2.6;
const CUSHION = 0.6;

export function lectureSpots(b: Pick<BuildingSpec, 'w' | 'd'>, style: Style, board: BoardSize = BOARD): LectureSpots {
  const floor = hallFloor(style);
  const zi = -(b.d - 0.8) / 2 + 0.25;
  const t = teacherSpot(b, style, board);
  const by = floor + 0.2 + board.bottom + board.h / 2;
  const seatZ = zi + ROW0 + CUSHION;
  const front = b.d / 2 + 0.6; // hiên trước cửa (nền nhà nhô 1 m quanh tường)
  const inside = (b.d - 0.8) / 2 - 0.6;
  const aisle = 0.9;
  return {
    board: { x: 0, y: by, z: zi + 0.125, w: board.w, h: board.h },
    write: { x: -board.w / 4, z: zi + 0.55, y: t.y, rotY: Math.PI },
    teach: { x: -board.w / 2 - 0.45, z: zi + 0.95, y: t.y, rotY: 0.45 },
    seat: { x: DESK_X, z: seatZ, y: floor, rotY: Math.PI },
    teacherIn: [[-aisle, front], [-aisle, inside], [-aisle, zi + 1.9], [-board.w / 2 - 0.45, zi + 0.95]],
    studentIn: [[aisle, front], [aisle, inside], [aisle, seatZ], [DESK_X, seatZ]],
  };
}

/** Vách đá + thác nhỏ ở góc sau trái, trước tường sau (trong phòng). Trả về hộp va chạm. */
function rockCorner(g: THREE.Group, b: BuildingSpec, floor: number, k: number): LocalBox {
  const zi = -(b.d - 0.8) / 2 + 0.25;
  const xi = (b.w - 0.8) / 2 - 0.25;
  const x1 = -(4 * k) / 2 - 1.6; // dừng trước chỗ thầy đứng
  const w = Math.max(1, x1 + xi);
  const cx = -xi + w / 2;
  // khối đá chồng lệch, cao dần về góc
  const lumps: [number, number, number, number][] = [
    [0.15, 0.55, 1.1, 0.9],
    [0.55, 0.45, 2.2, 0.7],
    [0.3, 0.75, 3.3, 0.55],
    [0.75, 0.3, 1.4, 0.8],
  ];
  lumps.forEach(([fx, fw, h, dd], i) => {
    const m = box(w * fw, h, dd, ROCK[i % ROCK.length], -xi + w * fx + (w * fw) / 2, floor + h / 2, zi + dd / 2);
    m.rotation.y = (i % 2 ? 1 : -1) * 0.06;
    g.add(m);
  });
  g.add(box(w * 0.5, 0.08, 0.5, MOSS, -xi + w * 0.4, floor + 1.15, zi + 0.55));
  // thác: dải nước mảnh từ khe đá xuống hồ nhỏ
  const fx = -xi + w * 0.42;
  const top = floor + 2.1;
  g.add(box(0.35, top - floor - 0.25, 0.06, FALL, fx, (top + floor + 0.25) / 2, zi + 0.92));
  g.add(column(0.55, 0.22, ROCK[2], fx, floor, zi + 1.15, 10));
  g.add(column(0.45, 0.24, POOL, fx, floor, zi + 1.15, 10));
  return { x: cx, z: zi + 0.7, w, d: 1.4 };
}

/** Kệ cuộn / sách hai vách phía bục (Học Đường sân trong — `a-trong.png`): dài tới trước hàng án đầu. Trả về hộp va chạm. */
function sideShelves(g: THREE.Group, b: BuildingSpec, floor: number): LocalBox[] {
  const zi = -(b.d - 0.8) / 2 + 0.25;
  const xi = (b.w - 0.8) / 2 - 0.25;
  const len = Math.min(2.2, ROW0 - 0.4);
  const z = zi + 0.05 + len / 2;
  return [-1, 1].map((s) => {
    shelf(g, len, s * (xi - 0.225), z, (-s * Math.PI) / 2, floor, 5 + s * 4);
    return { x: s * (xi - 0.225), z, w: 0.45, d: len };
  });
}

/**
 * Va chạm + nền chung của giảng đường vào được (`giangDuong` có `room`): lan can quanh nền chừa khe bậc, thành hai bên bậc, tường
 * sau / bên / trước hai bên cửa giữa; nền + dốc bậc. Học Đường và Tổ Sư Đường dùng chung.
 */
export function hallShell(b: BuildingSpec, style: Style): Pick<Shell, 'boxes' | 'circles' | 'pads' | 'floor'> {
  const floor = hallFloor(style);
  const pw = b.w + 2;
  const pd = b.d + 2;
  const iw = b.w - 0.8;
  const id = b.d - 0.8;
  const run = stepCount(style) * STEP_DEPTH;
  // nền trước nới thêm (`porch`, V-257): lan can hai bên dài ra, lan can trước + bậc dời ra theo
  const porch = b.porch ?? 0;
  const front = pd / 2 + porch;
  return {
    boxes: [
      // lan can quanh nền, chừa khe trước cho bậc
      { x: 0, z: -pd / 2 + 0.15, w: pw, d: 0.3 },
      { x: -pw / 2 + 0.15, z: porch / 2, w: 0.3, d: pd + porch },
      { x: pw / 2 - 0.15, z: porch / 2, w: 0.3, d: pd + porch },
      ...[-1, 1].map((s) => ({ x: (s * (pw / 2 + RAIL_GAP / 2)) / 2, z: front - 0.15, w: pw / 2 - RAIL_GAP / 2, d: 0.3 })),
      // thành hai bên bậc thềm suốt dọc bậc (L-36): bước ngang vào hông bậc cao không lọt vào khối bậc; chỉ chặn từ sân tới
      // nền nhà (minY / maxY) — người ở hốc Truyền Tống Đài phía dưới không vướng
      ...[-1, 1].map((s) => ({ x: s * (STEP_WIDTH / 2 + STEP_WALL / 2), z: front + run / 2, w: STEP_WALL, d: run, minY: -1, maxY: floor + 0.5 })),
      // tường sau, hai tường bên, tường trước hai bên cửa — che tầm nhìn camera (R-DIEU-4)
      { x: 0, z: -id / 2 + 0.125, w: iw, d: 0.3, h: Infinity },
      { x: -iw / 2 + 0.125, z: 0, w: 0.3, d: id, h: Infinity },
      { x: iw / 2 - 0.125, z: 0, w: 0.3, d: id, h: Infinity },
      ...[-1, 1].map((s) => ({ x: (s * (iw / 2 + DOOR / 2)) / 2, z: id / 2, w: iw / 2 - DOOR / 2, d: 0.3, h: Infinity })),
      // nhà kín (`closed` — Tổ Sư Đường, V-257): cửa gian giữa đóng, chặn như tường
      ...(b.closed ? [{ x: 0, z: id / 2, w: DOOR, d: 0.3, h: Infinity }] : []),
    ],
    circles: columnXs(b.w, 2.5).map((x) => ({ x, z: b.d / 2 - 0.3, r: 0.25 })),
    pads: [{ x: 0, z: porch / 2, w: pw, d: pd + porch, y: floor }, frontRamp(STEP_WIDTH, front, run, floor)],
    floor: { x: 0, z: 0, w: iw - 0.3, d: id - 0.3 },
  };
}

/** Dựng Học Đường; `board` = cỡ bảng (đặc tả `camera.lecture.board`; `world.ts` truyền — `WALK_IN` dùng mặc định). */
export function hocDuong(g: THREE.Group, b: BuildingSpec, style: Style, fade: THREE.Group, _low?: THREE.Group, board: BoardSize = BOARD): Shell {
  const k = hk(style);
  fade.name = HOC_DUONG_OUTER;
  giangDuong(g, b, style, { roof: fade, front: fade });
  const floor = hallFloor(style);
  const furnished = addInterior(g, b, style, 'lop-hoc', floor, '', undefined, board);
  const base = hallShell(b, style);
  const extra: LocalBox[] = [];
  const circles = [...base.circles];
  if (b.court) {
    extra.push(...sideShelves(g, b, floor));
    const court = sanTrong(g, b, style, { ...COURT_DEFAULTS, ...b.court });
    extra.push(...court.boxes);
    circles.push(...court.circles);
  } else {
    extra.push(rockCorner(g, b, floor, k));
    // kệ sát tường trái (kệ cuộn / sách)
    const xi = (b.w - 0.8) / 2 - 0.25;
    const shelfLen = Math.min(3, b.d - 4.5);
    shelf(g, shelfLen, -xi + 0.225, 0.6, Math.PI / 2, floor, 5);
    extra.push({ x: -xi + 0.225, z: 0.6, w: 0.45, d: shelfLen });
  }
  const t = teacherSpot(b, style, board);
  return {
    boxes: [...base.boxes, ...furnished.boxes, ...extra],
    circles,
    // bục giảng (khai trước — tấm trước thắng khi chồng): thầy đứng trên mặt bục (NPC lấy độ cao theo mặt đất)
    pads: [{ x: 0, z: t.z, w: Math.min(6 * k, b.w - 2.3), d: 1, y: t.y }, ...base.pads],
    floor: base.floor,
  };
}
