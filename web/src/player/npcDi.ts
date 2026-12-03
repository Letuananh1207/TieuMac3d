/**
 * NPC đi / phục vụ có xương chuẩn (Lão Canh, tiểu nhị, Mặc Ông — dựng bằng `Character`, nơi ghép `townNpcs.ts` / `tieuNhi.ts` /
 * `buoiGiangThay.ts` lái vị trí + hướng) theo chuẩn cử chỉ chung (R-NPC-15, V-276 đợt 2, bảng `CU_CHI`): **chỉ khi đứng yên và
 * rảnh việc** (dừng đường, đứng quầy, đứng hiên) → động tác rảnh riêng vai (`LichRanh` + `RANH_XUONG`), **quay cả thân** nhìn
 * người chơi trong tầm nói (thân quay quanh hông — `CharacterState.than`, không giành `facing` của nơi ghép), đầu nhìn.
 * Đang đi / gõ mõ / cầm ấm / rót / giảng → không rảnh, không đầu nhìn, thân về thẳng. Mọi lúc: gật khi sang câu, nhún một
 * nhịp khi mở thoại; chớp mắt do `mixamoCharacter`. Xa từ `CU_CHI_XA` → tắt rảnh, dáng cập nhật cách khung.
 */
import type { CharacterState } from './character';
import { cuChiCua, cuChiGan, LAM_SUOT, type CuChiMuc } from './cuChi';
import { lookYaw } from './dongTac';
import type { MovingNpc, Npc } from './npc';
import { LichRanh, type Ranh } from './npcCuDong';
import { NHUN_NGUOI } from './npcDung';
import { coNhin, gocGon, huongToi, nhipNhun, NHUN, quayToi } from './npcSong';

/** Dưới tốc độ này (m/s) coi là đứng yên. */
const DUNG_MPS = 0.05;
/** Động tác rảnh vào / ra khi đổi rảnh ↔ bận (1/s) — đứng lại thì hiện dần, bắt đầu việc thì tắt nhanh. */
const RANH_MUOT = 4;
/** Thân về thẳng khi bắt đầu đi (1/s) — nhanh hơn quay nhìn để chân không bước lệch hướng lâu. */
const THAN_VE = 8;
/** Độ "đang nói" mượt (1/s) — động tác rảnh lặng dần khi thoại (như `npcDung.ts`). */
const NOI_MUOT = 5;

/** Đầu vào mỗi khung. */
export interface VaoDi {
  dt: number;
  /** vị trí + hướng (`facing.rotation.y`) nơi ghép đặt */
  x: number;
  z: number;
  yaw: number;
  /** người chơi */
  px: number;
  pz: number;
  /** câu thoại đang hiện với NPC này (`null` = không thoại) */
  line: string | null;
  mps: number;
  /** đang làm việc (gõ mõ, cầm ấm / rót, giảng, ngồi) — không rảnh, không quay thân, không đầu nhìn */
  ban: boolean;
}

/** Ra mỗi khung: phần thêm vào `CharacterState` + co giãn nhún. */
export interface RaDi {
  than: number;
  look: number | null;
  ranh: { ten: string | null; k: number; ben: number; giuTay?: boolean };
  /** tổng số lần gật (tăng 1 = gật một cái — `CharacterState.nod`) */
  nod: number;
  /** co giãn nhún (nhân vào `root.scale`): dọc, ngang */
  sy: number;
  sxz: number;
  /** xa từ `CU_CHI_XA` — dáng cập nhật cách khung */
  xa: boolean;
}

/** Máy cử chỉ của một NPC đi / phục vụ. Thuần (không three) — test `npcDi.test.ts`. */
export class CuChiDi {
  private readonly lich: LichRanh;
  private readonly caThan: boolean;
  private r: Ranh = { ten: null, k: 0, ben: 1 };
  private w = 0;
  private noi = 0;
  private than = 0;
  private nhin = false;
  private nhun = -1;
  private nod = 0;
  private lastLine: string | null = null;
  private time: number;
  private ep: { ten: string; k: number | null } | null = null;

  constructor(
    readonly muc: CuChiMuc,
    seed: number,
  ) {
    this.time = seed;
    this.lich = new LichRanh(seed * 7.3 + 1, LAM_SUOT.includes(muc.lamViec!) ? [] : muc.ranh);
    this.caThan = muc.nhin === 'ca-than';
  }

  /** Phòng thử Canvas 3D `?ranh=<kiểu>[@k]`: chạy mãi một động tác rảnh (k thiếu = lên xuống theo thời gian); `null` = thả. */
  epRanh(ten: string | null): void {
    this.ep = ten ? { ten: ten.split('@')[0], k: ten.includes('@') ? Number(ten.split('@')[1]) : null } : null;
  }

  update(v: VaoDi): RaDi {
    const { dt } = v;
    this.time += dt;
    const d = Math.hypot(v.px - v.x, v.pz - v.z);
    const xa = !cuChiGan(d);
    const dung = v.mps < DUNG_MPS;
    const tuDo = dung && !v.ban;
    const dangNoi = v.line !== null;
    // (d) mở thoại → nhún một nhịp; mỗi câu mới → gật
    if (this.muc.gat) {
      if (dangNoi && this.lastLine === null) this.nhun = 0;
      if (dangNoi && v.line !== this.lastLine) this.nod++;
    }
    this.lastLine = v.line;
    // (c) quay cả thân khi rảnh việc, người chơi trong tầm nói / đang thoại; đi → thân về thẳng nhanh
    this.nhin = tuDo && this.caThan && coNhin(this.nhin, d, dangNoi);
    const dich = this.nhin ? gocGon(huongToi(v.x, v.z, v.px, v.pz) - v.yaw) : 0;
    this.than = dung ? quayToi(this.than, dich, dt) : this.than * Math.exp(-THAN_VE * dt);
    const look = tuDo && this.muc.nhin !== 'khong' ? lookYaw(v.x, v.z, v.yaw + this.than, v.px, v.pz, dangNoi) : null;
    // (b) động tác rảnh chỉ khi rảnh việc, trong 20 m; lặng dần khi thoại
    this.noi += ((dangNoi ? 1 : 0) - this.noi) * (1 - Math.exp(-NOI_MUOT * dt));
    const ranhDuoc = tuDo && !xa;
    if (ranhDuoc) this.r = this.lich.update(dt);
    this.w += ((ranhDuoc ? 1 : 0) - this.w) * (1 - Math.exp(-RANH_MUOT * dt));
    const ep = this.ep;
    const ranh = ep
      ? { ten: ep.ten, k: ep.k ?? 0.5 - 0.5 * Math.cos(this.time * 2.2), ben: 1 }
      : { ten: this.r.ten, k: this.r.k * this.w * (1 - this.noi), ben: this.r.ben };
    const n = nhipNhun(this.nhun);
    if (this.nhun >= 0 && (this.nhun += dt) >= NHUN.dai) this.nhun = -1;
    return {
      than: this.than,
      look,
      ranh: { ...ranh, giuTay: this.muc.giuTay },
      nod: this.nod,
      sy: 1 + (n.sy - 1) * NHUN_NGUOI,
      sxz: 1 + (n.sxz - 1) * NHUN_NGUOI,
      xa: xa && !ep,
    };
  }
}

const isMoving = (n: Npc): n is MovingNpc => 'character' in n && 'motion' in n;

/** NPC đi / phục vụ đã theo chuẩn: có mục `CU_CHI` với động tác rảnh. */
export const theoChuanDi = (n: Npc): n is MovingNpc => isMoving(n) && cuChiCua(n.id).ranh.length > 0;

/**
 * Gắn chuẩn cử chỉ (R-NPC-15) cho NPC đi / phục vụ [npc] (`createMovingNpc`): thay `update` / `watch` / `epRanh` — cùng dáng
 * như cũ (đi, ngồi, gõ mõ, cầm ấm, rót, viết bảng theo `motion`) + phần của `CuChiDi`. NPC khác (đứng, khối, mã chưa theo
 * chuẩn — `CHUA_CU_CHI`) → không đổi. Gọi một lần sau `placeNpcs` (`main.ts`, Canvas 3D).
 */
export function apCuChiDi(npc: Npc): void {
  if (!theoChuanDi(npc)) return;
  const muc = cuChiCua(npc.id);
  const { character, motion } = npc;
  const scale = npc.root.scale.x;
  const may = new CuChiDi(muc, npc.spec.x * 0.37 + npc.spec.z * 0.11);
  const state: CharacterState = { mps: 0, air: false, vy: 0, sit: 0, bow: 0, idle: 0 };
  let px = Infinity;
  let pz = Infinity;
  let line: string | null = null;
  let lech = false;
  let le = 0;
  npc.watch = (x, z, l) => {
    px = x;
    pz = z;
    line = l;
  };
  npc.epRanh = (ten) => may.epRanh(ten);
  npc.update = (dt0) => {
    const at = character.root.position;
    // bận: gõ mõ (R-NPC-8), cầm ấm / rót (R-TRA-1), viết / chỉ bảng (R-LOP-9), ngồi; phục vụ rời chỗ đứng (`watch` false)
    const ban = motion.strike !== undefined || !!motion.work || !!motion.hold || motion.sit > 0.5 || motion.watch === false;
    const o = may.update({ dt: dt0, x: at.x, z: at.z, yaw: character.facing.rotation.y, px, pz, line, mps: motion.mps, ban });
    character.root.scale.set(scale * o.sxz, scale * o.sy, scale * o.sxz);
    // xa: cập nhật dáng cách khung (dồn dt) — R-NPC-15
    if (o.xa) {
      lech = !lech;
      le += dt0;
      if (lech) return;
    }
    const dt = dt0 + le;
    le = 0;
    state.mps = motion.mps;
    state.sit = motion.sit;
    state.strike = motion.strike;
    state.hold = motion.hold;
    state.work = motion.work;
    state.look = o.look;
    state.nod = o.nod;
    state.than = o.than;
    state.ranh = o.ranh;
    state.diGoMo = muc.lamViec === 'go-mo';
    // động tác đứng lâu cũ (vươn vai + nhìn quanh — R-DIEU-8) nhường chỗ cho động tác rảnh riêng vai
    state.idle = 0;
    character.animate(dt, 0, state);
    motion.goDi = state.goDi; // V-300: số cú gõ khi đi → `townNpcs.ts` phát tiếng nhỏ
    motion.nhipDi = state.nhipDi; // V-302: khựng bước khi gõ → `townNpcs.ts` đưa vào `RouteWalker`
  };
}
