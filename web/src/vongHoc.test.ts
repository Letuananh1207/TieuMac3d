import { describe, expect, test } from 'vitest';
import { LOP_VUNG_MO, VongHoc } from './vongHoc';
import { HOI_CHUYEN, gonThoai } from './zones/thoaiGon';
import { THAY_THUNG_TRUC, thayThungTrucDialog } from './zones/vongHocThoai';

describe('R-VONG-5 (V-360): Lão Trúc ở Học Đường — "Vào lớp" mở màn lớp thầy vùng', () => {
  test('thoại gọn: Vào lớp · Hỏi chuyện (Sổ tiến độ thật) · Tạm biệt', () => {
    expect(LOP_VUNG_MO).toBe(true);
    const vong = new VongHoc({ khoa: () => ({ registered: [], exams: {} }), daGap: () => new Set() });
    const g = gonThoai(vong.dialog(THAY_THUNG_TRUC, thayThungTrucDialog())!, null, 0);
    const dau = g.lines.find((l) => l.id === g.start)!;
    expect(dau.choices.map((c) => c.text)).toEqual(['Vào lớp', HOI_CHUYEN, 'Tạm biệt']);
    expect(dau.choices[0]).toMatchObject({ action: 'lop', lop: 'vung' });
    expect(g.lines.find((l) => l.id === dau.choices[1].next)!.text).toContain('HSK 1 · 0 / 500 từ đã gặp');
  });

  test('NPC khác → thoại giữ nguyên', () => {
    const vong = new VongHoc({ khoa: () => ({ registered: [], exams: {} }), daGap: () => new Set() });
    const d = { npc: 'su-phu', name: 'Mặc Ông', start: 'a', lines: [{ id: 'a', text: 'x', choices: [] }] };
    expect(vong.dialog('su-phu', d)).toBe(d);
  });
});
