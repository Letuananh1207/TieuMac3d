/**
 * Ghép trò chơi khu giao lưu (R-GIAO-1, R-CO-1..3): ngồi vào bàn, camera nhìn xuống bàn, chạm ô → quân, NPC đáp, hết ván → thẻ kết quả. Dựng `GameView` cho HUD (`ui/gameHud.ts`, thiết kế 2026-11-13.27). Cùng tầng
 * với `main.ts` (ghép lớp) — tách ra cho `main.ts` gọn.
 */
import * as THREE from 'three';
import type { Colliders } from './collision/colliders';
import { BLACK, Gomoku, WHITE, npcMove } from './games/gomoku';
import type { GameNpc, GameResult, GameView } from './ui/gameView';
import { NPC_RADIUS, createBlockNpc, createNpc, npcModelUrl, showNearNpcs, type Npc } from './player/npc';
import { GAME_NPC_IDS } from './scene/spec';
import type { BoardPoint, GameTable } from './scene/gameTable';
import type { SeatSpot } from './zones/seats';
import type { DiemDong } from './zones/diemTro';
import type { AmTro, NhacBai } from './ui/tro/troBoAm';

/** R-GIAO-1: đứng cách ghế dưới khoảng này (m) thì Ngồi = ngồi vào bàn. */
export const TABLE_SIT_DIST = 1.5;

/** Ghế bàn chơi cho nút nổi (R-NGOI-1): chỗ ngồi + chỗ chơi + chỉ số ghế. */
export interface TableSeat extends SeatSpot {
  table: GameTable;
  seat: number;
}

/** Lời Kỳ Muội — đối thủ mọi bàn cờ, xưng "tỷ", gọi "em" (R-CO-3, R-NPC-13). `coThua` = NPC thua (người thắng). */
export const GAME_LINES = {
  coThua: 'Em cao tay quá!',
  coThang: 'Ha, ván này tỷ thắng rồi!',
  coHoa: 'Ngang tài ngang sức!',
} as const;

/** Phần của `PlayerController` mà trò chơi dùng (test thay bằng bản giả). */
export interface SeatablePlayer {
  readonly position: THREE.Vector3;
  readonly isSitting: boolean;
  moveTarget: THREE.Vector3 | null;
  toggleSit(): void;
}

export interface GamePlayHost {
  scene: THREE.Scene;
  colliders: Colliders;
  player: SeatablePlayer;
  /** đặt hướng nhìn nhân vật (radian) */
  face(rotY: number): void;
  groundAt(x: number, z: number): number;
  /** tên NPC theo mã (thẻ kết quả, thẻ điểm) */
  npcInfo?(npcId: string): { name: string; han?: string } | undefined;
  /** hết một ván (R-DIEM-2): trò + kết quả phía người chơi; thẻ kết quả [result] nhận dòng điểm qua `setReward` */
  ended?(game: 'co', outcome: GameResult['outcome'], result: GameResult): void;
  /** thay cách gọi người chơi theo giới trong lời NPC (`{goi}` — R-NPC-11, `zones/xungHo.ts`); không có → giữ nguyên */
  xungHo?(text: string): string;
  /** tiếng + nhạc nền bàn cờ (R-TRO-18): nhạc "co" lúc ngồi bàn, tiếng đặt quân / hết ván; không có → im */
  am?: { play(id: AmTro): void; nhac(bai: NhacBai | null): void; vanMoi(): void };
  /** thắng ván (R-TRO-18): pháo giấy */
  thang?(): void;
}

interface Seated {
  table: GameTable;
  /** chỉ số ghế trong `table.seats` (bàn dài: 0 phía +z, 1 phía −z) */
  seat: number;
  gomoku: Gomoku | null;
  /** NPC đang "nghĩ": còn bao nhiêu giây (R-CO-2) */
  npcWait: number;
  /** tỉ số phiên Ngũ Tử Kỳ: số ván thắng từ lúc ngồi (R-CO-3) */
  wins: { you: number; npc: number };
  /** thẻ kết quả ván vừa xong — chờ "Ván mới" / "Rời bàn" */
  result: GameResult | null;
}

export class GamePlay {
  private seated: Seated | null = null;
  private npcs: Npc[] = [];
  /** bàn của từng NPC bàn (nhìn người chơi đang ngồi bàn đó) */
  private readonly tableOf = new Map<Npc, GameTable>();
  private readonly ray = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();
  /** điểm trên mặt bàn vừa đặt quân (cảnh) — tay phải đưa quân tới đó (R-GIAO-1); đọc xong thì xoá */
  private played: THREE.Vector3 | null = null;

  constructor(
    private readonly tables: readonly GameTable[],
    private readonly host: GamePlayHost,
  ) {}

  /** Dựng NPC đứng sau mỗi bàn (bản riêng — không nói chuyện, R-NPC-2 chỉ cho `npcs` của đặc tả). */
  async placeNpcs(): Promise<string[]> {
    const problems: string[] = [];
    for (const t of this.tables) {
      if (!t.npcSpot) continue; // bàn dài: NPC không đứng ở bàn, chỉ nói qua khung thoại (R-GIAO-1)
      const { x, z, rotY } = t.npcSpot;
      try {
        const spec = { id: t.spec.npc, x, z, rotY };
        // NPC trò chơi chưa có model → thế bằng khối (R-NPC-1)
        const npc = GAME_NPC_IDS.includes(spec.id) && !npcModelUrl(spec.id) ? createBlockNpc(spec) : await createNpc(spec);
        if (!npc) {
          problems.push(`gameTables: thiếu model "${t.spec.npc}" — bàn "${t.spec.id}" không có NPC`);
          continue;
        }
        const y = this.host.groundAt(x, z);
        npc.root.position.set(x, Number.isFinite(y) ? y : 0, z);
        this.host.scene.add(npc.root);
        this.host.colliders.addCircle(x, z, NPC_RADIUS);
        this.npcs.push(npc);
        this.tableOf.set(npc, t);
      } catch (e) {
        problems.push(`gameTables: không nạp được NPC "${t.spec.npc}" — ${String(e)}`);
      }
    }
    return problems;
  }

  /** "Câu thoại" của NPC bàn khi người chơi ngồi bàn của NPC đó: đổi mỗi nước đi (→ gật); không ngồi → `null`. */
  private lineOf(npc: Npc): string | null {
    const s = this.seated;
    if (!s || this.tableOf.get(npc) !== s.table) return null;
    return `ban-co:${s.gomoku?.moves ?? 0}`;
  }

  get active(): boolean {
    return this.seated !== null;
  }

  /** Ghế gần người chơi nhất (mọi chỗ chơi, mọi phía), dưới `TABLE_SIT_DIST`; không có → `undefined`. */
  private nearSeat(x: number, z: number): { table: GameTable; seat: number } | undefined {
    let best: { table: GameTable; seat: number } | undefined;
    let bestD = TABLE_SIT_DIST;
    for (const table of this.tables) {
      table.seats.forEach((s, seat) => {
        const d = Math.hypot(s.x - x, s.z - z);
        if (d < bestD) {
          bestD = d;
          best = { table, seat };
        }
      });
    }
    return best;
  }

  /** Ghế đang ngồi chơi (chỉ số trong `seats`); không ngồi → −1. */
  get seatIndex(): number {
    return this.seated?.seat ?? -1;
  }

  /** Mọi ghế bàn chơi (R-NGOI-1: nút nổi "Vào bàn"). */
  seatSpots(): TableSeat[] {
    return this.tables.flatMap((table) =>
      table.seats.map((s, seat) => ({ x: s.x, y: s.y, z: s.z, rotY: s.rotY, kind: 'ban-choi' as const, table, seat })),
    );
  }

  /** Bấm nút "Vào bàn" (R-NGOI-1): ngồi vào đúng ghế `spot`, ván mới ở chỗ đó; đang ngồi → `false`. */
  sitAt(spot: TableSeat): boolean {
    const p = this.host.player;
    if (p.isSitting || this.seated) return false;
    const { table, seat } = spot;
    const at = table.seats[seat];
    p.moveTarget = null;
    p.position.set(at.x, at.y, at.z);
    this.host.face(at.rotY);
    p.toggleSit();
    this.seated = { table, seat, gomoku: null, npcWait: 0, wins: { you: 0, npc: 0 }, result: null };
    this.newGomoku();
    this.host.am?.nhac('co');
    this.host.am?.play('vao-ban');
    return true;
  }

  /** Nút Ngồi (R-GIAO-1): đang đứng gần ghế một bàn → ngồi vào bàn, bắt đầu ván; trả `true` nếu đã xử lý. */
  trySit(): boolean {
    const p = this.host.player;
    if (p.isSitting || this.seated) return false;
    const near = this.nearSeat(p.position.x, p.position.z);
    if (!near) return false;
    const at = near.table.seats[near.seat];
    return this.sitAt({ x: at.x, y: at.y, z: at.z, rotY: at.rotY, kind: 'ban-choi', ...near });
  }

  private newGomoku(): void {
    const s = this.seated;
    if (!s) return;
    s.gomoku ??= new Gomoku();
    s.gomoku.reset();
    s.npcWait = 0;
    s.result = null;
    this.host.am?.vanMoi();
    s.table.setStones(s.gomoku.cells);
    s.table.highlight([]);
    s.table.mark(null);
  }

  /** Rời bàn (nút "Rời bàn", phím Esc — R-GIAO-1): đứng dậy, ván bỏ, bàn dọn sạch. */
  stand(): void {
    if (!this.seated) return;
    if (this.host.player.isSitting) this.host.player.toggleSit();
    this.leave();
  }

  /** "Ván mới" trên thẻ kết quả (R-CO-3): bàn dọn, ván mới; vẫn ngồi. */
  newRound(): void {
    if (!this.seated?.result) return;
    this.host.am?.play('vao-ban');
    this.newGomoku();
  }

  /** Đứng dậy / rời bàn: ván bỏ, bàn dọn sạch (R-GIAO-1). */
  private leave(): void {
    const s = this.seated;
    if (!s) return;
    s.table.setStones(new Uint8Array(169));
    s.table.highlight([]);
    s.table.mark(null);
    this.seated = null;
    this.host.am?.play('tap');
    this.host.am?.nhac(null);
  }

  /** Chạm màn hình khi đang ngồi chơi: chạm vào bàn (không đi). Trả `true` = đã dùng chạm. */
  tap(clientX: number, clientY: number, camera: THREE.Camera): boolean {
    const s = this.seated;
    if (!s) return false;
    this.ndc.set((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
    this.ray.setFromCamera(this.ndc, camera);
    const hit = this.ray.intersectObject(s.table.top)[0];
    const pt = hit ? s.table.pointAt(hit.point) : null;
    if (pt && this.playAt(pt)) this.played = hit!.point.clone();
    return true;
  }

  /** Điểm vừa đặt quân bằng chạm (một lần — đọc rồi thì `null`). */
  takePlayed(): THREE.Vector3 | null {
    const p = this.played;
    this.played = null;
    return p;
  }

  /** Bàn đang ngồi chơi cho góc nhìn từ mắt (R-GIAO-1): loại bàn, tâm chỗ chơi, hướng nhìn của ghế; không ngồi → `null`. */
  get seatedAt(): { game: 'co'; center: THREE.Vector3; rotY: number } | null {
    const s = this.seated;
    if (!s) return null;
    return { game: 'co', center: s.table.center, rotY: s.table.seats[s.seat].rotY };
  }

  /** Người đặt quân vào giao điểm `pt` (R-CO-1): chỉ lượt người, NPC không đang nghĩ, ván chưa xong; sai → bỏ qua. */
  playAt(pt: BoardPoint): boolean {
    const s = this.seated;
    const g = s?.gomoku;
    if (!s || !g || s.result || g.result || g.turn !== BLACK || s.npcWait > 0) return false;
    if (!g.play(pt.x, pt.y)) return false;
    s.table.setStones(g.cells);
    s.table.mark(pt); // chấm son: nước vừa đi
    this.host.am?.play('quan');
    if (g.result) this.endGomoku();
    else s.npcWait = 0.5 + Math.random() * 0.5; // R-CO-2: 0,5–1 giây
    return true;
  }

  /** Ván cờ đang chơi (đọc, cho test / HUD sau này). */
  get gomoku(): Gomoku | null {
    return this.seated?.gomoku ?? null;
  }

  /** Hết ván cờ (R-CO-3): 5 quân thắng sáng, cộng tỉ số phiên, thẻ kết quả. */
  private endGomoku(): void {
    const s = this.seated;
    const g = s?.gomoku;
    if (!s || !g?.result) return;
    s.table.highlight(g.result.line);
    s.table.mark(null);
    const w = g.result.winner;
    if (w === BLACK) s.wins.you++;
    else if (w === WHITE) s.wins.npc++;
    const outcome = w === BLACK ? 'thang' : w === WHITE ? 'thua' : 'hoa';
    const raw = w === BLACK ? GAME_LINES.coThua : w === WHITE ? GAME_LINES.coThang : GAME_LINES.coHoa;
    const line = this.host.xungHo?.(raw) ?? raw;
    s.result = { outcome, you: s.wins.you, npc: s.wins.npc, line };
    // 5 quân sáng → chuông; thắng: tiếng thắng + pháo giấy; thua / hoà: tiếng riêng (R-TRO-18)
    const am = this.host.am;
    if (g.result.line.length) am?.play('sang');
    am?.play(outcome === 'thang' ? 'thang' : outcome === 'thua' ? 'thua' : 'hoa');
    if (outcome === 'thang') this.host.thang?.();
    this.host.ended?.('co', outcome, s.result);
  }

  /** Dòng điểm "+3 Quân cờ" lên thẻ kết quả [result] khi thẻ còn hiện (R-DIEM-7); đã "Ván mới" / rời bàn / `null` → bỏ. */
  setReward(result: GameResult, line: DiemDong | null): boolean {
    if (!line || this.seated?.result !== result) return false;
    result.reward = line;
    return true;
  }

  private npcOf(s: Seated): GameNpc {
    const id = s.table.spec.npc;
    const info = this.host.npcInfo?.(id);
    return { id, name: info?.name ?? id, han: info?.han };
  }

  /** Dữ liệu HUD khi đang ngồi chơi; không ngồi → `null`. */
  view(): GameView | null {
    const s = this.seated;
    if (!s) return null;
    const npc = this.npcOf(s);
    const g = s.gomoku;
    if (g) {
      const turn = s.result || g.result ? 'het' : s.npcWait > 0 || g.turn !== BLACK ? 'npc' : 'you';
      return { kind: 'co', npc, you: s.wins.you, npcWins: s.wins.npc, turn, result: s.result };
    }
    return null;
  }

  /**
   * Mỗi khung hình: NPC bàn cử động, NPC đi cờ khi hết giờ nghĩ, đứng dậy → bỏ ván. [player] (x, z) = người chơi: NPC bàn ẩn
   * từ 35 m (R-NPC-1) và nhìn người chơi theo chuẩn cử chỉ (R-NPC-15 — quay cả thân khi tới gần; đang ngồi chơi ở bàn của
   * NPC = đang thoại: nhìn suốt, gật mỗi nước đi). Thiếu → cử động như cũ, không ẩn.
   */
  update(dt: number, player?: { x: number; z: number }): void {
    const near = player ? showNearNpcs(this.npcs, player.x, player.z) : this.npcs;
    for (const npc of near) {
      if (player) npc.watch?.(player.x, player.z, this.lineOf(npc));
      npc.update(dt);
    }
    const s = this.seated;
    if (!s) return;
    if (!this.host.player.isSitting) {
      this.leave(); // kéo cần điều khiển / bấm Ngồi lần nữa → đứng dậy (R-DIEU-7)
      return;
    }
    const g = s.gomoku;
    if (!g || s.npcWait <= 0) return;
    s.npcWait -= dt;
    if (s.npcWait > 0) return;
    s.npcWait = 0;
    const m = npcMove(g.cells, WHITE);
    g.play(m.x, m.y);
    s.table.setStones(g.cells);
    s.table.mark(m); // chấm son: nước NPC vừa đi
    this.host.am?.play('quan-npc');
    if (g.result) this.endGomoku();
  }

  /**
   * Camera khi ngồi chơi (R-GIAO-1): cúi nhìn bàn từ phía mình — `tableCamera`. Trả `false` khi không ngồi chơi
   * (camera theo `OrbitCamera` như thường).
   */
  placeCamera(camera: THREE.PerspectiveCamera): boolean {
    const s = this.seated;
    if (!s) return false;
    tableCamera(camera, s.table.center, s.table.seats[s.seat].rotY);
    return true;
  }
}

const tableLook = new THREE.Vector3();

/**
 * Camera cúi nhìn chỗ chơi tâm `c` từ phía ghế có hướng nhìn `rotY` (R-GIAO-1): ~70°, cao, lùi đủ để cả bàn lọt khung
 * ngang (màn dọc). Canvas 3D dùng chung để chụp.
 */
export function tableCamera(camera: THREE.PerspectiveCamera, c: THREE.Vector3, rotY: number): void {
  const halfH = THREE.MathUtils.degToRad(camera.fov) / 2;
  const halfW = Math.atan(Math.tan(halfH) * camera.aspect);
  const dist = Math.max(2.2, 0.85 / Math.tan(Math.min(halfW, halfH)));
  const pitch = 1.22; // ~70° cúi nhìn bàn từ phía mình (nhìn từ mắt: thân mình đã ẩn)
  const back = Math.cos(pitch) * dist;
  camera.position.set(c.x - Math.sin(rotY) * back, c.y + Math.sin(pitch) * dist, c.z - Math.cos(rotY) * back);
  camera.lookAt(tableLook.copy(c));
}
