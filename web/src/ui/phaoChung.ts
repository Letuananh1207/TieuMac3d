/**
 * Pháo giấy khi thắng cho các trò ngoài màn 2D Long Cung (V-309 — R-TRO-18): Ngũ Tử Kỳ (quân đen trắng + son + vàng), Đàn cầm (cánh hoa
 * trúc lâm). Cùng nhịp với pháo giấy Long Cung (`tro/troHieuUng.phaoGiay` — R-TRO-14); lớp phủ cả màn, tự gỡ sau khi rơi xong. Giảm chuyển
 * động → không hiện (CSS).
 */
import './phaoChung.css';
import { phaoGiay } from './tro/troHieuUng';

export const MAU_PHAO_CHUNG = {
  /** quân cờ đen / trắng, son, vàng, ngọc */
  co: ['#24201c', '#f6f0e2', '#b8322a', '#e0b04a', '#5f9a7a'],
  /** cánh hoa + lá trúc */
  dan: ['#f2b5c4', '#9cc27a', '#f7e3a1', '#6fa36b', '#fff4dc'],
} as const;

/** Thả [n] mảnh màu [mau] (+ [bong] bong bóng nổi lên); [tron] = mảnh tròn (cánh hoa). */
export function thaPhao(mau: readonly string[], o: { n?: number; bong?: number; tron?: boolean } = {}, rand: () => number = Math.random): void {
  const lop = document.createElement('div');
  lop.className = 'phao-chung';
  lop.setAttribute('aria-hidden', 'true');
  let dai = 0;
  for (const m of phaoGiay(o.n ?? 26, rand)) {
    const i = document.createElement('i');
    i.style.setProperty('--x', `${m.x}%`);
    i.style.setProperty('--w', `${m.w}px`);
    i.style.setProperty('--h', `${o.tron ? m.w : m.h}px`);
    i.style.setProperty('--c', mau[m.mau % mau.length]);
    i.style.setProperty('--d', `${m.dai}ms`);
    i.style.setProperty('--dl', `${m.tre}ms`);
    i.style.setProperty('--r', `${m.xoay}deg`);
    i.style.setProperty('--dx', `${m.dx}px`);
    if (o.tron) i.style.setProperty('--br', '60% 10% 60% 10%');
    lop.append(i);
    dai = Math.max(dai, m.dai + m.tre);
  }
  for (let k = 0; k < (o.bong ?? 0); k++) {
    const b = document.createElement('i');
    b.className = 'bong';
    const co = 7 + rand() * 6;
    b.style.setProperty('--x', `${8 + rand() * 84}%`);
    b.style.setProperty('--w', `${co}px`);
    b.style.setProperty('--h', `${co}px`);
    b.style.setProperty('--d', `${Math.round(1500 + rand() * 340)}ms`);
    b.style.setProperty('--dl', `${Math.round(rand() * 300)}ms`);
    lop.append(b);
  }
  document.body.append(lop);
  window.setTimeout(() => lop.remove(), dai + 400);
}
