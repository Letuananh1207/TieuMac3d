/**
 * Bảng ao cá (R-NONG-9 — thiết kế 2026-11-20.1, mẫu `design/concept/bang-ao-ca/ban-1.png`): khung đá cuội dày, biển đá "Ao cá"
 * có cá vàng, dải nhắc, huy hiệu bát thức ăn + thanh đói ngọc `n/1440`, lưới 6 × 3 ô nước (dọc: 3 × 6) mỗi ô một con (cá lớn
 * vẽ to hơn + dấu nhỏ), ô trống mờ, lật trang "‹ 1/1 ›", nút đóng son, nút "Cho cá ăn". Không biết luật — `nongTrai.ts` đưa
 * `PondView` (`zones/aoCa.ts`) và nhận sự kiện. DOM dựng bằng createElement / textContent.
 */
import './bangAoCa.css';
import { FISH_FOOD, FISH_KINDS, FOOD_MAX } from '../zones/nong';
import type { PondView } from '../zones/aoCa';
import { h } from './chatText';
import { itemPicture } from './nongArt';

export const AO_HINT = 'Ngồi lên đệm bên ao để câu · phao chìm thì bấm Giật cần';
export const AO_EMPTY = 'Ao chưa có cá — thả cá giống ở cửa hàng';

const FISH_NAME: Record<(typeof FISH_KINDS)[number], string> = { 'ca-diec': 'Cá diếc', 'ca-chep': 'Cá chép', 'ca-vang': 'Cá vàng' };

export interface BangAoCaEvents {
  close(): void;
  feed(): void;
  /** [delta] −1 / +1 */
  page(delta: number): void;
}

export class BangAoCa {
  private readonly root = h('div');
  private readonly grid = h('div', 'ao-grid');
  private readonly fill = h('i');
  private readonly num = h('span', 'ao-num');
  private readonly packs = h('span', 'ao-packs');
  private readonly pageTxt = h('span', 'ao-page-n');
  private readonly prev = h('button', 'ao-arrow', '‹');
  private readonly next = h('button', 'ao-arrow', '›');
  private readonly feedBtn = h('button', 'ao-feed');
  private readonly empty = h('div', 'ao-empty', AO_EMPTY);
  private readonly say = h('div', 'ao-say');
  private sayTimer = 0;
  private key = '';

  constructor(ev: BangAoCaEvents) {
    const r = this.root;
    r.id = 'aoPanel';
    r.hidden = true;
    r.setAttribute('role', 'dialog');
    r.setAttribute('aria-label', 'Ao cá');
    r.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (e.target === r) ev.close(); // chạm ngoài khung = đóng
    });
    window.addEventListener('keydown', (e) => {
      if (!r.hidden && e.key === 'Escape') ev.close();
    });

    const frame = h('div', 'ao-frame');
    const plaque = h('div', 'ao-plaque');
    plaque.append(itemPicture('ca-vang', 44), h('b', '', 'Ao cá'));
    const hint = h('div', 'ao-hint', AO_HINT);
    const close = h('button', 'ao-close');
    close.type = 'button';
    close.setAttribute('aria-label', 'Đóng');
    close.append(h('span', '', '×'));
    close.addEventListener('click', () => ev.close());

    const badge = h('div', 'ao-badge');
    badge.append(itemPicture(FISH_FOOD, 34));
    const bar = h('div', 'ao-bar');
    bar.append(this.fill, this.num);
    const hunger = h('div', 'ao-hunger');
    hunger.append(badge, bar);

    this.feedBtn.type = 'button';
    this.feedBtn.addEventListener('click', () => ev.feed());
    const top = h('div', 'ao-top');
    top.append(hunger, this.feedBtn, this.packs);

    const water = h('div', 'ao-water');
    water.append(this.grid, this.empty);

    const pager = h('div', 'ao-pager');
    for (const [b, d, label] of [[this.prev, -1, 'Trang trước'], [this.next, 1, 'Trang sau']] as const) {
      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.addEventListener('click', () => ev.page(d));
    }
    pager.append(this.prev, this.pageTxt, this.next);

    frame.append(top, water, pager, this.say);
    r.append(frame, plaque, hint, close);
    document.body.append(r);
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  open(v: PondView): void {
    this.root.hidden = false;
    document.body.classList.add('ao-open');
    this.set(v);
  }

  close(): void {
    this.root.hidden = true;
    document.body.classList.remove('ao-open');
  }

  /** Báo ngắn trong bảng (cho ăn được / bị từ chối). */
  tell(text: string): void {
    this.say.textContent = text;
    this.say.classList.add('on');
    window.clearTimeout(this.sayTimer);
    this.sayTimer = window.setTimeout(() => this.say.classList.remove('on'), 2200);
  }

  set(v: PondView): void {
    const k = JSON.stringify([v.cells, v.page, v.pages, v.hunger, v.packs]);
    if (k === this.key) return;
    this.key = k;
    this.grid.replaceChildren(
      ...v.cells.map((c, i) => {
        const cell = h('div', c ? (c.big ? 'ao-cell big' : 'ao-cell') : 'ao-cell none');
        if (!c) return cell;
        cell.style.setProperty('--d', `${(i % 7) * 0.35}s`);
        const pic = itemPicture(c.big ? (`${c.kind}-lon` as const) : c.kind, 56);
        pic.setAttribute('role', 'img');
        pic.setAttribute('aria-label', c.big ? `${FISH_NAME[c.kind]} lớn` : FISH_NAME[c.kind]);
        cell.append(pic, h('span', 'ao-shadow'));
        if (c.big) cell.append(h('em', 'ao-star', '★'));
        return cell;
      }),
    );
    this.empty.hidden = v.count > 0;
    this.fill.style.width = `${Math.round(v.frac * 100)}%`;
    this.num.textContent = v.hungerText;
    this.pageTxt.textContent = v.pageText;
    this.prev.disabled = v.page <= 0;
    this.next.disabled = v.page >= v.pages - 1;
    const full = v.hunger >= FOOD_MAX;
    this.feedBtn.replaceChildren(itemPicture(FISH_FOOD, 26), h('b', '', full ? 'Cá no rồi' : 'Cho cá ăn'));
    this.feedBtn.classList.toggle('off', full);
    this.packs.textContent = `Còn ${v.packs} gói`;
  }
}
