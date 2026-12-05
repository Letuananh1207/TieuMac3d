import { describe, expect, it } from 'vitest';
import { CU_CHI, cuChiCua } from './cuChi';
import { JOINTS, type Euler3, type Joint, type Pose } from './dongTac';
import { CuChiDi, type VaoDi } from './npcDi';
import { KHOP_TAY, RANH_XUONG, themRanh } from './ranhXuong';

/** NPC đứng ở gốc, nhìn +z (yaw 0); người chơi ở (px, pz). */
const vao = (o: Partial<VaoDi> = {}): VaoDi => ({ dt: 1 / 30, x: 0, z: 0, yaw: 0, px: 0, pz: 30, line: null, mps: 0, ban: false, ...o });
const chay = (m: CuChiDi, giay: number, o: Partial<VaoDi> = {}) => {
  let r = m.update(vao(o));
  const kieu = new Set<string>();
  let maxK = 0;
  for (let i = 1; i < giay * 30; i++) {
    r = m.update(vao(o));
    if (r.ranh.ten && r.ranh.k > 0.5) kieu.add(r.ranh.ten);
    maxK = Math.max(maxK, r.ranh.k);
  }
  return { r, kieu, maxK };
};
const poseRong = (): Pose => ({ j: Object.fromEntries(JOINTS.map((k) => [k, [0, 0, 0] as Euler3])) as Record<Joint, Euler3>, lift: 0 });

describe('R-NPC-15: NPC đi / phục vụ theo chuẩn cử chỉ (V-276 đợt 2 — npcDi.ts)', () => {
  it('R-NPC-15: Lão Canh, tiểu nhị, Mặc Ông có 2–3 động tác rảnh trong RANH_XUONG, quay cả thân, gật', () => {
    for (const id of ['go-mo', 'tieu-nhi', 'su-phu']) {
      const m = cuChiCua(id);
      expect(m.ranh.length, id).toBeGreaterThanOrEqual(2);
      for (const k of m.ranh) expect(RANH_XUONG[k.ten], `${id} ${k.ten}`).toBeTypeOf('function');
      expect(m.nhin, id).toBe('ca-than');
      expect(m.gat, id).toBe(true);
    }
  });

  it('R-NPC-15: Lão Canh dừng rảnh việc, người chơi cách 10 m → trong 30 s có động tác rảnh, ít nhất 2 kiểu', () => {
    const { kieu } = chay(new CuChiDi(CU_CHI['go-mo'], 1.3), 30, { pz: 10 });
    expect(kieu.size).toBeGreaterThanOrEqual(2);
  });

  it('R-NPC-15: đang đi / đang làm việc (gõ mõ, cầm ấm, giảng) → không động tác rảnh, không quay thân, không đầu nhìn', () => {
    for (const o of [{ mps: 1.2 }, { ban: true }]) {
      const { r, maxK } = chay(new CuChiDi(CU_CHI['go-mo'], 1.3), 30, { ...o, px: 1.5, pz: 1 });
      expect(maxK, JSON.stringify(o)).toBe(0);
      expect(r.than).toBeCloseTo(0, 6);
      expect(r.look).toBeNull();
    }
  });

  it('R-NPC-15: người chơi đứng bên cạnh cách 2 m → quay cả thân về phía người chơi; đi ra 6,5 m → về hướng cũ (V-339)', () => {
    const m = new CuChiDi(CU_CHI['tieu-nhi'], 0.4);
    let { r } = chay(m, 3, { px: 2, pz: 0 });
    expect(r.than).toBeCloseTo(Math.PI / 2, 1);
    expect(r.look).not.toBeNull();
    ({ r } = chay(m, 4, { px: 5.5, pz: 0 })); // 5,5 m: còn trong trễ (về từ 6 m) — vẫn nhìn
    expect(r.than).toBeCloseTo(Math.PI / 2, 1);
    ({ r } = chay(m, 4, { px: 6.5, pz: 0 }));
    expect(Math.abs(r.than)).toBeLessThan(0.05);
  });

  it('R-NPC-15: bắt đầu đi khi đang quay thân → thân về thẳng nhanh (dưới 0,5 s)', () => {
    const m = new CuChiDi(CU_CHI['go-mo'], 2);
    chay(m, 3, { px: 2, pz: 0 });
    const { r } = chay(m, 0.5, { px: 2, pz: 0, mps: 1.2 });
    expect(Math.abs(r.than)).toBeLessThan(0.05);
  });

  it('R-NPC-15: mở thoại → nhún một nhịp + gật; mỗi câu mới → gật (cả khi đang làm việc)', () => {
    const m = new CuChiDi(CU_CHI['go-mo'], 2);
    expect(m.update(vao({ ban: true })).nod).toBe(0);
    expect(m.update(vao({ ban: true, line: 'a', px: 1, pz: 1 })).nod).toBe(1);
    let nhun = false;
    for (let i = 0; i < 12; i++) nhun ||= Math.abs(m.update(vao({ ban: true, line: 'a', px: 1, pz: 1 })).sy - 1) > 0.01;
    expect(nhun).toBe(true);
    expect(m.update(vao({ ban: true, line: 'b', px: 1, pz: 1 })).nod).toBe(2);
  });

  it('R-NPC-15: xa từ 20 m → tắt động tác rảnh, báo cập nhật cách khung', () => {
    const { r, maxK } = chay(new CuChiDi(CU_CHI['su-phu'], 3), 30, { pz: 25 });
    expect(maxK).toBe(0);
    expect(r.xa).toBe(true);
  });

  it('R-NPC-15: động tác rảnh đợt 2 không đưa tay cao (cánh tay ≤ 0,3 rad, cẳng tay ≤ 0,55 — lòng ống tay áo, V-276)', () => {
    for (const id of ['go-mo', 'tieu-nhi', 'su-phu'])
      for (const k of CU_CHI[id].ranh)
        for (const t of [0, 0.4, 1.1, 2.7]) {
          const p = poseRong();
          themRanh(p, k.ten, 1, 1, t);
          for (const j of ['armL', 'armR'] as const) expect(Math.abs(p.j[j][0]), `${id} ${k.ten} ${j}`).toBeLessThanOrEqual(0.3 + 1e-9);
          for (const j of ['foreL', 'foreR'] as const) expect(Math.abs(p.j[j][0]), `${id} ${k.ten} ${j}`).toBeLessThanOrEqual(0.55 + 1e-9);
        }
  });

  it('R-NPC-15: Lão Canh (tay cầm mõ / dùi) và đầu theo nhạc của Cầm Nương không đụng khớp tay', () => {
    for (const ten of [...CU_CHI['go-mo'].ranh.map((k) => k.ten), 'theo-nhac']) {
      const g = RANH_XUONG[ten](1, 1, 0.7);
      expect(Object.keys(g.j).filter((j) => KHOP_TAY.includes(j as Joint)), ten).toEqual([]);
    }
  });
});
