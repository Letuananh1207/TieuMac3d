/**
 * Bảng "Thùng thức ăn" (R-NONG-14, V-145): **dùng lại** sạp + thẻ Cửa hàng nông trại (`khoNong.css` — khung bảng chung R-HUD-5,
 * ảnh cắt từ mẫu `design/concept/kho-cua-hang-nong-trai/cua-hang.png`): 3 thẻ Thóc · Cỏ khô · Thức ăn cá — phiến đầu thẻ "Trong
 * thùng: n", hình, tên, nút son "Đổ vào", dưới thẻ nguồn + "Trong túi: n". Chạm "Đổ vào" → hộp chọn số lượng: thẻ món + ‹ n › (mũi tên
 * Kho nông trại) + "Xác nhận" / "Huỷ". Không biết luật — `nongTrai.ts` đưa `FeedCard` (`zones/thungThucAn.ts`). DOM dựng bằng
 * createElement / textContent.
 */
import './bang.css';
import './khoNong.css';
import type { Feed } from '../zones/nongNo';
import { bagText, emptyBagText, inThungText, pickCount, THUNG_TITLE, type FeedCard } from '../zones/thungThucAn';
import { formatCoins } from '../zones/wallet';
import { h } from './chatText';
import { goodImg } from './khoNongArt';
import { itemPicture } from './nongArt';
import { ganPhim } from './phimNho';

export interface ThungThucAnEvents {
  close(): void;
  /** Xác nhận đổ [n] món [item] vào thùng */
  drop(item: Feed, n: number): void;
}

/** Hình món: Thức ăn cá = bao cắt từ ảnh mẫu cửa hàng; Thóc = hình Lúa vườn; Cỏ khô = hình kho nông trại. */
function feedPic(item: Feed, name: string): Element {
  if (item === 'thuc-an-ca') return goodImg(item, name);
  const svg = itemPicture(item === 'thoc' ? 'lua' : item, 96);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', name);
  return svg;
}

export class ThungThucAnPanel {
  private readonly root = h('div');
  private readonly coins = h('b', 'cn-coins');
  private readonly grid = h('div', 'cn-grid');
  private readonly say = h('div', 'kn-say');
  private sayTimer = 0;
  private cards: FeedCard[] = [];
  /** hộp chọn đang mở: món + số đang chọn */
  private pick: { item: Feed; n: number } | null = null;

  constructor(private readonly ev: ThungThucAnEvents) {
    const r = this.root;
    r.id = 'thungThucAn';
    r.hidden = true;
    r.setAttribute('role', 'dialog');
    r.setAttribute('aria-label', THUNG_TITLE);
    r.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (e.target === r) ev.close(); // chạm nền ngoài sạp = đóng
    });
    window.addEventListener('keydown', (e) => {
      if (r.hidden || e.key !== 'Escape') return;
      if (this.pick) this.setPick(null); // Esc = Huỷ hộp chọn
      else ev.close();
    });
    const stall = h('div', 'cn-stall');
    const close = h('button', 'cn-close');
    close.type = 'button';
    close.setAttribute('aria-label', 'Đóng');
    close.addEventListener('click', () => ev.close());
    ganPhim(close, 'dong', 'tp');
    stall.append(h('b', 'cn-title', THUNG_TITLE), this.coins, close, this.grid, this.say);
    r.append(stall);
    document.body.append(r);
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  open(cards: FeedCard[], balance: number): void {
    this.root.hidden = false;
    document.body.classList.add('thung-open');
    this.pick = null;
    this.set(cards, balance);
  }

  close(): void {
    this.root.hidden = true;
    this.pick = null;
    document.body.classList.remove('thung-open');
  }

  tell(text: string): void {
    this.say.textContent = text;
    this.say.classList.add('on');
    window.clearTimeout(this.sayTimer);
    this.sayTimer = window.setTimeout(() => this.say.classList.remove('on'), 2400);
  }

  /** Vẽ lại theo số mới (đổ xong / con ăn); hộp chọn đang mở giữ món, số kẹp theo túi. */
  set(cards: FeedCard[], balance: number): void {
    this.cards = cards;
    this.coins.textContent = formatCoins(balance);
    if (this.pick) {
      const c = cards.find((x) => x.item === this.pick?.item);
      this.pick = c && c.inBag > 0 ? { item: c.item, n: pickCount(this.pick.n, 0, c.inBag) } : null;
    }
    this.render();
  }

  private setPick(p: { item: Feed; n: number } | null): void {
    this.pick = p;
    this.render();
  }

  private render(): void {
    const p = this.pick;
    const c = p ? this.cards.find((x) => x.item === p.item) : undefined;
    this.grid.classList.toggle('tt-one', !!(p && c));
    this.grid.replaceChildren(...(p && c ? [this.pickCard(c, p.n)] : this.cards.map((x) => this.card(x))));
  }

  /** Thẻ món như thẻ Cửa hàng nông trại: phiến "Trong thùng: n", hình, tên, nút "Đổ vào"; dưới thẻ nguồn + trong túi. */
  private card(c: FeedCard): HTMLElement {
    const card = h('div', 'cn-card');
    const pic = h('span', 'cn-pic');
    pic.append(feedPic(c.item, c.name));
    const drop = h('button', c.inBag > 0 ? 'cn-buy' : 'cn-buy off', 'Đổ vào');
    drop.type = 'button';
    drop.setAttribute('aria-label', `Đổ ${c.name} vào thùng`);
    drop.addEventListener('click', () => (c.inBag > 0 ? this.setPick({ item: c.item, n: 1 }) : this.tell(emptyBagText(c))));
    const src = h('span', 'tt-src');
    src.append(h('span', '', c.source), h('b', '', bagText(c)));
    card.append(h('span', 'cn-have', inThungText(c)), pic, h('span', 'cn-name', c.name), drop, src);
    return card;
  }

  /** Hộp chọn số lượng: thẻ món, hàng ‹ n › thay dòng giá, "Xác nhận" thay "Đổ vào", "Huỷ" dưới thẻ. */
  private pickCard(c: FeedCard, n: number): HTMLElement {
    const card = h('div', 'cn-card tt-pick');
    const pic = h('span', 'cn-pic');
    pic.append(feedPic(c.item, c.name));
    const row = h('span', 'cn-price');
    const prev = h('button', 'tt-arrow prev');
    const next = h('button', 'tt-arrow next');
    for (const [b, d, label] of [[prev, -1, 'Bớt 1'], [next, 1, 'Thêm 1']] as const) {
      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.disabled = d < 0 ? n <= 1 : n >= c.inBag;
      b.addEventListener('click', () => this.setPick({ item: c.item, n: pickCount(n, d, c.inBag) }));
    }
    row.append(prev, h('b', 'tt-n', String(n)), next);
    const ok = h('button', 'cn-buy', 'Xác nhận');
    ok.type = 'button';
    ok.addEventListener('click', () => {
      this.setPick(null);
      this.ev.drop(c.item, n);
    });
    const cancel = h('button', 'tt-cancel', 'Huỷ');
    cancel.type = 'button';
    ganPhim(cancel, 'huy'); // Esc = Huỷ hộp chọn
    cancel.addEventListener('click', () => this.setPick(null));
    card.append(h('span', 'cn-have', 'Chọn số lượng'), pic, h('span', 'cn-name', c.name), row, ok, cancel);
    return card;
  }
}
