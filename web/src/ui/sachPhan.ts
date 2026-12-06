/**
 * Mảnh dựng chung của các cuốn sách bày hàng (khung `ui/sachKhung.ts`; số đo ở cỡ gốc khung bảng R-HUD-5, artboard `SachMau-*`): đặt chỗ
 * tuyệt đối, giá (xu + số), chân trang (số dư + "‹ n/N ›"), vỏ bìa (gỗ + vải + 4 góc nẹp vàng), nút "Mở sách" + viên ngọc, số trang bìa.
 * Chỉ dựng DOM, không giữ trạng thái. DOM bằng createElement.
 */
import type { BookMode } from '../zones/sach';
import { SACH_CHUNG } from '../zones/sach';
import { formatCoins } from '../zones/wallet';
import { h } from './chatText';
import { coinIcon } from './wallet';

/** Đặt chỗ tuyệt đối (px ở cỡ gốc). */
export function at<T extends HTMLElement>(e: T, x: number, y: number, w?: number, hh?: number): T {
  e.style.left = `${x}px`;
  e.style.top = `${y}px`;
  if (w !== undefined) e.style.width = `${w}px`;
  if (hh !== undefined) e.style.height = `${hh}px`;
  return e;
}

/** Giá: xu + số. */
export function gia(n: number, coin: number): HTMLElement {
  const p = h('div', 'sm-pr');
  p.append(coinIcon(coin), String(n));
  return p;
}

/** Số dư góc dưới trái + "‹ n/N ›" giữa (chừa mép gấp). */
export function chanTrang(mode: BookMode, balance: number, pager: HTMLElement): HTMLElement[] {
  const coins = h('div', 'sm-coins');
  coins.append(coinIcon(34), h('span', '', formatCoins(balance)));
  coins.setAttribute('aria-label', `Văn tiền: ${balance}`);
  if (mode === 'doc') return [at(coins, 60, 760), at(pager, 210, 758, 170)];
  return [at(coins, 64, mode === 'may' ? 562 : 556), at(pager, 288, mode === 'may' ? 560 : 556, 200)];
}

/** Vỏ bìa: khung gỗ + mặt vải (`sm-cloth`) + 4 góc nẹp vàng. Trả [bìa, mặt vải] để gắn phần trong. */
export function voBia(): [HTMLElement, HTMLElement] {
  const cover = h('div', 'sm-cover');
  const cloth = h('div', 'sm-cloth');
  for (const [x, y, br] of [
    ['left', 'top', '10px 0 0 0'],
    ['right', 'top', '0 10px 0 0'],
    ['left', 'bottom', '0 0 0 10px'],
    ['right', 'bottom', '0 0 10px 0'],
  ] as const) {
    const c = h('div', 'sm-corner');
    c.style[x] = '16px';
    c.style[y] = '16px';
    c.style.borderRadius = br;
    c.style[x === 'left' ? 'borderRight' : 'borderLeft'] = '0';
    c.style[y === 'top' ? 'borderBottom' : 'borderTop'] = '0';
    cloth.append(c);
  }
  cover.append(cloth);
  return [cover, cloth];
}

/** "Mở sách" + viên ngọc (góc dưới phải bìa) và số trang "1/n" (góc dưới trái). */
export function moSachVaSoTrang(mode: BookMode, total: number, moSach: () => void): HTMLElement[] {
  const open = h('button', 'sm-open');
  open.type = 'button';
  open.setAttribute('aria-label', SACH_CHUNG.open);
  open.append(SACH_CHUNG.open, h('span', 'sm-pearl', '›'));
  if (mode === 'doc') open.style.right = '40px';
  open.addEventListener('click', moSach);
  return [open, h('div', 'sm-pageNo', `1/${total}`)];
}
