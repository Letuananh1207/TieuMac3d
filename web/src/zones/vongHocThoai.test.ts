import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { checkDialog, DIALOGS } from './dialogs';
import { GIAO_TRINH_HSK1 } from './giaoTrinh/hsk12';
import { maNgayVN } from './gioVN';
import { gonThoai, HOI_CHUYEN, LOI_GON } from './thoaiGon';
import { dongSoTienDo, loiSoTienDo, THAY_THUNG_TRUC, thayThungTrucDialog } from './vongHocThoai';
import { soTienDo } from './vongHoc';

const HAN = /[\u3400-\u9fff]/;

describe('R-VONG-5: Lão Trúc ở gian bên Học Đường (V-360)', () => {
  test('Lão Trúc: thoại gọn chào · Hỏi chuyện (Sổ tiến độ) · Tạm biệt (thêm "Vào lớp" lúc mở — vongHoc.test.ts); không chữ Hán', () => {
    const d = DIALOGS.find((x) => x.npc === THAY_THUNG_TRUC)!;
    expect(d.name).toBe('Lão Trúc');
    expect(checkDialog(d)).toEqual([]);
    expect(LOI_GON[THAY_THUNG_TRUC].hoiTu).toBe('so');
    const g = gonThoai(thayThungTrucDialog('Sổ của cháu: HSK 1 …'), null, 0);
    const dau = g.lines.find((l) => l.id === g.start)!;
    expect(dau.choices.map((c) => c.text)).toEqual([HOI_CHUYEN, 'Tạm biệt']);
    expect(g.lines.find((l) => l.id === dau.choices[0].next)!.text).toBe('Sổ của cháu: HSK 1 …');
    expect(JSON.stringify(d)).not.toMatch(HAN);
    expect(JSON.stringify(d)).not.toMatch(/Thung Trúc|Thung trúc|học đường tre/i);
  });

  test('đứng trước gian bên phải Học Đường (đặc tả scene.json), cạnh Mặc Ông', () => {
    const spec = JSON.parse(readFileSync('../design/scene/scene.json', 'utf8')) as { npcs: { id: string; x: number; z: number; rotY: number }[] };
    const n = spec.npcs.find((x) => x.id === THAY_THUNG_TRUC)!;
    const mac = spec.npcs.find((x) => x.id === 'su-phu')!;
    expect(n).toMatchObject({ x: 5.2, z: -63.4 });
    expect(Math.hypot(n.x - mac.x, n.z - mac.z)).toBeLessThan(10);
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
    expect(loi).toContain('Vào lớp');
    expect(loi).not.toContain('Học đường tre');
    expect(loi).toContain('HSK 1 · 0 / 500 từ đã gặp · 0 / 40 bài · 0 Ấn trúc · Thi lên cấp: chưa.');
    expect(loi).toContain('HSK 2 · 0 / 772 từ đã gặp · 0 / 64 bài');
  });
});
