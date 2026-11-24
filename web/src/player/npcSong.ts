/**
 * Chủ trò Long Cung model tĩnh sống động (V-266, R-NPC-12): **quay cả thân** từ từ nhìn người chơi trong tầm nói, đi xa quay
 * về hướng cũ; mở thoại → **nhún nảy một nhịp** (co dãn kiểu hoạt hình); **chớp mắt** (R-MAT-1 — mí gắn theo khung model);
 * **chi tiết cử động** (`npcUon.ts`). Hàm thuần ở đầu file — test `npcSong.test.ts`.
 */
import * as THREE from 'three';
import type { NpcSpec } from '../scene/spec';
import { ChopMat } from './chopMat';
import { createMiMat } from './miMat';
import { NPC_UON, uonModel } from './npcUon';

/** Vào tầm này (m) thì quay nhìn người chơi (= tầm nút "Nói chuyện" R-NPC-2); ra quá `+ NHIN_TRE` mới quay về (khỏi giật ở mép). */
export const NHIN_VAO = 2.5;
export const NHIN_TRE = 0.5;
/** Quay thân: hằng mượt (1/s) và tốc độ tối đa (rad/s) — từ từ, không xoay phắt. */
const QUAY_MUOT = 3;
const QUAY_MAX = 2.4;
/** Nhún một nhịp khi mở thoại: dài (s), độ co dãn. */
export const NHUN = { dai: 0.35, bien: 0.14 };
/** Độ "đang nói" (râu rung) lên / xuống mượt (1/s). */
const NOI_MUOT = 5;

/** Góc lệch [a] về khoảng [−π, π). */
export const gocGon = (a: number): number => {
  const t = (((a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  return t - Math.PI;
};

/** Hướng thân (rotation.y, 0 = +z) nhìn từ (x, z) tới (px, pz). */
export const huongToi = (x: number, z: number, px: number, pz: number): number => Math.atan2(px - x, pz - z);

/**
 * Có nhìn người chơi không: đang thoại → có; đang nhìn → giữ tới khi xa từ `NHIN_VAO + NHIN_TRE`; chưa nhìn → nhìn khi gần dưới
 * `NHIN_VAO`. Thuần.
 */
export function coNhin(dangNhin: boolean, d: number, dangNoi: boolean): boolean {
  if (dangNoi) return true;
  return d < (dangNhin ? NHIN_VAO + NHIN_TRE : NHIN_VAO);
}

/** Một bước quay từ [cur] về [dich] sau [dt] giây: mượt, không quá `QUAY_MAX` rad/s, theo đường ngắn. Thuần. */
export function quayToi(cur: number, dich: number, dt: number): number {
  const d = gocGon(dich - cur);
  const buoc = d * (1 - Math.exp(-QUAY_MUOT * dt));
  const max = QUAY_MAX * dt;
  return cur + Math.max(-max, Math.min(max, buoc));
}

/**
 * Nhún một nhịp lúc [t] giây sau khi bấm: nửa đầu co xuống (`sy` < 1), nửa sau vươn lên (`sy` > 1), tắt dần về 1; ngang
 * bù thể tích (`sxz` = 1/√sy). Ngoài [0, `NHUN.dai`) → không đổi. Thuần.
 */
export function nhipNhun(t: number): { sy: number; sxz: number } {
  if (!(t >= 0 && t < NHUN.dai)) return { sy: 1, sxz: 1 };
  const k = t / NHUN.dai;
  const sy = 1 - NHUN.bien * Math.sin(2 * Math.PI * k) * (1 - k);
  return { sy, sxz: 1 / Math.sqrt(sy) };
}

/** Các nhóm của model đã nạp (`loadGlbModel`). */
interface KhungNpc {
  root: THREE.Group;
  body: THREE.Group;
  bob: THREE.Group;
  model: THREE.Object3D;
}

/** NPC tĩnh Long Cung đã dựng: `watch` / `update` như `Npc` của `npc.ts`. */
export interface NpcSong {
  watch(px: number, pz: number, line: string | null): void;
  update(dt: number): void;
}

/**
 * Lắp sống động cho model tĩnh [k] của NPC [spec] (model đã chuẩn hoá, chưa gắn vào `bob`). [im] = NPC trang trí (Tôm Binh hai
 * bên Cua Tướng): không quay / nhún (không nói chuyện) — vẫn chớp, vẫn uốn râu.
 */
export function songDong(spec: NpcSpec, k: KhungNpc, url: string, im: boolean): NpcSong {
  const { root, body, bob, model } = k;
  const uon = uonModel(model, NPC_UON[spec.id] ?? []);
  bob.add(uon ? uon.group : model);
  // mí theo khung file (số dò `mat.json` tính trong khung gltf.scene) — có uốn thì khung là bản sao biến đổi của model
  const mi = createMiMat(model, uon ? uon.khung : model, url);
  const rotY = THREE.MathUtils.degToRad(spec.rotY ?? 0);
  body.rotation.y = rotY;
  const seed = spec.x * 0.37 + spec.z * 0.11;
  const chop = new ChopMat(seed);
  let time = seed;
  let nhin = false;
  let dich = rotY;
  let nhun = -1;
  let noi = 0;
  let dangNoi = false;
  let lastLine: string | null = null;
  return {
    watch(px, pz, line) {
      dangNoi = line !== null;
      if (line !== null && lastLine === null) {
        if (!im) nhun = 0; // mở thoại → nhún một nhịp (khung thoại hiện ngay, không chờ)
        chop.chopNgay();
      }
      lastLine = line;
      if (im) return;
      const x = root.position.x;
      const z = root.position.z;
      nhin = coNhin(nhin, Math.hypot(px - x, pz - z), dangNoi);
      dich = nhin ? huongToi(x, z, px, pz) : rotY;
    },
    update(dt) {
      time += dt;
      body.rotation.y = quayToi(body.rotation.y, dich, dt);
      const n = nhipNhun(nhun);
      if (nhun >= 0 && (nhun += dt) >= NHUN.dai) nhun = -1;
      bob.scale.set(n.sxz, n.sy * (1 + Math.sin(time * 2) * 0.012), n.sxz);
      bob.rotation.z = Math.sin(time * 1.1) * 0.012;
      noi += ((dangNoi ? 1 : 0) - noi) * (1 - Math.exp(-NOI_MUOT * dt));
      uon?.update(time, noi);
      if (mi) {
        const m = chop.update(dt);
        mi.dat(m.tren, m.duoi);
      }
    },
  };
}
