import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Colliders } from '../collision/colliders';
import { railRuns } from './cung_dien';

// canvas 2D giả (biển, vôi, ngói vẽ bằng canvas): mọi lệnh vẽ trả lại chính nó
const ctx: unknown = new Proxy({}, { get: (_t, key) => (key === 'measureText' ? () => ({ width: 10 }) : key === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => ctx) });
vi.stubGlobal('document', { createElement: () => ({ width: 0, height: 0, style: {}, getContext: () => ctx }) });
vi.stubGlobal('window', { devicePixelRatio: 1, innerWidth: 390, innerHeight: 844, addEventListener: () => {} });

const { loadScene, HOME_SCENE } = await import('./loadSpec');
const { buildWorld } = await import('./world');

const spec = loadScene(HOME_SCENE).spec;
const colliders = new Colliders();
buildWorld(new THREE.Scene(), colliders, spec);
const SAN_Y = 18; // sân trước Học Đường (`terrain.plateaus` y 18)
const R = 0.5; // bán kính nhân vật (R-VA-1)

/** Đứng ở (x, z) chân cao y có bị vật cản đẩy đi không. */
function pushed(x: number, z: number, y: number): boolean {
  const p = { x, z };
  colliders.resolve(p, R, y);
  return Math.hypot(p.x - x, p.z - z) > 1e-6;
}

describe('Sân trước Học Đường — va chạm (L-34)', () => {
  it('R-VA-1 (L-34): đi ngang sân (giữa bậc thềm và mép trước) không vướng tường vô hình — đài Truyền Tống dưới hốc không chặn sân trên', () => {
    const blocked: string[] = [];
    for (let z = -62.5; z <= -58; z += 0.5) for (let x = -11; x <= 11; x += 0.25) if (pushed(x, z, SAN_Y)) blocked.push(`(${x}; ${z})`);
    expect(blocked).toEqual([]);
  });

  it('R-VA-1 (L-34): lối hai bên nền Học Đường (giữa lan can nền và lan can sân) thông — cây không đứng giữa lối', () => {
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

describe('Lan can bục Học Đường liền mạch (L-35)', () => {
  const t = spec.terrain;
  const covered = (x: number, z: number): boolean => colliders.boxes.some((b) => x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ && b.minY === undefined);

  it('R-VA-1 (L-35): góc / chỗ nối không hổng — mép sân và chiếu nghỉ đường lên có hộp va chạm suốt, chỉ hở ở lối bậc', () => {
    const holes: string[] = [];
    // sân Học Đường: mép sau, hai bên tới lối bậc (−61,55), góc trước ngoài mái hốc (|x| 10…12)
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
