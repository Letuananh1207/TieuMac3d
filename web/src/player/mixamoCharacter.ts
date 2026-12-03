/**
 * Nhân vật `.glb` có xương chuẩn Mixamo (model Tripo — R-NPC-10): mọi dáng bằng code trên 18 khớp. Nền đi / đứng / chạy /
 * nhảy / ngồi từ `dongTac.ts`; các dáng riêng viết theo 7 khớp (chào, đứng lâu, biểu cảm, làm vườn, gõ mõ, gảy đàn —
 * `dang7.ts`, `bieuCamDang.ts`, `lamVuonDang.ts`) trộn đè bằng `tronDang7`, cùng thứ tự / trọng số như nhánh `autoRig` của
 * `glbCharacter.ts`. Mắt: chớp + theo biểu cảm, ngủ gật gục đầu (R-MAT-1/2 — `chopMat.ts`, mí `miMat.ts`). Nhân vật chính (`opts.player`) đi / chạy bằng dáng đi cũ (`diCuDang`, L-18). Đồ cầm tay làm vườn gắn vào xương `RightHand` ở điểm nắm (R-VUON-13). Mặc đồ `wear` (R-TP-3 / R-TP-6 — `trangPhucRig.ts`).
 */
import type * as THREE from 'three';
import { emotePose } from './bieuCamDang';
import { gayDanNhac } from './gayDanNhac';
import type { Character, MacDo, ToolTip } from './character';
import { ChopMat, mucBieuCam } from './chopMat';
import { RUN_SPEED } from './controller';
import { CHAO, diCuDang, diCuMoi, diCuTien, dungLauDang, gayDanDang, goMoDang, NHIN_QUANH, REST, tronDang7, tronDiCu, VUON_VAI } from './dang7';
import { createGardenProps, type GardenProps } from './doLamVuon';
import { tronCuoi } from './cuoiDang';
import { GO_MO_DI, soTiengGoDi, tayGo, tocGoDi, tronGoMoDi } from './goMoDi';
import { QUY_NGOI, quyMotGoi } from './dangNgoi';
import { DongTac, TINH, tinhTheoModel, type Tinh, type TinhId } from './dongTac';
import { propFor, workPose } from './lamVuonDang';
import { themRanh } from './ranhXuong';
import type { MiMat } from './miMat';
import type { MixamoRig } from './mixamoRig';
import { TrangPhucRig } from './trangPhucRig';
import { tronXin } from './xinDang';

/** Tay buông tham chiếu của nhân vật chính = góc chữ A đo từ xương trừ chừng này (rad) — tay sát thân nhưng không xuyên
 *  áo. Mốc cho dáng riêng (`cal` của `tronDang7`: chào, biểu cảm, gõ mõ…), ngồi, nhảy. */
const ARM_DOWN_GAP = 0.06;
/** L-23: đứng / đi, cánh tay dạng khỏi phương thẳng đứng ~15° (có khe giữa tay và áo) — `dangTay` = phần thêm vào mốc trên. */
const ARM_STAND_OUT = (15 * Math.PI) / 180;
/** Ngồi: tâm khớp háng cách mặt ngồi bấy nhiêu (m, khung model) — đáy hông chạm mặt ngồi như dáng 7 khớp cũ. */
const SIT_SEAT = 0.13;
/** Người chơi ngồi xếp bằng (V-288): hông hạ sâu hơn cho gấu áo chạm đệm / mặt đất, không lơ lửng. */
const SIT_SEAT_PLAYER = 0.07;

export interface MixamoOpts {
  /** tính cách dáng (NPC — R-NPC-10); thiếu = `diem-tinh` */
  tinh?: TinhId;
  seed?: number;
  /** nhân vật người chơi (Q1 2026-11-16): `hoat-bat`, tắt nhìn quanh liên tục (R-DIEU-8 là lúc duy nhất nhìn quanh), tay
   *  buông đo từ xương, đứng / đi dạng ~15° (L-23); dáng đi / chạy là dáng cũ của nhánh `autoRig` (L-18 — `tronDiCu` của `dang7.ts`) */
  player?: boolean;
}

/** Bộ số dáng của nhân vật: người chơi theo Q1 (không đổi bảng `TINH`), NPC theo `tinh`. */
export function tinhFor(opts: MixamoOpts, aPose: number): Tinh {
  if (!opts.player) return tinhTheoModel(TINH[opts.tinh ?? 'diem-tinh'], aPose); // L-42: tay không ép vào thân
  const haTay = Math.max(0, aPose - ARM_DOWN_GAP);
  return { ...TINH['hoat-bat'], nhinQuanh: 0, haTay, dangTay: Math.min(haTay, Math.max(0, ARM_STAND_OUT - ARM_DOWN_GAP)) };
}

/** Độ hạ thân khi ngồi (m): tâm khớp háng xuống còn `SIT_SEAT` trên mặt ngồi. */
export const sitDropFor = (hipY: number, player = false): number => Math.max(0, hipY - (player ? SIT_SEAT_PLAYER : SIT_SEAT));

const ease = (x: number): number => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

export function mixamoCharacter(
  parts: { root: THREE.Group; body: THREE.Group; bob: THREE.Group; model: THREE.Object3D },
  mx: MixamoRig,
  opts: MixamoOpts,
  /** mí mắt (`createMiMat`); `null` = model chưa dò mắt → không chớp */
  mi: MiMat | null = null,
): Character & ToolTip & MacDo & { readonly dong: DongTac; readonly chop: ChopMat; readonly mi: MiMat | null } {
  const { root, body, bob, model } = parts;
  // trang phục (R-TP-3 / R-TP-6, chỉ nhân vật chính): đo vùng lưới gốc lúc còn tư thế gốc — trước khi gắn vào cây / áp dáng
  const phuc = opts.player ? new TrangPhucRig(model) : null;
  bob.add(model);
  const dong = new DongTac(tinhFor(opts, mx.aPose), opts.seed ?? 0);
  const sitDrop = sitDropFor(mx.hipY, !!opts.player);
  // người chơi Tĩnh toạ / bồ đoàn (`state.quy` — V-294): quỳ ngồi trên gót, hông cao hơn xếp bằng
  const quyDrop = Math.max(0, mx.hipY - QUY_NGOI.ghe);
  const hand = mx.bone('handR') ?? mx.bone('foreR');
  let props: GardenProps | null = null;
  let lastYaw = body.rotation.y;
  let nods = 0;
  let chops = 0;
  let time = 0;
  /** Lão Canh (V-305): giữ dáng cầm mõ + dùi sau gõ đầu giờ, nhả dần (1 → 0) — tay không tụt phắt xuống khi bắt đầu đi lại */
  let giuGo = 0;
  // nhân vật chính: dáng đi cũ (L-18) — trạng thái riêng, `dongTac` chỉ dựng dáng đứng / nhảy / ngồi
  const di = opts.player ? diCuMoi() : null;
  const chop = new ChopMat(opts.seed ?? 0);
  return {
    root,
    facing: body,
    dong,
    chop,
    mi,
    toolTip: (out, dir) => props?.tip(out, dir) ?? false,
    wear: (slot, item) => phuc?.wear(slot, item) ?? Promise.resolve(false),
    slotAt: (hit) => phuc?.slotAt(hit) ?? null,
    get worn() {
      return phuc?.mac ?? new Map<string, string>();
    },
    animate(dt, speed, state) {
      time += dt;
      const mps = state?.mps ?? speed * RUN_SPEED;
      let dy = body.rotation.y - lastYaw;
      lastYaw = body.rotation.y;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy)); // quay qua ±π không thành vòng
      // NPC biết đi đứng yên nhìn người chơi, gật khi sang câu thoại (tiểu nhị — R-NPC-10, R-TRA-1)
      if (state?.nod !== undefined && state.nod !== nods) {
        nods = state.nod;
        dong.nodOnce();
        chop.chopNgay();
      }
      const phaTruoc = dong.stepPhase;
      const quy = !!opts.player && !!state?.quy && !state.ride && !state.beg;
      dong.dangNgoi = quy ? QUY_NGOI : null;
      const pose = dong.update(dt, { mps, turn: dt > 0 ? dy / dt : 0, air: state?.air, sit: state?.sit, sitDrop: quy ? quyDrop : sitDrop, tuDi: !!di, look: state?.look });
      const cal = { off: dong.tinh.haTay - REST };
      let move = dong.moving;
      let airB = dong.airborne;
      if (di) {
        diCuTien(di, dt, mps, !!state?.air);
        const d = diCuDang(di);
        tronDiCu(pose, di, d, ease(state?.sit ?? 0));
        bob.rotation.x = d.lean;
        ({ move, airB } = di);
      }
      // chắp tay chào (R-DIEU-8 cũ / Chắp tay R-BIEU-1)
      tronDang7(pose, CHAO, ease(state?.bow ?? 0), cal);
      // đứng lâu (R-DIEU-8): vươn vai, rồi nhìn quanh
      const { stretch, look } = dungLauDang(state?.idle ?? 0);
      tronDang7(pose, VUON_VAI, stretch, cal);
      pose.j.neck[1] += look * NHIN_QUANH * 0.4;
      pose.j.head[1] += look * NHIN_QUANH * 0.6;
      // gõ mõ (R-NPC-8) / gảy đàn (R-NPC-9): đè hẳn dáng tay
      // Lão Canh (V-302): gõ đầu giờ cùng động tác tay của lúc đi tuần (cổ tay + cẳng tay), đầu ngẩng như rao
      if (state?.strike !== undefined && state.diGoMo) {
        tayGo(pose, state.strike, 1, 1);
        pose.j.head[0] -= GO_MO_DI.ngangDau;
        giuGo = 1;
        state.nhipDi = undefined;
      } else if (state?.strike !== undefined) tronDang7(pose, goMoDang(state.strike), 1, cal);
      // Lão Canh đi tuần (V-292 → V-302): giữ mõ + dùi trước bụng, gõ cặp "cốc — cốc" theo nhịp bước, khựng bước khi gõ
      else if (state?.diGoMo) {
        tronGoMoDi(pose, dong.stepPhase, dong.moving);
        giuGo = Math.max(0, giuGo - dt / 0.8);
        tayGo(pose, GO_MO_DI.duiNghi, 0, ease(giuGo));
        // V-300: đếm cú gõ khi đang bước rõ (tay gõ thấy được) — nơi ghép phát tiếng nhỏ
        if (dong.moving > 0.5) state.goDi = (state.goDi ?? 0) + soTiengGoDi(phaTruoc, dong.stepPhase);
        state.nhipDi = tocGoDi(dong.stepPhase);
      }      // nhạc công bục đàn (V-289): gảy theo từng nốt, thân theo câu, đầu nhìn dây / ngước — thay dáng `pluck`
      if (state?.gay) gayDanNhac(pose, state.gay, cal, time);
      else if (state?.pluck !== undefined) tronDang7(pose, gayDanDang(state.pluck, time), 1, cal);
      // ngồi xin (R-NPC-6): bát trước bụng, gậy chống đất bên trái — chỉ khi ngồi
      if (state?.beg) tronXin(pose, dong.tinh.haTay, state.beg * ease(state.sit ?? 0));
      // cưỡi hạc (R-HANH-5): chân dạng hai bên thân hạc, tay đặt trên cổ — thay ngồi xếp bằng
      if (state?.ride) tronCuoi(pose, dong.tinh.haTay, state.ride.w * ease(state.sit ?? 0), state.ride.pitch);
      // biểu cảm (R-BIEU-2) / làm vườn (R-VUON-13): biểu cảm đang diễn thì thắng
      const wk = state?.work;
      const wp = !state?.emote && wk ? workPose(wk.id, wk.t, wk.len) : null;
      const em = state?.emote ? emotePose(state.emote.id, state.emote.t, state.emote.len) : wp;
      const ew = em ? em.w * (1 - move) * (1 - airB) : 0;
      if (em) tronDang7(pose, em, ew, cal);
      // rắc mồi cho cá (V-326): quỳ một gối — chân + hạ thân theo cao háng model
      if (wp?.quy && !state?.emote) quyMotGoi(pose, wp.quy * ew, mx.hipY);
      // mắt (R-MAT-2): híp / nhắm theo biểu cảm, chào, vươn vai, gảy đàn; ngồi nghỉ lâu → ngủ gật, đầu gục theo nhịp thở
      // nhạc công (V-289): mí theo chỗ nhìn (dây → khép hờ, câu chậm → khép thêm, ngước → mở), chớp khi đổi hướng nhìn
      const g = state?.gay;
      const muc = g ? { tren: g.mi, duoi: 0, cham: g.cham, guc: 0 } : mucBieuCam({ emote: state?.emote, bow: ease(state?.bow ?? 0), stretch, pluck: state?.pluck }, dong.tinh.nhipTho);
      if (g && g.chop !== chops) {
        chops = g.chop;
        chop.chopNgay();
      }
      pose.j.neck[0] += muc.guc * 0.4;
      pose.j.head[0] += muc.guc * 0.6;
      if (mi) {
        const m = chop.update(dt, muc);
        mi.dat(m.tren, m.duoi);
      }
      // NPC theo chuẩn cử chỉ (R-NPC-15 — `npcDi.ts`, `danTranh.ts`): động tác rảnh + thân quay nhìn người chơi
      if (!opts.player && state) {
        const r = state.ranh;
        if (r) themRanh(pose, r.ten, r.k, r.ben, time, !!r.giuTay);
        if (state.than) pose.j.hips[1] += state.than;
      }
      mx.apply(pose);
      bob.position.y = pose.lift;
      // đồ cầm tay ở bàn tay phải (R-VUON-13): dựng khi cầm lần đầu
      const held = wk?.id ?? state?.hold;
      const prop = held ? propFor(held) : null;
      if (prop && !props && hand) props = createGardenProps(hand, mx.gripR, { upright: body });
      if (props && hand) {
        props.show(prop);
        props.pose(hand, (wp?.tilt ?? 0) * ew);
      }
      // vật cầm ở Tay ẩn khi đang cầm nông cụ (R-TP-6)
      phuc?.an('tay', !!prop);
    },
  };
}
