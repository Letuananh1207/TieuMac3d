import * as THREE from 'three';
import type { Colliders } from '../collision/colliders';
import type { Pad } from '../collision/ground';
import { addSign, type Style } from './kien_truc/chi_tiet';
import { dien, giangDuong } from './kien_truc/dien';
import { BENCH_H, BENCH_RAIL_H, dinh, dinhBaseH, dinhBenches, dinhPillars, dinhSteps } from './kien_truc/dinh';
import { nhaNho, thap } from './kien_truc/nha_thap';
import { nhaTranh } from './kien_truc/nha_tranh';
import { thuyTa } from './kien_truc/thuy_ta';
import type { Seat } from './seat';
import type { BuildingSpec } from './spec';
import { signMesh } from './signAtlas';
import { drawSign } from './textures';
import { TA_RAIL_H, taLayout, taSeats, taWorld, taWorldBox } from './thuyTaLayout';

export { addSign, type Style };

const KINDS = { 'giang-duong': giangDuong, dien, thap, 'nha-nho': nhaNho, dinh, 'nha-tranh': nhaTranh, 'thuy-ta': thuyTa } as const;

/** Nền nhà mỗi kiểu rộng hơn thân bao nhiêu (tổng hai bên) — cũng là hộp va chạm. */
const FOOTPRINT_EXTRA = { 'giang-duong': 2, dien: 3, 'nha-nho': 0.8, 'nha-tranh': 0.6 } as const;

/** Vật cản tròn dọc một ghế tựa đình (m): bán kính, lệch ra ngoài so với tâm ghế — đứng dậy thì bị đẩy vào trong đình. */
const BENCH_HIT = { r: 0.28, out: 0.12 };

/**
 * Dựng một nhà theo `kind` (mặc định giảng đường), phong cách Trung Hoa (`kien_truc/`).
 * Va chạm = nền nhà; tháp = vật cản tròn bao chân tháp.
 */
/** Chỗ ngồi + mặt đi được của một nhà không vào được (đình: nền đá + ghế tựa); nhà kín: rỗng. */
export interface BuildingExtras {
  seats: Seat[];
  pads: Pad[];
  /** thuỷ tạ (V-317): vùng mặt ao không còn chặn (dưới sàn chìa + khe bậc) — `addWater` bỏ khỏi hộp va chạm ao */
  cuts?: WaterCut[];
  /** thuỷ tạ: chỗ cho cá ăn (R-AO-1) */
  feeds?: FeedSpot[];
  /** mỗi khung theo vị trí camera (thuỷ tạ: ẩn mái khi camera lọt vào lòng mái — góc ngồi ghế R-DIEU-7 — hoặc khi nhân vật đứng dưới
   *  mái mà camera ở trên mép mái nhìn xuống — nhà búp bê V-334, R-HUD-2) */
  update?(eye: { x: number; y: number; z: number }, player?: { x: number; z: number }): void;
}

/** Hộp thẳng trục trên mặt ao không chặn (toạ độ cảnh). */
export interface WaterCut {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/** Chỗ cho cá ăn (R-AO-1): chỗ đứng (bậc trên khe), hướng nhìn ra ao, chỗ mồi rơi trên mặt nước — toạ độ cảnh. */
export interface FeedSpot {
  x: number;
  y: number;
  z: number;
  rotY: number;
  lure: { x: number; z: number };
}

/** `y0` = độ cao nền (bục khu khi có địa hình; cảnh phẳng = 0). */
export function addBuilding(scene: THREE.Scene, colliders: Colliders, b: BuildingSpec, style: Style, y0 = 0): BuildingExtras {
  // kiểu nhà vào được (trà lâu, hí đài…) dựng ở `rooms.ts` `addWalkIn` — tới đây thì coi như giảng đường kín
  const kind = b.kind && b.kind in KINDS ? (b.kind as keyof typeof KINDS) : 'giang-duong';
  const rot = b.rotY ?? 0;
  const g = new THREE.Group();
  g.position.set(b.x, y0, b.z);
  g.rotation.y = (rot * Math.PI) / 180;
  KINDS[kind](g, b, style);
  if (b.notice) {
    const notice = b.notice;
    const n = signMesh(1.5, 0.75, 512, 256, (c, w, h) => drawSign(c, w, h, notice[0], notice[1], { paper: true }));
    n.position.set(-b.w / 2 + 1.4, 1.9, b.d / 2 - 0.1);
    n.rotation.y = 0.15;
    g.add(n);
  }
  scene.add(g);
  if (kind === 'dinh') return { seats: dinhSeatsAndHits(colliders, b, y0), pads: dinhPads(b, y0) };
  if (kind === 'thuy-ta') {
    const extra = thuyTaExtras(colliders, b, y0);
    const roof = g.userData.taRoof as THREE.Object3D | undefined;
    if (!roof) return extra;
    const L = taLayout(b);
    const e = taWorldBox(b, { minX: -L.ta.bodyW / 2 - 0.9, maxX: L.ta.bodyW / 2 + 0.9, minZ: L.zB - 0.9, maxZ: L.zF + 0.9 });
    const [lo, hi] = [y0 + L.h + L.colH - 0.4, y0 + L.h + L.colH + L.ta.roofH + 0.6];
    const inBox = (p: { x: number; z: number }): boolean => p.x > e.minX && p.x < e.maxX && p.z > e.minZ && p.z < e.maxZ;
    return {
      ...extra,
      update: (eye, player) => void (roof.visible = !((inBox(eye) && eye.y > lo && eye.y < hi) || (!!player && inBox(player) && eye.y > lo))),
    };
  }
  if (kind === 'thap') {
    colliders.addCircle(b.x, b.z, Math.min(b.w, b.d) / 2 + 1);
    return { seats: [], pads: [] };
  }
  const extra = FOOTPRINT_EXTRA[kind];
  const [w, d] = [b.w + extra, b.d + extra];
  // quay 90 / 270 thì hộp va chạm đổi rộng ↔ sâu
  // nhà cao hơn tầm camera → luôn che tầm nhìn (R-DIEU-4)
  if (rot % 180 !== 0) colliders.add(b.x, b.z, d, w, Infinity);
  else colliders.add(b.x, b.z, w, d, Infinity);
  return { seats: [], pads: [] };
}

/** Nền đá đình: tấm tròn đi được cao bệ (`dinhBaseH` — đứng trên nền, không lún chân) — nội tiếp đường kính min(w, d). */
export function dinhPad(b: BuildingSpec, y0 = 0): Pad {
  const r = Math.min(b.w, b.d) / 2;
  return { minX: b.x - r, maxX: b.x + r, minZ: b.z - r, maxZ: b.z + r, y: y0 + dinhBaseH(b), round: true };
}

/**
 * Tấm đi được của đình: nền như cũ; bệ cao có bậc (`dinhSteps`, V-297) → mặt bệ vuông khít hình + một tấm mỗi bậc.
 * Toạ độ cảnh (xoay theo `rotY`, bội 90° nên hộp vẫn thẳng trục).
 */
export function dinhPads(b: BuildingSpec, y0 = 0): Pad[] {
  const { half, steps } = dinhSteps(b);
  if (!steps.length) return [dinhPad(b, y0)];
  const a = ((b.rotY ?? 0) * Math.PI) / 180;
  const box = (cx: number, cz: number, hx: number, hz: number, y: number): Pad => {
    const xs: number[] = [];
    const zs: number[] = [];
    for (const [x, z] of [[cx - hx, cz - hz], [cx + hx, cz + hz]]) {
      xs.push(b.x + x * Math.cos(a) + z * Math.sin(a));
      zs.push(b.z - x * Math.sin(a) + z * Math.cos(a));
    }
    return { minX: Math.min(...xs), maxX: Math.max(...xs), minZ: Math.min(...zs), maxZ: Math.max(...zs), y };
  };
  return [box(0, 0, half, half, y0 + dinhBaseH(b)), ...steps.map((s) => box(s.x, s.z, s.w / 2, s.d / 2, y0 + s.h))];
}

/**
 * Đình không tường: chỉ chân cột chặn, đi vào được. Ghế tựa (`benches`): vật cản tròn dọc ghế (không đi xuyên ghế) +
 * một chỗ ngồi giữa mỗi ghế, nhìn ra ngoài, tay đặt lên lan can tựa (R-NGOI-1). Toạ độ cảnh.
 */
export function dinhSeatsAndHits(colliders: Colliders, b: BuildingSpec, y0 = 0): Seat[] {
  const a = ((b.rotY ?? 0) * Math.PI) / 180;
  const toWorld = (x: number, z: number): [number, number] => [b.x + x * Math.cos(a) + z * Math.sin(a), b.z - x * Math.sin(a) + z * Math.cos(a)];
  for (const p of dinhPillars(b)) colliders.addCircle(...toWorld(p.x, p.z), p.r + 0.05);
  if (!b.benches) return [];
  const seats: Seat[] = [];
  for (const s of dinhBenches(b)) {
    const [ox, oz] = [Math.sin(s.rotY), Math.cos(s.rotY)];
    const [tx, tz] = [oz, -ox]; // dọc ghế
    for (const t of [-0.32, 0, 0.32]) {
      colliders.addCircle(...toWorld(s.x + ox * BENCH_HIT.out + tx * t * s.len, s.z + oz * BENCH_HIT.out + tz * t * s.len), BENCH_HIT.r);
    }
    const [x, z] = toWorld(s.x, s.z);
    seats.push({ x, z, y: y0 + dinhBaseH(b) + BENCH_H, rotY: s.rotY + a, hold: 'lan-can', rail: { d: s.railX * ox + s.railZ * oz - (s.x * ox + s.z * oz), h: BENCH_RAIL_H } });
  }
  return seats;
}

/** Vật cản tròn dọc ghế mỹ nhân kháo (m): bán kính, lệch ra ngoài so với tâm ghế, cách nhau. */
const TA_HIT = { r: 0.26, out: 0.14, step: 0.45 };

/**
 * Thuỷ tạ (V-317): va chạm cột, vách sau, án, ghế (dãy vòng dọc ghế — không bước qua ghế ra nước); tấm đi được: sàn + bậc khe + bậc
 * hai đầu; chỗ ngồi 6 ghế mỹ nhân kháo (ghế lan can, tay trên tựa) + đệm cói sau án (xếp bằng — R-NGOI-1); vùng ao không chặn dưới
 * sàn chìa; chỗ cho cá ăn (R-AO-1). Toạ độ cảnh.
 */
export function thuyTaExtras(colliders: Colliders, b: BuildingSpec, y0 = 0): BuildingExtras {
  const L = taLayout(b);
  const a = ((b.rotY ?? 0) * Math.PI) / 180;
  const W = (x: number, z: number): [number, number] => taWorld(b, x, z);
  const boxOf = (r: { minX: number; maxX: number; minZ: number; maxZ: number }, h = 0): void => {
    const w = taWorldBox(b, r);
    colliders.add((w.minX + w.maxX) / 2, (w.minZ + w.maxZ) / 2, w.maxX - w.minX, w.maxZ - w.minZ, h);
  };
  for (const p of L.pillars) colliders.addCircle(...W(p.x, p.z), p.r + 0.05);
  boxOf({ minX: -L.wall.w / 2, maxX: L.wall.w / 2, minZ: L.wall.z - 0.12, maxZ: L.wall.z + 0.12 }, L.colH);
  const D = L.desk;
  boxOf({ minX: D.x - D.w / 2, maxX: D.x + D.w / 2, minZ: D.z - D.d / 2, maxZ: D.z + D.d / 2 });
  for (const g of L.benches) {
    const [ox, oz] = [Math.sin(g.rotY), Math.cos(g.rotY)];
    const [tx, tz] = [oz, -ox];
    const n = Math.max(1, Math.round(g.len / TA_HIT.step));
    for (let i = 0; i <= n; i++) {
      const t = -g.len / 2 + (i * g.len) / n;
      colliders.addCircle(...W(g.x + ox * TA_HIT.out + tx * t, g.z + oz * TA_HIT.out + tz * t), TA_HIT.r);
    }
  }
  const top = y0 + L.h;
  const pads: Pad[] = [{ ...taWorldBox(b, { minX: -b.w / 2, maxX: b.w / 2, minZ: -b.d / 2, maxZ: L.front }), y: top }];
  for (const s of [...L.gapSteps, ...L.sideSteps]) pads.push({ ...taWorldBox(b, { minX: s.x - s.w / 2, maxX: s.x + s.w / 2, minZ: s.z - s.d / 2, maxZ: s.z + s.d / 2 }), y: y0 + s.h });
  const seats: Seat[] = taSeats(b).map((s) =>
    s.kind === 'ghe'
      ? { x: s.x, z: s.z, y: y0 + s.y, rotY: s.rotY, hold: 'lan-can', rail: { d: 0.24, h: TA_RAIL_H } }
      : { x: s.x, z: s.z, y: y0 + s.y, rotY: s.rotY, study: true },
  );
  const [fx, fz] = W(L.feed.x, L.feed.z);
  const [lx, lz] = W(L.lure.x, L.lure.z);
  return {
    seats,
    pads,
    cuts: L.cuts.map((c) => taWorldBox(b, c)),
    feeds: [{ x: fx, z: fz, y: y0 + L.feed.h, rotY: a, lure: { x: lx, z: lz } }],
  };
}
