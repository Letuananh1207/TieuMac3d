/**
 * Túi đồ — tab Trang phục (R-TP-3, thiết kế 2026-11-22.28 `TuiTrangPhuc-*`): viên thả xuống "Vị trí: {lọc} {số} ▾" trên lưới (9 mục + số
 * món; mục 0 mờ vẫn chọn được), ô món + huy hiệu ✓ ngọc khi đang mặc, dòng chi tiết **Mặc** (son) / **Cởi** (trắng viền) — món nhập môn đang
 * mặc không có Cởi; lọc **Cả bộ**: mỗi bộ một ô (người mẫu thu nhỏ + "có/tổng"), **Mặc cả bộ**. Chỉ dựng DOM + gọi `wear` (thao tác
 * `outfitAct` qua `sachMauGhep.ts`); luật lọc / ô ở `zones/tuiDo.ts`. DOM bằng createElement.
 */
import './bagOutfit.css';
import { h } from './chatText';
import { monHinh, nguoiMau } from './trangPhucArt';
import { OUTFIT_FILTERS, OUTFIT_TEXT, filterLabel, filterName, outfitCells, outfitCounts, outfitSetCells, type OutfitFilter } from '../zones/tuiDo';
import type { OutfitAct, OutfitSet, OutfitState } from '../zones/trangPhuc';

/** Một ô lưới tab Trang phục (cùng dạng ô túi đồ ở `bagPanel.ts`). */
export interface OutfitSlotView {
  key: string;
  label: string;
  art: () => Element;
  n: null;
  info: () => (string | Node)[];
  /** đang mặc → huy hiệu ✓ ngọc */
  worn?: boolean;
  /** bộ chưa có món nào → ô mờ .5 */
  dim?: boolean;
  /** "có/tổng" góc dưới phải (ô Cả bộ) */
  corner?: string;
}

/** Thao tác mặc / cởi / cả bộ → đồ mới (null = không được). */
export type WearFn = (a: OutfitAct) => void;

function pill(text: string, cls: string, act: () => void): HTMLButtonElement {
  const b = h('button', `bg-read ${cls}`, text);
  b.type = 'button';
  b.addEventListener('click', act);
  return b;
}

/** Dòng chi tiết: tên đậm + dòng phụ, nút bên phải (nếu có). */
function infoLine(title: string, sub: string, btn: HTMLButtonElement | null): (string | Node)[] {
  const tx = h('span', 'bo-tx');
  tx.append(h('b', '', title), h('span', '', sub));
  return btn ? [tx, btn] : [tx];
}

/** Các ô của lọc [f]. */
export function outfitSlots(s: OutfitState, f: OutfitFilter, wear: WearFn, sets?: readonly OutfitSet[]): OutfitSlotView[] {
  if (f === 'set') {
    return outfitSetCells(s, sets).map((c) => ({
      key: `bo-${c.set.id}`,
      label: `${c.info}`,
      art: () => nguoiMau(c.set, 'bo-mini'),
      n: null,
      dim: !c.canWear,
      corner: `${c.co}/${c.tong}`,
      info: () => infoLine(c.info, c.sub, c.canWear ? pill(OUTFIT_TEXT.outfitWearSet, 'bo-mac', () => wear({ act: 'set', bo: c.set.id })) : null),
    }));
  }
  return outfitCells(s, f).map((c) => ({
    key: `phuc-${c.item.id}`,
    label: c.worn ? `${c.item.ten} — đang mặc` : c.item.ten,
    art: () => monHinh(c.item.id, 52),
    n: null,
    worn: c.worn,
    info: () =>
      infoLine(
        c.item.ten,
        c.button === null ? OUTFIT_TEXT.outfitBaseWorn : c.info,
        c.button === 'wear' ? pill(OUTFIT_TEXT.outfitWear, 'bo-mac', () => wear({ act: 'wear', item: c.item.id })) : c.button === 'off' ? pill(OUTFIT_TEXT.outfitTakeOff, 'bo-coi', () => wear({ act: 'off', slot: c.item.slot })) : null,
      ),
  }));
}

/** Huy hiệu tròn ngọc ✓ góc trên phải ô đang mặc. */
export function wornBadge(): HTMLElement {
  const b = h('span', 'bo-worn', '✓');
  b.setAttribute('aria-hidden', 'true');
  return b;
}

/**
 * Viên lọc "Vị trí: {lọc} {số} ▾" + bảng 9 dòng (dòng đang chọn nền son, dòng 0 chữ mờ). [pick] = chọn mục; bảng mở / đóng tự giữ.
 */
export class OutfitFilterBar {
  readonly el = h('div', 'bo-loc');
  private readonly btn = h('button', 'bo-drop');
  private readonly menu = h('div', 'bo-menu');
  private open = false;

  constructor(private readonly pick: (f: OutfitFilter) => void) {
    this.btn.type = 'button';
    this.btn.setAttribute('aria-haspopup', 'listbox');
    this.btn.addEventListener('click', () => this.toggle(!this.open));
    this.menu.setAttribute('role', 'listbox');
    this.menu.hidden = true;
    this.el.append(this.btn, this.menu);
  }

  get isOpen(): boolean {
    return this.open;
  }

  toggle(on: boolean): void {
    this.open = on;
    this.menu.hidden = !on;
    this.btn.setAttribute('aria-expanded', String(on));
  }

  render(s: OutfitState, f: OutfitFilter, sets?: readonly OutfitSet[]): void {
    const n = outfitCounts(s, sets);
    this.btn.replaceChildren(h('span', '', filterLabel(f)), h('small', '', String(n[f])), h('i', 'bo-mui', '▾'));
    this.btn.setAttribute('aria-label', `${filterLabel(f)}, ${n[f]} món`);
    this.menu.replaceChildren(
      ...OUTFIT_FILTERS.map((x) => {
        const it = h('button', `bo-it${x === f ? ' on' : ''}${n[x] === 0 ? ' zero' : ''}`);
        it.type = 'button';
        it.setAttribute('role', 'option');
        it.setAttribute('aria-selected', String(x === f));
        it.append(h('span', '', filterName(x)), h('small', '', String(n[x])));
        it.addEventListener('click', () => {
          this.toggle(false);
          this.pick(x);
        });
        return it;
      }),
    );
  }
}

/** Máy: Enter = nút của dòng chi tiết [info] (Mặc / Cởi / Mặc cả bộ / Xem / Mở) khi [mo]() — nghe ở pha bắt, nuốt phím. */
export function ganEnter(info: HTMLElement, mo: () => boolean): void {
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Enter' || e.repeat || !mo()) return;
      const b = info.querySelector('button');
      if (!b) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      b.click();
    },
    true,
  );
}
