import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { loadScene } from '../loadSpec';
import { DEFAULT_SCENE } from '../spec';
import { addOutdoorSeats } from '../daiDa';
import { STOOL_H, TEA_STOOLS } from '../kien_truc/do_pho';
import { checkYardPond, DEFAULT_YARD_POND, withYardPondWater } from './aoSan';

// V-177 gia viên mới (concept design/concept/gia-vien-moi/san-nha.png): ao koi trang trí + bộ bàn trà ngồi được ở sân Nhà của ta
const nha = loadScene('nha-ta').spec;

describe('sân Nhà của ta — ao koi + bàn trà (V-177)', () => {
  it('R-NHA-5: cảnh cũ không có ao sân; Nhà của ta có ao koi trang trí (không bến, không đệm câu, không biển — câu ở Nông trại), bên phải lối trục', () => {
    expect(DEFAULT_SCENE.yardPond.enabled).toBe(false);
    expect(withYardPondWater(DEFAULT_SCENE).water).toBe(DEFAULT_SCENE.water);
    const y = nha.yardPond;
    expect(y.enabled).toBe(true);
    expect(checkYardPond(y)).toEqual([]);
    expect([y.pond.pier, y.pond.seats.length, y.pond.sign]).toEqual([false, 0, null]);
    expect(y.pond.x - y.pond.r).toBeGreaterThan(1.3); // không lấn lối trục (rộng 2,6)
    expect(y.koi).not.toBe('');
    expect(checkYardPond({ ...DEFAULT_YARD_POND, enabled: true, pond: { ...DEFAULT_YARD_POND.pond, pier: true } }).some((m) => m.includes('trang trí'))).toBe(true);
  });

  it('R-NGOI-1: bộ bàn trà đặt sẵn góc trái trước sân — 4 đôn là chỗ ngồi "Ngồi" (mặt đôn, cầm chén trà, quay vào bàn), không dựng thêm hình', () => {
    const table = nha.props.find((p) => p.kind === 'ban-tra')!;
    expect(table.x).toBeLessThan(0);
    expect(table.vat).toBe('tra');
    const dons = nha.seats.filter((s) => s.kind === 'don');
    expect(dons).toHaveLength(4);
    for (const [dx, dz] of TEA_STOOLS) expect(dons.some((s) => Math.hypot(s.x - table.x - dx, s.z - table.z - dz) < 0.01)).toBe(true);
    const scene = new THREE.Scene();
    const seats = addOutdoorSeats(scene, dons, '#888888', () => 0);
    expect(scene.children).toHaveLength(0);
    for (const s of seats) {
      expect(s).toMatchObject({ y: STOOL_H, hold: 'tra' });
      // nhìn vào tâm bàn: hướng (sin, cos) của rotY chỉ về bàn
      expect(Math.sin(s.rotY) * (table.x - s.x) + Math.cos(s.rotY) * (table.z - s.z)).toBeGreaterThan(1);
    }
  });
});
