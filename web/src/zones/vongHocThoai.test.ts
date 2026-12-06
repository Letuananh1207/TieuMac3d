import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { checkDialog, DIALOGS } from './dialogs';
import { GIAO_TRINH_HSK1 } from './giaoTrinh/hsk12';
import { maNgayVN } from './gioVN';
import { gonThoai, HOI_CHUYEN, LOI_GON } from './thoaiGon';
import { dongSoTienDo, loiSoTienDo, THAY_THUNG_TRUC, thayThungTrucDialog } from './vongHocThoai';
import { soTienDo } from './vongHoc';

const HAN = /[\u3400-\u9fff]/;

describe('R-VONG-5: thầy Thung Trúc (tạm, chờ học đường tre)', () => {
  test('Thanh Trúc tiên sinh: thoại gọn chào · Hỏi chuyện (Sổ tiến độ) · Tạm biệt; chưa giảng, chưa thi; không chữ Hán', () => {
    const d = DIALOGS.find((x) => x.npc === THAY_THUNG_TRUC)!;
    expect(d.name).toBe('Thanh Trúc tiên sinh');
    expect(checkDialog(d)).toEqual([]);
    expect(LOI_GON[THAY_THUNG_TRUC].hoiTu).toBe('so');
    const g = gonThoai(thayThungTrucDialog('Sổ của cháu: HSK 1 …'), null, 0);
    const dau = g.lines.find((l) => l.id === g.start)!;
    expect(dau.choices.map((c) => c.text)).toEqual([HOI_CHUYEN, 'Tạm biệt']);
    const hoi = g.lines.find((l) => l.id === dau.choices[0].next)!;
    expect(hoi.text).toBe('Sổ của cháu: HSK 1 …');
    expect(JSON.stringify(d)).not.toMatch(HAN);
    expect(dau.choices.some((c) => c.action)).toBe(false);
  });

  test('đứng tạm cạnh lối chính Thung Trúc (đặc tả rung-truc.json), phía đông lối, nhìn ra lối', () => {
    const spec = JSON.parse(readFileSync('../design/scene/rung-truc.json', 'utf8')) as { npcs: { id: string; x: number; z: number; rotY: number }[] };
    const n = spec.npcs.find((x) => x.id === THAY_THUNG_TRUC)!;
    expect(n.x).toBeGreaterThan(2);
    expect(n.x).toBeLessThan(6);
    expect(n.z).toBeGreaterThan(20);
    expect(n.rotY).toBe(270);
  });
});

describe('R-VONG-4: Sổ tiến độ trong lời thầy', () => {
  test('mỗi cấp một dòng "HSK n · a / tổng từ đã gặp · b / số bài bài · c Ấn trúc · Thi lên cấp: …"', () => {
    const bai1 = GIAO_TRINH_HSK1[0];
    const k = { registered: [1], exams: {}, stamps: [bai1.id] };
    expect(dongSoTienDo(soTienDo(k, 1, new Set(bai1.tu)))).toBe(`HSK 1 · ${bai1.tu.length} / 500 từ đã gặp · 1 / 40 bài · 1 Ấn trúc · Thi lên cấp: chưa`);
    const day = maNgayVN(Date.UTC(2025, 10, 14, 3));
    const cert = { registered: [], exams: { '1': { passDay: day, best: 26, failDay: -1 } } };
    expect(dongSoTienDo(soTienDo(cert, 1, new Set()))).toBe('HSK 1 · 0 / 500 từ đã gặp · 0 / 40 bài · 0 Ấn trúc · Thi lên cấp: đạt 14/11 (26 / 30)');
    const loi = loiSoTienDo({ registered: [], exams: {} }, new Set());
    expect(loi).toContain('Học đường tre còn đang dựng');
    expect(loi).toContain('HSK 1 · 0 / 500 từ đã gặp · 0 / 40 bài · 0 Ấn trúc · Thi lên cấp: chưa.');
    expect(loi).toContain('HSK 2 · 0 / 772 từ đã gặp · 0 / 64 bài');
  });
});
