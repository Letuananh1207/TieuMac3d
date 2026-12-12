import { describe, expect, it } from 'vitest';
import { journeyLine } from './tranSu';

const places = [
  { id: 'van-uyen', ten: 'Học Viện Vũ Môn' },
  { id: 'lang-que', ten: 'Thôn Hạnh Hoa' },
  { id: 'bong-lai', ten: 'Long Cung' },
];

describe('La đại thúc đọc tiến độ', () => {
  it('R-NPC-5: 12 từ, 2 bài, chỉ Thôn Hạnh Hoa có cảnh → đi được Thôn Hạnh Hoa, sắp mở Long Cung', () => {
    expect(journeyLine({ words: 12, lessons: 2 }, places, new Set(['lang-que']))).toBe(
      'Cháu đã học 12 từ, 2 bài. Trận đồ đã sáng: Thôn Hạnh Hoa — bước vào vòng trận là đi được. Sắp mở: Long Cung.',
    );
  });

  it('R-NPC-5: không nói chuyện khoá vùng — số từ nhiều hay ít, câu về vùng như nhau (R-HANH-1)', () => {
    const scenes = new Set(['lang-que']);
    const tail = (n: number): string => journeyLine({ words: n, lessons: 0 }, places, scenes).split('. ').slice(1).join('. ');
    expect(tail(0)).toBe(tail(304));
    expect(journeyLine({ words: 0, lessons: 0 }, places, scenes)).not.toMatch(/khoá|thiếu/);
  });

  it('R-NPC-5 (V-360): mọi nơi có cảnh → đã mở hết, không nhắc vùng đã bỏ; không có tiến độ → bỏ phần đã học', () => {
    const all = journeyLine({ words: 6, lessons: 1 }, places, new Set(['lang-que', 'bong-lai']));
    expect(all).toContain('Các vùng đều đã mở');
    expect(all).not.toMatch(/Thung Trúc|Chợ Đêm/);
    expect(journeyLine(null, places, new Set(['lang-que']))).toMatch(/^Trận đồ đã sáng: Thôn Hạnh Hoa/);
  });
});
