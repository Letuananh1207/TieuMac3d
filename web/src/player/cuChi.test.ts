import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CAM_NU_BUC_DAN, CHUA_CU_CHI, CU_CHI, CU_CHI_XA, cuChiCua, cuChiGan, LAM_SUOT } from './cuChi';
import { JOINTS, type Euler3, type Joint, type Pose } from './dongTac';
import { NPC_GIU_TAY, NPC_TINH } from './npc';
import { KHOP_TAY, RANH_MAX, RANH_XUONG, themRanh } from './ranhXuong';

const DIR = new URL('../../../design/scene/', import.meta.url);

/** Mọi mã NPC đứng trong mọi cảnh: `npcs[]` + NPC bàn chơi (`gameTables[].npc`) + nhạc công bục đàn (`CAM_NU_BUC_DAN`). */
function maNpcCanh(): Set<string> {
  const ma = new Set<string>();
  for (const f of readdirSync(DIR).filter((n) => n.endsWith('.json'))) {
    const j = JSON.parse(readFileSync(new URL(f, DIR), 'utf8')) as {
      npcs?: { id: string }[];
      gameTables?: { npc?: string }[];
      props?: { kind?: string }[];
    };
    for (const n of j.npcs ?? []) ma.add(n.id);
    for (const t of j.gameTables ?? []) if (t.npc) ma.add(t.npc);
    if ((j.props ?? []).some((p) => p.kind === 'buc-dan')) ma.add(CAM_NU_BUC_DAN);
  }
  return ma;
}

const poseRong = (): Pose => ({ j: Object.fromEntries(JOINTS.map((k) => [k, [0, 0, 0] as Euler3])) as Record<Joint, Euler3>, lift: 0 });

describe('R-NPC-15: chuẩn cử chỉ mọi NPC (V-276)', () => {
  it('R-NPC-15: mọi NPC trong mọi cảnh có mục CU_CHI — NPC mới phải thêm mục', () => {
    const thieu = [...maNpcCanh()].filter((id) => !(id in CU_CHI));
    expect(thieu).toEqual([]);
  });

  it('R-NPC-15: mỗi NPC đã theo chuẩn có 2–3 động tác rảnh (trừ mã chờ đợt sau — CHUA_CU_CHI — và NPC làm việc suốt)', () => {
    for (const [id, m] of Object.entries(CU_CHI)) {
      if (CHUA_CU_CHI.includes(id) || (m.lamViec && LAM_SUOT.includes(m.lamViec))) continue; // làm việc suốt: không rảnh
      expect(m.ranh.length, id).toBeGreaterThanOrEqual(2);
      expect(m.ranh.length, id).toBeLessThanOrEqual(3);
      for (const k of m.ranh) expect(k.dai, `${id} ${k.ten}`).toBeGreaterThan(1);
    }
  });

  it('R-NPC-15: động tác rảnh của NPC có xương đều có trong RANH_XUONG', () => {
    for (const [id, m] of Object.entries(CU_CHI)) {
      if (!m.tinh && !m.giuTay) continue; // không xương (Long Cung) / khối — cử động riêng
      for (const k of m.ranh) expect(RANH_XUONG[k.ten], `${id} ${k.ten}`).toBeTypeOf('function');
    }
  });

  it('R-NPC-15: 6 NPC đứng ở Học Viện Vũ Môn quay cả thân nhìn người chơi, gật / nhún khi thoại; mở to nhẹ 0–0,6', () => {
    for (const id of ['tieu-mac', 'thu-thu', 'tran-su', 'quan-su', 'tho-may', 'chuong-quy']) {
      const m = cuChiCua(id);
      expect(m.nhin, id).toBe('ca-than');
      expect(m.gat, id).toBe(true);
      expect(m.mat.moTo, id).toBeLessThanOrEqual(0.6);
      expect(CHUA_CU_CHI).not.toContain(id);
    }
  });

  it('R-NPC-15 (V-360): Cầm Nương (Hậu Sơn), Lão Trúc (Học Đường) theo chuẩn: quay cả thân, gật / nhún, 2–3 động tác rảnh', () => {
    const j = JSON.parse(readFileSync(new URL('scene.json', DIR), 'utf8')) as { npcs: { id: string }[] };
    for (const id of ['cam-nu', 'thanh-truc']) {
      expect(j.npcs.some((n) => n.id === id), id).toBe(true);
      const m = cuChiCua(id);
      expect(CHUA_CU_CHI, id).not.toContain(id);
      expect(m.nhin, id).toBe('ca-than');
      expect(m.gat, id).toBe(true);
      expect(m.mat.moTo, id).toBeLessThanOrEqual(0.6);
    }
    expect(cuChiCua('cam-nu').ranh.map((k) => k.ten)).toEqual(['lac-nhac', 'cui-chao', 'ngam-truc']);
  });

  it('R-NPC-15: Long Cung (bong-lai) quay cả thân, mở to 1 như duyệt V-272', () => {
    for (const id of ['quy-thua-tuong', 'cua-tuong', 'tom-binh', 'long-nu']) {
      expect(cuChiCua(id).nhin, id).toBe('ca-than');
      expect(cuChiCua(id).mat.moTo, id).toBe(1);
    }
  });

  it('R-NPC-15: NPC làm việc suốt (gảy đàn, ngồi xin) không có động tác rảnh; NPC lạ → mặc định chỉ quay đầu', () => {
    for (const [id, m] of Object.entries(CU_CHI)) if (m.lamViec && LAM_SUOT.includes(m.lamViec)) expect(m.ranh, id).toEqual([]);
    expect(cuChiCua(CAM_NU_BUC_DAN).lamViec).toBe('gay-dan');
    expect(cuChiCua(CAM_NU_BUC_DAN).nhin).toBe('dau');
    expect(cuChiCua('khong-co').nhin).toBe('dau');
    expect(cuChiCua('khong-co').ranh).toEqual([]);
  });

  it('R-NPC-15: từ 20 m tắt cử chỉ đầy đủ', () => {
    expect(CU_CHI_XA).toBe(20);
    expect(cuChiGan(19.9)).toBe(true);
    expect(cuChiGan(20)).toBe(false);
  });

  it('R-NPC-10: tính cách + giữ tay lấy từ CU_CHI (một nguồn)', () => {
    expect(NPC_TINH['tran-su']).toBe('nghiem');
    expect(NPC_TINH['go-mo']).toBe('tuan-canh'); // V-302: dáng người tuần canh riêng
    expect(NPC_TINH['su-phu']).toBe('gia');
    expect([...NPC_GIU_TAY].sort()).toEqual(['chuong-quy', 'tho-may']);
  });
});

describe('R-NPC-15: động tác rảnh xương (ranhXuong.ts)', () => {
  it('độ 0 hoặc tên lạ → dáng không đổi', () => {
    const p = poseRong();
    expect(themRanh(p, 'vuon-vai', 0, 1, 1)).toBe(false);
    expect(themRanh(p, 'khong-co', 1, 1, 1)).toBe(false);
    expect(themRanh(p, null, 1, 1, 1)).toBe(false);
    expect(JOINTS.every((k) => p.j[k].every((v) => v === 0))).toBe(true);
  });

  it('mọi kiểu ở độ 1: góc hữu hạn, trong RANH_MAX, có đổi dáng', () => {
    for (const [ten] of Object.entries(RANH_XUONG))
      for (const ben of [-1, 1])
        for (const t of [0, 0.7, 2.3]) {
          const p = poseRong();
          expect(themRanh(p, ten, 1, ben, t), ten).toBe(true);
          const all = JOINTS.flatMap((k) => p.j[k]);
          expect(all.every((v) => Number.isFinite(v) && Math.abs(v) <= RANH_MAX), ten).toBe(true);
          expect(all.some((v) => Math.abs(v) > 0.03) || Math.abs(p.lift) > 0.005, ten).toBe(true);
        }
  });

  it('giữ tay: không cộng góc vào khớp tay', () => {
    const p = poseRong();
    themRanh(p, 'moi-tay', 1, 1, 0, true);
    expect(KHOP_TAY.every((k) => p.j[k].every((v) => v === 0))).toBe(true);
    expect(p.j.head.some((v) => v !== 0)).toBe(true);
  });

  it('phía ben đổi tay: vẫy chào ben 1 → tay phải, ben −1 → tay trái', () => {
    const r = poseRong();
    const l = poseRong();
    themRanh(r, 'vay-chao', 1, 1, 0);
    themRanh(l, 'vay-chao', 1, -1, 0);
    expect(r.j.armR[0]).toBeLessThan(-0.5);
    expect(r.j.armL[0]).toBe(0);
    expect(l.j.armL[0]).toBeLessThan(-0.5);
    expect(l.j.armR[0]).toBe(0);
  });

  it('Cầm Nương: tay áo không đưa cao (cánh tay ≤ 0,3 rad, cẳng tay ≤ 0,55 — không lộ lòng ống tay áo, không chạm đầu)', () => {
    for (const k of CU_CHI['cam-nu'].ranh)
      for (const ben of [-1, 1]) {
        const g = RANH_XUONG[k.ten](1, ben, 0.4);
        for (const j of ['armL', 'armR'] as const) expect(Math.abs(g.j[j]?.[0] ?? 0), `${k.ten} ${j}`).toBeLessThanOrEqual(0.3);
        for (const j of ['foreL', 'foreR'] as const) expect(Math.abs(g.j[j]?.[0] ?? 0), `${k.ten} ${j}`).toBeLessThanOrEqual(0.55);
      }
  });

  it('NPC giữ tay chỉ có động tác không dùng tay', () => {
    for (const id of NPC_GIU_TAY)
      for (const k of CU_CHI[id].ranh) {
        const g = RANH_XUONG[k.ten](1, 1, 0);
        expect(Object.keys(g.j).filter((j) => KHOP_TAY.includes(j as Joint)), `${id} ${k.ten}`).toEqual([]);
      }
  });
});
