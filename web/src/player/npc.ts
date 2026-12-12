import * as THREE from 'three';
import type { Circle, Colliders } from '../collision/colliders';
import { mergeVertexColors } from '../scene/merge';
import { GAME_NPC_IDS, type NpcSpec } from '../scene/spec';
import { autoRig, type RigShape } from './autoRig';
import type { Character, CharacterState } from './character';
import { createDiscipleCharacter, type DiscipleColors } from './discipleCharacter';
import { lookYaw, type DongTac, type TinhId } from './dongTac';
import { CU_CHI, cuChiCua, cuChiGan } from './cuChi';
import { gocKhoi, ranhKhoi } from './khoiCuDong';
import { LichRanh, type Ranh } from './npcCuDong';
import { NHUN_NGUOI, standingMixamoNpc } from './npcDung';
import { GLB_HEIGHT, loadGlbCharacter, loadGlbModel } from './glbCharacter';
import { mixamoRig } from './mixamoRig';
import { createMiMat } from './miMat';
import { createLongCungBlock, hasLongCungBlock } from './npcLongCung';
import { TAM_NHIN } from './tamNhin';
import { coNhin, GAT_DAI, huongToi, nhipGat, nhipNhun, NHUN, quayToi, songDong } from './npcSong';

/** Bán kính vật cản tròn của NPC (R-NPC-1). */
export const NPC_RADIUS = 0.45;
/** R-NPC-1: NPC cách nhân vật từ khoảng này (m) trở lên thì ẩn (không vẽ, không cử động). */
export const NPC_HIDE_DIST = 35;
/** R-NPC-2: người chơi gần hơn khoảng này (m) thì hiện nút "Nói chuyện". */
export const NPC_TALK_DIST: number = TAM_NHIN.noi;

/** Model NPC: `design/models/<mã>.glb` (tạo bằng /tai-nguyen). Vite gói file vào bản build (offline). */
const MODELS = import.meta.glob('../../../design/models/*.glb', { query: '?url', import: 'default', eager: true }) as Record<
  string,
  string
>;

/**
 * Dáng từng model NPC để tự gắn xương (đo trên ảnh 4 góc `design/models/anh/<mã>-truoc.png`, phần của chiều cao /
 * bề rộng cả hai tay) + góc hạ tay từ tư thế chữ A về buông xuôi. Model chưa đo → không gắn xương, chỉ thở.
 */
const NPC_RIGS: Record<string, { shape: Partial<RigShape>; armDown: number }> = {
  // Sư phụ: áo rộng, tay áo thụng — vai cao, ranh giới thân / tay áo ở 28 % W ngang bàn tay
  'su-phu': { shape: { hip: 0.34, neck: 0.62, shoulderY: 0.6, shoulderX: 0.16, torsoLowX: 0.285, handY: 0.225, legTop: 0.06 }, armDown: 0.5 },
  // Tiểu Mặc: đầu to, vai thấp; kiếm sau lưng nằm trong thân (dưới bàn tay / sát trục) nên không theo tay
  'tieu-mac': { shape: { hip: 0.3, neck: 0.53, shoulderY: 0.49, shoulderX: 0.18, torsoLowX: 0.22, handY: 0.23, legTop: 0.11 }, armDown: 0.45 },
};

/** R-NPC-10: tính cách dáng của NPC có xương chuẩn (model Tripo); thiếu → điềm tĩnh. Nguồn: `CU_CHI` (`cuChi.ts`, R-NPC-15). */
export const NPC_TINH: Readonly<Record<string, TinhId>> = Object.fromEntries(
  Object.entries(CU_CHI).flatMap(([id, m]) => (m.tinh ? [[id, m.tinh]] : [])),
);

/** NPC ngồi xin (R-NPC-6): model cầm sẵn bát + gậy → dáng tay `xinDang.ts` khi ngồi. */
const NPC_XIN: readonly string[] = ['khat-nhi'];

/**
 * NPC đứng cầm đồ bằng tay (R-NPC-1 ngoại lệ, V-252): model Tripo nặn sẵn dáng tay cầm (bàn tính hai tay, kéo + chống hông) —
 * giữ nguyên tay như model, không hạ / đung đưa (hạ tay kéo méo đồ cầm vì đồ bám xương bàn tay). Nguồn: `CU_CHI` `giuTay`.
 */
export const NPC_GIU_TAY: readonly string[] = Object.keys(CU_CHI).filter((id) => CU_CHI[id].giuTay);

/**
 * Model Tripo không xương của chủ trò Long Cung (V-264b, R-NPC-12): thân không gắn xương người (tay áo rộng, dải lụa, đuôi,
 * càng bị méo theo vùng) — thở / nhún, quay cả thân nhìn người chơi, nhún khi mở thoại, chớp mắt, uốn phần nhỏ (V-266,
 * `npcSong.ts`, `npcUon.ts`). `cao` (m) = đỉnh chùm lông / râu / sừng, theo ảnh so cỡ đã duyệt
 * (`design/models/anh/<mã>-so-co.png`, nhân vật chính `GLB_HEIGHT`); `scale` của đặc tả nhân thêm. `nang`: nâng thân thêm (m) khi đứng trên vật
 * riêng — Quy Thừa Tướng bỏ đệm, đứng thẳng trên sàn Thuỷ Tạ (V-275, người dùng 2026-11-24). Có model thì `pose: 'ngoi'` của đặc tả bỏ qua (model đứng; khối dự phòng vẫn ngồi).
 */
export const NPC_MODEL_TINH: Readonly<Record<string, { cao: number; nang?: number }>> = {
  'quy-thua-tuong': { cao: 2.3 },
  'cua-tuong': { cao: 2.5 },
  'tom-binh': { cao: 2.6 },
  'long-nu': { cao: 2.4 },
  // Long Vương: cỡ đã đặt bằng `scale` 1,45 trong đặc tả → cao gốc GLB_HEIGHT (2,1)
  'long-vuong': { cao: 2.1 },
};

/** Hệ số co của model NPC [spec] (model đã chuẩn cao `GLB_HEIGHT`): `scale` đặc tả × cao riêng (`NPC_MODEL_TINH`). */
export const npcModelScale = (spec: NpcSpec): number => (spec.scale ?? 1) * (NPC_MODEL_TINH[spec.id]?.cao ?? GLB_HEIGHT) / GLB_HEIGHT;

/** NPC [spec] dựng bằng `Character` (đi / ngồi / phục vụ) — trừ model tĩnh Long Cung đã có file (đứng dù đặc tả ngồi). */
const dungCharacter = (spec: NpcSpec): boolean => isMovingSpec(spec) && !(spec.id in NPC_MODEL_TINH && npcModelUrl(spec.id));

export interface Npc {
  /** mã NPC (đặc tả cảnh `npcs[].id`) — dùng tra hội thoại */
  readonly id: string;
  readonly root: THREE.Object3D;
  /** Mỗi khung hình: thở, tay buông khẽ đung đưa, thỉnh thoảng nhìn quanh. Giữ nguyên hướng đặc tả (R-NPC-1). */
  update(dt: number): void;
  /**
   * R-NPC-10 (NPC có xương chuẩn): người chơi đang ở (px, pz); `line` = mã câu thoại đang hiện nếu đang thoại với NPC
   * này, không thì `null` — đổi câu thì gật. Gọi trước `update` mỗi khung; NPC khác bỏ qua.
   */
  /** [py] = cao chân người chơi (m) — cúi / ngẩng đầu theo chênh cao (V-339); thiếu = cùng nền với NPC */
  watch?(px: number, pz: number, line: string | null, py?: number): void;
  /** bộ động tác (NPC có xương chuẩn) — phòng thử Canvas 3D `?dang=dong-tac` chỉnh `tinh` trực tiếp */
  readonly dong?: DongTac;
  /** vật cản tròn của NPC (`placeNpcs` gắn) — NPC biết đi dời `x`, `z` theo mình (R-NPC-7) */
  block?: Circle;
  /** NPC trang trí (`trangTri` của đặc tả — V-264): không nút "Nói chuyện" */
  im?: boolean;
  /** phòng thử Canvas 3D `?mat=…` (chụp soát — V-272): ghim hướng con ngươi, độ khép mí trên, mở to; `null` = thả */
  epMat?(ep: { gx: number; gy: number; tren: number; to: number } | null): void;
  /**
   * phòng thử Canvas 3D `?ranh=…` (chụp dãy khung — V-274, V-276): chạy mãi một động tác rảnh (chủ trò Long Cung; NPC đứng có
   * xương: `tên@k` ghim độ 0…1); `null` = thả
   */
  epRanh?(ten: string | null): void;
}

/**
 * NPC biết đi (`route` — R-NPC-7) hoặc ngồi (`pose: 'ngoi'` — R-NPC-6): dựng bằng hợp đồng `Character` (dáng đi / ngồi lập
 * trình sẵn của `glbCharacter.ts`). Nơi ghép (`townNpcs.ts`) đặt vị trí, hướng (`character.facing`) và `motion` mỗi khung.
 */
export interface MovingNpc extends Npc {
  readonly spec: NpcSpec;
  readonly character: Character;
  /**
   * dáng khung này: tốc độ (m/s), ngồi 0…1, gõ mõ (`strike`); tiểu nhị (R-TRA-1): đồ cầm tay (`hold`, mã `lamVuonDang` — ấm trà
   * là `rot`), động tác (`work` — rót), `watch` = đang đứng ở quầy → `watch()` nhìn người chơi / gật (R-NPC-10)
   */
  readonly motion: { mps: number; sit: number; strike?: number; goDi?: number; nhipDi?: number; hold?: string; work?: { id: string; t: number; len: number }; watch?: boolean };
}

/**
 * NPC phục vụ đi theo việc (R-TRA-1): dựng bằng `Character` như NPC biết đi nhưng không có `route` — file ghép riêng lái. Mặc Ông
 * (`su-phu`): đi hiên ↔ bục giảng, viết / chỉ bảng trong buổi giảng (R-LOP-9 — `web/src/buoiGiang.ts`).
 */
export const SERVING_NPC_IDS: readonly string[] = ['tieu-nhi', 'su-phu'];

/** NPC có đường đi, ngồi, hoặc phục vụ → dựng bằng `Character` thay cho dáng đứng tại chỗ. */
export const isMovingSpec = (s: NpcSpec): boolean => !!s.route || s.pose === 'ngoi' || SERVING_NPC_IDS.includes(s.id);

/** Dựng NPC biết đi / ngồi từ model [url]. */
export async function createMovingNpc(spec: NpcSpec, url: string): Promise<MovingNpc> {
  const character = await loadGlbCharacter(url, { tinh: NPC_TINH[spec.id], seed: spec.x * 0.37 + spec.z * 0.11 });
  character.root.scale.setScalar(spec.scale ?? 1);
  character.facing.rotation.y = THREE.MathUtils.degToRad(spec.rotY ?? 0);
  const motion = { mps: 0, sit: spec.pose === 'ngoi' ? 1 : 0 } as MovingNpc['motion'];
  const state: CharacterState = { mps: 0, air: false, vy: 0, sit: 0, bow: 0, idle: 0, beg: NPC_XIN.includes(spec.id) ? 1 : undefined };
  let lastLine: string | null = null;
  const npc: MovingNpc = {
    id: spec.id,
    spec,
    root: character.root,
    character,
    motion,
    update(dt) {
      state.mps = motion.mps;
      state.sit = motion.sit;
      state.strike = motion.strike;
      state.hold = motion.hold;
      state.work = motion.work;
      if (!motion.watch) state.look = undefined;
      state.idle = motion.mps > 0 || motion.work ? 0 : state.idle + dt;
      character.animate(dt, 0, state);
    },
  };
  // NPC phục vụ đứng ở quầy: nhìn người chơi, gật khi sang câu thoại (R-NPC-10) — NPC đi vòng / ngồi giữ như cũ
  if (SERVING_NPC_IDS.includes(spec.id))
    npc.watch = (px, pz, line) => {
      if (!motion.watch) return;
      const at = character.root.position;
      state.look = lookYaw(at.x, at.z, character.facing.rotation.y, px, pz, line !== null);
      if (line !== null && line !== lastLine) state.nod = (state.nod ?? 0) + 1;
      lastLine = line;
    };
  return npc;
}

/** Model của NPC [id] (`design/models/<mã>.glb`); không có → `undefined`. */
export const npcModelUrl = (id: string): string | undefined => MODELS[`../../../design/models/${id}.glb`];

/**
 * NPC đứng tại chỗ theo đặc tả (R-NPC-1). Model có xương chuẩn → cử chỉ chung (`npcDung.ts`, R-NPC-15: quay thân nhìn người
 * chơi trong tầm nói, động tác rảnh…); model không xương cũ → giữ hướng đặc tả. Model AI ở tư thế chữ A → tự gắn xương theo dáng riêng (`NPC_RIGS`) để buông tay xuôi. Thiếu file → `null`.
 * Đặt vị trí (`root`) và vật cản là việc của nơi gọi.
 */
export async function createNpc(spec: NpcSpec): Promise<Npc | null> {
  const url = MODELS[`../../../design/models/${spec.id}.glb`];
  if (!url) return null;
  const { model, root, body, bob } = await loadGlbModel(url);
  root.scale.setScalar(npcModelScale(spec)); // thiếu `scale` = 1 (như cũ)
  body.position.y = NPC_MODEL_TINH[spec.id]?.nang ?? 0;
  const mx = mixamoRig(model);
  if (mx) return standingMixamoNpc(spec, root, body, bob, model, mx, createMiMat(model, mx.bone('head')!, url));
  if (spec.id in NPC_MODEL_TINH) return { id: spec.id, root, ...songDong(spec, { root, body, bob, model }, url, !!spec.trangTri) }; // V-266
  const tune = NPC_RIGS[spec.id];
  const rig = tune ? autoRig(model, GLB_HEIGHT, tune.shape) : null;
  bob.add(rig ? rig.group : model);
  body.rotation.y = THREE.MathUtils.degToRad(spec.rotY ?? 0); // 0 = mặt trước nhìn về +z
  let time = spec.x * 0.37 + spec.z * 0.11; // lệch nhịp giữa các NPC
  return {
    id: spec.id,
    root,
    update(dt) {
      time += dt;
      bob.scale.y = 1 + Math.sin(time * 2) * 0.012;
      bob.rotation.z = Math.sin(time * 1.1) * 0.012;
      if (!rig || !tune) return;
      const r = rig.rig;
      // tay buông, hơi đưa ra trước, đung đưa rất khẽ theo nhịp thở (tay trái ở +x: rotation.z âm = khép vào thân)
      const sway = Math.sin(time * 2) * 0.025;
      r.armL.rotation.set(-0.1 + Math.sin(time * 1.3) * 0.03, 0, -(tune.armDown + sway));
      r.armR.rotation.set(-0.1 + Math.sin(time * 1.3 + 1.7) * 0.03, 0, tune.armDown + sway);
      // nhìn quanh chậm: hai nhịp sin lệch nhau → không lặp đều
      r.head.rotation.y = Math.sin(time * 0.31) * Math.sin(time * 0.13) * 0.18;
      r.head.rotation.x = Math.sin(time * 0.5) * 0.03;
    },
  };
}

/**
 * Màu áo thế khối của NPC trò chơi chưa có model (R-NPC-1, V-66 B4). Dáng đệ tử khối (`discipleCharacter.ts`) — bản đẹp
 * qua `/tai-nguyen`.
 */
export const BLOCK_NPC_COLORS: Readonly<Record<string, DiscipleColors>> = {
  // Tô đại nương (Tiệm may — concept B 2026-11-22.33): áo khoác hồng san hô, viền ngà, tóc đen búi
  'tho-may': { robe: '#e27d72', trim: '#efe3cc', hair: '#2a2420', jade: '#c9a24a' },
  // Phúc đại thúc (Tạp hoá, V-253 — concept B phiếu 2026-11-22-concept-npc-cua-hang): áo nâu vàng, viền nâu sẫm, tóc đen
  'chuong-quy': { robe: '#9a7440', trim: '#4f3b28', hair: '#2a2420', jade: '#c9a24a' },
  // Thôn Hạnh Hoa (V-335 — concept 2026-12-05.4; chờ model): Trưởng làng áo xám tóc bạc · bà bán hàng áo lam váy đỏ · bác nông dân
  // áo nâu đất · người thu mua áo lam nhạt · mục đồng áo vàng rơm
  'truong-lang': { robe: '#8e8c86', trim: '#5a5650', hair: '#e8e4dc', jade: '#6f8a4a' },
  'ba-ban-hang': { robe: '#5a78a8', trim: '#b8574a', hair: '#2a2420', jade: '#c9a24a' },
  'bac-nong-dan': { robe: '#7a5a3c', trim: '#3f2e1e', hair: '#2a2420', jade: '#6f8a4a' },
  'nguoi-thu-mua': { robe: '#9ab4c8', trim: '#4a5a6a', hair: '#2a2420', jade: '#c9a24a' },
  'muc-dong': { robe: '#d6b464', trim: '#6a5236', hair: '#2a2420', jade: '#7aa24e' },
  // Lão Trúc (V-353 — thầy HSK 1–2 ở Học Đường, V-360; chờ model /tai-nguyen): ẩn sĩ áo trắng ngả xanh trúc, viền xanh trúc, tóc bạc
  'thanh-truc': { robe: '#e6eee2', trim: '#5f8a5a', hair: '#dcd8d0', jade: '#6f8a4a' },
  // Hồi 1 (V-363, R-NPC-16 — chờ model): Mẹ áo chàm nhạt · người buôn phương xa áo tía viền vàng · Tô Hũ áo cam (căng tin) ·
  // Tạ Lăng Ba áo bạc viền lam (nhà Tạ, Viện Rùa) · Lam Yên áo lam sóng · Càng áo đỏ cua · Phó viện trưởng Ninh áo nâu trầm tóc bạc ·
  // 3 học sinh áo đồng phục lục / vàng nhạt / hồng nhạt
  me: { robe: '#6d7f99', trim: '#c9b48a', hair: '#2a2420', jade: '#6f8a4a' },
  'nguoi-buon': { robe: '#6a3d78', trim: '#d9a83a', hair: '#2a2420', jade: '#c9a24a' },
  'to-hu': { robe: '#e0893a', trim: '#7a4a24', hair: '#2a2420', jade: '#c9a24a' },
  'lang-ba': { robe: '#c9ccd4', trim: '#3a6ea8', hair: '#1e1a18', jade: '#2f8a78' },
  'lam-yen': { robe: '#3f86a8', trim: '#f2c14e', hair: '#1e1a18', jade: '#c9a24a' },
  cang: { robe: '#c8402e', trim: '#f0c060', hair: '#5a2a1e', jade: '#c9a24a' },
  ninh: { robe: '#6e5a48', trim: '#2e2620', hair: '#cfcac0', jade: '#6f8a4a' },
  'hoc-sinh-1': { robe: '#7fa86a', trim: '#3e5a34', hair: '#2a2420', jade: '#c9a24a' },
  'hoc-sinh-2': { robe: '#e0cf86', trim: '#7a6a3a', hair: '#2a2420', jade: '#6f8a4a' },
  'hoc-sinh-3': { robe: '#e0a8b0', trim: '#8a4a54', hair: '#2a2420', jade: '#c9a24a' },
};

/** Ngồi xếp bằng (thế khối): hạ thân xuống — vạt áo chìm dưới mặt đệm (m). */
const BLOCK_SIT_DROP = 0.42;

/**
 * NPC trò chơi chưa có model (R-NPC-1): đệ tử khối đổi màu áo, **gộp thành 1 khối màu theo đỉnh** (+ đĩa bóng) — 2 draw call
 * mỗi NPC; dáng ngồi = hạ thân. Cử chỉ khối theo chuẩn chung (R-NPC-15, `CU_CHI`, V-276): thở + lắc lư / gật gù nhẹ, 2 động tác
 * rảnh khối (`khoiCuDong.ts`), **quay cả khối** nhìn người chơi trong tầm nói (về hướng đặc tả khi đi xa — như Long Cung
 * `npcSong.ts`), nhún một nhịp khi mở thoại + gật khi sang câu. NPC trang trí (`trangTri`): chỉ thở, lắc lư nửa biên độ.
 * Xa từ `CU_CHI_XA` → tắt động tác rảnh.
 */
export function createBlockNpc(spec: NpcSpec): Npc {
  // chủ trò Long Cung (V-264): khối hình con vật — tự ngồi / đứng theo dáng riêng
  const loai = hasLongCungBlock(spec.id);
  const c = loai ? createLongCungBlock(spec.id, spec.the) : createDiscipleCharacter(BLOCK_NPC_COLORS[spec.id] ?? {});
  if (!loai) (c as ReturnType<typeof createDiscipleCharacter>).animate(0, 0, { mps: 0, air: false, vy: 0, sit: 0, bow: 0, idle: 0 });
  const body = 'body' in c ? c.body : c.facing;
  const rotY = THREE.MathUtils.degToRad(spec.rotY ?? 0);
  body.rotation.order = 'YXZ'; // quay hướng ngoài cùng → cúi / nghiêng theo hướng mặt
  body.rotation.y = rotY;
  const sit = spec.pose === 'ngoi' && !loai;
  if (sit) body.position.y = -BLOCK_SIT_DROP;
  mergeVertexColors(body);
  c.root.scale.setScalar(spec.scale ?? 1);
  const seed = spec.x * 0.37 + spec.z * 0.11;
  const baseY = body.position.y;
  const muc = cuChiCua(spec.id);
  const im = !!spec.trangTri;
  const caThan = muc.nhin === 'ca-than' && !im;
  const nhunBien = loai ? 1 : NHUN_NGUOI; // khối con vật hoạt hình nhún như model Long Cung; khối người nửa
  const lich = new LichRanh(seed * 7.3 + 1, im ? [] : ranhKhoi(muc.ranh));
  let time = seed;
  let nhin = false;
  let dich = rotY;
  let nhun = -1;
  let gat = -1;
  let noi = 0;
  let dangNoi = false;
  let xa = false;
  let lastLine: string | null = null;
  let ep: { ten: string; k: number | null } | null = null;
  return {
    id: spec.id,
    root: c.root,
    epRanh(ten) {
      ep = ten ? { ten: ten.split('@')[0], k: ten.includes('@') ? Number(ten.split('@')[1]) : null } : null;
    },
    watch(px, pz, line) {
      if (im) return;
      dangNoi = line !== null;
      if (line !== null && lastLine === null && muc.gat) nhun = 0; // mở thoại → nhún một nhịp
      if (line !== null && line !== lastLine && muc.gat) gat = 0; // sang câu mới → gật một nhịp
      lastLine = line;
      const x = c.root.position.x;
      const z = c.root.position.z;
      const d = Math.hypot(px - x, pz - z);
      xa = !cuChiGan(d);
      if (!caThan) return;
      nhin = coNhin(nhin, d, dangNoi);
      dich = nhin ? huongToi(x, z, px, pz) : rotY;
    },
    update(dt) {
      time += dt;
      if (caThan) body.rotation.y = quayToi(body.rotation.y, dich, dt);
      noi += ((dangNoi ? 1 : 0) - noi) * (1 - Math.exp(-5 * dt));
      const r: Ranh = ep
        ? { ten: ep.ten, k: ep.k ?? 0.5 - 0.5 * Math.cos(time * 2.2), ben: 1 }
        : xa ? { ten: null, k: 0, ben: 1 } : lich.update(dt);
      const g = nhipGat(gat);
      if (gat >= 0 && (gat += dt) >= GAT_DAI) gat = -1;
      const goc = gocKhoi(time, r, ep ? 0 : noi, g, im);
      body.rotation.x = goc.x;
      body.rotation.z = goc.z;
      const n = nhipNhun(nhun);
      if (nhun >= 0 && (nhun += dt) >= NHUN.dai) nhun = -1;
      const sxz = 1 + (n.sxz - 1) * nhunBien;
      body.scale.set(sxz, (1 + (n.sy - 1) * nhunBien) * (1 + Math.sin(time * 2) * 0.012), sxz);
      body.position.y = baseY + Math.sin(time * 2) * 0.004;
    },
  };
}

/**
 * Dựng mọi NPC của đặc tả: đặt lên mặt đất, thêm vào `parent`, thêm vật cản tròn. NPC thiếu model / nạp lỗi → bỏ qua
 * (cảnh vẫn chạy — R-NPC-1), trả về `problems` để in — **trừ NPC trò chơi** (`GAME_NPC_IDS`): thế bằng khối.
 */
export async function placeNpcs(
  parent: THREE.Object3D,
  colliders: Colliders,
  list: readonly NpcSpec[],
  groundAt: (x: number, z: number) => number,
  /** model thế khi NPC biết đi / ngồi chưa có model riêng (Canvas 3D `?dang=go-mo` dùng `nhan-vat.glb`); thiếu = bỏ NPC */
  standIn?: string,
): Promise<{ npcs: Npc[]; problems: string[] }> {
  const problems: string[] = [];
  const made = await Promise.all(
    list.map(async (spec) => {
      try {
        // NPC trò chơi chưa có model → khối (R-NPC-1, V-66 B4)
        if (GAME_NPC_IDS.includes(spec.id) && !npcModelUrl(spec.id)) return createBlockNpc(spec);
        const moving = dungCharacter(spec) ? (npcModelUrl(spec.id) ?? standIn) : undefined;
        const npc = moving ? await createMovingNpc(spec, moving) : dungCharacter(spec) ? null : await createNpc(spec);
        if (!npc) problems.push(`npcs: thiếu design/models/${spec.id}.glb — bỏ NPC "${spec.id}"`);
        return npc;
      } catch (e) {
        // NPC trò chơi nạp model lỗi → vẫn thế bằng khối (không mất chủ trò); NPC khác bỏ qua
        const game = GAME_NPC_IDS.includes(spec.id);
        problems.push(`npcs: không nạp được "${spec.id}" — ${String(e)}${game ? ' — thế bằng khối' : ''}`);
        return game ? createBlockNpc(spec) : null;
      }
    }),
  );
  const npcs: Npc[] = [];
  made.forEach((npc, i) => {
    if (!npc) return;
    const { x, z } = list[i];
    const y = groundAt(x, z);
    npc.root.position.set(x, Number.isFinite(y) ? y : 0, z);
    parent.add(npc.root);
    npc.block = colliders.addCircle(x, z, NPC_RADIUS);
    if (list[i].trangTri) npc.im = true;
    npcs.push(npc);
  });
  return { npcs, problems };
}

/**
 * R-NPC-2: NPC gần người chơi nhất trong tầm nói chuyện (dưới `NPC_TALK_DIST`, bỏ NPC trang trí), không có → `null`.
 * `uuTien(n)` (NPC có dấu nhiệm vụ "!" / "?" — R-DIEU-10): trong tầm có NPC ưu tiên thì chọn NPC ưu tiên gần nhất.
 */
export function npcInTalkRange(npcs: readonly Npc[], player: THREE.Vector3, uuTien?: (n: Npc) => boolean): Npc | null {
  let best: Npc | null = null;
  let bestD = NPC_TALK_DIST;
  let bestU = false;
  for (const n of npcs) {
    if (n.im) continue; // NPC trang trí (V-264)
    const d = Math.hypot(n.root.position.x - player.x, n.root.position.z - player.z);
    if (d >= NPC_TALK_DIST) continue;
    const u = !!uuTien?.(n);
    if ((u && !bestU) || (u === bestU && d < bestD)) {
      bestD = d;
      best = n;
      bestU = u;
    }
  }
  return best;
}

/** R-NPC-1: ẩn NPC cách (x, z) từ `NPC_HIDE_DIST` trở lên, hiện lại khi gần; trả về NPC đang hiện (để cập nhật dáng). */
export function showNearNpcs<T extends Pick<Npc, 'root'>>(npcs: readonly T[], x: number, z: number): T[] {
  const near: T[] = [];
  for (const n of npcs) {
    const show = Math.hypot(n.root.position.x - x, n.root.position.z - z) < NPC_HIDE_DIST;
    n.root.visible = show;
    if (show) near.push(n);
  }
  return near;
}
