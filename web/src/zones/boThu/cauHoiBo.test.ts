import { describe, expect, test } from 'vitest';
import { seededRng } from '../mang';
import { boTheoMa, TU_BO, tuCuaBo, type TuBo } from './boThu';
import { cauHoiBo, DANG_THI_BO, deThiBo } from './cauHoiBo';

const bo = (id: string): TuBo => tuCuaBo(boTheoMa(id)!);

describe('R-TU-2: 5 dạng câu bộ thủ (V-261 B2)', () => {
  test('bộ → tên Hán Việt: 4 tên khác nhau, đúng 1, không trùng tên', () => {
    for (let s = 1; s < 30; s++) {
      const q = cauHoiBo('bo-hanviet', bo('thuy'), [], TU_BO, seededRng(s));
      expect(q.kind).toBe('bo-hanviet');
      expect(new Set(q.options).size).toBe(4);
      expect(q.options[q.answer]).toBe('Thuỷ');
      expect(q.options.filter((o) => o === 'Thuỷ')).toHaveLength(1);
    }
  });

  test('chữ → bộ: "河 có bộ nào?" — đáp án dạng trong chữ 氵, kèm tên Hán Việt; nhiễu không có chữ ví dụ đó', () => {
    for (let s = 1; s < 30; s++) {
      const q = cauHoiBo('chu-bo', bo('thuy'), [], TU_BO, seededRng(s));
      expect(['河', '海', '洗']).toContain(q.chu);
      expect(q.options[q.answer]).toBe('氵');
      expect(q.phu?.[q.answer]).toBe('Thuỷ');
      expect(q.phu).toHaveLength(4);
      for (const [i, o] of q.options.entries()) {
        if (i === q.answer) continue;
        const x = TU_BO.find((t) => (t.bo.bien[0] ?? t.bo.goc) === o)!;
        expect(x.bo.viDu.some((v) => v.han === q.chu)).toBe(false);
      }
    }
  });

  test('chữ → bộ với bộ không có chữ ví dụ → nghĩa → bộ', () => {
    expect(cauHoiBo('chu-bo', bo('duoc'), [], TU_BO, seededRng(3)).kind).toBe('nghia-chu');
  });

  test('bộ → nghĩa · nghĩa → bộ · nghe tên → bộ: 4 phương án khác nhau, đúng 1; nhiễu ưu tiên bộ cùng buổi', () => {
    const buoi = ['nhan', 'khau', 'thu', 'tuc', 'muc', 'tam'];
    const a = cauHoiBo('chu-nghia', bo('khau'), buoi, TU_BO, seededRng(5));
    expect(a.options[a.answer]).toBe('miệng');
    expect(a.options.filter((o) => ['người', 'tay', 'chân', 'mắt', 'tim, lòng'].includes(o)).length).toBe(3);
    const d = cauHoiBo('nghia-chu', bo('khau'), buoi, TU_BO, seededRng(5));
    expect(d.options[d.answer]).toBe('口');
    const n = cauHoiBo('nghe-bo', bo('khau'), buoi, TU_BO, seededRng(5));
    expect(n.kind).toBe('nghe-bo');
    expect(n.options[n.answer]).toBe('口');
    expect(new Set(n.options).size).toBe(4);
  });

  test('đề kiểm tra Bộ thủ: 30 bộ khác nhau, 5 dạng trộn đều (6 câu mỗi dạng, trừ câu chữ → bộ đổi khi bộ không có chữ ví dụ)', () => {
    const de = deThiBo(30, seededRng(11));
    expect(de).toHaveLength(30);
    expect(new Set(de.map((x) => x.word.id)).size).toBe(30);
    const dem = new Map<string, number>();
    for (const { q } of de) {
      dem.set(q.kind, (dem.get(q.kind) ?? 0) + 1);
      expect(new Set(q.options).size).toBe(4);
    }
    for (const k of DANG_THI_BO) expect(dem.get(k) ?? 0).toBeGreaterThanOrEqual(k === 'chu-bo' ? 3 : 6);
  });
});
