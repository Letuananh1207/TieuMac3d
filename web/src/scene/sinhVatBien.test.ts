import { describe, expect, it } from 'vitest';
import { SEA_CREATURE_ACTS, SEA_CREATURE_KINDS, type SeaCreatureSpec } from './cungNgocSpec';
import { onPath } from './hinhBien';
import { loadScene } from './loadSpec';
import { CREATURE_SIZE, creatureTriangles, orientCreature, spawnCreatures, stepCreature, TURN_MAX } from './sinhVatBien';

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

  it('mỗi loài ở đúng chỗ sống (V-323)', () => {
    const near = (c: SeaCreatureSpec, pts: { x: number; z: number }[], d: number): boolean => pts.some((p) => Math.hypot(c.x - p.x, c.z - p.z) <= d);
    const bad: string[] = [];
    for (const c of list) {
      const at = `${c.kind} (${c.x}, ${c.z})`;
      if (c.kind === 'he' && !(c.r <= 1 && c.y <= 1.2 && near(c, sea.anemones, 0.3))) bad.push(`${at}: cá hề phải ở ngay trên hải quỳ, quanh ≤ 1 m`);
      if (c.kind === 'ca-ngua' && !(c.act === 'dung' && c.y <= 1.6 && (sea.kelp.some((k) => Math.hypot(c.x - k.x, c.z - k.z) <= k.r) || sea.coralTrees.some((k) => Math.hypot(c.x - k.x, c.z - k.z) <= k.r + 2))))
        bad.push(`${at}: cá ngựa phải quấn đuôi trong cụm rong / cạnh cây san hô`);
      if (c.kind === 'duoi' && !(c.act === 'luon' && c.y <= 1)) bad.push(`${at}: đuối lượn sát nền`);
      if (c.kind === 'noc' && !(c.y <= 1.6 && [...sea.caves.map((k) => ({ ...k, e: k.r })), ...sea.boulders.map((b) => ({ ...b, e: b.s / 2 }))].some((k) => Math.hypot(c.x - k.x, c.z - k.z) - k.e <= 5)))
        bad.push(`${at}: cá nóc sát đá / hang`);
      if ((c.kind === 'rua' || c.kind === 'sua') && c.y < 4) bad.push(`${at}: rùa / sứa ở tầng giữa – trên`);
      if (c.kind === 'than-tien' && c.y < 3) bad.push(`${at}: cá thần tiên tầng giữa`);
    }
    for (const s of sea.fish) if (s.y < 3) bad.push(`đàn (${s.x}, ${s.z}): đàn cá tầng trên`);
    expect(bad).toEqual([]);
    expect(sea.anemones.length).toBeGreaterThanOrEqual(list.filter((c) => c.kind === 'he').length);
  });

  it('không đứng yên tuyệt đối, quay thân mượt, bật đi bằng cú quẫy (V-323)', () => {
    const all = spawnCreatures(list, 5);
    const dt = 1 / 30;
    const still: string[] = [];
    let jerk = 0, burst = 0, flipSway = 0;
    for (const c of all) {
      let wx = 0, wz = 0, wy = 0, prevHead = NaN;
      const rolls: number[] = [];
      for (let f = 0; f < 30 * 60; f++) {
        const t = f * dt;
        stepCreature(c, t, dt);
        orientCreature(c, t, dt);
        if (!Number.isNaN(prevHead)) jerk = Math.max(jerk, Math.abs(Math.atan2(Math.sin(c.head - prevHead), Math.cos(c.head - prevHead))) / dt / TURN_MAX[c.kind]);
        prevHead = c.head;
        if (c.go > 1.3) burst++;
        if (c.act === 'dung') rolls.push(c.roll);
        if (f % 30 === 0) {
          // mỗi giây phải dịch ít nhất 2 cm (trừ đuối đang nằm, cá ngựa quấn đuôi, sứa trôi theo nhịp co bóp)
          const moved = Math.hypot(c.at.x - wx, c.at.y - wy, c.at.z - wz);
          if (f > 0 && moved < 0.02 && c.act !== 'dung' && c.kind !== 'sua' && c.lie < 0.5) still.push(`${c.kind} ${c.act} t=${t.toFixed(0)}`);
          wx = c.at.x;
          wy = c.at.y;
          wz = c.at.z;
        }
      }
      if (c.act === 'dung') flipSway = Math.max(flipSway, Math.max(...rolls) - Math.min(...rolls));
    }
    expect(still.slice(0, 5)).toEqual([]);
    expect(jerk).toBeLessThanOrEqual(1.001); // không xoay nhanh hơn trần từng loài
    expect(burst).toBeGreaterThan(0); // có cú quẫy tăng tốc
    expect(flipSway).toBeGreaterThan(0.15); // cá ngựa đung đưa quanh điểm quấn đuôi
  });
});
