/**
 * Bảng ao cá (R-NONG-9 — thiết kế 2026-11-20.1, mẫu `design/concept/bang-ao-ca/ban-1.png`). Đồ hoạ cắt từ chính ảnh mẫu
 * (`tool/cat_bang_ao_ca.py` → `ui/ao/*.webp`, V-136): khung từng viên đá cuội (4 góc + 4 đoạn cạnh lặp), phiến đá có cá vàng +
 * chữ "Ao cá", cuộn giấy dải nhắc, nền nước có vân, lưới 6 × 3 (dọc: 3 × 6) mỗi ô một con (cá lớn vẽ to hơn + ★), đá lật trang
 * "◀ 1/1 ▶", nút đóng son. Cỡ = khung bảng chung (R-HUD-5, `bang.css`). V-144 (người dùng 2026-11-21): bỏ huy hiệu bát, thanh đói,
 * "Cho cá ăn", "Còn k gói" — **lướt chuột / chạm một con** → thẻ kính sương cạnh ô (kiểu nhãn luống đang lớn ở vườn,
 * `#gardenLabel`): tên, thanh tiến độ lớn + "còn … → cá lớn", tình trạng. Không biết luật — `nongTrai.ts` đưa `PondView`
 * (`zones/aoCa.ts`). DOM dựng bằng createElement / textContent.
 */
import './bang.css';
import './bangAoCa.css';
import type { PondCell, PondView } from '../zones/aoCa';
import { h } from './chatText';
import { itemPicture } from './nongArt';

export const AO_HINT = 'Ngồi lên đệm bên ao để câu · phao chìm thì bấm Giật cần';
export const AO_EMPTY = 'Ao chưa có cá — thả cá giống từ Kho nông trại';

/** Viên đá khung: 4 đoạn cạnh lặp trước (nằm dưới), 4 góc sau (đè lên chỗ nối). */
const RIM = ['canh-tren', 'canh-duoi', 'canh-trai', 'canh-phai', 'goc-tt', 'goc-tp', 'goc-dt', 'goc-dp'] as const;

export interface BangAoCaEvents {
  close(): void;
  /** [delta] −1 / +1 */
  page(delta: number): void;
}

export class BangAoCa {
  private readonly root = h('div');
  private readonly frame = h('div', 'ao-frame');
  private readonly grid = h('div', 'ao-grid');
  private readonly pageTxt = h('span', 'ao-page-n');
  private readonly prev = h('button', 'ao-arrow prev');
  private readonly next = h('button', 'ao-arrow next');
  private readonly empty = h('div', 'ao-empty', AO_EMPTY);
  private readonly say = h('div', 'ao-say');
  private readonly tip = h('div', 'ao-tip');
  private readonly tipName = h('b');
  private readonly tipFill = h('i');
  private readonly tipGrow = h('span', 'ao-tip-grow');
  private readonly tipState = h('span', 'ao-tip-state');
  private sayTimer = 0;
  private key = '';
  private cells: (PondCell | null)[] = [];
  /** ô đang hiện thẻ (giữ qua lần vẽ lại mỗi phút) */
  private tipAt = -1;

  constructor(ev: BangAoCaEvents) {
    const r = this.root;
    r.id = 'aoPanel';
    r.hidden = true;
    r.setAttribute('role', 'dialog');
    r.setAttribute('aria-label', 'Ao cá');
    r.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      if (e.target === r) ev.close(); // chạm ngoài khung = đóng
      // chạm (điện thoại): một con → thẻ của nó; chỗ khác → ẩn thẻ
      const cell = (e.target as HTMLElement).closest?.('.ao-cell');
      const i = cell ? Number((cell as HTMLElement).dataset.i) : -1;
      if (e.pointerType !== 'mouse' || i < 0) this.showTip(i >= 0 && this.cells[i] ? i : -1);
    });
    window.addEventListener('keydown', (e) => {
      if (!r.hidden && e.key === 'Escape') ev.close();
    });

    const water = h('div', 'ao-water');
    const rim = h('div', 'ao-rim');
    rim.append(...RIM.map((k) => h('span', k)));
    const plaque = h('div', 'ao-plaque');
    plaque.append(h('b', '', 'Ao cá'));
    const hint = h('div', 'ao-hint', AO_HINT);
    const close = h('button', 'ao-close');
    close.type = 'button';
    close.setAttribute('aria-label', 'Đóng');
    close.addEventListener('click', () => ev.close());

    const pager = h('div', 'ao-pager');
    for (const [b, d, label] of [[this.prev, -1, 'Trang trước'], [this.next, 1, 'Trang sau']] as const) {
      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.addEventListener('click', () => ev.page(d));
    }
    pager.append(this.prev, this.pageTxt, this.next);

    const bar = h('div', 'bar');
    bar.append(this.tipFill);
    this.tip.append(this.tipName, bar, this.tipGrow, this.tipState);
    this.tip.hidden = true;
    this.tip.setAttribute('role', 'status');

    this.frame.append(water, this.grid, this.empty, rim, plaque, hint, pager, close, this.tip, this.say);
    r.append(this.frame);
    document.body.append(r);
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  open(v: PondView): void {
    this.root.hidden = false;
    document.body.classList.add('ao-open');
    this.tipAt = -1;
    this.set(v);
    this.showTip(-1);
  }

  close(): void {
    this.root.hidden = true;
    document.body.classList.remove('ao-open');
  }

  /** Báo ngắn trong bảng. */
  tell(text: string): void {
    this.say.textContent = text;
    this.say.classList.add('on');
    window.clearTimeout(this.sayTimer);
    this.sayTimer = window.setTimeout(() => this.say.classList.remove('on'), 2200);
  }

  set(v: PondView): void {
    const k = JSON.stringify([v.cells, v.page, v.pages]);
    if (k === this.key) return;
    const turned = this.cells.length > 0 && JSON.stringify(this.cells.map((c) => c?.kind)) !== JSON.stringify(v.cells.map((c) => c?.kind));
    this.key = k;
    this.cells = v.cells;
    this.grid.replaceChildren(
      ...v.cells.map((c, i) => {
        const cell = h('div', c ? (c.big ? 'ao-cell big' : 'ao-cell') : 'ao-cell none');
        cell.dataset.i = String(i);
        if (!c) return cell;
        cell.style.setProperty('--d', `${(i % 7) * 0.35}s`);
        // hình cá đi qua itemPicture (một chỗ đổi hình cho mọi nơi — V-138 sẽ thay icon riêng)
        const pic = itemPicture(c.big ? (`${c.kind}-lon` as const) : c.kind, 96);
        pic.setAttribute('role', 'img');
        pic.setAttribute('aria-label', c.name);
        cell.append(h('span', 'ao-shadow'), pic);
        if (c.big) cell.append(h('em', 'ao-star', '★'));
        // máy tính: lướt chuột qua con nào → thẻ con đó
        cell.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && this.showTip(i));
        cell.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && this.tipAt === i && this.showTip(-1));
        return cell;
      }),
    );
    this.empty.hidden = v.count > 0;
    this.pageTxt.textContent = v.pageText;
    this.prev.disabled = v.page <= 0;
    this.next.disabled = v.page >= v.pages - 1;
    this.showTip(turned ? -1 : this.tipAt); // đổi trang → ẩn; chỉ đổi số phút → thẻ cập nhật tại chỗ
  }

  /** Thẻ con ở ô [i] (−1 = ẩn): trên ô, ô sát mép trên thì dưới ô; giữ trong khung. */
  private showTip(i: number): void {
    const c = i >= 0 ? this.cells[i] : null;
    const cell = c ? (this.grid.children[i] as HTMLElement | undefined) : undefined;
    this.tipAt = c && cell ? i : -1;
    this.tip.hidden = !c || !cell;
    if (!c || !cell) return;
    this.tipName.textContent = c.big ? `${c.name} ★` : c.name;
    this.tipFill.style.width = `${Math.round(c.grow * 100)}%`;
    this.tipGrow.textContent = c.growText;
    this.tipGrow.hidden = c.big; // đã lớn: dòng tình trạng nói đủ
    this.tipState.textContent = c.state;
    this.tip.classList.toggle('big', c.big);
    const f = this.frame.getBoundingClientRect();
    const r = cell.getBoundingClientRect();
    const tw = this.tip.offsetWidth;
    const th = this.tip.offsetHeight;
    const x = Math.min(Math.max(r.left + r.width / 2 - f.left, tw / 2 + 4), f.width - tw / 2 - 4);
    const above = r.top - f.top - th - 6 >= 0;
    this.tip.style.left = `${x}px`;
    this.tip.style.top = `${above ? r.top - f.top - 6 : r.bottom - f.top + 6}px`;
    this.tip.classList.toggle('below', !above);
  }
}
