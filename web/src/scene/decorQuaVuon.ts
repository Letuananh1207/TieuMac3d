/**
 * Đồ vườn đổi bằng điểm trò (R-DIEM-6, V-265 — concept `design/concept/qua-diem-tro/san-vuon.png`, thiết kế 2026-12-03.2): 7 món
 * khối đất sét low-poly. Toạ độ như `decorItems.ts`: tâm món (0, 0), chân y = 0, mặt trước nhìn +z. Phần đèn (thân cá chép, vỏ sò)
 * dùng `lampMaterial` như Đèn lồng (đêm sáng — 2 draw call); còn lại Lambert một màu, gộp theo đỉnh. Không chữ.
 */
import * as THREE from 'three';
import { lambert, lampMaterial } from './materials';
import { ball, blob, cone, dome, fan, limb, v, type Colors } from './decorKhoi';
import { box, column } from './kien_truc/hinh';

const SAND = '#e6d3a3';
const ROPE = '#8a6a44';
const CARP = '#ec6a3c';
const CARP_FIN = '#f2a070';
const CREAM = '#f6e6c8';
const EYE = '#2a2220';
const FLAG = '#f19a52';
const FLAG_POLE = '#8a3a2a';
const CORAL = '#ef8577';
const CORAL_DEEP = '#d9604f';
const REEF = '#ddd5c4';
const REEF_HOLE = '#9c9384';
const WEED = '#6f9a55';
const SHELL = '#f5c6b0';
const SHELL_RIB = '#e39e86';
const CLAM = '#c7ced8';
const CLAM_RIM = '#8e9aae';
const CLAM_IN = '#f3d3d6';
const PEARL = '#f7f3ee';
const STAR = '#ef9150';
const GO_STONE = '#a9aaa4';
const GO_STONE_DEEP = '#8d8e89';
const BOARD = '#d8bd8a';
const LINE = '#6b4a2e';
const BLACK = '#26262a';
const WHITE = '#f2f0ea';
const CHIME = '#c9a356';

/** Đèn cá chép (Câu cá): bệ đá, cột tre 1,6 m, tay tre vươn, đèn hình cá chép đỏ cam treo dây (thân sáng đêm), vây, đuôi, mắt. */
function denCaChep(g: THREE.Group, c: Colors): void {
  const [stem] = c.trees.bamboo;
  const px = -0.3;
  g.add(box(0.36, 0.12, 0.36, c.buildingStyle.stone, px, 0.06, 0));
  g.add(column(0.045, 1.6, stem, px, 0.12, 0, 6));
  for (const y of [0.6, 1.1]) g.add(column(0.05, 0.03, stem, px, y, 0, 6)); // đốt tre
  limb(g, v(px - 0.04, 1.62, 0), v(0.26, 1.68, 0), 0.03, stem);
  g.add(box(0.012, 0.16, 0.012, ROPE, 0.1, 1.58, 0));
  g.add(column(0.05, 0.04, c.buildingStyle.gold, 0.1, 1.46, 0, 6));
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 7), lampMaterial(CARP));
  body.scale.set(1.5, 1, 0.8);
  body.position.set(0.1, 1.33, 0);
  g.add(body);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.16, 5), lambert(CARP_FIN));
  tail.rotation.z = Math.PI / 2;
  tail.scale.set(1, 1, 0.3);
  tail.position.set(0.4, 1.33, 0);
  g.add(tail);
  for (const s of [-1, 1]) blob(g, 0.06, [0.9, 0.5, 0.25], CARP_FIN, 0.12, 1.33 + s * 0.15, 0, 0); // vây lưng / bụng
  blob(g, 0.05, [1.1, 0.6, 1.6], CREAM, -0.08, 1.27, 0); // miệng + má
  for (const s of [-1, 1]) ball(g, 0.025, EYE, -0.07, 1.38, s * 0.1, 5);
}

/** Cờ lệnh cam (Đưa cá về hang): ụ cát, cán đỏ nâu, núm vàng, lá cờ đuôi én cam viền kem. */
function coLenh(g: THREE.Group, c: Colors): void {
  const px = -0.3;
  cone(g, 0.2, 0.42, 0.18, SAND, 0, 0, 0, 10);
  g.add(column(0.03, 1.5, FLAG_POLE, px, 0.1, 0, 6));
  ball(g, 0.05, c.buildingStyle.gold, px, 1.64, 0, 6);
  const sh = new THREE.Shape();
  sh.moveTo(0, 0.2);
  sh.lineTo(0.64, 0.12);
  sh.lineTo(0.5, 0);
  sh.lineTo(0.64, -0.12);
  sh.lineTo(0, -0.2);
  sh.closePath();
  const flag = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false }), lambert(FLAG));
  flag.position.set(px + 0.02, 1.38, -0.01);
  g.add(flag);
  for (const y of [1.5, 1.26]) g.add(box(0.46, 0.025, 0.026, CREAM, px + 0.25, y, 0)); // sóng viền
}

/** Hòn non bộ san hô (Đưa cá về hang): đá xốp sáng có lỗ, hai khóm san hô hồng đỏ, rong, vỏ sò nhỏ phía trước. */
function nonBoSanHo(g: THREE.Group): void {
  blob(g, 0.42, [1.25, 0.75, 1.0], REEF, 0, 0.3, 0, 0.5);
  blob(g, 0.28, [1.1, 0.9, 0.9], REEF, 0.25, 0.55, -0.05, 1.3);
  for (const [x, y, z] of [[-0.2, 0.32, 0.38], [0.15, 0.22, 0.4], [0.32, 0.6, 0.2]] as const) blob(g, 0.07, [1, 1, 0.5], REEF_HOLE, x, y, z);
  const coral = (x: number, z: number, h: number, color: string): void => {
    const base = v(x, 0.5, z);
    const top = v(x, 0.5 + h, z);
    limb(g, base, top, 0.05, color);
    for (const [dx, dy, dz] of [[-0.18, 0.28, 0.05], [0.2, 0.36, -0.04], [-0.08, 0.5, -0.12], [0.1, 0.18, 0.14]] as const) {
      const mid = v(x + dx * 0.4, 0.5 + h * 0.45, z + dz * 0.4);
      limb(g, mid, v(x + dx, 0.5 + h * 0.45 + dy, z + dz), 0.032, color, 5);
    }
  };
  coral(-0.25, 0.0, 0.55, CORAL);
  coral(0.3, -0.12, 0.42, CORAL_DEEP);
  for (const s of [-1, 1]) limb(g, v(s * 0.48, 0.05, 0.25), v(s * 0.52, 0.45, 0.3), 0.02, WEED, 4);
  const shell = fan(0.09, 0.03, SHELL, 6);
  shell.position.set(-0.05, 0.05, 0.45);
  shell.rotation.x = -0.3;
  g.add(shell);
}

/** Đèn vỏ sò (Mò ngọc trai): bệ đá tròn, bản lề, vỏ sò quạt hồng kem đứng (sáng đêm), gân sẫm. */
function denVoSo(g: THREE.Group, c: Colors): void {
  g.add(column(0.28, 0.08, c.buildingStyle.stone, 0, 0, 0, 10));
  g.add(column(0.12, 0.08, c.buildingStyle.stone, 0, 0.08, 0, 8));
  const r = 0.33;
  const shell = fan(r, 0.08, SHELL, 9, lampMaterial(SHELL));
  shell.position.set(0, 0.2, 0);
  g.add(shell);
  for (let i = 0; i < 5; i++) {
    const a = (-0.8 + (i * 1.6) / 4) * 0.9;
    limb(g, v(0, 0.2, 0.045), v(Math.sin(a) * r * 0.95, 0.2 + Math.cos(a) * r * 0.95, 0.045), 0.012, SHELL_RIB, 4);
  }
  blob(g, 0.07, [1.4, 0.7, 0.9], SHELL_RIB, 0, 0.2, 0);
}

/** Vỏ trai khổng lồ có ngọc (Mò ngọc trai): đế cát, vỏ dưới úp, ruột hồng, viên ngọc lớn, vỏ trên mở hé ra sau, 2 sao biển. */
function voTraiLon(g: THREE.Group): void {
  const sand = cone(g, 0.62, 0.66, 0.05, SAND, 0, 0, 0, 12);
  sand.scale.z = 0.85;
  const r = 0.52;
  const lower = dome(r, CLAM, false, 10, 4);
  lower.scale.set(1, 0.55, 0.85);
  lower.position.set(0, 0.34, 0.02);
  g.add(lower);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.97, 0.035, 4, 14), lambert(CLAM_RIM));
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(1, 0.85, 1);
  rim.position.set(0, 0.34, 0.02);
  g.add(rim);
  const inner = column(r * 0.9, 0.02, CLAM_IN, 0, 0.32, 0.02, 12);
  inner.scale.z = 0.85;
  g.add(inner);
  ball(g, 0.15, PEARL, 0, 0.47, 0.06, 9);
  const hinge = new THREE.Group();
  hinge.position.set(0, 0.36, -0.42);
  hinge.rotation.x = -0.75;
  const upper = dome(r, CLAM, true, 10, 4);
  upper.scale.set(1, 0.5, 0.85);
  upper.position.set(0, 0, r * 0.85);
  hinge.add(upper);
  g.add(hinge);
  for (const [x, z, a] of [[-0.42, 0.42, 0.3], [0.45, 0.38, 1.1]] as const) {
    for (let i = 0; i < 5; i++) {
      const t = a + (i * Math.PI * 2) / 5;
      const arm = box(0.11, 0.025, 0.035, STAR, x + Math.cos(t) * 0.05, 0.06, z + Math.sin(t) * 0.05);
      arm.rotation.y = -t;
      g.add(arm);
    }
  }
}

/** Bàn cờ đá dưới tùng (Cờ caro): chân đá loe, mặt tròn, bàn cờ gỗ kẻ ô + vài quân đen trắng, 2 đôn đá trống hai bên. */
function banCoDa(g: THREE.Group): void {
  cone(g, 0.3, 0.34, 0.08, GO_STONE_DEEP, 0, 0, 0, 10);
  cone(g, 0.2, 0.15, 0.55, GO_STONE, 0, 0.08, 0, 10);
  cone(g, 0.42, 0.4, 0.09, GO_STONE, 0, 0.63, 0, 12);
  const top = 0.72;
  g.add(box(0.5, 0.03, 0.5, BOARD, 0, top + 0.015, 0));
  for (let i = 0; i < 5; i++) {
    const t = -0.2 + i * 0.1;
    g.add(box(0.42, 0.006, 0.01, LINE, 0, top + 0.033, t));
    g.add(box(0.01, 0.006, 0.42, LINE, t, top + 0.033, 0));
  }
  for (const [x, z, b] of [[-0.1, 0, 1], [0, 0.1, 0], [0.1, -0.1, 1], [0, -0.1, 0], [-0.2, 0.1, 1], [0.1, 0.1, 0]] as const) {
    const s = column(0.035, 0.02, b ? BLACK : WHITE, x, top + 0.03, z, 6);
    g.add(s);
  }
  for (const s of [-1, 1]) {
    const x = s * 0.68;
    g.add(column(0.2, 0.44, GO_STONE, x, 0, 0, 9));
    g.add(column(0.205, 0.035, GO_STONE_DEEP, x, 0.36, 0, 9));
  }
}

/** Chuông gió trúc (Đàn cầm): bệ đá, cột tre có tay vươn, đĩa gỗ treo 5 ống trúc vàng, quả lắc + lá đón gió. */
function chuongGio(g: THREE.Group, c: Colors): void {
  const [stem] = c.trees.bamboo;
  const px = -0.15;
  g.add(box(0.3, 0.1, 0.3, c.buildingStyle.stone, px, 0.05, 0));
  g.add(column(0.04, 1.78, stem, px, 0.1, 0, 6));
  for (const y of [0.7, 1.3]) g.add(column(0.045, 0.03, stem, px, y, 0, 6));
  limb(g, v(px - 0.03, 1.8, 0), v(0.22, 1.84, 0), 0.025, stem);
  const cx = 0.12;
  g.add(box(0.01, 0.16, 0.01, ROPE, cx, 1.74, 0));
  g.add(column(0.11, 0.035, '#8a5a3a', cx, 1.62, 0, 8));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const len = 0.26 + (i % 3) * 0.07;
    const [x, z] = [cx + Math.cos(a) * 0.075, Math.sin(a) * 0.075];
    g.add(box(0.006, 0.06, 0.006, ROPE, x, 1.59, z));
    g.add(column(0.022, len, CHIME, x, 1.56 - len, z, 6));
  }
  g.add(box(0.006, 0.42, 0.006, ROPE, cx, 1.39, 0));
  ball(g, 0.03, '#8a5a3a', cx, 1.32, 0, 5);
  g.add(box(0.1, 0.16, 0.012, CHIME, cx, 1.12, 0));
}

/** Khung bao 7 món vườn (m) — test kiểm hình nằm gọn. Vật chặn đường: non bộ san hô, vỏ trai lớn, bàn cờ đá (`decor.ts`). */
export const QUA_VUON_SHAPES = {
  'den-ca-chep': { w: 1.0, d: 0.4, h: 1.75 },
  'co-lenh': { w: 0.9, d: 0.84, h: 1.7 },
  'non-bo-san-ho': { w: 1.2, d: 1.0, h: 1.3 },
  'den-vo-so': { w: 0.7, d: 0.56, h: 0.55 },
  'vo-trai-lon': { w: 1.4, d: 1.2, h: 1.0 },
  'ban-co-da': { w: 1.8, d: 0.9, h: 0.8 },
  'chuong-gio': { w: 0.6, d: 0.3, h: 1.9 },
} as const;

export const QUA_VUON_BUILDERS: Readonly<Record<keyof typeof QUA_VUON_SHAPES, (g: THREE.Group, c: Colors) => void>> = {
  'den-ca-chep': denCaChep,
  'co-lenh': coLenh,
  'non-bo-san-ho': nonBoSanHo,
  'den-vo-so': denVoSo,
  'vo-trai-lon': voTraiLon,
  'ban-co-da': banCoDa,
  'chuong-gio': chuongGio,
};
