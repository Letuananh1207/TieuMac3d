import type { MoveInput } from '../player/controller';

/** Hành động bằng phím (R-DIEU-6, R-DIEU-7) — trên điện thoại là nút (chờ thiết kế). */
export type KeyAction = 'jump' | 'bow' | 'sit' | 'seat' | 'back' | 'chat' | 'map' | 'tool' | 'digit' | 'walk' | 'quest';

/**
 * N: mở / đóng bản đồ lớn (R-BANDO-5). M / H / G / B / J: 5 nút thanh công cụ (R-THANH-1 — nơi gọi tra nút theo phím); `: thu gọn / mở thanh (V-186).
 * T: dắt đi dạo / thả về con vật nông trại (R-NONG-20). L: mở / đóng sổ nhiệm vụ (R-NHIEM-11 — J là Sổ từ, N là bản đồ lớn). 1…9: phím số (G rồi số = chọn biểu cảm trong bảng Biểu cảm — R-BIEU-1).
 */
const ACTION_KEYS: Record<string, KeyAction> = {
  ' ': 'jump',
  f: 'bow',
  c: 'sit',
  e: 'seat',
  escape: 'back',
  enter: 'chat',
  n: 'map',
  t: 'walk',
  l: 'quest',
  ...Object.fromEntries([...'mhgbj`'].map((k) => [k, 'tool' as const])),
  ...Object.fromEntries([...'123456789'].map((k) => [k, 'digit' as const])),
};

/** Hành động của một phím (`KeyboardEvent.key` chữ thường); không phải phím hành động → null. */
export function actionForKey(key: string): KeyAction | null {
  return ACTION_KEYS[key] ?? null;
}

/**
 * Tên phím dùng cho hành động: `KeyboardEvent.key` chữ thường; riêng phím cạnh số 1 (`code` Backquote) luôn là ` — bàn phím bố cục khác
 * ra ký tự khác / phím chết ở đó vẫn bật / tắt thanh công cụ (R-THANH-4).
 */
export function phimHanhDong(key: string, code: string): string {
  return code === 'Backquote' ? '`' : key.toLowerCase();
}

/** Đang gõ chữ (ô nhập trò chuyện…) → phím không điều khiển nhân vật, không phím học từ (R-CHAT, thiết kế 2026-11-14.9, R-DIEU-9). */
export function typingIn(t: EventTarget | null): boolean {
  const e = t as { tagName?: unknown; isContentEditable?: unknown } | null;
  return !!e && (e.isContentEditable === true || e.tagName === 'INPUT' || e.tagName === 'TEXTAREA');
}

/** WASD / phím mũi tên (chạy; giữ Shift = đi bộ — R-DIEU-5), Space nhảy, F chào, C ngồi thiền, Enter trò chuyện — thử trên máy tính. */
export class Keyboard {
  private readonly keys: Record<string, boolean> = {};

  /**
   * `onAction(a, key)`: `key` = phím đã bấm (chữ thường) — cho `tool` / `digit`. `intercept(key)` (chế độ trang trí — R-NHA-6) hỏi
   * trước mọi phím (tên phím gốc `KeyboardEvent.key`, không lặp khi giữ): `true` = đã dùng, không chạy hành động thường (E không ngồi,
   * Enter không mở trò chuyện, Esc / Q / R / Delete thuộc trang trí; thẻ từ / Sổ từ — R-DIEU-9). Phím giữ lặp → `intercept('', e)`.
   */
  constructor(onAction?: (a: KeyAction, key: string) => void, intercept?: (key: string, e: KeyboardEvent) => boolean) {
    window.addEventListener('keydown', (e) => {
      if (typingIn(e.target)) {
        for (const k of Object.keys(this.keys)) this.keys[k] = false; // thả mọi phím đang giữ
        return;
      }
      if (intercept && intercept(e.repeat ? '' : e.key, e)) {
        e.preventDefault();
        return;
      }
      const key = phimHanhDong(e.key, e.code);
      this.keys[key] = true;
      const act = actionForKey(key);
      if (act && !e.repeat && onAction) {
        e.preventDefault(); // Space không cuộn trang
        onAction(act, key);
      }
    });
    window.addEventListener('keyup', (e) => {
      this.keys[phimHanhDong(e.key, e.code)] = false;
    });
  }

  /** Ghi đè lên `out` nếu có phím đang giữ. */
  apply(out: MoveInput): void {
    const k = this.keys;
    if (k.w || k.arrowup) out.y = -1;
    if (k.s || k.arrowdown) out.y = 1;
    if (k.a || k.arrowleft) out.x = -1;
    if (k.d || k.arrowright) out.x = 1;
    if (k.shift && (out.x || out.y)) {
      // giữ Shift: đi bộ (đẩy ~60 %) thay vì chạy
      out.x *= 0.6;
      out.y *= 0.6;
    }
  }
}
