/**
 * Học Đường (`hoc-duong`, V-206 phần B — concept `design/concept/lop-hoc/a-giang-duong-tua-vach.png`, nội thất `trong-lop.png`):
 * giảng đường một tầng vào được — nền đá trắng + bậc + lan can, cột son, cửa bức bàn, mái yết sơn ngói xám, hoành phi tên
 * (`giangDuong` ở `dien.ts`). Trong: nội thất lớp học (`noi_that.ts` `lop-hoc`: bảng đen trống, bục giảng, ba hàng án thấp + đệm
 * đỏ) + vách sau đá có thác nhỏ ở góc trái, kệ sát tường trái. Mái + mặt trước mờ khi đứng trong (R-HUD-2), va chạm theo phần
 * (R-VA-3). Khối tạm — sau thay hình ngoài bằng model Tripo (`buildings[].model`, `scene/hocDuongModel.ts`).
 */
import * as THREE from 'three';
import type { BuildingSpec } from '../spec';
import { hk, STEP_DEPTH, stepCount, type Style } from './chi_tiet';
import { columnXs, giangDuong, hallFloor } from './dien';
import { box, column } from './hinh';
import { addInterior, shelf, type LocalBox } from './noi_that';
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

/** Chỗ thầy đứng trên bục, cạnh bảng (toạ độ nhà) — khớp `noi_that.ts` `lopHoc`; đặt NPC Mặc Ông theo đây (R-LOP-1). */
export function teacherSpot(b: Pick<BuildingSpec, 'w' | 'd'>, style: Style): { x: number; z: number; y: number } {
  const zi = -(b.d - 0.8) / 2 + 0.25;
  return { x: -(4 * hk(style)) / 2 - 0.6, z: zi + 0.7, y: hallFloor(style) + 0.2 };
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

export function hocDuong(g: THREE.Group, b: BuildingSpec, style: Style, fade: THREE.Group): Shell {
  const k = hk(style);
  fade.name = HOC_DUONG_OUTER;
  giangDuong(g, b, style, { roof: fade, front: fade });
  const floor = hallFloor(style);
  const furnished = addInterior(g, b, style, 'lop-hoc', floor, '');
  const rock = rockCorner(g, b, floor, k);
  // kệ sát tường trái (kệ cuộn / sách)
  const xi = (b.w - 0.8) / 2 - 0.25;
  const shelfLen = Math.min(3, b.d - 4.5);
  shelf(g, shelfLen, -xi + 0.225, 0.6, Math.PI / 2, floor, 5);

  const pw = b.w + 2;
  const pd = b.d + 2;
  const iw = b.w - 0.8;
  const id = b.d - 0.8;
  const boxes: LocalBox[] = [
    // lan can quanh nền, chừa khe trước cho bậc
    { x: 0, z: -pd / 2 + 0.15, w: pw, d: 0.3 },
    { x: -pw / 2 + 0.15, z: 0, w: 0.3, d: pd },
    { x: pw / 2 - 0.15, z: 0, w: 0.3, d: pd },
    ...[-1, 1].map((s) => ({ x: (s * (pw / 2 + RAIL_GAP / 2)) / 2, z: pd / 2 - 0.15, w: pw / 2 - RAIL_GAP / 2, d: 0.3 })),
    // tường sau, hai tường bên, tường trước hai bên cửa — che tầm nhìn camera (R-DIEU-4)
    { x: 0, z: -id / 2 + 0.125, w: iw, d: 0.3, h: Infinity },
    { x: -iw / 2 + 0.125, z: 0, w: 0.3, d: id, h: Infinity },
    { x: iw / 2 - 0.125, z: 0, w: 0.3, d: id, h: Infinity },
    ...[-1, 1].map((s) => ({ x: (s * (iw / 2 + DOOR / 2)) / 2, z: id / 2, w: iw / 2 - DOOR / 2, d: 0.3, h: Infinity })),
    ...furnished.boxes,
    rock,
    { x: -xi + 0.225, z: 0.6, w: 0.45, d: shelfLen },
  ];
  const t = teacherSpot(b, style);
  const run = stepCount(style) * STEP_DEPTH;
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
  };
}
