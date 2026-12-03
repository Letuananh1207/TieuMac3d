/**
 * Học Đường (`hoc-duong`, V-206 phần B — concept `design/concept/lop-hoc/a-giang-duong-tua-vach.png`, nội thất `trong-lop.png`):
 * giảng đường một tầng vào được — nền đá trắng + bậc + lan can, cột son, cửa bức bàn, mái yết sơn ngói xám, hoành phi tên
 * (`giangDuong` ở `dien.ts`). Trong: nội thất lớp học (`noi_that.ts` `lop-hoc`: bảng đen trống, bục giảng, ba hàng án thấp + đệm
 * đỏ) + vách sau đá có thác nhỏ ở góc trái, kệ sát tường trái. Mái + mặt trước mờ khi đứng trong (R-HUD-2), va chạm theo phần
 * (R-VA-3). Khối tạm — sau thay hình ngoài bằng model Tripo (`buildings[].model`, `scene/hocDuongModel.ts`).
 */
import * as THREE from 'three';
import { DEFAULT_SCENE, type BuildingSpec } from '../spec';
import { hk, STEP_DEPTH, stepCount, type Style } from './chi_tiet';
import { columnXs, giangDuong, hallFloor } from './dien';
import { anThu, GO } from './ban_ghe';
import { box, column } from './hinh';
import { addInterior, shelf, type BoardSize, type LocalBox } from './noi_that';
import { hangingLantern, roomWash, standingLamp, tableLamp, type LocalLight } from './den_trong';
import { bookStack, brushSet, painting, pottedPlant, rug, scrollRack } from './trang_tri_trong';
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

/** Dựng Học Đường; `board` = cỡ bảng (đặc tả `camera.lecture.board`; `world.ts` truyền — `WALK_IN` dùng mặc định). */
export function hocDuong(g: THREE.Group, b: BuildingSpec, style: Style, fade: THREE.Group, _low?: THREE.Group, board: BoardSize = BOARD): Shell {
  const k = hk(style);
  fade.name = HOC_DUONG_OUTER;
  giangDuong(g, b, style, { roof: fade, front: fade });
  const floor = hallFloor(style);
  const furnished = addInterior(g, b, style, 'lop-hoc', floor, '', undefined, board);
  const rock = rockCorner(g, b, floor, k);
  // kệ sát tường trái (kệ cuộn / sách)
  const xi = (b.w - 0.8) / 2 - 0.25;
  const shelfLen = Math.min(3, b.d - 4.5);
  shelf(g, shelfLen, -xi + 0.225, 0.6, Math.PI / 2, floor, 5);
  const decor = addClassDecor(g, b, style, floor, k, board);

  const pw = b.w + 2;
  const pd = b.d + 2;
  const iw = b.w - 0.8;
  const id = b.d - 0.8;
  const run = stepCount(style) * STEP_DEPTH;
  const boxes: LocalBox[] = [
    // lan can quanh nền, chừa khe trước cho bậc
    { x: 0, z: -pd / 2 + 0.15, w: pw, d: 0.3 },
    { x: -pw / 2 + 0.15, z: 0, w: 0.3, d: pd },
    { x: pw / 2 - 0.15, z: 0, w: 0.3, d: pd },
    ...[-1, 1].map((s) => ({ x: (s * (pw / 2 + RAIL_GAP / 2)) / 2, z: pd / 2 - 0.15, w: pw / 2 - RAIL_GAP / 2, d: 0.3 })),
    // thành hai bên bậc thềm suốt dọc bậc (L-36): bước ngang vào hông bậc cao không lọt vào khối bậc; chỉ chặn từ sân tới
    // nền nhà (minY / maxY) — người ở hốc Truyền Tống Đài phía dưới không vướng
    ...[-1, 1].map((s) => ({ x: s * (STEP_WIDTH / 2 + STEP_WALL / 2), z: pd / 2 + run / 2, w: STEP_WALL, d: run, minY: -1, maxY: floor + 0.5 })),
    // tường sau, hai tường bên, tường trước hai bên cửa — che tầm nhìn camera (R-DIEU-4)
    { x: 0, z: -id / 2 + 0.125, w: iw, d: 0.3, h: Infinity },
    { x: -iw / 2 + 0.125, z: 0, w: 0.3, d: id, h: Infinity },
    { x: iw / 2 - 0.125, z: 0, w: 0.3, d: id, h: Infinity },
    ...[-1, 1].map((s) => ({ x: (s * (iw / 2 + DOOR / 2)) / 2, z: id / 2, w: iw / 2 - DOOR / 2, d: 0.3, h: Infinity })),
    ...furnished.boxes,
    rock,
    { x: -xi + 0.225, z: 0.6, w: 0.45, d: shelfLen },
    ...decor.boxes,
  ];
  const t = teacherSpot(b, style, board);
  return {
    boxes,
    circles: columnXs(b.w, 2.5).map((x) => ({ x, z: b.d / 2 - 0.3, r: 0.25 })),
    pads: [
      // bục giảng (khai trước — tấm trước thắng khi chồng): thầy đứng trên mặt bục (NPC lấy độ cao theo mặt đất)
      { x: 0, z: t.z, w: 6 * k, d: 1, y: t.y },
      { x: 0, z: 0, w: pw, d: pd, y: floor },
      frontRamp(STEP_WIDTH, pd / 2, run, floor),
    ],
    floor: { x: 0, z: 0, w: iw - 0.3, d: id - 0.3 },
    lights: decor.lights,
  };
}

const DESK_WOOD = GO.hongMoc;

/**
 * Đồ bày lớp (V-307): án thầy trên bục bên phải bảng (giá bút, chồng sách, đèn dầu), sách + bút trên án trò, kệ sách tường phải,
 * tranh sơn thuỷ hai vách, chậu cây góc trước, thảm lối giữa, đèn lồng treo trên hai dãy án, đèn giấy đứng góc sau – phải.
 * Lối giữa (cửa → bục, mốc buổi giảng R-LOP-8) + phía trái bảng (chỗ thầy) để trống.
 */
function addClassDecor(g: THREE.Group, b: BuildingSpec, style: Style, floor: number, k: number, board: BoardSize): { boxes: LocalBox[]; lights: LocalLight[] } {
  const lights: LocalLight[] = [];
  const boxes: LocalBox[] = [];
  const zi = -(b.d - 0.8) / 2 + 0.25;
  const xi = (b.w - 0.8) / 2 - 0.25;
  const zFront = (b.d - 0.8) / 2 - 0.25;
  const top = floor + 0.06; // trên tấm sàn gỗ
  const podiumZ = zi + 0.7;
  // thảm lối giữa: cửa → bục
  rug(g, 0, (podiumZ + 0.5 + zFront) / 2, top, 1.8, zFront - podiumZ - 0.5, '#7a3e32', '#c9a86a');
  // án thầy trên bục, phải bảng
  const dx = board.w / 2 + 1.1;
  const deskTop = floor + 0.2 + 0.75;
  anThu(g, dx, podiumZ, floor + 0.2, 1.3, 0.55, 0.75, DESK_WOOD); // án thầy 翘头案 (V-312)
  brushSet(g, dx - 0.2, podiumZ - 0.1, deskTop);
  bookStack(g, dx + 0.42, podiumZ + 0.05, deskTop, 3, 1);
  tableLamp(g, lights, dx + 0.45, deskTop, podiumZ - 0.15, top, 1.8);
  // sách + bút trên án trò (án 1,6 × 0,6 cao 0,41 — `noi_that.ts` `lopHoc`): theo cùng lưới hàng / cột
  const rows: number[] = [];
  for (let z = zi + 2.85; z <= zFront - 1.25 + 1e-6; z += 1.6) rows.push(z);
  const cols: number[] = [];
  for (let x = 2.6; x + 0.8 <= xi - 0.6 + 1e-6 || x === 2.6; x += 2.2) cols.push(-x, x);
  rows.forEach((z, i) =>
    cols.forEach((x, j) => {
      const y = floor + 0.41;
      g.add(box(0.36, 0.008, 0.26, '#efe2c2', x - 0.3, y + 0.004, z)); // giấy
      g.add(box(0.012, 0.012, 0.22, '#3a2418', x - 0.05, y + 0.014, z - 0.02)); // bút lông
      if ((i + j) % 2 === 0) bookStack(g, x + 0.45, z - 0.05, y, 2, i + j);
    }),
  );
  // đèn lồng treo (V-312): không treo giữa gian — dưới dầm dọc sát hai tường bên (trên dãy án ngoài), dây ngắn, đáy trên tầm
  // camera (`LAMP_CLEAR`); trần giữ cao cũ (hình ngoài là model Tripo — nâng tường sẽ đâm qua mái model)
  const wallTop = floor + 3.2 * k;
  // dầm gỗ ấm đỉnh tường (mái mờ khi ở trong vẫn thấy khung): hai dầm ngang + hai dầm dọc sát tường bên (đèn treo từ đây)
  const beamX = xi - 1.2;
  for (const z of [zi + 0.6, zFront - 0.6]) g.add(box(2 * xi, 0.26, 0.24, '#9a6a44', 0, wallTop - 0.13, z));
  for (const x of [-beamX, beamX]) g.add(box(0.22, 0.24, zFront - zi, '#9a6a44', x, wallTop - 0.38, (zi + zFront) / 2));
  const yTop = wallTop - 0.5;
  for (const x of [-beamX, beamX]) for (const z of [rows[0] + 0.8, rows[rows.length - 1] - 0.8]) hangingLantern(g, lights, x, yTop, z, top, style, 0.08, 2.4, 0.85);
  // kệ sách tường phải, tranh hai vách, chậu cây góc trước, đèn giấy góc sau – phải
  const shelfLen = Math.min(3, b.d - 4.5);
  shelf(g, shelfLen, xi - 0.225, 0.6, -Math.PI / 2, floor, 11);
  boxes.push({ x: xi - 0.225, z: 0.6, w: 0.45, d: shelfLen });
  painting(g, 'x', -xi, floor + 2.7, zFront - 0.9, 0.85, 1.8, 'cuon', 0);
  painting(g, '-x', xi, floor + 2.7, zFront - 0.9, 0.85, 1.8, 'cuon', 2);
  painting(g, 'x', -xi, floor + 3.2, -1.6, 0.9, 1.2, 'khung', 3);
  painting(g, 'z', board.w / 2 + 2.6, floor + 3.0, zi, 0.8, 1.7, 'cuon', 1); // cuộn mai vách sau, phải bảng
  boxes.push(scrollRack(g, xi - 0.25, -2.0, top, 1.3, false)); // giá cuộn sát tường phải, sau dãy án
  for (const s of [-1, 1]) boxes.push(pottedPlant(g, s * (xi - 0.5), zFront - 0.5, top, 1.4));
  standingLamp(g, lights, xi - 0.5, top, zi + 0.6, 2.2);
  boxes.push({ x: xi - 0.5, z: zi + 0.6, w: 0.5, d: 0.5 });
  roomWash(lights, 0, 0, top, 2 * xi, zFront - zi, 0.35, 3.2 * k - 0.1, ['sau', 'trai', 'phai', 'truoc'], false);
  return { boxes, lights };
}
