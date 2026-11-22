import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from '../collision/colliders';
import { railRuns } from './cung_dien';
import { STEP_DEPTH, stepCount } from './kien_truc/chi_tiet';

// canvas 2D giả (biển, vôi, ngói vẽ bằng canvas): mọi lệnh vẽ trả lại chính nó
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : key === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }) });
vi.stubGlobal('window', { devicePixelRatio: 1, innerWidth: 390, innerHeight: 844, addEventListener: () => {} });

const { loadScene, HOME_SCENE } = await import('./loadSpec');
const { buildWorld } = await import('./world');

const spec = loadScene(HOME_SCENE).spec;
const colliders = new Colliders();
const world = buildWorld(new THREE.Scene(), colliders, spec);
const SAN_Y = 18; // sân trước Tổ Sư Đường (`terrain.plateaus` y 18)
const R = 0.5; // bán kính nhân vật (R-VA-1)
const HALL = spec.buildings.find((b) => b.id === 'to-su-duong')!; // nhà Tổ Sư Đường cũ trên đài — Tổ Sư Đường (V-255)
/** Mép trước nền Tổ Sư Đường (z) và chiều dài bậc thềm (`hoc_duong.ts`: nền rộng hơn thân 1 m mỗi bên + hiên nới `porch` — V-257, bậc 4 m). */
const STEP_Z0 = HALL.z + (HALL.d + 2) / 2 + (HALL.porch ?? 0);
const STEP_RUN = stepCount(spec.buildingStyle) * STEP_DEPTH;
/** Chân thành bậc hai bên (L-36): x ±2…±2,2 quanh trục nhà, dọc suốt bậc. */
const STEP_WALLS = [-1, 1].map((s) => ({ minX: HALL.x + (s < 0 ? -2.2 : 2), maxX: HALL.x + (s < 0 ? -2 : 2.2), minZ: STEP_Z0, maxZ: STEP_Z0 + STEP_RUN }));
/** Chân tròn bán kính R tâm (x, z) chạm chân thành bậc. */
const nearStepWall = (x: number, z: number): boolean =>
  STEP_WALLS.some((w) => Math.hypot(x - Math.min(Math.max(x, w.minX), w.maxX), z - Math.min(Math.max(z, w.minZ), w.maxZ)) < R + 1e-6);

/** Đi từ (x, z) tới (tx, tz) từng bước 0,1 m: chân theo mặt đất, vật cản đẩy ra. Trả về chỗ dừng + độ cao chân. */
function walk(x: number, z: number, tx: number, tz: number): { x: number; z: number; y: number } {
  const g = world.surface;
  const p = { x, z };
  let y = g.heightAt(x, z, SAN_Y);
  const n = Math.ceil(Math.hypot(tx - x, tz - z) / 0.1);
  for (let i = 1; i <= n; i++) {
    p.x += (tx - x) / n;
    p.z += (tz - z) / n;
    colliders.resolve(p, R, y);
    y = g.heightAt(p.x, p.z, y);
  }
  return { ...p, y };
}

describe('Bậc thềm lên nền Tổ Sư Đường (L-36)', () => {
  it('R-VA-2 (L-36): đi thẳng từ sân lên bậc thềm — chân cao dần theo bậc tới nền giảng đường, không đi xuyên bậc', () => {
    const hall = HALL;
    const g = world.surface;
    let y = g.heightAt(0, -58, SAN_Y);
    expect(y).toBeCloseTo(SAN_Y);
    const ys: number[] = [];
    // từ sân trước (z −58) đi vào giữa nền nhà (tâm z −68,5) theo trục bậc, mỗi bước 0,1 m, chân theo mặt vừa đứng
    for (let z = -58; z >= hall.z; z -= 0.1) {
      expect(g.slopeAt(0, z, y)).toBeLessThanOrEqual(35); // R-VA-2: dốc đi được
      const next = g.heightAt(0, z, y);
      expect(next - y).toBeLessThanOrEqual(0.6); // không nhảy vọt quá một bước
      y = next;
      ys.push(y);
    }
    for (let i = 1; i < ys.length; i++) expect(ys[i]).toBeGreaterThanOrEqual(ys[i - 1] - 1e-9); // chỉ lên, không tụt
    expect(y).toBeGreaterThan(SAN_Y + 0.3); // tới nền giảng đường, cao hơn sân
    expect(g.heightAt(0, hall.z)).toBeCloseTo(y); // đúng mặt nền nhà (không theo chân)
  });
});

/** Đứng ở (x, z) chân cao y có bị vật cản đẩy đi không. */
function pushed(x: number, z: number, y: number): boolean {
  const p = { x, z };
  colliders.resolve(p, R, y);
  return Math.hypot(p.x - x, p.z - z) > 1e-6;
}

describe('Sân trước Tổ Sư Đường — va chạm (L-34)', () => {
  it('R-VA-1 (L-34): đi ngang sân (giữa bậc thềm và mép trước) không vướng tường vô hình — đài Truyền Tống dưới hốc không chặn sân trên', () => {
    const blocked: string[] = [];
    // trừ đúng chân thành hai bên bậc thềm (L-36 — vật cản thật), còn lại toàn sân phải thông
    for (let z = STEP_Z0 + 0.5; z <= -58; z += 0.5) for (let x = -11; x <= 11; x += 0.25) if (!nearStepWall(x, z) && pushed(x, z, SAN_Y)) blocked.push(`(${x}; ${z})`);
    expect(blocked).toEqual([]);
    // thành bậc chỉ chặn sát chân thành: bước 0,25 m ngoài vùng chạm đã thông
    expect(pushed(HALL.x + 2.2 + R + 0.05, STEP_Z0 + 1, SAN_Y)).toBe(false);
  });

  it('R-VA-1 (L-34): lối hai bên nền Tổ Sư Đường (giữa lan can nền và lan can sân) thông — cây không đứng giữa lối', () => {
    const blocked: string[] = [];
    for (const x of [-10.7, 10.7]) for (let z = -73.5; z <= -58; z += 0.5) if (pushed(x, z, SAN_Y)) blocked.push(`(${x}; ${z})`);
    expect(blocked).toEqual([]);
  });

  it('R-VA-1 (L-34): lan can thật vẫn chặn — mép sân, đài Truyền Tống với người ở sàn hốc', () => {
    expect(pushed(-11.8, -66, SAN_Y)).toBe(true); // lan can sân bên trái
    expect(pushed(0, -74.8, SAN_Y)).toBe(true); // lan can sân phía sau
    expect(pushed(3.96, -61.46, 5.5)).toBe(true); // trụ phù văn đài, người dưới hốc
  });
});

describe('Thành hông bậc thềm Tổ Sư Đường (L-36)', () => {
  it('R-VA-1 (L-36): có vật cản khớp chân thành hai bên bậc, chỉ chặn từ sân tới nền nhà — không chặn hốc Truyền Tống Đài dưới', () => {
    for (const w of STEP_WALLS) {
      const b = colliders.boxes.find((o) => Math.abs(o.minX - w.minX) < 1e-6 && Math.abs(o.maxX - w.maxX) < 1e-6 && Math.abs(o.minZ - w.minZ) < 1e-6 && Math.abs(o.maxZ - w.maxZ) < 1e-6);
      expect(b).toBeDefined();
      expect(b!.minY).toBeGreaterThan(7); // sàn hốc Truyền Tống Đài (~ y 6,5) thấp hơn → người dưới hốc không vướng
      expect(b!.minY).toBeLessThan(SAN_Y);
      expect(b!.maxY).toBeGreaterThan(world.surface.heightAt(HALL.x, HALL.z)); // tới cả nền nhà
    }
  });

  it('R-VA-1 (L-36): đi ngang từ sân vào hông bậc bị chặn ở thành bậc — không lọt vào khối bậc', () => {
    for (const z of [0.2, 0.6, 1.5, 2].map((dz) => STEP_Z0 + dz)) {
      for (const s of [-1, 1]) {
        const end = walk(HALL.x + s * 6, z, HALL.x, z);
        expect(Math.abs(end.x - HALL.x)).toBeGreaterThanOrEqual(2.2 + R - 0.05); // dừng ngoài thành
        expect(end.y).toBeCloseTo(SAN_Y); // vẫn ở mặt sân
      }
    }
  });

  it('R-VA-2 (L-36): đi thẳng từ sân lên bậc vẫn lên tới nền nhà (cả lệch trục tới sát mép bậc)', () => {
    const floorY = world.surface.heightAt(HALL.x, HALL.z);
    for (const dx of [0, -1.4, 1.4]) {
      const end = walk(HALL.x + dx, -58, HALL.x + dx, STEP_Z0 - 0.3); // lên nền, trước tường cửa
      expect(end.x).toBeCloseTo(HALL.x + dx); // thành bậc không đẩy ngang
      expect(end.z).toBeCloseTo(STEP_Z0 - 0.3);
      expect(end.y).toBeCloseTo(floorY);
    }
  });
});

describe('Lan can bục Tổ Sư Đường liền mạch (L-35)', () => {
  const t = spec.terrain;
  const covered = (x: number, z: number): boolean => colliders.boxes.some((b) => x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ && b.minY === undefined);

  it('R-VA-1 (L-35): góc / chỗ nối không hổng — mép sân và chiếu nghỉ đường lên có hộp va chạm suốt, chỉ hở ở lối bậc', () => {
    const holes: string[] = [];
    // sân Tổ Sư Đường: mép sau, hai bên tới lối bậc (−61,55), góc trước ngoài mái hốc (|x| 10…12)
    for (let x = -12; x <= 12; x += 0.25) if (!covered(x, -75)) holes.push(`sau (${x}; −75)`);
    for (const x of [-12, 12]) for (let z = -75; z <= -61.6; z += 0.25) if (!covered(x, z)) holes.push(`bên (${x}; ${z})`);
    for (const x of [-12, -11, -10.2, 10.2, 11, 12]) if (!covered(x, -57)) holes.push(`trước (${x}; −57)`);
    // chiếu nghỉ đường lên (bục y 11,75): mép trong giữa hai lối bậc, mép bắc / nam liền tới góc
    for (const x of [-22, 22]) for (let z = -56.4; z <= -53.4; z += 0.25) if (!covered(x, z)) holes.push(`chiếu nghỉ (${x}; ${z})`);
    for (const s of [-1, 1]) for (let x = 22; x <= 26.5; x += 0.25) for (const z of [-61, -50]) if (!covered(s * x, z)) holes.push(`chiếu nghỉ (${s * x}; ${z})`);
    expect(holes).toEqual([]);
  });

  it('(L-35): lối bậc vẫn mở — bậc lên sân và bậc lên chiếu nghỉ không bị lan can chắn', () => {
    for (const s of [-1, 1]) {
      expect(covered(s * 12, -59)).toBe(false);
      expect(covered(s * 22, -59)).toBe(false);
      expect(covered(s * 22, -51.5)).toBe(false);
      expect(covered(s * 10, -51.5)).toBe(false);
    }
  });

  it('(L-35): bậc chạy song song mép bục không mở mép đó; đoạn có trụ hai đầu', () => {
    const runs = railRuns({ from: [0, 0], to: [10, 10] }, [{ from: [20, 9], to: [10, 9], width: 3 }]);
    // mép x = 10 hở quanh z 9 (± 1,85); mép z = 10 (song song bậc) liền
    expect(runs).toContainEqual([
      [0, 10],
      [10, 10],
    ]);
    expect(runs).toContainEqual([
      [10, 0],
      [10, 9 - 1.85],
    ]);
    expect(t.plateaus.filter((p) => p.rail).length).toBeGreaterThan(0);
  });
});
