/**
 * Chặn tái phạm V-106 (R-NPC-11): lời mọi NPC xưng hô theo tuổi — không gọi người chơi "đạo hữu", không từ thô / xa cách,
 * không còn tên NPC cũ đã đổi; gọi người chơi theo giới (`{goi}` → công tử / tiểu thư — V-251, bỏ "thiếu hiệp"). Gom mọi chuỗi NPC nói (khung thoại, bong bóng, kênh chung, thẻ kết quả, mẹo bảng cách chơi).
 */
import { describe, expect, it } from 'vitest';
import { NPC_LINES } from './chat/npcChatter';
import { GAME_LINES } from './gamePlay';
import { NHUONG_BUOC } from './townNpcs';
import { ALMS_DECLINED, ALMS_SHORT_REPLY, almsGreeting, almsRepeat, almsThanks, khatNhiDialog } from './zones/alms';
import { DIALOGS, type Dialog } from './zones/dialogs';
import { gameGuide } from './zones/gameGuides';
import { cauHoiGio } from './zones/gioVN';
import { TEA_SAY } from './zones/teaService';
import { TIN_DON } from './zones/tinDon';
import { journeyLine } from './zones/tranSu';
import { trucOngDialog } from './zones/trucLamThoai';
import { NO_ALMS } from './zones/walletRules';
import { xungHo, xungHoDialog } from './zones/xungHo';

const DAY = 20771;

/** Mọi khung thoại NPC, đủ các nhánh trạng thái. */
function allDialogs(): Dialog[] {
  return [
    ...DIALOGS,
    trucOngDialog({}),
    trucOngDialog({ mang: 2 }),
    khatNhiDialog(NO_ALMS, DAY, 100),
    khatNhiDialog(NO_ALMS, DAY, 2),
    khatNhiDialog({ lastDay: DAY, count: 10 }, DAY, 100),
  ];
}

/** Mọi câu NPC nói (không gồm lời người chơi chọn). */
function npcLines(): string[] {
  const guides = ['co', 'hai-mang', 'dan-cam'].map((k) => gameGuide(k)).filter((g) => g !== null);
  return [
    ...allDialogs().flatMap((d) => d.lines.map((l) => l.text)),
    ...Object.values(NPC_LINES).flat(),
    ...Object.values(GAME_LINES).filter((t) => !t.startsWith('Vâng')),
    NHUONG_BUOC,
    TEA_SAY,
    almsGreeting('chua-cho', 0),
    almsGreeting('chua-cho', 10),
    almsGreeting('da-cho', 1),
    almsThanks(DAY),
    almsRepeat(DAY),
    ALMS_DECLINED,
    ALMS_SHORT_REPLY,
    ...TIN_DON.map((t) => t.text),
    cauHoiGio(Date.UTC(2026, 10, 14, 3, 5)),
    journeyLine({ words: 3, lessons: 1 }, [{ id: 'rung-truc', ten: 'Thung Trúc Gió Hát' }], new Set(['rung-truc'])),
    ...guides.map((g) => g.tip),
  ];
}

const OLD_NAMES = ['Điển Thư', 'Trận sư', 'Tú Tài', 'Tài Nữ', 'Trúc Ông', 'Tiểu Khất'];
const BANNED = /đạo hữu|thiếu hiệp|ngươi|tiểu tử|lão phu|tại hạ|bần đạo|tiểu nhân|khách quan|tiểu khất|tiểu sinh/i;

describe('Xưng hô NPC theo tuổi (R-NPC-11)', () => {
  it('R-NPC-11: không lời NPC nào gọi người chơi "đạo hữu" hay dùng từ thô / xa cách', () => {
    const lines = npcLines();
    expect(lines.length).toBeGreaterThan(40);
    expect(lines.filter((t) => BANNED.test(t))).toEqual([]);
  });

  it('R-NPC-11: không còn tên NPC cũ trong tên khung thoại, lời thoại, tiêu đề mẹo', () => {
    const names = allDialogs().map((d) => d.name);
    const titles = ['hai-mang'].map((k) => gameGuide(k)?.tipTitle ?? '');
    const all = [...names, ...titles, ...npcLines()].join('\n');
    for (const old of OLD_NAMES) expect(all).not.toContain(old);
  });

  it('R-NPC-11: tên mới đúng chỗ (mã giữ nguyên)', () => {
    const name = (id: string): string | undefined => allDialogs().find((d) => d.npc === id)?.name;
    expect(name('thu-thu')).toBe('Thư cô nương');
    expect(name('tran-su')).toBe('La đại thúc');
    expect(name('truc-ong')).toBe('Măng bà bà');
    expect(name('khat-nhi')).toBe('Tiểu Líu Lo');
  });

  it('R-NPC-11: bé gọi theo giới (nam "công tử", nữ "tiểu thư"), già / trung niên gọi "cháu", thanh niên gọi "em"', () => {
    const start = (id: string, g: 'nam' | 'nu' = 'nam'): string => {
      const d = xungHoDialog(allDialogs().find((x) => x.npc === id)!, g);
      return d.lines.find((l) => l.id === d.start)!.text;
    };
    expect(start('tieu-mac')).toContain('Công tử mới đến Khởi Nguyên Trấn à?');
    expect(start('tieu-mac', 'nu')).toContain('Tiểu thư mới đến Khởi Nguyên Trấn à?');
    expect(start('tieu-nhi')).toContain('Công tử mời vào!');
    expect(start('tieu-nhi', 'nu')).toContain('tiểu thư muốn ngồi dưới này');
    expect(start('su-phu')).toContain('Cháu');
    expect(start('go-mo')).toContain('cháu');
    expect(start('quan-su')).toContain('Em');
    expect(trucOngDialog({ mang: 1 }).lines[0].text).toContain('bà mua');
    expect(start('thu-thu')).toContain('Em');
  });

  it('R-NPC-11: thay cách gọi xong không còn chỗ giữ `{goi}`; thua cờ → Kỳ Muội "Em cao tay quá!"; tiểu nhị, Líu Lo theo giới', () => {
    for (const g of ['nam', 'nu'] as const) {
      const lines = [...npcLines().map((t) => xungHo(t, g)), ...allDialogs().flatMap((d) => xungHoDialog(d, g).lines.flatMap((l) => [l.text, ...l.choices.map((c) => c.text)]))];
      expect(lines.filter((t) => /\{goi\}|\{Goi\}/i.test(t))).toEqual([]);
      expect(lines.filter((t) => BANNED.test(t))).toEqual([]);
    }
    expect(xungHo(GAME_LINES.coThua, 'nam')).toBe('Em cao tay quá!'); // Kỳ Muội (thanh niên) gọi "em" — R-NPC-13
    expect(xungHo(GAME_LINES.coThua, 'nu')).toBe('Em cao tay quá!');
    expect(xungHo(TEA_SAY, 'nu')).toBe('Có ngay, tiểu thư đợi chút!');
    expect(xungHo(almsThanks(DAY), 'nu').startsWith('Đa tạ tiểu thư!')).toBe(true);
  });

  it('R-NPC-11: kênh chung (nói với mọi người) không gọi theo giới', () => {
    expect(Object.values(NPC_LINES).flat().filter((t) => /\{goi\}/i.test(t))).toEqual([]);
  });
});
