/**
 * Ghép nhạc công gảy đàn cổ tranh trên bục đàn Quảng Trường (V-20261115-61; kế hoạch `docs/tasks/2026-11-15-npc-dan-tranh.md`):
 * R-NPC-9 (ngồi sau đàn, tay gảy, không tương tác) + R-AM-2 (tiếng đàn tự tổng hợp, to dần khi lại gần). Bục + đàn là
 * vật cảnh (`props` kind `buc-dan`); file này chỉ thêm **người + tiếng**, và chỉ khi có model `design/models/cam-nu.glb`
 * — chưa có model thì không người, không tiếng (Canvas 3D `?dang=dan-tranh` dùng model thế để duyệt chỗ).
 * Nhạc công không nằm trong `npcs` của đặc tả → không có nút "Nói chuyện", không bong bóng kênh chung.
 * Cử chỉ (R-NPC-15, V-276 đợt 2 — mục `CU_CHI` `cam-nu@buc-dan`): đang gảy nên không động tác rảnh, không quay thân. Gảy
 * như người thật (V-289 — `zones/nhacCong.ts` + `player/gayDanNhac.ts`): tay phải theo từng nốt (dây, nhấc, hất cổ tay đúng
 * tiếng gảy), tay trái nhấn / rung sau tiếng gảy, thân lắc theo câu; mắt nhìn dây, thỉnh thoảng ngước nhìn khán giả — người
 * chơi đứng gần trước mặt thì ngước nhiều hơn, quay đầu về phía người chơi tối đa ±20°; mí khép hờ, câu chậm khép thêm, chớp
 * lệch nhịp. Xa từ 20 m → dáng cập nhật cách khung.
 */
import * as THREE from 'three';
import { CAM_NU_BUC_DAN, cuChiCua, cuChiGan } from './player/cuChi';
import { lookYaw } from './player/dongTac';
import { loadGlbCharacter } from './player/glbCharacter';
import type { Character, CharacterState } from './player/character';
import { NPC_HIDE_DIST, npcModelUrl } from './player/npc';
import { bucDanList, bucDanSeat } from './scene/bucDan';
import type { SceneSpec } from './scene/spec';
import { ZitherSound } from './ui/zitherSound';
import { danNotesBetween, danRamp, danVolume, pluckLift } from './zones/danTranh';
import { NhacCong } from './zones/nhacCong';
import { moPan } from './zones/moGo';

/** Đầu nhìn người chơi khi đang gảy: tối đa (rad) — không phá dáng tay (R-NPC-15). */
export const DAN_NHIN_MAX = (20 * Math.PI) / 180;

/** Góc đầu nhìn người chơi của nhạc công ở (x, z) hướng [rotY]: như `lookYaw`, kẹp ±`DAN_NHIN_MAX`; xa / sau lưng → `null`. Thuần. */
export function danNhin(x: number, z: number, rotY: number, px: number, pz: number): number | null {
  const a = lookYaw(x, z, rotY, px, pz);
  return a === null ? null : Math.max(-DAN_NHIN_MAX, Math.min(DAN_NHIN_MAX, a));
}

/** Mã model nhạc công (`design/models/cam-nu.glb`, phiếu ảnh `docs/phieu_thiet_ke/2026-11-15-anh-cam-nu.md`). */
export const CAM_NU = 'cam-nu';

export interface DanTranhFrame {
  dt: number;
  player: THREE.Vector3;
  camera: THREE.Camera;
  /** màn che (bài học / ôn / bảng / Tạp hoá), màn tải, đổi cảnh → tiếng đàn mờ về 0 (R-AM-2) */
  covered: boolean;
}

interface Player {
  character: Character;
  state: CharacterState;
  /** giây kể từ nốt gần nhất (tay phải nhấc theo) */
  since: number;
  /** lịch tay / mắt gảy đàn theo bản nhạc (V-289) */
  nc: NhacCong;
  /** khung bỏ khi xa (cập nhật cách khung) + dt dồn */
  lech: boolean;
  le: number;
}

export class DanTranh {
  private level = 0;
  private prevSec: number | null = null;
  private ep: { ten: string; k: number | null } | null = null;
  private readonly right = new THREE.Vector3();

  private constructor(
    private readonly players: Player[],
    private readonly sound: ZitherSound,
    private readonly now: () => number,
  ) {}

  /**
   * Dựng nhạc công trên mọi bục đàn của đặc tả. Không có bục, hoặc chưa có model (và không có `standIn`) → `null`
   * (cảnh vẫn chạy, không tiếng). `standIn` = hình thế chỉ Canvas 3D dùng: URL model, và / hoặc hàm dựng khối tạm khi không
   * nạp được model (artifact không phục vụ file .glb → đệ tử khối, đứng — khối không có dáng ngồi).
   */
  static async create(
    parent: THREE.Object3D,
    spec: SceneSpec,
    groundAt: (x: number, z: number) => number,
    standIn?: { url?: string; block?: () => Character },
    now: () => number = () => Date.now() / 1000,
  ): Promise<DanTranh | null> {
    const stages = bucDanList(spec.props);
    const url = npcModelUrl(CAM_NU) ?? standIn?.url;
    const block = standIn?.block;
    if (!stages.length || (!url && !block)) return null;
    const players: Player[] = [];
    for (const p of stages) {
      try {
        const character = url ? await loadGlbCharacter(url).catch((e: unknown) => (block ? block() : Promise.reject(e))) : block?.();
        if (!character) continue;
        const seat = bucDanSeat(p, groundAt);
        character.root.position.set(seat.x, seat.y, seat.z);
        character.facing.rotation.y = THREE.MathUtils.degToRad(seat.rotY);
        parent.add(character.root);
        players.push({ character, since: 1, nc: new NhacCong(players.length + 3), lech: false, le: 0, state: { mps: 0, air: false, vy: 0, sit: 1, bow: 0, idle: 0, pluck: 1 } });
      } catch (e) {
        console.warn(`buc-dan: không nạp được nhạc công — ${String(e)}`);
      }
    }
    return players.length ? new DanTranh(players, new ZitherSound(), now) : null;
  }

  /** Phòng thử Canvas 3D `?ranh=ngang[@k]` (chụp dãy khung — V-289): ghim độ ngước nhìn (`ngang@0` = nhìn dây); `null` = thả. */
  epRanh(ten: string | null): void {
    this.ep = ten ? { ten: ten.split('@')[0], k: ten.includes('@') ? Number(ten.split('@')[1]) : null } : null;
  }

  /** Mức tiếng đàn đang nghe (0..1) — nhạc vùng nhường theo mức này (R-NHAC-4). */
  get muc(): number {
    return this.level;
  }

  /** App xuống nền / tab ẩn → tiếng tắt ngay; trở lại → mở lại. */
  setRunning(on: boolean): void {
    if (on) this.sound.resume();
    else this.sound.suspend();
    this.prevSec = null; // không phát bù nốt lỡ
  }

  /** Mỗi khung: ẩn / hiện + dáng gảy, âm lượng theo nhạc công gần nhất, phát các nốt tới hạn. */
  update(f: DanTranhFrame): void {
    let near: Player | null = null;
    let best = Infinity;
    for (const p of this.players) {
      const at = p.character.root.position;
      const d = Math.hypot(at.x - f.player.x, at.z - f.player.z);
      p.character.root.visible = d < NPC_HIDE_DIST; // như NPC khác (R-NPC-1)
      if (d < best) {
        best = d;
        near = p;
      }
    }
    if (!near) return;
    this.level = danRamp(this.level, f.covered ? 0 : danVolume(best), f.dt);
    const at = near.character.root.position;
    this.right.setFromMatrixColumn(f.camera.matrixWorld, 0);
    this.sound.setLevel(this.level, moPan(this.right.x, this.right.z, at.x - f.player.x, at.z - f.player.z));
    const nowSec = this.now();
    const notes = this.prevSec === null ? [] : danNotesBetween(this.prevSec, nowSec);
    this.prevSec = nowSec;
    for (const n of notes) this.sound.pluck(n.midi, n.vel);
    // tay gảy theo nốt cả khi không nghe (đứng xa vẫn thấy đang đàn)
    const muc = cuChiCua(CAM_NU_BUC_DAN);
    for (const p of this.players) {
      p.since = notes.length ? 0 : p.since + f.dt;
      p.state.pluck = pluckLift(p.since);
      if (!p.character.root.visible) continue;
      const at = p.character.root.position;
      const gan = cuChiGan(Math.hypot(at.x - f.player.x, at.z - f.player.z)) || !!this.ep;
      // xa: cập nhật dáng cách khung (dồn dt) — R-NPC-15
      if (!gan) {
        p.lech = !p.lech;
        p.le += f.dt;
        if (p.lech) continue;
      }
      const dt = f.dt + p.le;
      p.le = 0;
      // người chơi gần trước mặt → ngước nhìn nhiều hơn, quay đầu về phía người chơi (±20°)
      const nhin = gan && muc.nhin !== 'khong' ? danNhin(at.x, at.z, p.character.facing.rotation.y, f.player.x, f.player.z) : null;
      const ep = this.ep?.ten === 'ngang' ? (this.ep.k ?? 1) : null;
      p.state.gay = p.nc.update(dt, nowSec, nhin !== null, nhin, ep);
      p.character.animate(dt, 0, p.state);
    }
  }
}
