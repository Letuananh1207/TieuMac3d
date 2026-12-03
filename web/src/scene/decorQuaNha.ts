/**
 * Đồ trong nhà đổi bằng điểm trò (R-DIEM-6, V-265 — concept `design/concept/qua-diem-tro/trong-nha.png`, thiết kế 2026-12-03.2): 8 món
 * khối đất sét low-poly. Toạ độ như `decorItems.ts`: tâm món (0, 0), chân y = 0, mặt trước nhìn +z. Viên ngọc của Đèn ngọc xà cừ
 * dùng `lampMaterial` (đêm sáng — 2 draw call); còn lại Lambert một màu, gộp theo đỉnh. Tranh hai lão đánh cờ dựng bằng khối dẹt (không
 * texture, không chữ).
 */
import * as THREE from 'three';
import { lambert, lampMaterial } from './materials';
import { ball, blob, cone, dome, fan, limb, v, type Colors } from './decorKhoi';
import { box, column } from './kien_truc/hinh';

const WOOD = '#3a2418';
const WOOD_MID = '#6b4a2e';
const WOOD_LIGHT = '#b98a5a';
const BOARD = '#d6aa6e';
const LINE = '#6b4a2e';
const PAPER = '#efe4c8';
const STRAW = '#d9bb7c';
const STRAW_DEEP = '#b8964f';
const BLACK = '#26262a';
const WHITE = '#f2f0ea';
const DRUM = '#c8432e';
const DRUM_HEAD = '#efe0c0';
const CRAB = '#d4553c';
const CELADON = '#7fc2b2';
const CELADON_DEEP = '#5fa595';
const WATER = '#6fb2bf';
const FISH = '#ef7a3a';
const PAD = '#6f9a55';
const CORAL = '#ef8577';
const SHELL = '#f5c6b0';
const ORB = '#e6dcf6';
const NACRE = '#b9a3d6';
const NACRE_PALE = '#d9cdea';
const PEARL = '#f7f3ee';
const QIN = '#5a2a22';
const STRING = '#e8dcc0';
const INK_GREEN = '#6f8a5e';
const INK_GREY = '#9aa3a0';
const ROBE_GREY = '#7d8584';
const ROBE_CREAM = '#e6dcc4';
const SKIN = '#e9c9a6';

/** Trống cua đỏ (Đưa cá về hang): kệ gỗ thấp, trống đỏ mặt da đinh vàng, 6 chân cua + 2 càng + mắt, đôi dùi gác trên mặt trống. */
function trongCua(g: THREE.Group, c: Colors): void {
  const gold = c.buildingStyle.gold;
  g.add(box(0.86, 0.05, 0.48, WOOD_LIGHT, 0, 0.355, 0));
  for (const s of [-1, 1]) g.add(box(0.05, 0.33, 0.46, WOOD_LIGHT, s * 0.405, 0.165, 0));
  g.add(box(0.76, 0.04, 0.44, WOOD_LIGHT, 0, 0.06, 0));
  const y0 = 0.4;
  g.add(column(0.2, 0.26, DRUM, 0, y0 + 0.02, 0, 10));
  g.add(column(0.205, 0.035, DRUM_HEAD, 0, y0 + 0.28, 0, 10));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.3;
    const stud = box(0.03, 0.03, 0.02, gold, Math.cos(a) * 0.2, y0 + 0.25, Math.sin(a) * 0.2);
    stud.rotation.y = Math.PI / 2 - a;
    g.add(stud);
  }
  for (const s of [-1, 1]) {
    for (const k of [-1, 0, 1]) {
      const z = k * 0.1;
      const knee = v(s * 0.3, y0 + 0.14, z * 1.3);
      limb(g, v(s * 0.17, y0 + 0.08, z), knee, 0.022, CRAB, 4);
      limb(g, knee, v(s * 0.36, y0 - 0.03, z * 1.5), 0.018, CRAB, 4);
    }
    limb(g, v(s * 0.16, y0 + 0.18, 0.1), v(s * 0.3, y0 + 0.3, 0.12), 0.025, CRAB, 5);
    blob(g, 0.07, [0.9, 1.1, 0.6], CRAB, s * 0.34, y0 + 0.38, 0.12, s);
    limb(g, v(s * 0.07, y0 + 0.24, 0.17), v(s * 0.08, y0 + 0.34, 0.2), 0.012, CRAB, 4);
    ball(g, 0.025, BLACK, s * 0.08, y0 + 0.36, 0.2, 5);
  }
  const top = y0 + 0.32;
  limb(g, v(-0.12, top, 0.05), v(0.16, top + 0.2, -0.05), 0.014, WOOD_MID, 5);
  limb(g, v(0.08, top, 0.08), v(-0.18, top + 0.16, -0.02), 0.014, WOOD_MID, 5);
}

/** Bể cá tròn (Đưa cá về hang): chân gỗ 4 chân + vành, chậu men lam ngọc phình bụng, miệng viền, mặt nước, 2 cá vàng, lá súng, cá vẽ bên. */
function beCaTron(g: THREE.Group): void {
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    g.add(box(0.06, 0.2, 0.06, WOOD_LIGHT, Math.cos(a) * 0.26, 0.1, Math.sin(a) * 0.26));
  }
  g.add(column(0.32, 0.06, WOOD_LIGHT, 0, 0.18, 0, 10));
  cone(g, 0.43, 0.26, 0.3, CELADON, 0, 0.24, 0, 12);
  cone(g, 0.38, 0.43, 0.2, CELADON, 0, 0.54, 0, 12);
  g.add(column(0.4, 0.04, CELADON_DEEP, 0, 0.73, 0, 12));
  g.add(column(0.36, 0.01, WATER, 0, 0.74, 0, 12));
  for (const [x, z, r] of [[-0.12, 0.05, 0.4], [0.1, -0.12, 2.2]] as const) blob(g, 0.045, [1.6, 0.5, 0.7], FISH, x, 0.76, z, r);
  g.add(column(0.07, 0.01, PAD, 0.15, 0.755, 0.12, 7));
  for (const [x, y, a] of [[-0.18, 0.46, 0.4], [0.17, 0.42, -0.3]] as const) {
    const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 0), lambert(FISH));
    f.scale.set(1.5, 0.7, 0.3);
    f.position.set(x, y, Math.sqrt(Math.max(0, 0.43 * 0.43 - x * x)) - 0.01);
    f.rotation.z = a;
    g.add(f);
  }
}

/** Đèn ngọc xà cừ (Xâu chuỗi ngọc): bàn nhỏ bốn chân, đế vỏ sò, khóm san hô hồng nâng viên ngọc ánh tím (sáng đêm). */
function denNgoc(g: THREE.Group): void {
  const top = 0.55;
  g.add(box(0.56, 0.05, 0.42, WOOD_LIGHT, 0, top - 0.025, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(box(0.05, top - 0.05, 0.05, WOOD_LIGHT, sx * 0.23, (top - 0.05) / 2, sz * 0.16));
  for (const sz of [-1, 1]) g.add(box(0.46, 0.03, 0.03, WOOD_LIGHT, 0, 0.14, sz * 0.16));
  const shell = fan(0.13, 0.08, SHELL, 7);
  shell.rotation.x = -Math.PI / 2;
  shell.position.set(0, top + 0.01, 0.07);
  g.add(shell);
  cone(g, 0.04, 0.07, 0.04, SHELL, 0, top, 0, 8);
  const base = v(0, top + 0.04, 0);
  for (const [dx, dz, dy] of [[-0.11, 0.02, 0.18], [0.12, -0.02, 0.2], [-0.04, -0.06, 0.24], [0.05, 0.06, 0.16]] as const) {
    const mid = v(dx * 0.4, top + 0.12, dz * 0.4);
    limb(g, base, mid, 0.025, CORAL, 5);
    limb(g, mid, v(dx, top + dy + 0.04, dz), 0.018, CORAL, 5);
  }
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), lampMaterial(ORB));
  orb.position.set(0, top + 0.31, 0);
  g.add(orb);
}

/** Rương xà cừ (Xâu chuỗi ngọc): thân tím xà cừ trên chân gỗ, nẹp + khoá vàng, nắp tròn mở ra sau, ngọc trai đầy miệng rương. */
function ruongXaCu(root: THREE.Group, c: Colors): void {
  const gold = c.buildingStyle.gold;
  const g = new THREE.Group(); // dời ra trước: nắp mở ra sau, món cân giữa khung
  g.position.z = 0.07;
  root.add(g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(box(0.07, 0.06, 0.07, WOOD_MID, sx * 0.3, 0.03, sz * 0.18));
  g.add(box(0.7, 0.32, 0.42, NACRE, 0, 0.22, 0));
  g.add(box(0.72, 0.04, 0.44, gold, 0, 0.36, 0));
  for (const s of [-1, 1]) g.add(box(0.04, 0.32, 0.44, gold, s * 0.22, 0.22, 0));
  for (const s of [-1, 0, 1]) g.add(box(0.13, 0.1, 0.01, NACRE_PALE, s * 0.11 + (s === 0 ? 0 : s * 0.11), 0.2, 0.211)); // vảy xà cừ nhạt
  g.add(box(0.08, 0.1, 0.03, gold, 0, 0.27, 0.22));
  for (const [x, z] of [[-0.18, 0.06], [-0.05, -0.05], [0.08, 0.07], [0.2, -0.04], [0.0, 0.1], [-0.12, -0.1], [0.14, -0.12]] as const) ball(g, 0.06, PEARL, x, 0.39, z, 7);
  const hinge = new THREE.Group();
  hinge.position.set(0, 0.38, -0.21);
  hinge.rotation.x = -1.35;
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.7, 8, 1, false, 0, Math.PI), lambert(NACRE));
  lid.rotation.z = Math.PI / 2;
  lid.position.set(0, 0, 0.21);
  hinge.add(lid);
  g.add(hinge);
}

/** Hộp quân cờ trúc (Cờ caro): khay gỗ, hai hũ cói (quân đen / quân trắng đầy miệng), một nắp cói dựng nghiêng. */
function hopQuanCo(g: THREE.Group): void {
  g.add(box(0.62, 0.03, 0.32, WOOD_MID, 0, 0.015, 0));
  for (const [x, stone] of [[-0.16, BLACK], [0.12, WHITE]] as const) {
    cone(g, 0.13, 0.1, 0.14, STRAW, x, 0.03, 0, 10);
    g.add(column(0.135, 0.025, STRAW_DEEP, x, 0.15, 0, 10));
    const pile = dome(0.115, stone, true, 9, 3);
    pile.scale.y = 0.45;
    pile.position.set(x, 0.165, 0);
    g.add(pile);
  }
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.025, 10), lambert(STRAW));
  lid.rotation.set(0, 0, 1.2);
  lid.position.set(0.27, 0.14, -0.02);
  g.add(lid);
}

/** Tranh hai lão đánh cờ (Cờ caro): giá gỗ đứng như Tranh chữ, cuộn giấy — núi xa, cây tùng, suối, hai lão ngồi hai bên bàn cờ. */
function tranhDanhCo(g: THREE.Group): void {
  for (const s of [-1, 1]) {
    g.add(box(0.08, 0.06, 0.4, WOOD, s * 0.46, 0.03, 0));
    g.add(column(0.035, 1.86, WOOD, s * 0.46, 0.06, 0));
  }
  g.add(box(1.0, 0.05, 0.06, WOOD, 0, 1.9, 0));
  for (const y of [1.8, 0.45]) g.add(box(0.72, 0.05, 0.05, WOOD_MID, 0, y, 0));
  g.add(box(0.62, 1.3, 0.015, PAPER, 0, 1.13, 0));
  const flat = (r: number, s: [number, number], color: string, x: number, y: number): void => blob(g, r, [s[0], s[1], 0.08], color, x, y, 0.012);
  flat(0.16, [1.4, 1], INK_GREY, -0.12, 1.55); // núi xa
  flat(0.13, [1.3, 1], INK_GREY, 0.14, 1.5);
  limb(g, v(0.12, 0.95, 0.015), v(0.05, 1.45, 0.015), 0.018, WOOD_MID, 4); // thân tùng
  flat(0.12, [1.6, 0.5], INK_GREEN, -0.02, 1.48);
  flat(0.1, [1.6, 0.5], INK_GREEN, 0.12, 1.36);
  g.add(box(0.5, 0.03, 0.006, WATER, 0, 0.62, 0.012)); // suối
  g.add(box(0.12, 0.05, 0.008, WOOD_MID, 0, 0.86, 0.016)); // bàn cờ
  for (const [x, robe] of [[-0.15, ROBE_GREY], [0.15, ROBE_CREAM]] as const) {
    flat(0.08, [0.9, 1.1], robe, x, 0.88);
    flat(0.035, [1, 1], SKIN, x, 1.0);
  }
}

/** Bàn cờ gỗ có đệm (Cờ caro): bàn vuông thấp chân khối, mặt kẻ ô, vài quân đen trắng, hai đệm cói tròn hai bên. */
function banCoGo(g: THREE.Group): void {
  const top = 0.3;
  g.add(box(0.7, 0.08, 0.7, BOARD, 0, top - 0.04, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(box(0.1, top - 0.08, 0.1, WOOD_LIGHT, sx * 0.27, (top - 0.08) / 2, sz * 0.27));
  for (let i = 0; i < 6; i++) {
    const t = -0.25 + i * 0.1;
    g.add(box(0.56, 0.006, 0.01, LINE, 0, top + 0.003, t));
    g.add(box(0.01, 0.006, 0.56, LINE, t, top + 0.003, 0));
  }
  for (const [x, z, b] of [[-0.15, -0.05, 1], [-0.05, 0.05, 0], [0.05, -0.05, 1], [0.15, 0.05, 0], [0.05, 0.15, 1], [-0.15, 0.15, 0]] as const) {
    g.add(column(0.035, 0.02, b ? BLACK : WHITE, x, top, z, 6));
  }
  for (const s of [-1, 1]) {
    g.add(column(0.2, 0.07, STRAW, s * 0.55, 0, 0, 12));
    g.add(column(0.12, 0.072, STRAW_DEEP, s * 0.55, 0, 0, 10));
  }
}

/** Cổ cầm trên án (Đàn cầm): án gỗ dài chân choãi, đàn cầm thân nâu sẫm 7 dây, nhạn chân, lư đất nhỏ đầu án. */
function coCam(g: THREE.Group, c: Colors): void {
  const top = 0.5;
  g.add(box(1.4, 0.06, 0.42, WOOD_LIGHT, 0, top - 0.03, 0));
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) limb(g, v(sx * 0.56, top - 0.06, sz * 0.14), v(sx * 0.6, 0, sz * 0.17), 0.035, WOOD_LIGHT, 5);
    g.add(box(0.05, 0.04, 0.34, WOOD_LIGHT, sx * 0.58, 0.14, 0));
  }
  g.add(box(1.1, 0.04, 0.03, WOOD_LIGHT, 0, 0.14, 0));
  const qin = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.14, 8, 1, false, 0, Math.PI), lambert(QIN));
  qin.rotation.set(0, 0, Math.PI / 2);
  qin.scale.set(0.45, 1, 1);
  qin.position.set(-0.08, top, 0);
  g.add(qin);
  g.add(box(0.05, 0.06, 0.2, QIN, -0.66, top + 0.03, 0)); // đầu đàn
  g.add(box(0.03, 0.015, 0.18, WOOD_LIGHT, -0.58, top + 0.055, 0)); // nhạc sơn
  for (let i = 0; i < 7; i++) g.add(box(1.04, 0.004, 0.006, STRING, -0.08, top + 0.054, -0.075 + i * 0.025));
  for (const s of [-1, 1]) g.add(box(0.04, 0.04, 0.04, WOOD, 0.36, top - 0.02, s * 0.06)); // nhạn chân
  cone(g, 0.06, 0.05, 0.08, c.buildingStyle.bronze, 0.58, top, 0.05, 8);
  ball(g, 0.025, c.buildingStyle.bronze, 0.58, top + 0.1, 0.05, 5);
}

/** Khung bao 8 món trong nhà (m) — test kiểm hình nằm gọn. Không món nào chặn đường (vật thấp / nhỏ). */
export const QUA_NHA_SHAPES = {
  'trong-cua': { w: 0.9, d: 0.5, h: 0.95 },
  'be-ca-tron': { w: 0.9, d: 0.9, h: 0.8, round: true },
  'den-ngoc': { w: 0.6, d: 0.46, h: 1.0 },
  'ruong-xa-cu': { w: 0.74, d: 0.6, h: 0.8 },
  'hop-quan-co': { w: 0.62, d: 0.32, h: 0.25 },
  'tranh-danh-co': { w: 1.0, d: 0.4, h: 1.95 },
  'ban-co-go': { w: 1.5, d: 0.7, h: 0.34 },
  'co-cam': { w: 1.4, d: 0.42, h: 0.65 },
} as const;

export const QUA_NHA_BUILDERS: Readonly<Record<keyof typeof QUA_NHA_SHAPES, (g: THREE.Group, c: Colors) => void>> = {
  'trong-cua': trongCua,
  'be-ca-tron': beCaTron,
  'den-ngoc': denNgoc,
  'ruong-xa-cu': ruongXaCu,
  'hop-quan-co': hopQuanCo,
  'tranh-danh-co': tranhDanhCo,
  'ban-co-go': banCoGo,
  'co-cam': coCam,
};
