/**
 * Chân dung NPC trò chơi (thiết kế 2026-11-16.13): có ảnh `design/models/anh/<mã>-chan-dung.png` thì dùng ảnh; chưa có
 * ảnh hoặc người chơi (`null`) → ô tròn trơn (như HUD Kỳ Văn Uyển). Dựng bằng createElement, không innerHTML.
 */
import './trucLam.css';
import { portraitOf } from './dialogBox';

/** Chân dung tròn cỡ [size] của [npc] (`null` = người chơi → ô tròn trơn). */
export function trucLamFace(npc: string | null, size: number, cls = 'tl-face'): Element {
  const url = npc ? portraitOf(npc) : undefined;
  if (url) {
    const img = document.createElement('img');
    img.className = cls;
    img.src = url;
    img.alt = '';
    img.width = img.height = size;
    return img;
  }
  const ph = document.createElement('span');
  ph.className = `${cls} ph`;
  ph.style.width = ph.style.height = `${size}px`;
  ph.setAttribute('aria-hidden', 'true');
  return ph;
}

/** Ô phím chữ nổi (máy tính): "1", "E", "Esc"… */
export function keyCap(text: string, cls = 'tl-key'): HTMLElement {
  const k = document.createElement('kbd');
  k.className = cls;
  k.textContent = text;
  k.setAttribute('aria-hidden', 'true');
  return k;
}
