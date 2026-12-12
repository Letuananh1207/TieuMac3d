import { describe, expect, it } from 'vitest';
import type { Nhip } from './canh';
import { CANH_HOI_1 } from './mach';
import { chiaPhan, chuongKet, LOI_TOI_DA, moRongCanh, theTuNhip } from './theCanh';
import { THE_CHUONG } from './hoi1Sau';

const HAN = /\p{Script=Han}/u;

describe('R-TRUYEN-3 thẻ cảnh chuyển', () => {
  it('lời dẫn bỏ ngoặc ngoài, không bảng tên; lời NPC: ngoặc đầu → dòng chỉ dẫn', () => {
    expect(theTuNhip({ k: 'noi', ai: '', the: 'a', viet: '(Đò cập bến.)' }, 'Lái đò')).toEqual({ tranh: 'a', loi: 'Đò cập bến.' });
    expect(theTuNhip({ k: 'noi', ai: 'Tạ Lăng Ba', the: 'b', viet: '(tóc ướt) Cậu không thấy gì cả.' }, 'Tô Hũ')).toEqual({
      tranh: 'b',
      loi: 'Cậu không thấy gì cả.',
      ten: 'Tạ Lăng Ba',
      chiDan: 'tóc ướt',
    });
    expect(theTuNhip({ k: 'noi', the: 'c', viet: 'Kia là Vũ Môn.' }, 'Người lái đò')).toEqual({ tranh: 'c', loi: 'Kia là Vũ Môn.', ten: 'Người lái đò' });
  });

  it('phần thoại tách thành thoại / thẻ xen kẽ; nhịp thẻ liền nhau → một chuỗi', () => {
    const nhip: Nhip[] = [
      { k: 'noi', ai: '', the: 'x', viet: '(một)' },
      { k: 'noi', the: 'x', viet: 'hai' },
      { k: 'noi', viet: 'ba' },
      { k: 'noi', ai: '', the: 'y', viet: '(bốn)' },
    ];
    const p = chiaPhan({ k: 'thoai', nhip }, 'NPC');
    expect(p.map((x) => x.k)).toEqual(['the', 'thoai', 'the']);
    expect(p[0].k === 'the' && p[0].the.map((t) => t.loi)).toEqual(['một', 'hai']);
    expect(chiaPhan({ k: 'nghe', so: 8, dat: 6 }, 'NPC')).toHaveLength(1);
  });

  it('Hồi 1: đủ 8 tranh, mỗi chuỗi ≤ 3 thẻ, lời ≤ 3 dòng, không chữ Hán (R-HUD-4)', () => {
    const tranh = new Set<string>();
    for (const c of CANH_HOI_1) {
      for (const p of moRongCanh(c, c.npc).phan) {
        if (p.k !== 'the') continue;
        expect(p.the.length).toBeLessThanOrEqual(3);
        for (const t of p.the) {
          tranh.add(t.tranh);
          expect(t.loi.length).toBeLessThanOrEqual(LOI_TOI_DA);
          expect(HAN.test(`${t.loi}${t.ten ?? ''}${t.chiDan ?? ''}`)).toBe(false);
        }
      }
    }
    expect([...tranh].sort()).toEqual(
      ['bong-mat-na', 'ca-chep-dong', 'cang-treo-do', 'cong-man-nuoc', 'do-nguoc-song', 'lang-ba-toc-uot', 'thac-can-bac-da', 'thuyen-rong-ta'].sort(),
    );
  });

  it('cảnh đò mở bằng chuỗi 3 thẻ, kết bằng chuỗi thuyền rồng → cổng màn nước', () => {
    const c = CANH_HOI_1.find((x) => x.id === 'do');
    const p = c ? moRongCanh(c, 'Người lái đò').phan : [];
    expect(p.map((x) => x.k)).toEqual(['the', 'thoai', 'the']);
    expect(p[0].k === 'the' && p[0].the[1].ten).toBe('Người lái đò');
  });

  it('thẻ chương kết: "Năm 1" · "Chương 1" · "Chép Ruộng"', () => {
    expect(chuongKet(THE_CHUONG)).toEqual({ nam: 'Năm 1', chuong: 'Chương 1', ten: 'Chép Ruộng', phu: 'Mũ của Trưởng làng · Trăm Lời Chào' });
  });
});
