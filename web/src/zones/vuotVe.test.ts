import { describe, expect, it } from 'vitest';
import { nearestAnimal, PET_MS, petBig, petStand, petText } from './vuotVe';

describe('vuốt ve (R-NONG-19)', () => {
  it('R-NONG-19: lần đầu → "vui quá!" (tim to); vuốt lại trong giờ → "đang vui"; 1 giờ sau lại vui quá', () => {
    const t = 1_763_000_000_000;
    expect(petBig(undefined, t)).toBe(true);
    expect(petText('Gà trắng', petBig(undefined, t))).toBe('Gà trắng vui quá!');
    expect(petText('Gà trắng', petBig(t, t + 5_000))).toBe('Gà trắng đang vui');
    expect(petBig(t, t + PET_MS)).toBe(true);
  });

  it('R-NONG-19: phím E — con gần nhất trong 1,5 m; xa hơn → không', () => {
    const spots = { ga: [{ x: 0, z: 0 }, { x: 3, z: 0 }], tho: [{ x: 1, z: 1 }] };
    expect(nearestAnimal(spots, ['ga', 'tho'], { x: 1.2, z: 1.1 })).toMatchObject({ k: 'tho', i: 0 });
    expect(nearestAnimal(spots, ['ga', 'tho'], { x: 2.6, z: 0 })).toMatchObject({ k: 'ga', i: 1 });
    expect(nearestAnimal(spots, ['ga', 'tho'], { x: 10, z: 10 })).toBeNull();
  });

  it('R-NONG-19: người đi tới đứng cách con 0,65 m về phía mình', () => {
    expect(petStand({ x: 0, z: 0 }, { x: 4, z: 0 })).toEqual({ x: 0.65, z: 0 });
    expect(petStand({ x: 1, z: 1 }, { x: 1, z: 1 })).toEqual({ x: 1, z: 1.65 });
  });
});
