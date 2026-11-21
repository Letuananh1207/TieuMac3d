/**
 * Cửa hàng nông trại (R-NONG-11 — thiết kế 2026-11-21.1, mẫu `design/concept/kho-cua-hang-nong-trai/cua-hang.png`): sạp chợ mái
 * ngói (cuộn tiêu đề có hình thùng, ô xu trên trái, nút đóng son — tất cả nằm sẵn trong ảnh sạp cắt từ mẫu), lòng giấy treo 5 thẻ:
 * gà trắng 20 · gà nâu 25 · bò con 60 · cá giống 8 · thức ăn cá 3, mỗi thẻ: phiến gỗ đầu thẻ ("Trong kho: n"), ô hình, dải tên,
 * xu + giá, nút son "Mua" (mua 1). Đồ hoạ cắt từ ảnh mẫu (`tool/cat_kho_nong_trai.py`), chữ + số do code (`zones/khoNong.ts`).
 * Màn dọc: sạp kéo cao (9-slice), thẻ 2 cột. DOM dựng bằng createElement / textContent.
 */
import './bang.css';
import './khoNong.css';
import { CUA_HANG_NONG_TITLE, haveText, shopCards } from '../zones/khoNong';
import type { FarmGood, NongState } from '../zones/nong';
import { formatCoins } from '../zones/wallet';
import { h } from './chatText';
import { goodImg } from './khoNongArt';

export interface CuaHangNongEvents {
  close(): void;
  /** mua 1 [item]; [from] = điểm màn của nút (chữ nổi) */
  buy(item: FarmGood, from: { x: number; y: number }): void;
}

export class CuaHangNongPanel {
  private readonly root = h('div');
  private readonly coins = h('b', 'cn-coins');
  private readonly grid = h('div', 'cn-grid');
  private readonly say = h('div', 'kn-say');
  private sayTimer = 0;

  constructor(private readonly ev: CuaHangNongEvents) {
    const r = this.root;
    r.id = 'cuaHangNong';
    r.hidden = true;
    r.setAttribute('role', 'dialog');
    r.setAttribute('aria-label', CUA_HANG_NONG_TITLE);
    r.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (e.target === r) ev.close(); // chạm nền ngoài sạp = đóng
    });
    window.addEventListener('keydown', (e) => {
      if (!r.hidden && e.key === 'Escape') ev.close();
    });
    const stall = h('div', 'cn-stall');
    const title = h('b', 'cn-title', CUA_HANG_NONG_TITLE);
    const close = h('button', 'cn-close');
    close.type = 'button';
    close.setAttribute('aria-label', 'Đóng');
    close.addEventListener('click', () => ev.close());
    stall.append(title, this.coins, close, this.grid, this.say);
    r.append(stall);
    document.body.append(r);
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  open(s: NongState, balance: number): void {
    this.root.hidden = false;
    document.body.classList.add('cua-hang-nong-open');
    this.set(s, balance);
  }

  close(): void {
    this.root.hidden = true;
    document.body.classList.remove('cua-hang-nong-open');
  }

  tell(text: string): void {
    this.say.textContent = text;
    this.say.classList.add('on');
    window.clearTimeout(this.sayTimer);
    this.sayTimer = window.setTimeout(() => this.say.classList.remove('on'), 2400);
  }

  set(s: NongState, balance: number): void {
    this.coins.textContent = formatCoins(balance);
    this.grid.replaceChildren(
      ...shopCards(s, balance).map((c) => {
        const card = h('div', 'cn-card');
        const pic = h('span', 'cn-pic');
        pic.append(goodImg(c.item, c.name));
        const price = h('span', 'cn-price');
        price.append(h('i', 'cn-xu'), h('b', '', formatCoins(c.price)));
        const buy = h('button', c.canBuy ? 'cn-buy' : 'cn-buy off', 'Mua');
        buy.type = 'button';
        buy.setAttribute('aria-label', `Mua ${c.name} · ${c.price} Văn tiền`);
        buy.addEventListener('click', () => {
          const r = buy.getBoundingClientRect();
          this.ev.buy(c.item, { x: r.left + r.width / 2, y: r.top });
        });
        card.append(h('span', 'cn-have', haveText(c)), pic, h('span', 'cn-name', c.name), price, buy);
        return card;
      }),
    );
  }
}
