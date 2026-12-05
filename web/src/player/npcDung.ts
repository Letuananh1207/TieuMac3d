/**
 * NPC đứng có xương chuẩn (model Tripo, xương Mixamo — R-NPC-10) theo chuẩn cử chỉ chung (R-NPC-15, V-276, bảng `CU_CHI`):
 * thở / dồn trọng tâm / nhìn quanh (`DongTac`) + động tác rảnh riêng vai mỗi 4–9 s (`LichRanh` + `RANH_XUONG`) + **quay cả thân**
 * nhìn người chơi trong tầm nói (như chủ trò Long Cung — `npcSong.ts`; về hướng đặc tả khi đi xa), đầu dẫn trước · gật khi sang
 * câu, nhún một nhịp khi mở thoại · chớp mắt (R-MAT-1) · con ngươi động + mở to khi tới gần (R-MAT-3/4, chỉ model đã duyệt mắt).
 * Xa từ `CU_CHI_XA` → tắt động tác rảnh / mắt động, cập nhật dáng cách khung.
 */
import * as THREE from 'three';
import type { NpcSpec } from '../scene/spec';
import { ChopMat } from './chopMat';
import { BIEU_CAM, BieuCamMat, MatNhin } from './conNguoi';
import { cuChiCua, cuChiGan } from './cuChi';
import { DongTac, lookYaw, TINH, tinhTheoModel } from './dongTac';
import type { MiMat } from './miMat';
import type { mixamoRig } from './mixamoRig';
import type { Npc } from './npc';
import { LichRanh, type Ranh } from './npcCuDong';
import { coNhin, DAU_NGUOI, huongNhin, huongToi, nhipNhun, NHUN, quayToi } from './npcSong';
import { KHOP_TAY, themRanh } from './ranhXuong';
import { GLB_HEIGHT } from './glbCharacter';
import { coLiec, gocCui, MAT_NGUOI_CHOI, MAT_TREN_CAO } from './tamNhin';

/** Nhún khi mở thoại của NPC người: phần biên độ nhún hoạt hình của Long Cung (`NHUN`). */
export const NHUN_NGUOI = 0.5;
/** Độ "đang nói" lên / xuống mượt (1/s) — động tác rảnh lặng dần khi thoại. */
const NOI_MUOT = 5;

/** Đầu vào cho phòng thử: ghim một động tác rảnh ở độ [k] (`null` = chạy theo thời gian). */
export interface EpRanhXuong {
  ten: string;
  k: number | null;
}

/** Dựng NPC đứng [spec] từ model có xương [mx] (đã chuẩn hoá trong `root` / `body` / `bob`); [mi] = mí mắt (thiếu = không chớp). */
export function standingMixamoNpc(
  spec: NpcSpec,
  root: THREE.Group,
  body: THREE.Group,
  bob: THREE.Group,
  model: THREE.Object3D,
  mx: NonNullable<ReturnType<typeof mixamoRig>>,
  mi: MiMat | null,
): Npc {
  bob.add(model);
  const muc = cuChiCua(spec.id);
  const rotY = THREE.MathUtils.degToRad(spec.rotY ?? 0);
  body.rotation.y = rotY;
  const seed = spec.x * 0.37 + spec.z * 0.11;
  const dong = new DongTac(tinhTheoModel(TINH[muc.tinh ?? 'diem-tinh'], mx.aPose), seed); // L-42: tay không ép vào thân
  const chop = new ChopMat(seed); // mắt (R-MAT-1): chớp lệch nhịp theo vị trí
  const lich = new LichRanh(seed * 7.3 + 1, muc.ranh);
  const bieuCam = new BieuCamMat(seed, !!muc.mat.limDim);
  const matNhin = muc.mat.conNguoi && mi?.nguoi ? new MatNhin(seed) : null;
  const dich3 = new THREE.Vector3();
  const caThan = muc.nhin === 'ca-than';
  let look: number | null = null;
  let lastLine: string | null = null;
  let px = 0;
  let pz = 0;
  let gan = false; // tầm liếc 8 m — mắt nhìn theo (V-339)
  let ganQuay = false; // tầm quay thân 5 m — mở to mắt khi tới gần (R-MAT-4)
  let cui = 0;
  let nhin = false;
  let dich = rotY;
  let nhun = -1;
  let noi = 0;
  let dangNoi = false;
  let xa = false;
  let le = 0; // dt dồn của khung bỏ (xa)
  let lech = false;
  let time = seed;
  let ep: EpRanhXuong | null = null;
  return {
    id: spec.id,
    root,
    dong,
    epRanh(ten) {
      ep = ten ? { ten: ten.split('@')[0], k: ten.includes('@') ? Number(ten.split('@')[1]) : null } : null;
    },
    watch(x0, z0, line, py) {
      px = x0;
      pz = z0;
      dangNoi = line !== null;
      if (line !== null && lastLine === null && muc.gat) nhun = 0; // mở thoại → nhún một nhịp
      if (line !== null && line !== lastLine) {
        if (muc.gat) dong.nodOnce();
        chop.chopNgay(); // gật thì chớp cùng lúc (R-MAT-1)
      }
      lastLine = line;
      const x = root.position.x;
      const z = root.position.z;
      const d = Math.hypot(px - x, pz - z);
      xa = !cuChiGan(d);
      gan = coLiec(gan, d);
      ganQuay = coNhin(ganQuay, d, false);
      // cúi / ngẩng theo chênh cao mắt NPC ↔ mắt người chơi (V-339)
      cui = gocCui(root.position.y + root.scale.y * (body.position.y + MAT_TREN_CAO * GLB_HEIGHT), (py ?? root.position.y) + MAT_NGUOI_CHOI, d);
      if (caThan) {
        nhin = coNhin(nhin, d, dangNoi);
        dich = nhin ? huongToi(x, z, px, pz) : rotY;
      }
      look = muc.nhin === 'khong' ? null : lookYaw(x, z, body.rotation.y, px, pz, dangNoi);
    },
    update(dt0) {
      // xa: cập nhật cách khung (dồn dt) — R-NPC-15
      if (xa && !ep) {
        lech = !lech;
        le += dt0;
        if (lech) return;
      }
      const dt = dt0 + le;
      le = 0;
      time += dt;
      if (caThan) body.rotation.y = quayToi(body.rotation.y, dich, dt);
      noi += ((dangNoi ? 1 : 0) - noi) * (1 - Math.exp(-NOI_MUOT * dt));
      const pose = dong.update(dt, { mps: 0, look, lookPitch: cui });
      const r0: Ranh = ep
        ? { ten: ep.ten, k: ep.k ?? 0.5 - 0.5 * Math.cos(time * 2.2), ben: 1 }
        : xa ? { ten: null, k: 0, ben: 1 } : lich.update(dt);
      themRanh(pose, r0.ten, r0.k * (ep ? 1 : 1 - noi), r0.ben, time, !!muc.giuTay);
      if (muc.giuTay) for (const k of KHOP_TAY) pose.j[k].fill(0); // giữ nguyên tay như model (đồ cầm không méo)
      mx.apply(pose);
      const n = nhipNhun(nhun);
      if (nhun >= 0 && (nhun += dt) >= NHUN.dai) nhun = -1;
      const sy = 1 + (n.sy - 1) * NHUN_NGUOI;
      const sxz = 1 + (n.sxz - 1) * NHUN_NGUOI;
      bob.scale.set(sxz, sy, sxz);
      bob.position.y = pose.lift;
      if (!mi) return;
      const bc = bieuCam.update(dt, { gan: ganQuay && !xa, cau: lastLine });
      const m = chop.update(dt, bc);
      mi.dat(m.tren, m.duoi);
      if (!mi.nguoi || !matNhin || xa) return;
      let toi: [number, number] | null = null;
      if (gan || dangNoi) {
        const t = mi.nguoi.truc;
        const l = mi.mesh.parent!.worldToLocal(dich3.set(px, root.position.y + DAU_NGUOI, pz)).sub(t.p);
        toi = huongNhin(l.dot(t.u), l.dot(t.v), l.dot(t.n));
      }
      const [gx, gy] = matNhin.update(dt, toi);
      mi.nguoi.nhin(gx, gy - BIEU_CAM.nay.cao * bc.nay, bc.to * muc.mat.moTo, m.tren + m.duoi);
    },
  };
}
