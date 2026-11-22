/**
 * Sân trong Học Đường (V-255 — concept `design/concept/hoc-duong-moi/a-ngoai.png`, kiểu thư viện sân trong): trước nền gian giảng
 * (toạ độ nhà, phía +z), bề ngang = nền nhà. Tường vôi thấp có chân đá + mái ngói chụp hai bên và mặt cổng; cổng giữa mái cong nhỏ,
 * hai cột son, hai cánh cửa gỗ mở vào trong, hoành phi tên nhà (chữ Việt — R-HUD-4) + đôi đèn lồng; hai hành lang mái đơn dựa tường
 * bên, hàng cột son phía sân, cuộn treo trống trên tường; lối đá từ cổng tới chân bậc; ô cửa sổ song gỗ mặt ngoài tường.
 * Chậu sen, cây mai trong sân là vật / cây của đặc tả cảnh (`props`, `trees.yard`). Va chạm: tường (cao `wallH`, che camera —
 * R-DIEU-4), cột cổng, cột hành lang; khe cổng mở (R-VA-3).
 */
import * as THREE from 'three';
import type { BuildingSpec, CourtSpec } from '../spec';
import { addLanterns, addSign, STEP_DEPTH, stepCount, type Style } from './chi_tiet';
import { box, column, prism } from './hinh';
import { gableRoof, roofMat } from './mai';
import type { LocalBox } from './noi_that';

/** Dày tường sân; chân đá cao; giấy cuộn treo; lõi cửa sổ song. */
const T = 0.3;
const FOOT = 0.45;
const SCROLL = '#efe6cf';
const LATTICE = '#c9b48a';

export interface CourtParts {
  boxes: LocalBox[];
  circles: { x: number; z: number; r: number }[];
}

/** Mái ngói chụp đầu tường dài `len` theo x (nhóm đã xoay theo hướng tường), đỉnh tường ở `y`. */
function wallCap(g: THREE.Group, len: number, y: number, roof: string, ridge: string): void {
  const cap = new THREE.Mesh(prism(len + 0.2, T + 0.55, 0.32), roofMat(roof));
  cap.position.y = y;
  g.add(cap);
  g.add(box(len + 0.3, 0.12, 0.16, ridge, 0, y + 0.32, 0));
}

/** Một đoạn tường vôi dọc trục x của nhóm: thân vôi, chân đá, mái chụp. */
function wallRun(g: THREE.Group, len: number, h: number, b: BuildingSpec, style: Style): void {
  g.add(box(len, h - FOOT, T, style.wall, 0, FOOT + (h - FOOT) / 2, 0));
  g.add(box(len, FOOT, T + 0.08, style.base, 0, FOOT / 2, 0));
  wallCap(g, len, h, b.roofColor, style.ridge);
}

/** Ô cửa sổ song gỗ trên mặt tường (nhóm tường, mặt ngoài +z `side`). */
function lattice(g: THREE.Group, x: number, y: number, side: number, style: Style): void {
  g.add(box(0.95, 0.95, 0.06, style.timber, x, y, side * (T / 2 + 0.02)));
  g.add(box(0.7, 0.7, 0.07, LATTICE, x, y, side * (T / 2 + 0.03)));
}

export function sanTrong(g: THREE.Group, b: BuildingSpec, style: Style, c: CourtSpec): CourtParts {
  const hw = b.w / 2 + 1;
  const z0 = b.d / 2 + 1; // mép trước nền gian giảng
  const z1 = z0 + c.d; // mặt ngoài tường cổng
  const zg = z1 - T / 2;
  const pillar = b.pillarColor ?? style.pillar;
  const boxes: LocalBox[] = [];
  const circles: CourtParts['circles'] = [];

  // hai tường bên: chạy từ mép nền tới tường cổng
  for (const s of [-1, 1]) {
    const run = new THREE.Group();
    run.position.set(s * (hw - T / 2), 0, (z0 + z1) / 2);
    run.rotation.y = Math.PI / 2;
    wallRun(run, c.d, c.wallH, b, style);
    lattice(run, 0, c.wallH * 0.55, s, style); // nhóm xoay 90°: +z của nhóm = +x của nhà
    g.add(run);
    boxes.push({ x: s * (hw - T / 2), z: (z0 + z1) / 2, w: T, d: c.d, h: c.wallH });
  }

  // tường cổng hai bên lòng cổng
  const post = c.gate / 2 + 0.12; // tâm cột cổng
  const seg = hw - post;
  for (const s of [-1, 1]) {
    const run = new THREE.Group();
    run.position.set(s * (post + seg / 2), 0, zg);
    wallRun(run, seg, c.wallH, b, style);
    lattice(run, 0, c.wallH * 0.55, 1, style);
    g.add(run);
    boxes.push({ x: s * (post + seg / 2), z: zg, w: seg, d: T, h: c.wallH });
  }

  // cổng: hai cột son, xà, mái cong nhỏ, hoành phi, cánh cửa mở vào, đèn lồng
  const gh = c.wallH + 0.9;
  for (const s of [-1, 1]) {
    g.add(column(0.17, gh, pillar, s * post, 0, zg));
    circles.push({ x: s * post, z: zg, r: 0.2 });
    // cánh cửa gỗ mở áp vào mặt trong tường cổng
    g.add(box(c.gate / 2 - 0.05, gh - 0.75, 0.08, style.timber, s * (post + c.gate / 4 + 0.1), (gh - 0.75) / 2 + 0.05, z1 - T - 0.06));
  }
  g.add(box(c.gate + 0.7, 0.24, 0.36, style.timber, 0, gh - 0.12, zg));
  const roof = new THREE.Group();
  roof.position.set(0, 0, zg);
  gableRoof(roof, { y: gh, w: c.gate + 0.9, d: T + 0.9, over: 0.35, h: 0.85, color: b.roofColor, ridgeColor: style.ridge });
  addSign(roof, b.title, gh - 0.62, T / 2 + 0.05, 0.42, style);
  addLanterns(roof, [[-(post + 0.55), gh - 0.55, T / 2 + 0.35], [post + 0.55, gh - 0.55, T / 2 + 0.35]], style);
  g.add(roof);

  // hành lang hai bên: mái đơn dốc từ tường vào sân, hàng cột son, xà dọc, nền đá thấp, cuộn treo trống trên tường
  if (c.corridor > 0) {
    const za = z0 + 0.15;
    const zb = z1 - T - 0.1;
    const len = zb - za;
    const ch = c.wallH + 0.1; // cao cột phía sân
    const hi = c.wallH + 0.55; // mép mái phía tường
    const n = Math.max(1, Math.round(len / 2.2));
    for (const s of [-1, 1]) {
      const cx = s * (hw - T - c.corridor);
      for (let i = 0; i <= n; i++) {
        const z = za + 0.25 + (i * (len - 0.5)) / n;
        g.add(column(0.13, ch, pillar, cx, 0, z));
        circles.push({ x: cx, z, r: 0.16 });
      }
      g.add(box(0.16, 0.18, len, style.timber, cx, ch, za + len / 2));
      const span = c.corridor + 0.5;
      const tilt = Math.atan2(hi - ch, c.corridor);
      const lean = new THREE.Mesh(new THREE.BoxGeometry(span / Math.cos(tilt), 0.12, len + 0.3), roofMat(b.roofColor));
      lean.position.set(s * (hw - T - c.corridor / 2 + 0.05), (hi + ch) / 2 + 0.1, za + len / 2);
      lean.rotation.z = s * tilt;
      g.add(lean);
      g.add(box(c.corridor, 0.04, len, style.base, s * (hw - T - c.corridor / 2), 0.02, za + len / 2));
      for (const f of [0.3, 0.7]) g.add(box(0.04, 0.85, 0.45, SCROLL, s * (hw - T - 0.03), 1.45, za + len * f));
    }
  }

  // lối đá từ cổng tới chân bậc gian giảng
  const stepEnd = z0 + stepCount(style) * STEP_DEPTH;
  if (z1 - T > stepEnd) g.add(box(c.gate, 0.03, z1 - T - stepEnd, style.path, 0, 0.015, (stepEnd + z1 - T) / 2));
  return { boxes, circles };
}
