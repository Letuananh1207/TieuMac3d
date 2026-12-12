import { describe, expect, it } from 'vitest';
import { boQua, cauTen, dungBuoc, loiCoTen, soChuHan, xao } from './buoc';
import { CAU } from './cau';
import type { Nhip } from './canh';
import { TUAN_1 } from './hoi1';

const rand0 = (): number => 0;

describe('khung thoại tiếng Trung — bước (R-TRUYEN-2/4/5)', () => {
  const nhip: Nhip[] = [
    { k: 'noi', ai: '', viet: '(lời kể)' },
    { k: 'trung', ai: 'Cá chép đồng', viet: '(giọng kèn đồng)', cau: CAU.chao },
    { k: 'chon', hoi: 'Đáp lại con cá:', dung: CAU.chao, sai: [CAU.camOn, CAU.tamBiet], nhac: CAU.chao, tag: 'song' },
    { k: 'noi-theo', cau: CAU.toiTen },
    {
      k: 'dap3',
      ai: 'Càng',
      viet: 'Thách!',
      hai: { noi: 'a', dap: 'Càng: hài' },
      ngau: { noi: 'b', dap: 'ngầu' },
      that: { noi: 'c', dap: 'Càng: thật' },
    },
    { k: 'noi', viet: 'Hết.' },
  ];
  const b = dungBuoc(nhip, rand0);

  it('R-TRUYEN-2: câu NPC ngay trước câu chọn gộp vào bước chọn (người nói, dòng dẫn, câu)', () => {
    expect(b.map((x) => x.k)).toEqual(['loi', 'chon', 'noi-theo', 'dap3', 'loi']);
    const c = b[1];
    expect(c.k === 'chon' && [c.i, c.ai, c.dan, c.cau?.han, c.tag]).toEqual([2, 'Cá chép đồng', '(giọng kèn đồng) Đáp lại con cá:', '你好！', 'song']);
  });

  it('R-TRUYEN-2: câu đáp đủ 3, đúng một, thứ tự xáo', () => {
    const c = b[1];
    if (c.k !== 'chon') throw new Error();
    expect(c.dap.filter((d) => d.dung)).toHaveLength(1);
    expect(c.dap).toHaveLength(3);
    expect(xao([1, 2, 3], rand0)).toEqual([2, 3, 1]);
    expect(xao([1, 2, 3], () => 0.99)).toEqual([1, 2, 3]);
  });

  it('R-TRUYEN-2: hỏi nghĩa Việt → không lộ nghĩa câu NPC', () => {
    const p = TUAN_1[0].phan[0];
    if (p.k !== 'thoai') throw new Error();
    const chon = dungBuoc(p.nhip, rand0).find((x) => x.k === 'chon');
    expect(chon?.k === 'chon' && chon.anNghia).toBe(true);
  });

  it('R-TRUYEN-4: ba kiểu đáp bỏ "Tên: " đầu lời NPC', () => {
    const d = b[3];
    expect(d.k === 'dap3' && d.dap.map((x) => [x.kieu, x.dap])).toEqual([
      ['hai', 'hài'],
      ['ngau', 'ngầu'],
      ['that', 'thật'],
    ]);
  });

  it('R-TRUYEN-5: Bỏ qua: lời → câu hỏi kế; câu hỏi → đóng; không còn câu hỏi → hết phần', () => {
    expect(boQua(b, 0)).toBe(1);
    expect(boQua(b, 1)).toBe('dong');
    expect(boQua(b, 2)).toBe('dong');
    expect(boQua(b, 4)).toBe('het');
  });

  it('R-TRUYEN-2: "我叫 [Tên]": tên chữ Việt, pinyin chỉ "wǒ jiào …", nghĩa có tên; chưa có tên → nguyên câu', () => {
    expect(cauTen(CAU.toiTen, 'Minh An')).toEqual({ han: '我叫', ten: 'Minh An', cuoi: '。', py: 'wǒ jiào …', nghia: 'tôi tên là Minh An' });
    expect(cauTen(CAU.toiTen, null).han).toBe(CAU.toiTen.han);
    expect(cauTen(CAU.chao, 'Minh An').ten).toBeNull();
  });

  it('R-NV-7: lời chọn "我叫……" ở cảnh cổng ghép tên; chưa có tên → nguyên lời', () => {
    expect(loiCoTen('我叫…… Nhớ lấy tên đó.', 'Minh')).toBe('我叫 Minh. Nhớ lấy tên đó.');
    expect(loiCoTen('我叫…… Nhớ lấy tên đó.', null)).toBe('我叫…… Nhớ lấy tên đó.');
    expect(loiCoTen('Trâu nhà tôi nói 你好 giỏi lắm.', 'Minh')).toBe('Trâu nhà tôi nói 你好 giỏi lắm.');
  });

  it('đếm chữ Hán (câu dài ≥ 12)', () => {
    expect(soChuHan('你叫什么名字？')).toBe(6);
  });

  it('mọi phần thoại Tuần 1 dựng được, mỗi câu chọn đúng một đáp', () => {
    for (const c of TUAN_1)
      for (const p of c.phan) {
        if (p.k !== 'thoai') continue;
        const ds = dungBuoc(p.nhip, Math.random);
        expect(ds.length).toBeGreaterThan(0);
        for (const x of ds) if (x.k === 'chon') expect(x.dap.filter((d) => d.dung)).toHaveLength(1);
      }
  });
});
