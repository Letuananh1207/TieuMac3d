import { describe, expect, it } from 'vitest';
import { boldParts, gameGuide, gameSigns, signInRange } from './gameGuides';

const TABLES = [
  { kind: 'co', npc: 'tieu-mac', sign: { x: -30.5, z: 2.6, han: '五子棋', name: 'Ngũ Tử Kỳ' } },
  { kind: 'co', npc: 'tieu-mac', sign: { x: -37.5, z: 12.4, han: '', name: 'Cờ caro' } },
  { kind: 'co', npc: 'tieu-mac' },
];

describe('Biển tên trò chơi — R-GIAO-2', () => {
  it('R-GIAO-2: chỉ bàn có biển; đứng dưới 2,5 m → biển gần nhất, xa hơn → không có', () => {
    const signs = gameSigns(TABLES);
    expect(signs.map((s) => s.name)).toEqual(['Ngũ Tử Kỳ', 'Cờ caro']);
    expect(signInRange(signs, -29, 2.6)?.name).toBe('Ngũ Tử Kỳ');
    expect(signInRange(signs, -27, 2.6)).toBeNull();
    expect(signInRange(signs, -34, 7.5)).toBeNull(); // giữa hai bàn: cách 6 / 6 m → không
    expect(signInRange(signs, -36, 12.4)?.name).toBe('Cờ caro');
  });

  it('R-GIAO-2: bảng cách chơi — đủ 4 mục theo thứ tự, mẹo của NPC bàn; Đấu chữ / Lưu Thương đã bỏ (V-206)', () => {
    for (const kind of ['co']) {
      const g = gameGuide(kind)!;
      expect(g.sections.map((x) => x.title)).toEqual(['Mục tiêu', 'Mỗi lượt', 'Thắng · thua · hoà', 'Vào bàn · rời bàn', 'Quân cờ']);
      expect(JSON.stringify(g)).not.toMatch(/[\u4e00-\u9fff]{2}/); // tên bảng không kèm chữ Hán (R-HUD-4); mẹo một chữ 木 là nội dung học
    }
    expect(gameGuide('co')!.tipBy).toBe('quan-su'); // Kỳ Muội — đối thủ mọi bàn cờ (R-NPC-13)
    expect(gameGuide('dau-chu')).toBeNull();
    expect(gameGuide('luu-thuong')).toBeNull();
    expect(gameGuide('khac')).toBeNull();
  });

  it('R-GIAO-2: bảng nói đúng luật (R-CO-1, R-CAM-1); Hái măng tạm cất (V-360) — không bảng', () => {
    const all = (kind: string): string => {
      const g = gameGuide(kind)!;
      return [g.caption, ...g.sections.map((x) => x.body)].join(' ').replace(/\*\*/g, '');
    };
    expect(all('co')).toContain('13 × 13');
    expect(all('co')).toContain('5 quân');
    expect(all('co')).toContain('quân đen, đi trước');
    expect(all('dan-cam')).toContain('Ngồi đàn');
    expect(gameGuide('dan-cam')!.eyebrow).toBe('Hậu Sơn · Cách chơi');
    expect(gameGuide('hai-mang')).toBeNull();
  });

  it('chữ đậm: tách đoạn "**…**" thành phần thường / đậm', () => {
    expect(boldParts('Xếp **5 quân** liền')).toEqual([
      { text: 'Xếp ', bold: false },
      { text: '5 quân', bold: true },
      { text: ' liền', bold: false },
    ]);
  });
});
