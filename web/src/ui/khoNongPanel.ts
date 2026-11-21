/**
 * Kho nông trại (R-NONG-12, R-NONG-13 — thiết kế 2026-11-21.1, mẫu `design/concept/kho-cua-hang-nong-trai/kho.png`): thanh gỗ
 * đáy màn, 3 tab trên mép trái (Tất cả · Gia cầm · Cá), hàng ô viền gỗ (số góc dưới phải), mũi tên lật khi quá số ô, nút X son.
 * Đồ hoạ cắt từ chính ảnh mẫu (`tool/cat_kho_nong_trai.py` → `ui/khoNong/*.webp`); chữ + số do code (`zones/khoNong.ts`).
 * Chạm con vật = thả vào nông trại (nơi ghép `nongTrai.ts` chạy `nongAct tha`). DOM dựng bằng createElement / textContent.
 */
import './khoNong.css';
import { KHO_EMPTY, KHO_NONG_TITLE, KHO_TABS, khoCells, khoPage, type KhoTab } from '../zones/khoNong';
import type { Animal, NongState } from '../zones/nong';
import { h } from './chatText';
import { goodImg } from './khoNongArt';
import { ganLatTrang } from './latTrang';
import { ganPhim } from './phimNho';

export interface KhoNongEvents {
  close(): void;
  /** chạm ô [item]; [from] = điểm màn của ô (chữ nổi) */
  release(item: Animal, from: { x: number; y: number }): void;
}

const TAB_ICON: Record<KhoTab, string> = { 'tat-ca': 'icon-tat-ca', 'gia-cam': 'icon-gia-cam', ca: 'icon-ca' };

export class KhoNongPanel {
  private readonly root = h('div');
  private readonly bar = h('div', 'kn-bar');
  private readonly tabs = h('div', 'kn-tabs');
  private readonly grid = h('div', 'kn-grid');
  private readonly empty = h('div', 'kn-empty');
  private readonly prev = h('button', 'kn-arrow prev');
  private readonly next = h('button', 'kn-arrow next');
  private readonly say = h('div', 'kn-say');
  private tab: KhoTab = 'tat-ca';
  private page = 0;
  private s: NongState | null = null;
  private sayTimer = 0;

  constructor(private readonly ev: KhoNongEvents) {
    const r = this.root;
    r.id = 'khoNong';
    r.hidden = true;
    r.setAttribute('role', 'dialog');
    r.setAttribute('aria-label', KHO_NONG_TITLE);
    r.addEventListener('pointerdown', (e) => e.stopPropagation());
    window.addEventListener('keydown', (e) => {
      if (!r.hidden && e.key === 'Escape') ev.close();
    });
    for (const [b, d, label] of [[this.prev, -1, 'Trang trước'], [this.next, 1, 'Trang sau']] as const) {
      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.addEventListener('click', () => {
        this.page += d;
        this.render();
      });
    }
    const close = h('button', 'kn-close');
    close.type = 'button';
    close.setAttribute('aria-label', 'Đóng');
    close.addEventListener('click', () => ev.close());
    ganPhim(close, 'dong', 'tp');
    ganPhim(this.prev, 'trangTruoc');
    ganPhim(this.next, 'trangSau', 'tp');
    this.bar.append(this.grid, this.empty, this.prev, this.next, close);
    ganLatTrang(this.bar, () => this.isOpen, (d) => {
      const b = d < 0 ? this.prev : this.next;
      if (b.disabled) return false;
      b.click();
      return true;
    });
    r.append(this.tabs, this.bar, this.say);
    document.body.append(r);
    window.addEventListener('resize', () => {
      if (!r.hidden) this.render();
    });
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  open(s: NongState): void {
    this.root.hidden = false;
    document.body.classList.add('kho-nong-open');
    this.tab = 'tat-ca';
    this.page = 0;
    this.set(s);
  }

  close(): void {
    this.root.hidden = true;
    document.body.classList.remove('kho-nong-open');
  }

  set(s: NongState): void {
    this.s = s;
    if (this.isOpen) this.render();
  }

  /** Chữ nổi ngắn trên thanh (thả được / chuồng đầy). */
  tell(text: string): void {
    this.say.textContent = text;
    this.say.classList.add('on');
    window.clearTimeout(this.sayTimer);
    this.sayTimer = window.setTimeout(() => this.say.classList.remove('on'), 2400);
  }

  /** Số ô vừa một trang theo bề ngang lưới (ô 170 + khe 22 đơn vị ảnh mẫu). */
  private perPage(): number {
    const u = this.bar.clientHeight / 312 || 1; // thanh cao 312 đơn vị ảnh mẫu
    const w = this.grid.clientWidth;
    return Math.max(1, Math.floor((w + 22 * u) / (192 * u)));
  }

  private render(): void {
    const s = this.s;
    if (!s) return;
    this.tabs.replaceChildren(
      ...KHO_TABS.map((t) => {
        const b = h('button', t.id === this.tab ? 'kn-tab on' : 'kn-tab');
        b.type = 'button';
        b.setAttribute('aria-pressed', String(t.id === this.tab));
        b.append(h('i', `kn-ico ${TAB_ICON[t.id]}`), h('span', '', t.label));
        b.addEventListener('click', () => {
          this.tab = t.id;
          this.page = 0;
          this.render();
        });
        return b;
      }),
    );
    const all = khoCells(s, this.tab);
    const p = khoPage(all, this.page, this.perPage());
    this.page = p.page;
    this.grid.replaceChildren(
      ...p.cells.map((c) => {
        const b = h('button', 'kn-cell');
        b.type = 'button';
        b.setAttribute('aria-label', `${c.name} × ${c.count} — chạm để thả`);
        b.append(goodImg(c.item, c.name), h('b', 'kn-n', String(c.count)));
        b.addEventListener('click', () => {
          const r = b.getBoundingClientRect();
          this.ev.release(c.item, { x: r.left + r.width / 2, y: r.top });
        });
        return b;
      }),
    );
    this.empty.textContent = KHO_EMPTY[this.tab];
    this.empty.hidden = all.length > 0;
    this.prev.hidden = this.next.hidden = p.pages <= 1;
    this.prev.disabled = p.page <= 0;
    this.next.disabled = p.page >= p.pages - 1;
  }
}
