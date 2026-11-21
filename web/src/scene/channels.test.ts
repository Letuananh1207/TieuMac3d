import { describe, expect, it } from 'vitest';
import rungTruc from '../../../design/scene/rung-truc.json';
import { channelDist, channelPath } from './channels';
import type { XZ } from './spec';

describe('Mương Khúc Thuỷ — đường mương (róc rách R-AM-3)', () => {
  const ch = (rungTruc as unknown as { channels: { points: XZ[] }[] }).channels[0];
  const seats = (rungTruc as unknown as { seats: { x: number; z: number }[] }).seats;
  const path = channelPath(ch.points);

  it('R-AM-3: đệm quanh mương Khúc Thuỷ Đài cách mương dưới 1,1 m (ngồi đó nghe róc rách đầy); điểm trên mương cách 0', () => {
    expect(seats.length).toBe(8);
    for (const s of seats) expect(channelDist(path, s.x, s.z)).toBeLessThan(1.1);
    const mid = path.pointAt(0.5);
    expect(channelDist(path, mid.x, mid.z)).toBeCloseTo(0, 1);
  });

  it('R-AM-3: đường theo độ dài: đầu t = 0, cuối t = 1, điểm gần nhất của một điểm trên mương là chính nó', () => {
    const a = path.pointAt(0);
    expect(a.x).toBeCloseTo(ch.points[0][0]);
    const mid = path.pointAt(0.5);
    expect(path.nearestT(mid.x, mid.z)).toBeCloseTo(0.5, 1);
    expect(path.length).toBeGreaterThan(10);
  });
});
