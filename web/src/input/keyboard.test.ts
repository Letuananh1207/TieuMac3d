import { describe, expect, it } from 'vitest';
import { actionForKey, phimHanhDong, typingIn } from './keyboard';

/** Phím đã có việc khác (đi, nhảy, chào, ngồi, tương tác, chat, Esc, xoay khi trang trí, đàn cầm, số). */
const RESERVED = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'f', 'c', 'e', 'enter', 'escape', 'q', 'r', 't', 'delete', 'shift'];

describe('Keyboard — phím máy tính', () => {
  it('R-THANH-1: M H G B J là 5 nút thanh công cụ; T / I cũ không còn ở thanh', () => {
    expect(['m', 'h', 'g', 'b', 'j'].map(actionForKey)).toEqual(['tool', 'tool', 'tool', 'tool', 'tool']);
    expect(actionForKey('i')).toBeNull();
  });

  it('R-NONG-20: T = dắt đi dạo / thả về (chỉ có tác dụng ở map Nông trại — đàn cầm dùng T riêng ở trấn, không cùng map)', () => {
    expect(actionForKey('t')).toBe('walk');
  });

  it('R-THANH-3: dấu ` thu gọn / mở thanh (qua nhóm phím thanh)', () => {
    expect(actionForKey('`')).toBe('tool');
  });

  it('R-THANH-4: phím cạnh số 1 (code Backquote) luôn là ` — bố cục khác / phím chết vẫn nhận; phím khác theo key chữ thường', () => {
    expect(phimHanhDong('`', 'Backquote')).toBe('`');
    expect(phimHanhDong('²', 'Backquote')).toBe('`'); // bàn phím Pháp
    expect(phimHanhDong('Dead', 'Backquote')).toBe('`'); // phím chết (Đức ^, Tây Ban Nha º…)
    expect(phimHanhDong('~', 'Backquote')).toBe('`'); // giữ Shift
    expect(actionForKey(phimHanhDong('²', 'Backquote'))).toBe('tool');
    expect(phimHanhDong('M', 'KeyM')).toBe('m');
    expect(phimHanhDong('`', 'IntlBackslash')).toBe('`'); // bố cục đặt ` chỗ khác: vẫn theo key
  });

  it('R-NHIEM-11: L mở / đóng sổ nhiệm vụ (J là Sổ từ, N là bản đồ lớn — không trùng)', () => {
    expect(actionForKey('l')).toBe('quest');
    expect(RESERVED).not.toContain('l');
    expect(['m', 'h', 'g', 'b', 'j', 'n', '`']).not.toContain('l');
  });

  it('R-BANDO-5: N mở / đóng bản đồ lớn', () => {
    expect(actionForKey('n')).toBe('map');
  });

  it('R-THANH-1: phím thanh không trùng phím đang dùng', () => {
    for (const k of ['m', 'h', 'g', 'b', 'j', 'n', '`']) expect(RESERVED, k).not.toContain(k);
    expect([' ', 'f', 'c', 'e', 'enter', 'escape'].map(actionForKey)).toEqual(['jump', 'bow', 'sit', 'seat', 'chat', 'back']);
  });
});

describe('R-DIEU-9 / R-CHAT: đang gõ chat thì bỏ qua phím', () => {
  it('ô nhập / vùng soạn chữ đang gõ → không phím nào tới nhân vật / học từ', () => {
    expect(typingIn({ tagName: 'INPUT' } as unknown as EventTarget)).toBe(true);
    expect(typingIn({ tagName: 'TEXTAREA' } as unknown as EventTarget)).toBe(true);
    expect(typingIn({ tagName: 'DIV', isContentEditable: true } as unknown as EventTarget)).toBe(true);
    expect(typingIn({ tagName: 'CANVAS', isContentEditable: false } as unknown as EventTarget)).toBe(false);
    expect(typingIn(null)).toBe(false);
  });
});
