/**
 * Hốc núi (V-244, `alcoves`): khoét vào chân vách — Truyền Tống Đài lùi vào dưới sân Học Đường. Sàn là một bục phẳng khai
 * riêng trong `terrain.plateaus` (lưới độ cao không có mái hắt); ở đây dựng vách đá hai bên + vách sau + mái đá che phần
 * lưới độ cao bị hạ, mặt mái thành tấm tầng trên (`upper`) cho sân phía trên. Hình suy từ `alcoveLayout` (thuần, dùng chung
 * với vật cản, lan can bục, mặt nạ cỏ). Ngân sách: hộp đá một màu đứng yên → `mergeStatic` gộp 1 draw call. `rocky` (V-246): phủ đá
 * tự nhiên + cửa vòm đá (`hocNuiDa.ts`), hộp lõi vẫn dựng để kín khối.
 */
import * as THREE from 'three';
import type { Colliders } from '../collision/colliders';
import type { Pad } from '../collision/ground';
import { box } from './kien_truc/hinh';
import { addRockyAlcove } from './hocNuiDa';
import type { AlcoveSpec } from './spec';

const WALL = 2.4;
const BACK = 3;
const COLOR = '#7a7d74';
/** Mặt trên vách / mái thấp hơn `topY` chút — sân lát của bục phía trên (nổi 3 cm) phủ lên, không chớp. */
const TOP_GAP = 0.02;

/** Hộp đá thẳng trục (toạ độ cảnh). `block` = vật cản cho người đứng ở sàn hốc. */
export interface AlcoveBlock {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  y0: number;
  y1: number;
  block: boolean;
}

export interface AlcoveLayout {
  /** chữ nhật lòng hốc (sàn) */
  inner: { x0: number; x1: number; z0: number; z1: number };
  /** chữ nhật mái (kể vách) — mặt mái là sân phía trên */
  roof: { x0: number; x1: number; z0: number; z1: number };
  blocks: AlcoveBlock[];
}

/** Hình hốc suy từ đặc tả. Miệng hốc mở về +z (nam). */
export function alcoveLayout(a: AlcoveSpec): AlcoveLayout {
  const x0 = Math.min(a.from[0], a.to[0]);
  const x1 = Math.max(a.from[0], a.to[0]);
  const z0 = Math.min(a.from[1], a.to[1]);
  const z1 = Math.max(a.from[1], a.to[1]);
  const w = a.wall ?? WALL;
  const b = a.back ?? BACK;
  const top = a.topY - TOP_GAP;
  const roof = { x0: x0 - w, x1: x1 + w, z0: z0 - b, z1: a.roofTo };
  return {
    inner: { x0, x1, z0, z1 },
    roof,
    blocks: [
      { x0: x0 - w, x1: x0, z0: z0 - b, z1, y0: a.floorY - 0.5, y1: top, block: true },
      { x0: x1, x1: x1 + w, z0: z0 - b, z1, y0: a.floorY - 0.5, y1: top, block: true },
      { x0, x1, z0: z0 - b, z1: z0, y0: a.floorY - 0.5, y1: top, block: true },
      { x0, x1, z0, z1: a.roofTo, y0: a.ceilY, y1: top, block: false },
    ],
  };
}

/** (x, z) có nằm dưới mái một hốc nào không (lan can bục chạy qua mép mái không chặn người dưới hốc). */
export function underAlcoveRoof(alcoves: AlcoveSpec[], x: number, z: number, margin = 0.6): boolean {
  return alcoves.some((a) => {
    const r = alcoveLayout(a).roof;
    return x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1 + margin;
  });
}

/** Dựng các hốc + vật cản (vách chặn người ở sàn, dưới đáy mái); trả tấm tầng trên của mặt mái. */
export function addAlcoves(scene: THREE.Scene, colliders: Colliders, alcoves: AlcoveSpec[]): Pad[] {
  const pads: Pad[] = [];
  for (const a of alcoves) {
    const L = alcoveLayout(a);
    const color = a.color ?? COLOR;
    for (const k of L.blocks) {
      const [w, h, d] = [k.x1 - k.x0, k.y1 - k.y0, k.z1 - k.z0];
      scene.add(box(w, h, d, color, (k.x0 + k.x1) / 2, (k.y0 + k.y1) / 2, (k.z0 + k.z1) / 2));
      if (k.block) colliders.add((k.x0 + k.x1) / 2, (k.z0 + k.z1) / 2, w, d, 0, { maxY: a.ceilY - 0.5 });
    }
    const r = L.roof;
    pads.push({ minX: r.x0, maxX: r.x1, minZ: r.z0, maxZ: r.z1, y: a.topY, upper: true });
    if (a.rocky) {
      // đá tự nhiên + cửa vòm (V-246): chỉ thêm hình, vật cản / tấm như trên
      const g = new THREE.Group();
      addRockyAlcove(g, a, L);
      scene.add(g);
      continue;
    }
    // mép mái lởm chởm: mấy khối đá rủ xuống dưới đáy mái (cùng màu → cùng draw call)
    const { x0, x1 } = L.inner;
    const n = Math.max(3, Math.round((x1 - x0) / 3));
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const drop = 0.5 + 0.4 * Math.abs(Math.sin(i * 2.3 + 1));
      const m = box(((x1 - x0) / n) * 0.9, drop, 1.2, color, x0 + (x1 - x0) * t, a.ceilY - drop / 2 + 0.05, a.roofTo - 0.7);
      m.rotation.z = Math.sin(i * 1.7) * 0.12;
      scene.add(m);
    }
  }
  return pads;
}
