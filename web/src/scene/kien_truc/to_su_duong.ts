/**
 * Tổ Sư Đường (`to-su-duong`, V-255 — concept `design/concept/hoc-duong-moi/to-su-trong.png`): nhà trên đài sau Truyền Tống Đài
 * (Học Đường cũ), ngoài y như giảng đường (`giangDuong`, model `giang-duong` thay hình ngoài — `hocDuongModel.ts`). Trong: sàn đá,
 * vách đá rêu sau lưng, bục đá + tượng tổ sư ngồi (khối, màu trầm), hai hàng bài vị gỗ trống, rèm lụa vàng hai bên, hoành phi
 * "Tổ Sư Đường" + đôi câu đối trống (chữ Việt / trống — R-HUD-4), bàn thờ sơn đỏ (lư đồng, đôi nến, đĩa quả), đôi đèn đá, chiếu
 * cói + bồ đoàn ngồi được (R-VA-3). Chỉ ngắm: không NPC, không học. Va chạm: tường / lan can như Học Đường (`hallShell`), vách đá,
 * bục, bàn thờ, đèn đá.
 * - `closed` (ở trấn — V-257): chỉ vỏ ngoài, cửa gian giữa đóng (chặn), không nội thất; hiên nới (`porch`) có vòng sáng sang cảnh
 *   riêng `design/scene/to-su-duong.json` (R-HANH-4), nơi nhà dựng đủ nội thất (không `closed`; cửa giữa vẫn đóng — ra bằng
 *   vòng sáng sát cửa phía trong).
 */
import * as THREE from 'three';
import type { BuildingSpec } from '../spec';
import { lambert, lampMaterial } from '../materials';
import { addSign, hk, type Style } from './chi_tiet';
import { giangDuong, hallFloor } from './dien';
import { box, column } from './hinh';
import { HOC_DUONG_OUTER, hallShell } from './hoc_duong';
import type { LocalBox } from './noi_that';
import type { Shell } from './vao_trong';

const ROCK = ['#6f6a61', '#7d786e', '#5f5b53', '#77736a'];
const MOSS = '#5d7a3e';
const STONE_FLOOR = '#9c978c';
const PLINTH = '#8f8a80';
const ROBE = '#7d8a86';
const ROBE_IN = '#a08c6a';
const SKIN = '#c4ad8a';
const HAT = '#857d6b';
const BEARD = '#d9d4c7';
const LACQUER = '#8e2a22';
const TABLET = '#8a5a3c';
const CURTAIN = '#d8b458';
const COUPLET = '#7a5236';
const CANDLE = '#b8322a';
const FLAME = '#ffd27a';
const PEACH = '#e79a8a';
const MAT = '#c2a46a';
const CUSHION = '#b8955a';

/** Vách đá rêu kín tường sau (trong phòng). Trả về hộp va chạm. */
function rockBack(g: THREE.Group, xi: number, zi: number, floor: number): LocalBox {
  const w = 2 * xi;
  const lumps: [number, number, number, number][] = [
    [0, 0.22, 3.6, 0.7],
    [0.18, 0.2, 4.6, 0.55],
    [0.36, 0.28, 5, 0.5],
    [0.6, 0.22, 4.4, 0.6],
    [0.8, 0.2, 3.4, 0.75],
  ];
  lumps.forEach(([fx, fw, h, dd], i) => {
    const m = box(w * fw + 0.3, h, dd, ROCK[i % ROCK.length], -xi + w * fx + (w * fw) / 2, floor + h / 2, zi + dd / 2);
    m.rotation.y = (i % 2 ? 1 : -1) * 0.05;
    g.add(m);
  });
  for (const [fx, y] of [[0.2, 2.6], [0.72, 3.1], [0.45, 4.2]] as const) g.add(box(w * 0.12, 0.08, 0.3, MOSS, -xi + w * fx, floor + y, zi + 0.72));
  return { x: 0, z: zi + 0.4, w, d: 0.8 };
}

/** Tượng tổ sư ngồi xếp bằng trên bục (mặt nhìn +z), đáy ở `y`, tâm (0, z), cỡ `s`. */
function statue(g: THREE.Group, y: number, z: number, s: number): void {
  const t = new THREE.Group();
  t.position.set(0, y, z);
  t.scale.setScalar(s);
  t.add(box(1.5, 0.45, 1, ROBE, 0, 0.225, 0)); // vạt áo + chân xếp bằng
  t.add(column(0.42, 0.95, ROBE, 0, 0.4, -0.08, 10)); // thân áo rộng
  t.add(box(0.36, 0.7, 0.06, ROBE_IN, 0, 0.95, 0.32)); // vạt áo trong
  for (const k of [-1, 1]) t.add(box(0.32, 0.55, 0.5, ROBE, k * 0.42, 0.85, 0.12)); // tay áo
  t.add(box(0.36, 0.16, 0.22, SKIN, 0, 0.66, 0.36)); // hai tay chắp
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 10, 8), lambert(SKIN)); // đầu
  head.position.set(0, 1.56, -0.02);
  t.add(head);
  t.add(box(0.4, 0.22, 0.4, HAT, 0, 1.86, -0.06)); // mũ nho
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.45, 6), lambert(BEARD));
  beard.rotation.x = Math.PI;
  beard.position.set(0, 1.25, 0.2);
  t.add(beard);
  g.add(t);
}

/** Bàn thờ sơn đỏ dài: mặt, bốn chân, hai đầu cong; lư đồng, đôi nến (sáng ban đêm), đĩa quả. Tâm (0, z). */
function altar(g: THREE.Group, floor: number, z: number, style: Style): LocalBox {
  const W = 3.6;
  const D = 0.8;
  const H = 1;
  g.add(box(W, 0.1, D, LACQUER, 0, floor + H - 0.05, z));
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) g.add(box(0.1, H - 0.1, 0.1, LACQUER, sx * (W / 2 - 0.15), floor + (H - 0.1) / 2, z + sz * (D / 2 - 0.1)));
    const end = box(0.14, 0.12, D, LACQUER, sx * (W / 2 - 0.05), floor + H + 0.05, z);
    end.rotation.z = sx * 0.35;
    g.add(end);
  }
  const top = floor + H;
  g.add(column(0.22, 0.24, style.bronze, 0, top, z, 10)); // lư đồng
  for (const dx of [-0.06, 0, 0.06]) g.add(box(0.015, 0.5, 0.015, '#7a5a3a', dx, top + 0.45, z));
  for (const sx of [-1, 1]) {
    g.add(column(0.05, 0.36, CANDLE, sx * 0.75, top, z - 0.15));
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.1, 5), lampMaterial(FLAME));
    flame.position.set(sx * 0.75, top + 0.42, z - 0.15);
    g.add(flame);
    g.add(column(0.2, 0.04, style.bronze, sx * 1.25, top, z)); // đĩa
    for (const [dx, dz] of [[-0.07, 0], [0.07, 0.02], [0, -0.07]] as const) g.add(column(0.07, 0.13, PEACH, sx * 1.25 + dx, top + 0.04, z + dz, 6));
  }
  return { x: 0, z, w: W, d: D };
}

/** Đèn đá: đế, thân, hộp đèn (sáng ban đêm), mái chóp. Chân ở (x, z). */
function stoneLantern(g: THREE.Group, x: number, z: number, floor: number, style: Style): void {
  g.add(box(0.6, 0.2, 0.6, style.stone, x, floor + 0.1, z));
  g.add(box(0.26, 0.9, 0.26, style.stone, x, floor + 0.65, z));
  g.add(box(0.46, 0.4, 0.46, style.stone, x, floor + 1.3, z));
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.36, 4), lambert(style.stone));
  cap.rotation.y = Math.PI / 4;
  cap.position.set(x, floor + 1.68, z);
  g.add(cap);
  const glow = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.2, 0.49), lampMaterial(FLAME));
  glow.position.set(x, floor + 1.3, z);
  g.add(glow);
}

export function toSuDuong(g: THREE.Group, b: BuildingSpec, style: Style, fade: THREE.Group): Shell {
  const k = hk(style);
  fade.name = HOC_DUONG_OUTER; // model `giang-duong` thay hình ngoài như Học Đường cũ (`hocDuongModel.ts`)
  // cửa gian giữa luôn đóng (V-257): ở trấn chặn lối vào; trong cảnh riêng chặn lối ra (ra bằng vòng sáng sát cửa — R-HANH-4)
  const shut = { ...b, closed: true };
  giangDuong(g, shut, style, { roof: fade, front: fade });
  const base = hallShell(shut, style);
  if (b.closed) return { ...base, seats: [] }; // ở trấn: vỏ kín, nội thất ở cảnh riêng (V-257)
  // cảnh riêng (V-257): khung phòng nhìn từ trên (camera khoá — như gian trong V-71) → bỏ hẳn mái + mặt trước, không để mờ che phòng
  fade.visible = false;
  const floor = hallFloor(style);
  const zi = -(b.d - 0.8) / 2 + 0.25;
  const xi = (b.w - 0.8) / 2 - 0.25;
  const colH = 3.2 * k;
  g.add(box(2 * xi, 0.03, b.d - 1.3, STONE_FLOOR, 0, floor + 0.065, 0));
  const boxes: LocalBox[] = [rockBack(g, xi, zi, floor)];

  // bục đá + tượng + bài vị
  const pz = zi + 0.8 + 0.75;
  g.add(box(4.6, 0.9, 1.5, PLINTH, 0, floor + 0.45, pz));
  boxes.push({ x: 0, z: pz, w: 4.6, d: 1.5 });
  g.add(box(1.6, 0.18, 1.1, style.timber, 0, floor + 0.99, pz - 0.05));
  statue(g, floor + 1.08, pz - 0.05, 1.35);
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = sx * (1.15 + i * 0.25);
      g.add(box(0.2, 0.55, 0.07, TABLET, x, floor + 0.9 + 0.3, pz + 0.35));
      g.add(box(0.24, 0.06, 0.14, style.timber, x, floor + 0.93, pz + 0.35));
    }
    // rèm lụa vàng buộc hai bên bục, câu đối trống trên cột trong
    g.add(box(0.9, colH - 0.8, 0.06, CURTAIN, sx * 2.75, floor + (colH - 0.8) / 2 + 0.6, zi + 1));
    g.add(box(0.45, 2.6, 0.06, COUPLET, sx * 3.6, floor + 2.9, zi + 1.1));
  }
  addSign(g, b.title, floor + colH - 0.7, zi + 1.05, 0.9, style);

  // bàn thờ trước bục, đôi đèn đá hai bên
  boxes.push(altar(g, floor, pz + 0.75 + 0.7, style));
  const lz = pz + 1.4;
  const lx = 3.4;
  for (const sx of [-1, 1]) stoneLantern(g, sx * lx, lz, floor, style);

  // chiếu cói + bồ đoàn trước bàn thờ (ngồi được — nhìn vào bàn thờ)
  const sz = pz + 0.75 + 0.7 + 1.5;
  g.add(box(2.6, 0.02, 1.6, MAT, 0, floor + 0.09, sz));
  g.add(column(0.32, 0.16, CUSHION, 0, floor + 0.08, sz, 10));

  return {
    boxes: [...base.boxes, ...boxes],
    circles: [...base.circles, ...[-1, 1].map((sx) => ({ x: sx * lx, z: lz, r: 0.35 }))],
    pads: base.pads,
    floor: base.floor,
    seats: [{ x: 0, z: sz, y: floor, rotY: Math.PI }],
  };
}
