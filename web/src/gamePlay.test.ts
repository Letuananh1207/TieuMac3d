import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Colliders } from './collision/colliders';
import { GAME_LINES, GamePlay, type SeatablePlayer } from './gamePlay';
import { BLACK, WHITE } from './games/gomoku';
import { SEAT_Z, tableSlots, type BoardPoint, type GameTable } from './scene/gameTable';
import type { GameResult } from './ui/gameView';
import type { GameTableSpec } from './scene/spec';
import type { Npc } from './player/npc';

/** Chỗ chơi giả: ghi lại trạng thái cảnh nhận được (không cần canvas / WebGL). Ghế 0 phía +z (nhìn bắc), ghế 1 phía −z. */
function fakeSlot(spec: GameTableSpec, x = spec.x, stand = true) {
  const state = {
    stones: new Uint8Array(169) as ArrayLike<number>,
    glow: [] as readonly BoardPoint[],
    mark: null as BoardPoint | null,
  };
  const table: GameTable = {
    spec,
    seats: [
      { x, y: 0, z: spec.z + SEAT_Z, rotY: Math.PI },
      { x, y: 0, z: spec.z - SEAT_Z, rotY: 0 },
    ],
    npcSpot: stand ? { x, z: spec.z - 1.25, rotY: 0 } : null,
    center: new THREE.Vector3(x, 0.42, spec.z),
    angle: 0,
    top: new THREE.Mesh(),
    pointAt: () => null,
    setStones: (c) => (state.stones = Array.from(c)),
    highlight: (p) => (state.glow = p),
    mark: (p) => (state.mark = p),
  };
  return { table, state };
}
const fakeTable = (spec: GameTableSpec) => fakeSlot(spec);

function fakePlayer(x: number, z: number): SeatablePlayer & { sitting: boolean } {
  const p = {
    position: new THREE.Vector3(x, 0, z),
    sitting: false,
    moveTarget: null as THREE.Vector3 | null,
    get isSitting() {
      return p.sitting;
    },
    toggleSit() {
      p.sitting = !p.sitting;
    },
  };
  return p;
}

function host(player: SeatablePlayer, faced: number[] = []) {
  return {
    scene: new THREE.Scene(),
    colliders: new Colliders(),
    player,
    face: (r: number) => faced.push(r),
    groundAt: () => 0,
  };
}

function setup(px: number, pz: number) {
  const co = fakeTable({ id: 'ban-co', kind: 'co', x: -22, z: 34, npc: 'tieu-mac' });
  const player = fakePlayer(px, pz);
  const game = new GamePlay([co.table], host(player));
  return { game, player, co };
}

const last = <T>(a: T[]): T | undefined => a[a.length - 1];

/** Chạy NPC tới khi xong nước (≤ 1 giây nghĩ). */
const npcThink = (game: GamePlay): void => {
  for (let i = 0; i < 30; i++) game.update(0.05);
};

describe('Khu giao lưu — ngồi vào bàn', () => {
  it('R-GIAO-1: đứng cách ghế dưới 1,5 m bấm Ngồi → ngồi vào ghế, ván cờ bắt đầu', () => {
    const { game, player } = setup(-22, 36);
    expect(game.trySit()).toBe(true);
    expect(player.isSitting).toBe(true);
    expect(player.position.x).toBe(-22);
    expect(player.position.z).toBeCloseTo(34 + SEAT_Z, 9);
    expect(game.active).toBe(true);
    expect(game.gomoku?.turn).toBe(BLACK);
  });

  it('R-GIAO-1: cách ghế 2,9 m → không phải bàn (Ngồi là ngồi thiền như cũ)', () => {
    const { game, player } = setup(-22, 38);
    expect(game.trySit()).toBe(false);
    expect(player.isSitting).toBe(false);
    expect(game.active).toBe(false);
  });

  it('R-GIAO-1: đặt 3 quân rồi bấm "Rời bàn" → đứng dậy, ván bỏ, bàn trống', () => {
    const { game, player, co } = setup(-22, 36);
    game.trySit();
    for (const x of [2, 6, 10]) {
      expect(game.playAt({ x, y: 2 })).toBe(true);
      npcThink(game);
    }
    expect(Array.from(co.state.stones).filter((c) => c !== 0)).toHaveLength(6);
    game.stand();
    expect(player.isSitting).toBe(false);
    expect(game.active).toBe(false);
    expect(game.view()).toBeNull();
    expect(Array.from(co.state.stones).every((c) => c === 0)).toBe(true);
  });
});

describe('Khu giao lưu — Ngũ Tử Kỳ', () => {
  it('R-CO-1: chạm lúc NPC đang nghĩ / ô đã có quân → không có gì', () => {
    const { game } = setup(-22, 36);
    game.trySit();
    game.playAt({ x: 6, y: 6 });
    expect(game.playAt({ x: 7, y: 7 })).toBe(false); // NPC đang nghĩ
    npcThink(game);
    expect(game.gomoku?.moves).toBe(2);
    expect(game.playAt({ x: 6, y: 6 })).toBe(false); // đã có quân
  });

  it('R-CO-2: NPC đáp sau 0,5–1 giây', () => {
    const { game } = setup(-22, 36);
    game.trySit();
    game.playAt({ x: 6, y: 6 });
    game.update(0.45);
    expect(game.gomoku?.moves).toBe(1);
    for (let i = 0; i < 12; i++) game.update(0.05);
    expect(game.gomoku?.moves).toBe(2);
    expect(game.gomoku?.turn).toBe(BLACK);
  });

  it('R-CO-3: lượt người / NPC đang nghĩ trên viên lượt; nước vừa đi có chấm son', () => {
    const { game, co } = setup(-22, 36);
    game.trySit();
    expect(game.view()).toMatchObject({ kind: 'co', turn: 'you', you: 0, npcWins: 0, result: null });
    game.playAt({ x: 6, y: 6 });
    expect(co.state.mark).toEqual({ x: 6, y: 6 });
    expect(game.view()).toMatchObject({ turn: 'npc' });
    npcThink(game);
    expect(game.view()).toMatchObject({ turn: 'you' });
    expect(co.state.mark).not.toEqual({ x: 6, y: 6 }); // chấm son chuyển sang nước NPC
  });

  it('R-CO-3: người thắng → quân thắng sáng, thẻ "Thắng · 1 : 0" + lời Tiểu Mặc; "Ván mới" → bàn trống, tỉ số giữ', () => {
    const { game, player, co } = setup(-22, 36);
    game.trySit();
    const g = game.gomoku!;
    // dựng sẵn 4 quân đen liền, chỗ thứ 5 trống, tới lượt người
    for (const x of [3, 4, 5, 6]) g.cells[7 * 13 + x] = BLACK;
    g.cells[0] = WHITE;
    g.moves = 5;
    expect(game.playAt({ x: 7, y: 7 })).toBe(true);
    expect(g.result?.winner).toBe(BLACK);
    expect(co.state.glow).toHaveLength(5);
    expect(game.view()).toMatchObject({ turn: 'het', you: 1, npcWins: 0, result: { outcome: 'thang', you: 1, npc: 0, line: GAME_LINES.coThua } });
    expect(game.playAt({ x: 0, y: 12 })).toBe(false); // thẻ kết quả đang hiện — không nhận chạm
    game.newRound();
    expect(game.gomoku?.moves).toBe(0);
    expect(game.gomoku?.result).toBeNull();
    expect(game.view()).toMatchObject({ turn: 'you', you: 1, npcWins: 0, result: null });
    expect(game.playAt({ x: 6, y: 6 })).toBe(true); // người lại đi trước
    expect(player.isSitting).toBe(true);
  });

  it('R-CO-3: NPC thắng → thẻ "Thua" + "Ha, lần này đệ thắng rồi!"; rời bàn rồi ngồi lại → 0 : 0', () => {
    const { game } = setup(-22, 36);
    game.trySit();
    const g = game.gomoku!;
    for (const y of [2, 3, 4, 5]) g.cells[y * 13 + 10] = WHITE;
    g.moves = 4;
    game.playAt({ x: 0, y: 0 }); // người đi chỗ không liên quan
    npcThink(game);
    expect(g.result?.winner).toBe(WHITE);
    expect(game.view()).toMatchObject({ result: { outcome: 'thua', you: 0, npc: 1, line: GAME_LINES.coThang } });
    game.stand();
    game.trySit();
    expect(game.view()).toMatchObject({ you: 0, npcWins: 0, result: null });
  });
});

/** Bàn dài quay theo đặc tả: ghế + tâm lấy từ `tableSlots` (ghế 0 phía +z cục bộ, ghế 1 phía −z). */
function fakeLong(spec: GameTableSpec) {
  return tableSlots(spec).map((s) => {
    const f = fakeSlot(spec, s.x, false);
    const table: GameTable = { ...f.table, seats: s.seats, center: new THREE.Vector3(s.x, 0.42, s.z), angle: ((spec.rotY ?? 0) * Math.PI) / 180 };
    return { table, state: f.state };
  });
}

/** Bàn cờ dài bắc – nam tâm (−30,5; 7,5) quay 270°, 3 chỗ ở z 5 / 7,5 / 10, không NPC đứng (ví dụ R-GIAO-1). */
const BAN_CO: GameTableSpec = { id: 'ban-co', kind: 'co', x: -30.5, z: 7.5, rotY: 270, npc: 'tieu-mac', boards: 3, npcStand: false };
const EAST = (3 * Math.PI) / 2; // nhìn tây (−x) — ghế phía đông
const WEST = Math.PI / 2; // nhìn đông (+x) — ghế phía tây

function setupLong(px: number, pz: number) {
  const slots = fakeLong(BAN_CO);
  const player = fakePlayer(px, pz);
  const faced: number[] = [];
  const game = new GamePlay(
    slots.map((s) => s.table),
    host(player, faced),
  );
  return { game, player, slots, faced };
}

describe('Khu giao lưu — bàn dài nhiều ghế', () => {
  it('R-GIAO-1: đứng ở (−28; 5) bấm Ngồi → ngồi ghế đông (−29,1; 5) nhìn tây, ván ở chỗ z 5', () => {
    const { game, player, slots, faced } = setupLong(-28, 5);
    expect(game.trySit()).toBe(true);
    expect(player.position.x).toBeCloseTo(-29.1, 9);
    expect(player.position.z).toBeCloseTo(5, 9);
    expect(last(faced)).toBeCloseTo(EAST, 9);
    game.playAt({ x: 6, y: 6 });
    expect(Array.from(slots[0].state.stones).filter((c) => c !== 0)).toHaveLength(1);
    expect(Array.from(slots[1].state.stones).every((c) => c === 0)).toBe(true);
  });

  it('R-GIAO-1: đứng ở (−33; 7,5) → ngồi ghế tây (−31,9; 7,5), nhìn đông, camera từ phía tây', () => {
    const { game, player, faced } = setupLong(-33, 7.5);
    expect(game.trySit()).toBe(true);
    expect(player.position.x).toBeCloseTo(-31.9, 9);
    expect(player.position.z).toBeCloseTo(7.5, 9);
    expect(last(faced)).toBeCloseTo(WEST, 9);
    const cam = new THREE.PerspectiveCamera(55, 0.5);
    expect(game.placeCamera(cam)).toBe(true);
    expect(cam.position.x).toBeLessThan(-30.5); // sau lưng người ngồi phía tây
    expect(cam.position.z).toBeCloseTo(7.5, 6); // nhìn dọc trục đông – tây, không lệch
  });

  it('R-GIAO-1: cách ghế gần nhất 2,1 m → không phải bàn (ngồi thiền)', () => {
    const { game, player } = setupLong(-27, 7.5);
    expect(game.trySit()).toBe(false);
    expect(player.isSitting).toBe(false);
  });

  it('R-GIAO-1: không có NPC đứng cạnh bàn dài', async () => {
    const { game } = setupLong(-28, 5);
    expect(await game.placeNpcs()).toEqual([]);
  });

  it('R-GIAO-1: ngồi ghế phía đông bàn → ngồi ghế 1 (phía −z cục bộ)', () => {
    const [, slot] = fakeLong(BAN_CO);
    const player = fakePlayer(-28, 7.5);
    const game = new GamePlay([slot.table], host(player));
    expect(game.trySit()).toBe(true);
    expect(player.position.x).toBeCloseTo(-30.5 + SEAT_Z);
    expect(game.seatIndex).toBe(1);
  });
});

describe('Khu giao lưu — vào bàn bằng nút nổi', () => {
  it('R-NGOI-1 / R-GIAO-1: bấm "Vào bàn" cho ghế tây chỗ giữa → ngồi (−31,9; 7,5), ván bắt đầu ở chỗ đó', () => {
    const { game, player, slots, faced } = setupLong(-33, 7.5);
    const spots = game.seatSpots();
    expect(spots).toHaveLength(6);
    const spot = spots.find((s) => Math.abs(s.x + 31.9) < 1e-9 && Math.abs(s.z - 7.5) < 1e-9)!;
    expect(spot.kind).toBe('ban-choi');
    expect(game.sitAt(spot)).toBe(true);
    expect(player.position.x).toBeCloseTo(-31.9, 9);
    expect(player.position.z).toBeCloseTo(7.5, 9);
    expect(last(faced)).toBeCloseTo(WEST, 9);
    expect(game.playAt({ x: 6, y: 6 })).toBe(true);
    expect(Array.from(slots[1].state.stones).filter((c) => c !== 0)).toHaveLength(1);
  });

  it('R-NGOI-1: đang ngồi → không vào bàn khác', () => {
    const { game } = setupLong(-33, 7.5);
    const [a, b] = game.seatSpots();
    expect(game.sitAt(a)).toBe(true);
    expect(game.sitAt(b)).toBe(false);
  });
});

describe('Văn tiền khi ngồi bàn (R-TIEN-3, quyết định 4)', () => {
  function setupEarn(px: number, pz: number) {
    const co = fakeTable({ id: 'ban-co', kind: 'co', x: -22, z: 34, npc: 'tieu-mac' });
    const player = fakePlayer(px, pz);
    const ended: { game: string; outcome: string; result: GameResult }[] = [];
    const game = new GamePlay([co.table], {
      ...host(player),
      ended: (g, outcome, result) => ended.push({ game: g, outcome, result }),
    });
    return { game, ended };
  }

  it('R-DIEM-7: thắng ván cờ → báo một lần (co, thang); thẻ kết quả ghi "+3 Quân cờ" khi Flutter trả lời', () => {
    const { game, ended } = setupEarn(-22, 36);
    game.trySit();
    const g = game.gomoku!;
    for (const x of [3, 4, 5, 6]) g.cells[7 * 13 + x] = BLACK;
    g.cells[0] = WHITE;
    g.moves = 5;
    game.playAt({ x: 7, y: 7 });
    expect(ended).toHaveLength(1);
    expect(ended[0]).toMatchObject({ game: 'co', outcome: 'thang' });
    expect(game.setReward(ended[0].result, { game: 'co', text: '+3 Quân cờ', off: false, du: null, phu: null })).toBe(true);
    expect(game.view()).toMatchObject({ result: { outcome: 'thang', reward: { text: '+3 Quân cờ' } } });
  });

  it('R-DIEM-7: không có dòng → thẻ không có dòng; trả lời đến sau "Ván mới" / "Rời bàn" → bỏ', () => {
    const { game, ended } = setupEarn(-22, 36);
    game.trySit();
    const g = game.gomoku!;
    for (const x of [3, 4, 5, 6]) g.cells[7 * 13 + x] = BLACK;
    g.moves = 4;
    game.playAt({ x: 7, y: 7 });
    expect(game.setReward(ended[0].result, null)).toBe(false);
    expect(game.view()?.result?.reward).toBeUndefined();
    game.newRound();
    expect(game.setReward(ended[0].result, { game: 'co', text: '+3 Quân cờ', off: false, du: null, phu: null })).toBe(false);
    game.stand();
    expect(game.setReward(ended[0].result, { game: 'co', text: '+3 Quân cờ', off: false, du: null, phu: null })).toBe(false);
  });
});

describe('Khu giao lưu — NPC bàn theo chuẩn cử chỉ (V-276 đợt 2)', () => {
  /** NPC bàn giả gắn thẳng vào bàn (placeNpcs cần nạp .glb): ghi lại watch / update. */
  function npcBan(game: GamePlay, table: GameTable) {
    const seen: (string | null)[] = [];
    let updates = 0;
    const root = new THREE.Object3D();
    root.position.set(table.npcSpot!.x, 0, table.npcSpot!.z);
    const npc: Npc = { id: 'quan-su', root, update: () => updates++, watch: (_x, _z, line) => seen.push(line) };
    const g = game as unknown as { npcs: Npc[]; tableOf: Map<Npc, GameTable> };
    g.npcs.push(npc);
    g.tableOf.set(npc, table);
    return { npc, seen, updates: () => updates };
  }

  it('R-NPC-1: NPC bàn ẩn từ 35 m (không cử động), hiện lại khi lại gần', () => {
    const { game, co } = setup(-22, 36);
    const b = npcBan(game, co.table);
    game.update(0.05, { x: -22, z: 34 + 40 });
    expect(b.npc.root.visible).toBe(false);
    expect(b.updates()).toBe(0);
    game.update(0.05, { x: -22, z: 36 });
    expect(b.npc.root.visible).toBe(true);
    expect(b.updates()).toBe(1);
  });

  it('R-NPC-15: Kỳ Muội ở bàn cờ nhìn người chơi; ngồi bàn của nàng = đang thoại, mỗi nước đi đổi câu (gật)', () => {
    const { game, co, player } = setup(-22, 36);
    const b = npcBan(game, co.table);
    game.update(0.05, player.position);
    expect(last(b.seen)).toBeNull();
    game.trySit();
    game.update(0.05, player.position);
    expect(last(b.seen)).toBe('ban-co:0');
    game.playAt({ x: 6, y: 6 });
    game.update(0.05, player.position);
    expect(last(b.seen)).toBe('ban-co:1');
  });
});

describe('Âm thanh bàn cờ (R-TRO-18)', () => {
  it('R-TRO-18: ngồi bàn → nhạc nền "co" + tiếng vào bàn; đặt quân / NPC đáp có tiếng; thắng → chuông + tiếng thắng + pháo giấy; rời → tắt nhạc', () => {
    const co = fakeTable({ id: 'ban-co', kind: 'co', x: -22, z: 34, npc: 'tieu-mac' });
    const player = fakePlayer(-22, 36);
    const nghe: string[] = [];
    let phao = 0;
    const game = new GamePlay([co.table], {
      ...host(player),
      am: { play: (id) => nghe.push(id), nhac: (b) => nghe.push(`nhac:${b}`), vanMoi: () => {} },
      thang: () => phao++,
    });
    game.trySit();
    expect(nghe).toEqual(['nhac:co', 'vao-ban']);
    game.playAt({ x: 2, y: 2 });
    npcThink(game);
    expect(nghe.slice(2)).toEqual(['quan', 'quan-npc']);
    const g = game.gomoku!;
    for (const x of [3, 4, 5, 6]) g.cells[7 * 13 + x] = BLACK;
    game.playAt({ x: 7, y: 7 });
    expect(nghe.slice(4)).toEqual(['quan', 'sang', 'thang']);
    expect(phao).toBe(1);
    game.stand();
    expect(last(nghe)).toBe('nhac:null');
  });
});
