/**
 * Chủ trò Long Cung model tĩnh sống động (V-266, R-NPC-12): **quay cả thân** từ từ nhìn người chơi trong tầm nói, đi xa quay
 * về hướng cũ; mở thoại → **nhún nảy một nhịp** (co dãn kiểu hoạt hình); **chớp mắt** (R-MAT-1 — mí gắn theo khung model);
 * **chi tiết cử động** (`npcUon.ts`); **con ngươi động + biểu cảm mắt** (V-272, R-MAT-3, R-MAT-4 — `conNguoi.ts`): nhìn theo
 * người chơi trong tầm, rảnh thì liếc; tới gần → mở to, thoại → híp cười, Tôm Binh tuần rảnh lâu → lim dim; **cử động cả
 * thân** (V-274 — `npcCuDong.ts`): khớp lớn thân / đầu / tay / càng / chân / đuôi động liên tục + động tác rảnh, đầu dẫn về
 * người chơi, gật theo câu thoại. Hàm thuần ở đầu file — test `npcSong.test.ts`.
 */
import * as THREE from 'three';
import type { NpcSpec } from '../scene/spec';
import { ChopMat } from './chopMat';
import { BIEU_CAM, BieuCamMat, MatNhin } from './conNguoi';
import { createMiMat } from './miMat';
import { cuChiCua, RANH_TRANG_TRI } from './cuChi';
import { cuDong, dauDan, LichRanh, type Ranh } from './npcCuDong';
import { NPC_UON, uonModel } from './npcUon';
import { GLB_HEIGHT } from './glbCharacter';
import { coLiec, gocCui, MAT_NGUOI_CHOI, MAT_TREN_CAO, TAM_NHIN } from './tamNhin';

/** Vào tầm này (m) thì quay cả thân nhìn người chơi; ra quá `+ NHIN_TRE` mới quay về (khỏi giật ở mép) — `TAM_NHIN` (V-339). */
export const NHIN_VAO = TAM_NHIN.quay;
export const NHIN_TRE = TAM_NHIN.quayVe - TAM_NHIN.quay;
/** Quay thân: hằng mượt (1/s) và tốc độ tối đa (rad/s) — từ từ, không xoay phắt. */
const QUAY_MUOT = 3;
const QUAY_MAX = 2.4;
/** Nhún một nhịp khi mở thoại: dài (s), độ co dãn. */
export const NHUN = { dai: 0.35, bien: 0.14 };
/** Độ "đang nói" (râu rung) lên / xuống mượt (1/s). */
const NOI_MUOT = 5;
/** Gật một nhịp khi sang câu thoại mới (s) — V-274. */
export const GAT_DAI = 0.5;

/** Độ gật lúc [t] giây sau khi sang câu (0 → 1 → 0 trong `GAT_DAI`). Thuần. */
export const nhipGat = (t: number): number => (t >= 0 && t < GAT_DAI ? Math.sin((Math.PI * t) / GAT_DAI) : 0);
/** Mắt nhìn vào đầu người chơi: cao trên mặt đất (m). */
export const DAU_NGUOI = 1.6;
/** Hướng nhìn hết cỡ (1) ứng với góc lệch (rad): ngang, dọc. */
export const GOC_NHIN = { ngang: Math.PI / 3, doc: Math.PI / 4 };

/**
 * Hướng nhìn (gx, gy) ∈ [−1, 1]² từ toạ độ đích trong khung mắt: x phải, y xuống, z ra trước mặt. Đích sau lưng (z ≤ 0) →
 * `null` (không nhìn theo được). Thuần.
 */
export function huongNhin(x: number, y: number, z: number): [number, number] | null {
  if (z <= 1e-3) return null;
  const k = (v: number): number => Math.max(-1, Math.min(1, v));
  return [k(Math.atan2(x, z) / GOC_NHIN.ngang), k(Math.atan2(y, z) / GOC_NHIN.doc)];
}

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

/** Ghim mắt để chụp soát (`?mat=…`): hướng con ngươi, độ khép mí trên, độ mở to (Quy: nhướn mày). */
export interface EpMat {
  gx: number;
  gy: number;
  tren: number;
  to: number;
}

/** NPC tĩnh Long Cung đã dựng: `watch` / `update` như `Npc` của `npc.ts`. */
export interface NpcSong {
  watch(px: number, pz: number, line: string | null, py?: number): void;
  update(dt: number): void;
  epMat(ep: EpMat | null): void;
  epRanh(ten: string | null): void;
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
  // cấu hình cử chỉ từ bảng chung (R-NPC-15): động tác rảnh, lim dim
  const muc = cuChiCua(spec.id);
  // con ngươi động + biểu cảm mắt (R-MAT-3, R-MAT-4); lim dim lúc rảnh (`mat.limDim`): Tôm Binh tuần, không phải lính trang trí
  const matNhin = new MatNhin(seed);
  const bieuCam = new BieuCamMat(seed, !!muc.mat.limDim && !im);
  const dich3 = new THREE.Vector3();
  let gan = false;
  // tầm quay thân (5 m) — mở to mắt / nhướn mày khi người chơi tới gần (R-MAT-4); `gan` = tầm liếc 8 m (V-339)
  let ganQuay = false;
  let nhuong = 0;
  let ep: EpMat | null = null;
  let px = 0;
  let pz = 0;
  let time = seed;
  let nhin = false;
  let dich = rotY;
  let nhun = -1;
  let noi = 0;
  let dangNoi = false;
  let lastLine: string | null = null;
  // cúi / ngẩng đầu nhìn người chơi theo chênh cao (V-339): đích (rad), hiện tại (mượt)
  let cuiDich = 0;
  let cui = 0;
  let huongP = 0;
  // cử động cả thân (V-274): lịch động tác rảnh riêng mỗi NPC (hạt giống theo chỗ đứng → lệch pha), đầu dẫn về người chơi,
  // gật theo câu thoại
  const lich = new LichRanh(seed * 7.3 + 1, im ? RANH_TRANG_TRI : muc.ranh);
  let dauYaw = 0;
  let gat = -1;
  let epRanh: string | null = null;
  return {
    epMat(e) {
      ep = e;
    },
    epRanh(ten) {
      epRanh = ten;
    },
    watch(x0, z0, line, py) {
      px = x0;
      pz = z0;
      dangNoi = line !== null;
      if (line !== null && lastLine === null) {
        if (!im) nhun = 0; // mở thoại → nhún một nhịp (khung thoại hiện ngay, không chờ)
        chop.chopNgay();
      }
      if (line !== null && line !== lastLine) gat = 0; // sang câu mới → gật một nhịp
      lastLine = line;
      const x = root.position.x;
      const z = root.position.z;
      const d = Math.hypot(px - x, pz - z);
      ganQuay = coNhin(ganQuay, d, false);
      gan = coLiec(gan, d); // tầm liếc đầu + mắt (cả Tôm Binh trang trí — chỉ đảo mắt, không quay) — V-339
      huongP = huongToi(x, z, px, pz);
      // mắt NPC (chân + cao model × 0,74) so mắt người chơi → cúi / ngẩng (V-339)
      const matNpc = root.position.y + root.scale.y * (body.position.y + MAT_TREN_CAO * GLB_HEIGHT);
      cuiDich = gan || dangNoi ? gocCui(matNpc, (py ?? root.position.y) + MAT_NGUOI_CHOI, d) : 0;
      if (im) return;
      nhin = coNhin(nhin, d, dangNoi);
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
      const bc = bieuCam.update(dt, { gan: ganQuay, cau: lastLine });
      // nhướn (lông mày bạc Quy Thừa Tướng): nửa chừng khi người chơi trong tầm / đang thoại + vọt lên nhịp "mở to"
      nhuong += ((ganQuay || dangNoi ? 0.55 : 0) - nhuong) * (1 - Math.exp(-NOI_MUOT * dt));
      // đầu dẫn trước thân khi thân đang quay về người chơi (lệch còn lại sau khi thân quay xong → 0)
      // trong tầm liếc (chưa quay thân): đầu ngoảnh về người chơi ở nửa trước (V-339)
      const lechP = gocGon(huongP - body.rotation.y);
      const dauDich = nhin ? dauDan(gocGon(dich - body.rotation.y)) : gan && !im && Math.abs(lechP) < Math.PI / 2 ? dauDan(lechP) : 0;
      cui += (cuiDich - cui) * (1 - Math.exp(-3 * dt));
      dauYaw += (dauDich - dauYaw) * (1 - Math.exp(-4 * dt));
      const g = nhipGat(gat);
      if (gat >= 0 && (gat += dt) >= GAT_DAI) gat = -1;
      // động tác rảnh: đang thoại thì lặng dần (chỉ còn động tác nói)
      // ghim để chụp (`?ranh=<kiểu>[@k]` — như `npcDung.ts`; V-339: trước đây `@k` lọt vào tên → không động)
      const [epTen, epK] = epRanh ? epRanh.split('@') : [];
      const r0: Ranh = epTen ? { ten: epTen, k: epK !== undefined ? Number(epK) : 0.5 - 0.5 * Math.cos(time * 2.2), ben: 1 } : lich.update(dt);
      const ranh = { ...r0, k: r0.k * (1 - noi) };
      const dong = cuDong(spec.id, { t: time, ranh, noi, dauYaw, gat: g, im, cui });
      uon?.update(time, noi, ep ? ep.to : Math.min(1, nhuong + 0.45 * bc.to), dong);
      if (mi) {
        const m = chop.update(dt, bc);
        if (ep) Object.assign(m, { tren: ep.tren, duoi: 0 }); // ghim để chụp: không chớp tự do
        mi.dat(m.tren, m.duoi);
        if (mi.nguoi) {
          // hướng tới đầu người chơi trong khung mắt (khung đầu = cha của lưới mí; ma trận khung trước — đủ)
          let toi: [number, number] | null = null;
          if (gan || dangNoi) {
            const t = mi.nguoi.truc;
            const l = mi.mesh.parent!.worldToLocal(dich3.set(px, root.position.y + DAU_NGUOI, pz)).sub(t.p);
            toi = huongNhin(l.dot(t.u), l.dot(t.v), l.dot(t.n));
          }
          const [gx, gy] = ep ? [ep.gx, ep.gy] : matNhin.update(dt, toi);
          mi.nguoi.nhin(gx, gy - BIEU_CAM.nay.cao * bc.nay, ep ? ep.to : bc.to, m.tren + m.duoi);
        }
      }
    },
  };
}
