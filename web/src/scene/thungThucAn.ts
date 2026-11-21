/**
 * Thùng thức ăn chung của nông trại (V-145, R-NONG-14 — kiểu máng ăn chung nông trường của Mole): thùng gỗ low-poly 3 ngăn đứng trên 4 chân thấp
 * (dựng bằng khối, `spec.farm.feeder`); mỗi ngăn có lớp thức ăn bật / tắt theo thùng còn món đó: Thóc (hạt vàng), Cỏ khô (rơm),
 * Thức ăn cá (viên mồi nâu). Chặn đi qua. Vật liệu đỉnh màu Lambert (bóng nướng sẵn — không shadow realtime).
 */
import * as THREE from 'three';
import type { Colliders } from '../collision/colliders';
import type { FarmSpec } from './nongSpec';
import { joinParts, part, vertexLambert, type Rect } from './nongVat';
import { markDynamic } from './merge';

const BOX = new THREE.BoxGeometry(1, 1, 1);
const SPHERE = new THREE.SphereGeometry(1, 7, 5);
/** Ván dày, chân cao (phần của chiều cao thùng). */
const PLANK = 0.06;
const LEG = 0.25;

export interface Feeder3D {
  /** ô chạm / vùng hiện nút (toạ độ cảnh) */
  rect: Rect;
  /** điểm neo nút nổi (trên miệng thùng) */
  at: THREE.Vector3;
  /** lớp thức ăn từng ngăn: Thóc · Cỏ khô · Thức ăn cá */
  set(fill: readonly [boolean, boolean, boolean]): void;
}

/** Dựng thùng theo `f.feeder`; không có → `null`. [groundY] = độ cao nền ở tâm thùng. */
export function addFeeder(scene: THREE.Scene, colliders: Colliders, f: FarmSpec, groundY: number): Feeder3D | null {
  const fd = f.feeder;
  if (!fd) return null;
  const c = f.colors;
  const { w, d, h } = fd;
  const y0 = h * LEG; // đáy lòng thùng
  const top = h;
  const body: THREE.BufferGeometry[] = [];
  // 4 chân + đáy + 2 vách dọc + 2 vách đầu + 2 vách ngăn; mép trên vách viền gỗ sẫm
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) body.push(part(BOX, c.darkWood, [sx * (w / 2 - PLANK), y0 / 2, sz * (d / 2 - PLANK)], [PLANK * 1.6, y0, PLANK * 1.6]));
  body.push(part(BOX, c.wood, [0, y0, 0], [w, PLANK, d]));
  const wallH = top - y0;
  for (const sz of [-1, 1]) {
    body.push(part(BOX, c.wood, [0, y0 + wallH / 2, sz * (d / 2 - PLANK / 2)], [w, wallH, PLANK]));
    body.push(part(BOX, c.darkWood, [0, top, sz * (d / 2 - PLANK / 2)], [w + PLANK, PLANK * 0.8, PLANK * 1.4]));
  }
  const cell = (w - PLANK * 4) / 3;
  for (let i = 0; i < 4; i++) {
    const x = -w / 2 + PLANK / 2 + i * (cell + PLANK);
    body.push(part(BOX, i === 0 || i === 3 ? c.wood : c.darkWood, [x, y0 + wallH / 2, 0], [PLANK, wallH * (i === 0 || i === 3 ? 1 : 0.92), d - PLANK]));
  }
  const g = new THREE.Group();
  g.position.set(fd.x, groundY, fd.z);
  g.rotation.y = THREE.MathUtils.degToRad(fd.rotY);
  g.add(new THREE.Mesh(joinParts(body), vertexLambert()));
  // lớp thức ăn mỗi ngăn: mặt phẳng gần miệng + ụ tròn giữa ngăn
  const fillY = top - PLANK * 1.6;
  const inner = d - PLANK * 3;
  const fills = [fd.grain, c.straw, fd.pellet].map((col, i) => {
    const x = -w / 2 + PLANK + cell / 2 + i * (cell + PLANK);
    const parts = [part(BOX, col, [x, fillY, 0], [cell, PLANK, inner]), part(SPHERE, col, [x, fillY + PLANK / 2, 0], [cell * 0.42, PLANK * 1.6, inner * 0.38])];
    if (i === 1) parts.push(part(BOX, c.straw, [x - cell * 0.18, fillY + PLANK * 1.5, inner * 0.12], [cell * 0.5, PLANK * 0.6, PLANK * 0.6], [0, 0.6, 0.3])); // cọng rơm
    if (i === 2) for (const [a, b] of [[-0.25, 0.2], [0.2, -0.15], [0.05, 0.3]]) parts.push(part(SPHERE, col, [x + a * cell, fillY + PLANK * 1.2, b * inner], [PLANK * 0.7, PLANK * 0.6, PLANK * 0.7]));
    const m = new THREE.Mesh(joinParts(parts), vertexLambert());
    m.visible = false;
    g.add(m);
    return m;
  });
  markDynamic(g);
  scene.add(g);
  const swap = Math.round(fd.rotY / 90) % 2 !== 0;
  const [rw, rd] = swap ? [d, w] : [w, d];
  colliders.add(fd.x, fd.z, rw, rd);
  return {
    rect: { x0: fd.x - rw / 2, x1: fd.x + rw / 2, z0: fd.z - rd / 2, z1: fd.z + rd / 2 },
    at: new THREE.Vector3(fd.x, groundY + h + 0.9, fd.z),
    set(fill) {
      fills.forEach((m, i) => (m.visible = fill[i]));
    },
  };
}
