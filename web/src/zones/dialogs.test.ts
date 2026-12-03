import { describe, expect, it } from 'vitest';
import { DIALOGS, checkDialog } from './dialogs';

describe('Hội thoại', () => {
  it('R-NPC-2: dữ liệu hội thoại hợp lệ (câu nào cũng có Tạm biệt, 1–3 lựa chọn, câu tiếp có thật)', () => {
    for (const d of DIALOGS) expect(checkDialog(d)).toEqual([]);
  });

  it('R-NPC-2: luồng học đã bỏ (V-206) — không NPC nào mở bảng nhiệm vụ / mượn sách; thủ thư chỉ chào thường', () => {
    const texts = DIALOGS.flatMap((d) => d.lines.flatMap((l) => [l.text, ...l.choices.map((c) => c.text)])).join(' | ');
    expect(texts).not.toMatch(/Hôm nay có việc gì|bảng nhiệm vụ|Mượn sách|Trả sách|Trúc Lão|Đấu chữ/);
    const tt = DIALOGS.find((d) => d.npc === 'thu-thu')!;
    expect(tt.name).toBe('Thư cô nương');
    expect(tt.lines.flatMap((l) => l.choices).every((c) => c.action === undefined)).toBe(true);
  });
});

// người dùng 2026-11-14: tên nhân vật không kèm chữ Hán (hộp thoại, thẻ Nói chuyện, bàn chơi, trò chuyện)
describe('tên nhân vật', () => {
  it('không có chữ Hán', async () => {
    const { DIALOGS } = await import('./dialogs');
    for (const d of DIALOGS) {
      expect(d.han).toBeUndefined();
      expect(d.name).not.toMatch(/\p{Script=Han}/u);
    }
  });
});

describe('Hội thoại NPC công trình', () => {
  const of = (id: string) => DIALOGS.find((d) => d.npc === id);
  const texts = (id: string): string[] => of(id)!.lines.flatMap((l) => l.choices.map((c) => c.text));

  it('R-NPC-3: Tiểu nhị chào người chơi theo giới ({Goi}), hỏi được về trà, nhạc, chỗ ngồi / lên lầu', () => {
    const d = of('tieu-nhi')!;
    expect(d.han).toBeUndefined(); // tên nhân vật không kèm chữ Hán (người dùng 2026-11-14)
    expect(d.lines.find((l) => l.id === d.start)!.text).toContain('{Goi} mời vào!');
    const all = texts('tieu-nhi').join(' | ');
    expect(all).toContain('trà');
    expect(all).toContain('nhạc');
    expect(all).toContain('lầu');
    // R-TRA-1: ngồi đâu tiểu nhị mang trà tới đó
    expect(d.lines.find((l) => l.id === 'tra')!.text).toContain('đệ mang trà tới tận nơi');
  });

  it('R-NPC-4: Kỳ Muội xưng "tỷ", gọi "em"; giới thiệu Ngũ Tử Kỳ (5 quân liền) — Đấu chữ đã bỏ', () => {
    const d = of('quan-su')!;
    expect(d.name).toBe('Kỳ Muội');
    expect(d.han).toBeUndefined(); // tên nhân vật không kèm chữ Hán (người dùng 2026-11-14)
    const start = d.lines.find((l) => l.id === d.start)!.text;
    expect(start).toContain('Em đến chơi');
    expect(start).toContain('Tỷ trông sân');
    const lines = d.lines.map((l) => l.text).join(' ');
    expect(lines).not.toMatch(/tại hạ/i);
    expect(lines).toContain('5 quân');
    expect(lines).not.toContain('Đấu chữ');
  });

  it('R-NPC-5: La đại thúc có lựa chọn "Cháu đi được những đâu?" đóng khung rồi đọc tiến độ', () => {
    const d = of('tran-su')!;
    expect(d.name).toBe('La đại thúc');
    expect(d.han).toBeUndefined(); // tên nhân vật không kèm chữ Hán (người dùng 2026-11-14)
    const c = d.lines.flatMap((l) => l.choices).find((x) => x.text === 'Cháu đi được những đâu?')!;
    expect(c.action).toBe('journey');
    expect(c.next).toBeNull();
  });
});

describe('Hội thoại Lão Canh', () => {
  it('R-NPC-7: Lão Canh có "Bây giờ là giờ gì?" (action gio — đọc giờ thật), giải thích gõ mõ + canh giờ', () => {
    const d = DIALOGS.find((x) => x.npc === 'go-mo')!;
    expect(d.name).toBe('Lão Canh');
    expect(checkDialog(d)).toEqual([]);
    const start = d.lines.find((l) => l.id === d.start)!;
    expect(start.choices.find((c) => c.text === 'Bây giờ là giờ gì?')?.action).toBe('gio');
    expect(d.lines.map((l) => l.text).join(' ')).toContain('canh năm là năm tiếng');
  });

  it('R-NPC-12 / R-TRO-1: chủ trò Long Cung — lời giới thiệu + "Chơi …" mở trò, "Cách chơi" mở bảng; Tôm Binh Tuần Biển chủ trò Mò ngọc', () => {
    const tro: [string, string, string, string][] = [
      ['quy-thua-tuong', 'Quy Thừa Tướng', 'cau-ca', 'Chơi Câu chữ ghép từ'],
      ['cua-tuong', 'Cua Tướng', 'dua-ca', 'Chơi Cua về vỏ'],
      ['long-nu', 'Long Nữ', 'xau-chuoi', 'Chơi Dây ngọc thành câu'],
      ['tom-binh', 'Tôm Binh Tuần Biển', 'mo-ngoc', 'Chơi Lặn theo tiếng tù và'],
    ];
    const of = (id: string) => DIALOGS.find((d) => d.npc === id);
    for (const [id, name, game, nut] of tro) {
      const d = of(id)!;
      expect(d.name).toBe(name);
      expect(d.han).toBeUndefined();
      const c = d.lines.find((l) => l.id === d.start)!.choices;
      expect(c.map((x) => x.text)).toEqual([nut, 'Cách chơi', 'Đổi quà', 'Tạm biệt']);
      expect(c[0]).toMatchObject({ next: null, action: 'tro', tro: game });
      expect(c[1]).toMatchObject({ next: null, action: 'tro', tro: game, troCach: true });
      expect(c[2]).toMatchObject({ next: null, action: 'doi-qua', qua: game }); // R-DIEM-5
    }
    // R-DIEM-5, R-NPC-14: Cầm Nương (đàn) — không có "Chơi", xưng tỷ gọi em
    const cn = of('cam-nu')!;
    expect(cn.name).toBe('Cầm Nương');
    expect(cn.lines[0].choices.map((x) => x.text)).toEqual(['Cách chơi', 'Đổi quà', 'Tạm biệt']);
    expect(cn.lines[0].choices[0]).toMatchObject({ action: 'tro', tro: 'dan-cam', troCach: true });
    expect(cn.lines[0].choices[1]).toMatchObject({ action: 'doi-qua', qua: 'dan-cam' });
    expect(cn.lines[0].text).toMatch(/^Em .*tỷ/);
    // R-NPC-13: Kỳ Muội (cờ) — thêm "Đổi quà"
    expect(of('quan-su')!.lines[0].choices.map((x) => x.text)).toEqual(['Ngũ Tử Kỳ chơi thế nào?', 'Đổi quà', 'Tạm biệt']);
    expect(of('quan-su')!.lines[0].choices[1]).toMatchObject({ action: 'doi-qua', qua: 'co' });
    expect(of('quy-thua-tuong')!.lines[0].text).toMatch(/cháu/);
    expect(of('quy-thua-tuong')!.lines[0].text).toMatch(/Lão/);
    expect(of('long-nu')!.lines[0].text).toMatch(/^Em /);
    const all = of('tom-binh')!.lines.flatMap((l) => [l.text, ...l.choices.map((x) => x.text)]).join(' ');
    expect(all).not.toContain('sắp mở');
    expect(all).toMatch(/\{Goi\}/);
  });
});
