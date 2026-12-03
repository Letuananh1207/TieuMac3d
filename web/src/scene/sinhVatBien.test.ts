import { describe, expect, it } from 'vitest';
import { SEA_CREATURE_ACTS, SEA_CREATURE_KINDS, type SeaCreatureSpec } from './cungNgocSpec';
import { onPath } from './hinhBien';
import { loadScene } from './loadSpec';
import { CREATURE_SIZE, creatureTriangles, spawnCreatures, stepCreature } from './sinhVatBien';

/**
 * Long Cung — sinh vật biển (V-311): nhiều loài khác dáng, bơi đủ kiểu (không chỉ đàn), rải khắp vùng, không chui xuyên
 * công trình / NPC, qua lối đi thì bơi cao hơn đầu.
 */
const spec = loadScene('bong-lai').spec;
const sea = spec.seaFloor;
const list = sea.creatures;

/** Bán kính quét ngang của một nhóm (vùng bơi + biên đuôi / dao động). */
const sweep = (c: SeaCreatureSpec): number =>
  (c.act === 'quanh' ? c.r * 1.18 : c.act === 'luon' ? c.r * 1.15 : c.r) + (c.act === 'cap-doi' ? 0.45 : 0) + 0.15 + CREATURE_SIZE[c.kind] * 0.75; // + nửa thân (con to nhất +12 %)

describe('Sinh vật biển Long Cung (V-311)', () => {
  it('đủ 7 loài và 6 kiểu bơi, nhiều nhóm rải rác', () => {
    expect(new Set(list.map((c) => c.kind)).size).toBe(SEA_CREATURE_KINDS.length);
    expect(new Set(list.map((c) => c.act)).size).toBe(SEA_CREATURE_ACTS.length);
    expect(list.length).toBeGreaterThanOrEqual(20);
    expect(sea.fish.length).toBeLessThanOrEqual(5); // bớt đàn
  });

  it('mỗi dáng ≤ 200 tam giác, tổng ≤ 8k', () => {
    for (const k of SEA_CREATURE_KINDS) expect(creatureTriangles(sea, k), k).toBeLessThanOrEqual(200);
    const all = spawnCreatures(list, 1);
    const total = all.reduce((a, c) => a + creatureTriangles(sea, c.kind), 0);
    expect(total).toBeLessThanOrEqual(8000);
  });

  it('không chui xuyên công trình / NPC / san hô lớn', () => {
    const obs: { x: number; z: number; r: number; h: number; name: string }[] = [
      ...spec.buildings.map((b) => ({ x: b.x, z: b.z, r: Math.hypot(b.w, b.d) / 2 + 0.5, h: 99, name: `nhà ${b.id}` })),
      { x: sea.palace.x, z: sea.palace.z, r: sea.palace.plinthR + 1, h: 99, name: 'cung' },
      ...sea.shellHouses.map((s) => ({ x: s.x, z: s.z, r: s.r + 0.4, h: s.h + 1.5, name: 'nhà ốc' })),
      ...sea.towers.map((s) => ({ x: s.x, z: s.z, r: s.size + 0.5, h: 99, name: 'chòi' })),
      ...sea.dragonPillars.map((s) => ({ x: s.x, z: s.z, r: 0.8, h: s.h + 0.8, name: 'cột rồng' })),
      ...sea.pillars.map((s) => ({ x: s.x, z: s.z, r: 1.2, h: s.h + 0.5, name: 'cột san hô' })),
      ...sea.coralTrees.map((s) => ({ x: s.x, z: s.z, r: s.r + 1.2, h: 4.2, name: 'cây san hô' })),
      ...sea.camps.map((s) => ({ x: s.x, z: s.z, r: Math.max(s.w, s.d) / 2, h: 3.6, name: 'thuỷ trại' })),
      ...spec.npcs.map((n) => ({ x: n.x, z: n.z, r: 1, h: 2.6, name: `NPC ${n.id}` })),
    ];
    const bad: string[] = [];
    for (const c of list) {
      const R = sweep(c);
      const inner = c.act === 'quanh' ? c.r * 0.82 - 0.5 : -1;
      for (const o of obs) {
        if (c.y - 0.6 > o.h) continue;
        const d = Math.hypot(c.x - o.x, c.z - o.z);
        const or = c.act === 'dung' && o.name === 'cây san hô' ? o.r - 1 : o.r; // cá ngựa đứng sát gốc san hô
        if (d < R + or && d > inner - or) bad.push(`${c.kind} ${c.act} (${c.x}, ${c.z}) ↔ ${o.name} (${o.x}, ${o.z})`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('qua lối đi thì bơi cao hơn đầu (hoặc sát nền)', () => {
    const bad = list.filter((c) => {
      const R = sweep(c);
      const hits = [0, 1, 2, 3, 4, 5, 6, 7].some((i) => onPath(spec.paths, c.x + Math.cos(i) * R, c.z + Math.sin(i) * R, 0.4)) || onPath(spec.paths, c.x, c.z, R + 0.4);
      return hits && c.y < 2.8 && c.y > 0.5;
    });
    expect(bad.map((c) => `${c.kind} (${c.x}, ${c.z})`)).toEqual([]);
  });

  it('đường bơi mượt, ở trong vùng bơi; lang thang có lúc dừng lơ lửng', () => {
    const all = spawnCreatures(list, 3);
    let paused = 0, out = 0, jump = 0;
    for (const c of all) {
      const lim = sweep({ ...c, x: c.cx, z: c.cz } as unknown as SeaCreatureSpec);
      let px = NaN, pz = NaN, slowSeen = false;
      for (let f = 0; f < 3000; f++) {
        stepCreature(c, f * 0.1, 0.1);
        out = Math.max(out, Math.hypot(c.at.x - c.cx, c.at.z - c.cz) - lim);
        if (!Number.isNaN(px)) jump = Math.max(jump, Math.hypot(c.at.x - px, c.at.z - pz));
        px = c.at.x;
        pz = c.at.z;
        if (c.slow > 0.8) slowSeen = true;
      }
      if (c.act === 'lang-thang' && slowSeen) paused++;
    }
    expect(out).toBeLessThanOrEqual(0);
    expect(jump).toBeLessThan(0.5); // không nhảy cóc (≤ 5 m/s)
    expect(paused).toBeGreaterThan(0);
  });
});
