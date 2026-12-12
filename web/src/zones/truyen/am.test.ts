import { describe, expect, it } from 'vitest';
import { amThoaiPath, coAmThoai } from './am';
import { AM_THOAI } from './am.g';
import { dungNgheThanh, dungThoai } from './canh';
import { CAU } from './cau';
import { AM_TIET, maAmThanh, THANH } from './ngheThanh';

describe('âm thoại truyện (R-AM-11)', () => {
  it('R-AM-11: mọi câu tiếng Trung Hồi 1 + 16 âm tiết Nghe thanh có file âm đóng gói (am.g.ts), đường dẫn am/thoai/<mã>.mp3', () => {
    const can = [...new Set(Object.values(CAU).map((c) => c.am)), ...AM_TIET.flatMap((a) => THANH.map((t) => maAmThanh(a, t)))];
    expect(can.length).toBe(24 + 16);
    for (const m of can) {
      expect(coAmThoai(m), m).toBe(true);
      expect(amThoaiPath(m)).toBe(`am/thoai/${m}.mp3`);
    }
    for (const m of AM_THOAI) expect(m).toMatch(/^(hoi1|thanh)-[a-z0-9-]+$/);
  });

  it('R-AM-11: thiếu âm → không có đường dẫn (chỉ hiện chữ, không lỗi)', () => {
    expect(coAmThoai('hoi1-khong-co-cau-nay')).toBe(false);
    expect(amThoaiPath('hoi1-khong-co-cau-nay')).toBeNull();
  });

  it('R-AM-11: khung thoại gắn mã âm cho câu NPC nói / nói theo / câu nhắc; Nghe thanh có âm → không hiện âm tiết', () => {
    const t = dungThoai('x-0', 'me', 'Mẹ', [
      { k: 'noi', viet: 'Chào con.' },
      { k: 'trung', cau: CAU.chao },
      { k: 'chon', hoi: 'Chào lại?', dung: CAU.chao, sai: [CAU.tamBiet], nhac: CAU.chao },
    ]);
    expect(t.am).toEqual({ 'x-0-1': 'hoi1-chao', 'x-0-2-n': 'hoi1-chao' });
    const n = dungNgheThanh('y-0', 'mac-ong', 'Mặc Ông', [{ am: 'ma', thanh: 3 }], () => 0, coAmThoai);
    expect(n.am).toEqual({ 'y-0-0': 'thanh-ma3' });
    expect(n.dialog.lines[0].text).not.toContain('mǎ');
  });
});
