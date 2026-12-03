/**
 * Đèn trong gian nhà vào được (V-307): đèn lồng treo trần, đèn đứng lồng giấy, đèn dầu trên bàn. Lòng đèn là
 * `lampMaterial` — ngày đêm (`apGio.ts`) bật phần tự phát sáng theo giờ, ban ngày chỉ là giấy / gốm; không đèn thật, không
 * bóng realtime (decisions/0005). Mỗi đèn ghi một `LocalLight` (toạ độ nhà): quầng sáng giả quanh lòng đèn (gộp vào
 * `quangDen.ts` `addLanternGlow` — chung 1 draw call với đèn lồng ngoài trời) + đĩa sáng ấm trên sàn (`addRoomPools`,
 * 1 draw call cho mọi gian). Khối đèn gộp theo vật liệu ở `mergeStatic` (đèn cùng màu = 1 draw call cả cảnh).
 */
import * as THREE from 'three';
import { lampMaterial } from '../materials';
import type { Style } from './chi_tiet';
import { box, column } from './hinh';

/** Một đèn trong gian (toạ độ nhà, `y` từ chân nhà): tâm lòng đèn; `pool` = đĩa sáng ấm trên sàn cao `y` bán kính `r`. */
export interface LocalLight {
  x: number;
  y: number;
  z: number;
  pool?: { y: number; r: number; k?: number };
}

/**
 * Ánh ấm phủ cả sàn gian (V-307): vài đĩa sáng to, nhạt (`k` 0,35) xếp dọc lòng sàn `w` × `d` (tâm x, z) — đêm cả gian
 * ngả vàng ấm, không chỉ quanh từng đèn; đĩa vừa cạnh ngắn để không tràn ra ngoài tường. Không lòng đèn (`y` −1: không quầng giả).
 */
export function roomWash(lights: LocalLight[], x: number, z: number, floor: number, w: number, d: number, k = 0.35): void {
  const alongX = w >= d;
  const n = Math.max(1, Math.round(Math.max(w, d) / Math.min(w, d)));
  const step = Math.max(w, d) / n;
  const r = 0.5 * Math.min(w, d);
  for (let i = 0; i < n; i++) {
    const u = -Math.max(w, d) / 2 + step * (i + 0.5);
    lights.push({ x: alongX ? x + u : x, y: -1, z: alongX ? z : z + u, pool: { y: floor, r, k } });
  }
}

/** Gỗ / đồng đèn (màu đồ vật — như `noi_that.ts`). */
const CORD = '#2a1c14';
const CAP = '#3a2418';
const BRASS = '#b0883e';
const TASSEL = '#a8322a';
const PAPER = '#f4dca0';
const OIL = '#ffd27a';

const lanternBody = new THREE.SphereGeometry(0.26, 10, 7);

/**
 * Đèn lồng đỏ treo trần: dây từ `yTop` thả xuống `drop` m, nắp trên / dưới gỗ, tua đỏ. Quầng sàn bán kính `pool` ở `floor`.
 */
export function hangingLantern(g: THREE.Object3D, lights: LocalLight[], x: number, yTop: number, z: number, floor: number, style: Style, drop = 0.7, pool = 2.2): void {
  const cy = yTop - drop - 0.3;
  g.add(box(0.025, drop, 0.025, CORD, x, yTop - drop / 2, z));
  const body = new THREE.Mesh(lanternBody, lampMaterial(style.lantern));
  body.scale.y = 1.25;
  body.position.set(x, cy, z);
  g.add(body);
  g.add(column(0.15, 0.07, CAP, x, cy + 0.3, z, 8));
  g.add(column(0.15, 0.07, CAP, x, cy - 0.37, z, 8));
  g.add(box(0.05, 0.22, 0.05, TASSEL, x, cy - 0.5, z));
  lights.push({ x, y: cy, z, pool: { y: floor, r: pool } });
}

/** Đèn đứng lồng giấy (cao ~1,5 m): đế vuông, cán gỗ, hộp giấy vuông tự sáng, nắp. Va chạm: hộp 0,5 × 0,5 do bên gọi thêm. */
export function standingLamp(g: THREE.Object3D, lights: LocalLight[], x: number, floor: number, z: number, pool = 1.8): void {
  g.add(box(0.42, 0.08, 0.42, CAP, x, floor + 0.04, z));
  g.add(column(0.045, 1.0, CAP, x, floor + 0.08, z, 6));
  const shade = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.46, 0.36), lampMaterial(PAPER));
  shade.position.set(x, floor + 1.3, z);
  g.add(shade);
  for (const s of [-1, 1]) {
    g.add(box(0.4, 0.04, 0.04, CAP, x, floor + 1.3 + (s * 0.46) / 2, z + 0.18));
    g.add(box(0.4, 0.04, 0.04, CAP, x, floor + 1.3 + (s * 0.46) / 2, z - 0.18));
  }
  g.add(box(0.44, 0.05, 0.44, CAP, x, floor + 1.56, z));
  lights.push({ x, y: floor + 1.3, z, pool: { y: floor, r: pool } });
}

/** Đèn dầu nhỏ trên mặt bàn cao `top`: đĩa đồng + chụp giấy tròn tự sáng. Quầng sàn ở `floor`. */
export function tableLamp(g: THREE.Object3D, lights: LocalLight[], x: number, top: number, z: number, floor: number, pool = 1.4): void {
  g.add(column(0.11, 0.05, BRASS, x, top, z, 8));
  g.add(column(0.03, 0.1, BRASS, x, top + 0.05, z, 6));
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.2, 8), lampMaterial(OIL));
  shade.position.set(x, top + 0.25, z);
  g.add(shade);
  lights.push({ x, y: top + 0.25, z, pool: { y: floor, r: pool } });
}
