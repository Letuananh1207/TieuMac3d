/**
 * Thuỷ Tinh Giảng Điện (V-332 — concept `design/concept/long-cung-giang-dien/a-thuy-tinh-giang-dien.png`, đặc tả `seaFloor.halls`,
 * bố cục `giangDienLayout.ts`): nền xà cừ tròn 3 bậc, 8 cột san hô, vách pha lê trong mờ (hai bên + sau), mái cong lam ngọc hai
 * tầng viền kim (`maiCong` như đình Long Cung), chóp minh châu, 4 đèn lồng ngọc, đài giảng + bình phong đặc 3 tấm thấp (V-336; mặt trống,
 * vân sóng), 10 đệm san hô hai hàng cong. Không chữ (R-HUD-4).
 *
 * Khối Lambert tĩnh → `mergeSoft` gộp vào khối mềm chung; pha lê là một vật liệu Lambert trong suốt (không ghi chiều sâu) — gộp
 * theo vật liệu; ngọc / đèn sáng là Basic (`glowMat`). Không shader mới, không đèn thật. Va chạm: vòng tròn ở cột, chuỗi vòng nhỏ
 * dọc vách / bình phong; nền 3 bậc + sàn + đài là tấm đi được (`Pad`).
 *
 * V-336: mái (hai tầng + trần hiên + chóp) là một nhóm riêng gộp màu theo đỉnh (1 draw call + minh châu) — ẩn khi camera ở trên
 * mép dưới mái trong vòng hiên (camera trong / trên điện nhìn xuống không bị mái che), như mái thuỷ tạ (`buildings.ts`).
 */
import * as THREE from 'three';
import type { Colliders } from '../collision/colliders';
import type { Pad } from '../collision/ground';
import type { SoftLook } from './bake';
import type { HallSpec } from './congTrinhBienSpec';
import type { SeaFloorSpec } from './cungNgocSpec';
import { alongSegment, hallLayout, hallToWorld, type XZ } from './giangDienLayout';
import { v3, type V3 } from './hinhBien';
import { maiCong, polyCorners } from './kien_truc/mai_cong';
import { lambert } from './materials';
import { markDynamic, mergeVertexColors } from './merge';
import type { GroundY } from './terrainHeight';

/** Vật liệu pha lê dùng chung (một draw call cho mọi tấm). */
let crystalMat: THREE.MeshLambertMaterial | null = null;
function crystal(color: string): THREE.MeshLambertMaterial {
  if (!crystalMat || crystalMat.color.getHexString() !== new THREE.Color(color).getHexString())
    crystalMat = lambert(color, { transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide });
  return crystalMat;
}

/** Tấm phẳng dày `t` nối a → b (hệ điện), đáy ở `y0`, cao `h`. */
function slab(g: THREE.Group, a: XZ, b: XZ, y0: number, h: number, t: number, mat: THREE.Material): void {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const m = new THREE.Mesh(new THREE.BoxGeometry(len, h, t), mat);
  m.position.set((a[0] + b[0]) / 2, y0 + h / 2, (a[1] + b[1]) / 2);
  m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]);
  g.add(m);
}

/** Vân sóng trên tấm a → b dày `t`: vài nửa vòng nhỏ sát chân tấm, nổi trên cả hai mặt. */
function waves(g: THREE.Group, a: XZ, b: XZ, y0: number, t: number, mat: THREE.Material): void {
  const yaw = -Math.atan2(b[1] - a[1], b[0] - a[0]);
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const [nx, nz] = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
  for (const side of [-1, 1])
    for (const [u, dy] of [[0.25, 0], [0.5, 0.12], [0.75, 0]] as const) {
      const m = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 3, 8, Math.PI), mat);
      const o = side * (t / 2 + 0.005);
      m.position.set(a[0] + (b[0] - a[0]) * u + nx * o, y0 + 0.35 + dy, a[1] + (b[1] - a[1]) * u + nz * o);
      m.rotation.y = yaw;
      g.add(m);
    }
}

export function addHall(
  scene: THREE.Scene,
  colliders: Colliders,
  h: HallSpec,
  f: SeaFloorSpec,
  groundY: GroundY,
  glow: (color: string) => THREE.Material,
  look?: SoftLook,
): { pads: Pad[]; glow: V3[]; update(eye: { x: number; y: number; z: number }, player?: { x: number; z: number }): void } {
  const L = hallLayout(h);
  const c = f.townColors;
  const y0 = groundY(h.x, h.z);
  const g = new THREE.Group();
  g.position.set(h.x, y0, h.z);
  g.rotation.y = ((h.rotY ?? 0) * Math.PI) / 180;
  scene.add(g);
  const roofG = new THREE.Group();
  roofG.name = 'mai-giang-dien';
  g.add(roofG);
  const putIn = (into: THREE.Group, geo: THREE.BufferGeometry, color: string | THREE.Material, x: number, y: number, z: number): THREE.Mesh => {
    const m = new THREE.Mesh(geo, typeof color === 'string' ? lambert(color) : color);
    m.position.set(x, y, z);
    into.add(m);
    return m;
  };
  const put = (geo: THREE.BufferGeometry, color: string | THREE.Material, x: number, y: number, z: number): THREE.Mesh => putIn(g, geo, color, x, y, z);
  const nacre = f.colors.nacre;
  const glass = crystal(c.crystal);

  // nền 3 bậc xà cừ: vòng ngoài hồng nhạt, mặt trên kem, vành viền mảnh giữa các bậc
  L.tiers.forEach((t, i) => {
    put(new THREE.CylinderGeometry(t.r, t.r + 0.04, t.y, 40), i === 2 ? nacre[0] : c.plaza, 0, t.y / 2, 0);
    put(new THREE.TorusGeometry(t.r - 0.02, 0.035, 3, 40), nacre[i === 1 ? 2 : 1], 0, t.y, 0).rotation.x = Math.PI / 2;
  });
  put(new THREE.TorusGeometry(L.ringR - 0.9, 0.05, 3, 40), nacre[2], 0, L.floorY + 0.005, 0).rotation.x = Math.PI / 2; // hoa văn sàn

  // cột san hô: chân xà cừ, thân đỏ, đầu kim
  const fy = L.floorY;
  const pr = L.pillarR / 0.27; // cỡ chân / đầu cột theo thân
  for (const [x, z] of L.pillars) {
    put(new THREE.CylinderGeometry(0.42 * pr, 0.46 * pr, 0.28, 10), nacre[0], x, fy + 0.14, z);
    put(new THREE.CylinderGeometry(L.pillarR, 0.3 * pr, L.pillarH, 10), c.hallPillar, x, fy + L.pillarH / 2, z);
    put(new THREE.CylinderGeometry(0.36 * pr, 0.3 * pr, 0.18, 10), c.gold, x, fy + L.pillarH - 0.09, z);
  }
  // xà vòng đỏ viền kim nối đầu cột
  const ring = L.pillars.length;
  for (let i = 0; i < ring; i++) {
    const a = L.pillars[i];
    const b = L.pillars[(i + 1) % ring];
    slab(g, a, b, fy + L.pillarH - 0.42, 0.34, 0.22, lambert(c.hallPillar));
    slab(g, a, b, fy + L.pillarH - 0.08, 0.06, 0.26, lambert(c.gold));
  }
  // vách pha lê: tấm trong mờ + thanh khung xà cừ trên / dưới
  const panelH = L.pillarH - 0.55;
  for (const [a, b] of L.panels) {
    slab(g, a, b, fy + 0.06, panelH, 0.06, glass);
    slab(g, a, b, fy, 0.1, 0.1, lambert(nacre[0]));
  }

  // mái cong hai tầng lam ngọc viền kim (góc mái ở góc cột) + chóp minh châu
  const rot = Math.PI / ring;
  const top = fy + L.pillarH;
  const { eave, neckR, neckH, eave2, h1, h2 } = L.roof;
  const roofPut = (geo: THREE.BufferGeometry, color: string | THREE.Material, x: number, y: number, z: number): THREE.Mesh => putIn(roofG, geo, color, x, y, z);
  maiCong(roofG, { eave: polyCorners(ring, eave, rot), top: polyCorners(ring, neckR, rot), y: top - 0.05, h: h1, color: c.roof, tile: c.roofTile, trim: c.gold });
  roofPut(new THREE.CylinderGeometry(eave * 0.86, eave * 0.86, 0.08, ring, 1, false, rot), f.colors.coral, 0, top + 0.02, 0); // trần hiên
  roofPut(new THREE.CylinderGeometry(neckR * 0.92, neckR * 0.92, neckH + 0.2, ring, 1, false, rot), f.colors.coral, 0, top + h1 - 0.2 + (neckH + 0.2) / 2, 0);
  const y2 = top + h1 + neckH;
  maiCong(roofG, { eave: polyCorners(ring, eave2, rot), top: polyCorners(ring, 0, rot), y: y2 - 0.05, h: h2, color: c.roof, tile: c.roofTile, trim: c.gold });
  roofPut(new THREE.CylinderGeometry(0.16, 0.3, 0.3, 8), c.gold, 0, y2 + h2 + 0.05, 0);
  roofPut(new THREE.IcosahedronGeometry(0.42, 1), glow('#fff6e0'), 0, y2 + h2 + 0.6, 0);
  mergeVertexColors(roofG, look); // mái + trần + cổ + chóp → 1 draw call (minh châu sáng giữ riêng)
  markDynamic(roofG); // sau khi gộp: ẩn / hiện theo camera — không gộp tiếp vào khối mềm chung
  const lights: V3[] = [];
  const world = (p: XZ): XZ => hallToWorld(h, p);
  {
    const [wx, wz] = world([0, 0]);
    lights.push(v3(wx, y0 + y2 + h2 + 0.6, wz));
  }

  // đèn lồng ngọc dưới hiên: dây, nắp kim, bầu sáng
  for (const [x, z] of L.lanterns) {
    const ly = fy + L.lanternY;
    put(new THREE.CylinderGeometry(0.015, 0.015, 0.55, 4), c.gold, x, ly + 0.55, z);
    put(new THREE.CylinderGeometry(0.1, 0.16, 0.08, 8), c.gold, x, ly + 0.3, z);
    put(new THREE.SphereGeometry(0.24, 10, 8), glow('#ffe8c8'), x, ly, z).scale.set(1, 1.2, 1);
    put(new THREE.CylinderGeometry(0.16, 0.1, 0.06, 8), c.gold, x, ly - 0.3, z);
    const [wx, wz] = world([x, z]);
    lights.push(v3(wx, y0 + ly, wz));
  }

  // đài giảng: bệ xà cừ viền kim; bình phong 3 tấm ĐẶC (vách san hô hồng, khung xà cừ, mũ san hô đỏ, vân sóng) thấp sau lưng
  // thầy (V-336 — người dùng bỏ bình phong kính: trông như hộp kính bao Long Vương)
  const d = L.dais;
  put(new THREE.BoxGeometry(d.w, d.h, d.d), nacre[0], d.x, fy + d.h / 2, d.z);
  put(new THREE.BoxGeometry(d.w + 0.06, 0.05, d.d + 0.06), c.gold, d.x, fy + d.h - 0.04, d.z);
  const sy = fy + d.h;
  for (const [a, b] of L.screen) {
    slab(g, a, b, sy + 0.08, L.screenH - 0.16, 0.08, lambert(nacre[1]));
    slab(g, a, b, sy, 0.08, 0.14, lambert(nacre[0]));
    slab(g, a, b, sy + L.screenH - 0.08, 0.1, 0.16, lambert(c.hallPillar));
    waves(g, a, b, sy, 0.08, lambert('#f4fbfb'));
  }
  for (const [x, z] of L.screen.flatMap(([a, b]) => [a, b])) put(new THREE.CylinderGeometry(0.07, 0.07, L.screenH + 0.06, 6), nacre[0], x, sy + (L.screenH + 0.06) / 2, z);

  // đệm tròn san hô (không chặn — đi qua / đứng lên được)
  for (const [x, z] of L.cushions) {
    put(new THREE.CylinderGeometry(0.36, 0.4, 0.16, 12), f.colors.coral, x, fy + 0.08, z);
    put(new THREE.TorusGeometry(0.3, 0.05, 3, 12), nacre[1], x, fy + 0.165, z).rotation.x = Math.PI / 2;
  }

  // va chạm: cột, vách, bình phong
  for (const p of L.pillars) {
    const [x, z] = world(p);
    colliders.addCircle(x, z, L.pillarR + 0.13);
  }
  for (const [a, b] of [...L.panels, ...L.screen])
    for (const p of alongSegment(a, b, 0.4)) {
      const [x, z] = world(p);
      colliders.addCircle(x, z, 0.12);
    }

  // tấm đi được: đài (trước) thắng sàn; vòng trong thắng vòng ngoài
  const pads: Pad[] = [];
  const turned = Math.abs((h.rotY ?? 0) % 180) === 90;
  const [dx, dz] = world([d.x, d.z]);
  const [hw, hd] = turned ? [d.d / 2, d.w / 2] : [d.w / 2, d.d / 2];
  pads.push({ minX: dx - hw, maxX: dx + hw, minZ: dz - hd, maxZ: dz + hd, y: y0 + fy + d.h });
  for (const t of [...L.tiers].reverse()) pads.push({ minX: h.x - t.r, maxX: h.x + t.r, minZ: h.z - t.r, maxZ: h.z + t.r, y: y0 + t.y, round: true });
  // mái ẩn khi camera cao hơn mép dưới mái và (camera trong vòng hiên — lòng mái / trên điện nhìn xuống — hoặc người chơi đứng
  // trên sàn điện: camera xa nhìn chéo xuống không bị mái che người)
  const roofLow = y0 + top - 0.4;
  const inner = L.tiers[L.tiers.length - 1].r;
  const update = (eye: { x: number; y: number; z: number }, player?: { x: number; z: number }): void => {
    const near = Math.hypot(eye.x - h.x, eye.z - h.z) < eave + 0.3 || (!!player && Math.hypot(player.x - h.x, player.z - h.z) < inner);
    roofG.visible = !(eye.y > roofLow && near);
  };
  return { pads, glow: lights, update };
}
