/**
 * Ghép trò nhỏ trong cảnh (V-66 B4): **Đàn cầm** (`danCam.ts`) — tảng đá ở Hậu Sơn học viện (V-360). Hái măng tạm cất
 * (V-360 — cách khôi phục ở kế hoạch `docs/tasks/2026-12-12-bo-vung-nen-song-thac.md`). Chỉ dựng trò có trong `miniGames`
 * của đặc tả. File này giữ phần chung (chỗ dựa `MiniHost`, đồng hồ thử `?gio=&toc=`) để `main.ts` chỉ gọi vài dòng.
 * HUD theo thiết kế 2026-11-16.13 (`ui/danCamHud.ts`); điều khiển thử trên Console (`__hocXaDanCam` — luôn có trên
 * `window` khi cảnh có trò). Đang chơi → lớp `mini-play` trên body (ẩn joystick, cụm nút, nút nổi).
 */
import type * as THREE from 'three';
import type { TrialStore } from './bridge/browserStore';
import type { FlutterBridge, JourneyProgress } from './bridge/flutterBridge';
import type { Colliders } from './collision/colliders';
import { DanCam } from './danCam';
import type { PlayerController } from './player/controller';
import type { Character } from './player/character';
import type { Npc } from './player/npc';
import { miniGame, type SceneSpec } from './scene/spec';
import type { World } from './scene/world';
import { miniGameSigns, type GameSign } from './zones/gameGuides';
import type { SeatSpot } from './zones/seats';
import type { GameKind, GameOutcome } from './zones/wallet';
import type { DiemCong } from './zones/diemTro';

/** Chỗ dựa `main.ts` đưa cho các trò. */
export interface MiniHost {
  spec: SceneSpec;
  world: World;
  scene: THREE.Scene;
  npcs: readonly Npc[];
  colliders: Colliders;
  player: PlayerController;
  character: Character;
  groundAt(x: number, z: number): number;
  bridge: FlutterBridge;
  /** ví thử (không có Flutter — R-TIEN-7); `null` = có Flutter */
  trial: TrialStore | null;
  progress(): JourneyProgress | null;
  /** NPC nói một câu trong khung thoại có sẵn; đóng → `then` */
  say(npc: string, text: string, then?: () => void): void;
  /** NPC nói lên kênh chung (bong bóng trên đầu) */
  chatSay(npc: string, text: string): void;
  /** mở bảng "Cách chơi" của trò */
  openGuide(kind: string): void;
  /** ngồi xuống chỗ [spot] (không góc từ mắt): camera ngôi 3 lùi [view.dist], ngẩng [view.pitch], lệch [view.side] rad */
  sit(spot: { x: number; y: number; z: number; rotY: number }, view: { dist: number; pitch: number; side?: number }): void;
  /** hết bài: ghi điểm của trò (Flutter hoặc ví thử — R-DIEM-2), không Văn tiền */
  earn(game: GameKind, outcome: GameOutcome, song?: string): Promise<DiemCong | null>;
}

/** Khung hình cho các trò. */
export interface MiniFrame {
  dt: number;
  player: THREE.Vector3;
  camera: THREE.Camera;
  /** màn che / màn tải / đổi cảnh → tiếng mờ về 0 (R-AM-3) */
  covered: boolean;
  /** đang thoại / bản đồ / ngồi chỗ khác… → ẩn HUD trò */
  busy: boolean;
}

export class MiniGames {
  readonly dan: DanCam | null;
  readonly signs: GameSign[];

  constructor(h: MiniHost) {
    const dan = miniGame(h.spec.miniGames, 'dan-cam');
    this.dan = dan ? new DanCam(h, dan) : null;
    this.signs = miniGameSigns(h.spec.miniGames);
    if (this.dan) (window as unknown as Record<string, unknown>).__hocXaDanCam = this.dan.console();
  }

  /** Có trò nào đang chơi (ngồi đàn) — ẩn thanh công cụ, bản đồ nhỏ, ví (R-THANH-1, R-TIEN-1). */
  get active(): boolean {
    return !!this.dan?.active;
  }

  /** Đang ngồi ở chỗ của một trò (camera ngôi 3, không góc toàn cảnh). */
  get seated(): boolean {
    return !!this.dan?.seated;
  }

  /** Chỗ ngồi thêm cho nút nổi (đá đàn cầm — R-CAM-1). */
  seatSpots(): SeatSpot[] {
    return this.dan ? [this.dan.spot] : [];
  }

  /** Nút nổi "Ngồi đàn" được bấm → `true` (đã lo). */
  sit(spot: SeatSpot): boolean {
    if (spot.kind !== 'dan' || !this.dan) return false;
    this.dan.sit();
    return true;
  }

  /** Nút quay lại / Esc: đang ngồi đàn → đứng dậy, `true`. */
  back(): boolean {
    if (this.dan?.seated) return (this.dan.leave(), true);
    return false;
  }

  /** App xuống nền / tab ẩn → tắt tiếng đàn ngay. */
  setRunning(on: boolean): void {
    this.dan?.setRunning(on);
  }

  update(f: MiniFrame): void {
    document.body.classList.toggle('mini-play', this.active && !f.covered);
    this.dan?.update(f);
  }
}
