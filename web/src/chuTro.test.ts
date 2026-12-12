import { describe, expect, it } from 'vitest';
import scene from '../../design/scene/scene.json';
import { camSeatAt } from './games/danCam';
import { GAME_LINES } from './gamePlay';
import { NPC_RADIUS } from './player/npc';
import { gameGuide } from './zones/gameGuides';
import { DIALOGS } from './zones/dialogs';

type Npc = { id: string; x: number; z: number; rotY?: number };
const npcs = (s: unknown): Npc[] => (s as { npcs: Npc[] }).npcs;

describe('chủ trò Cờ caro + Đàn cầm (V-265)', () => {
  it('R-NPC-13: Kỳ Muội là đối thủ ở mọi bàn cờ (thay Tiểu Mặc), có "Đổi quà"; lời ván xưng tỷ gọi em; Tiểu Mặc vẫn ở cổng trấn', () => {
    const tables = (scene as unknown as { gameTables: { kind: string; npc: string }[] }).gameTables;
    expect(tables.filter((t) => t.kind === 'co').map((t) => t.npc)).toEqual(['quan-su']);
    expect(npcs(scene).find((n) => n.id === 'quan-su')).toMatchObject({ x: -21, z: 7 });
    expect(npcs(scene).some((n) => n.id === 'tieu-mac')).toBe(true);
    const km = DIALOGS.find((d) => d.npc === 'quan-su')!;
    expect(km.name).toBe('Kỳ Muội');
    expect(km.lines[0].choices.some((c) => c.action === 'doi-qua' && c.qua === 'co')).toBe(true);
    expect([GAME_LINES.coThua, GAME_LINES.coThang]).toEqual(['Em cao tay quá!', 'Ha, ván này tỷ thắng rồi!']);
    expect(gameGuide('co')!.intro).toContain('Kỳ Muội');
    expect(JSON.stringify(km)).not.toContain('Tiểu Mặc');
  });

  it('R-NPC-14 (V-360): Cầm Nương đứng cạnh tảng đá đàn ở bờ ao Hậu Sơn (học viện), không chặn chỗ ngồi đàn; nói chuyện được (Cách chơi · Đổi quà)', () => {
    const s = scene as unknown as { props: { kind: string; x: number; z: number; rotY?: number }[]; miniGames: { kind: string; prop: number; seat: { dx: number; dz: number; rotY?: number } }[] };
    const cam = npcs(scene).find((n) => n.id === 'cam-nu')!;
    const m = s.miniGames.find((g) => g.kind === 'dan-cam')!;
    const da = s.props[m.prop];
    expect(da.kind).toBe('dan-cam');
    const seat = camSeatAt(da, m.seat);
    expect(Math.hypot(cam.x - seat.x, cam.z - seat.z)).toBeGreaterThan(1.2 + NPC_RADIUS);
    expect(Math.hypot(cam.x - da.x, cam.z - da.z)).toBeLessThan(3);
    expect(DIALOGS.find((d) => d.npc === 'cam-nu')!.lines[0].choices.map((c) => c.text)).toEqual(['Cách chơi', 'Đổi quà', 'Tạm biệt']);
  });
});
