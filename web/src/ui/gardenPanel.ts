/**
 * Bảng Vườn rau (thiết kế 2026-11-15.29 `VuonRau-mo-o-*`): tấm đáy kiểu bảng danh mục trang trí (dọc: cao 330, bo trên 20,
 * tay nắm; ngang: cột phải 310) — hộp mở ô (cảnh tối 28 %). Kho nông sản chuyển sang tab Bán của cửa hàng gia viên (V-121,
 * `cuaHangPanel.ts`); chọn hạt ở lưới hạt trên vòng công cụ (2026-11-16.4). Kéo tay nắm xuống / chạm cảnh → đóng. Không giữ
 * luật — chữ + số ở `zones/vuonHud.ts`, thao tác ở `homeGarden.ts`. DOM dựng bằng `createElement`.
 */
import { type UnlockView, UNLOCK_SUB } from '../zones/vuonHud';
import { UNLOCK_PICTURE } from './cropArt';
import { COIN, svgIcon } from './decorIcons';
import { coinIcon } from './wallet';

/** Kéo tay nắm xuống quá ngần này (px) → đóng. */
const SWIPE_CLOSE_PX = 60;

function h<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

function button(cls: string, ...kids: (Node | string)[]): HTMLButtonElement {
  const b = h('button', cls);
  b.type = 'button';
  b.append(...kids);
  return b;
}

const coin = (size: number): SVGElement => svgIcon(COIN, size, '0 0 100 100');

export interface GardenPanelHandlers {
  unlock(): void;
  close(): void;
}

export type PanelKind = 'mo-o';

export class GardenPanel {
  private readonly root = h('section');
  private readonly dim = h('div');
  private kindNow: PanelKind | null = null;

  constructor(private readonly on: GardenPanelHandlers) {
    this.root.id = 'gardenPanel';
    this.root.hidden = true;
    this.root.setAttribute('role', 'dialog');
    this.dim.id = 'gardenDim';
    this.dim.hidden = true;
    this.dim.addEventListener('click', () => on.close());
    document.body.append(this.dim, this.root);
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  get kind(): PanelKind | null {
    return this.kindNow;
  }

  close(): void {
    this.root.hidden = true;
    this.dim.hidden = true;
    this.kindNow = null;
    document.body.classList.remove('garden-panel');
  }

  /** Hộp mở ô (R-VUON-8): hình đất hoang + khoá mở, Đang có / Giá / Còn lại, "Thôi" + "Mở · n" (thiếu → nét đứt). */
  showUnlock(v: UnlockView): void {
    const top = h('div', 'vr-unlockTop');
    const pic = h('span', 'pic');
    pic.append(svgIcon(UNLOCK_PICTURE, 76, '0 0 76 76'));
    const txt = h('div', 'txt');
    txt.append(h('h2', '', v.title), h('p', 'sub', UNLOCK_SUB)); // gardenUnlockTitle, gardenUnlockSub
    top.append(pic, txt);
    const dl = h('dl');
    v.rows.forEach(([k, val], i) => {
      const dd = h('dd');
      if (i !== 1 && val !== '—') dd.append(coin(18));
      dd.append(val);
      dl.append(h('dt', '', k), dd);
    });
    const cancel = button('vr-cancel', 'Thôi'); // gardenCancel
    cancel.addEventListener('click', () => this.on.close());
    const ok = v.short > 0 ? button('vr-big short', v.action) : button('vr-big', coinIcon(20), v.action); // gardenUnlockFor / gardenShort
    if (v.short > 0) ok.setAttribute('aria-disabled', 'true');
    else ok.addEventListener('click', () => this.on.unlock());
    const row = h('div', 'vr-row');
    row.append(cancel, ok);
    this.open('mo-o', [top, dl, row]);
  }

  private open(kind: PanelKind, parts: HTMLElement[]): void {
    const grip = h('div', 'grip');
    grip.setAttribute('aria-hidden', 'true');
    this.swipeToClose(grip);
    this.root.className = `vr-${kind}`;
    this.root.setAttribute('aria-label', 'Mở ô đất');
    this.root.replaceChildren(grip, ...parts);
    this.root.hidden = false;
    this.dim.hidden = false; // hộp mở ô: cảnh tối 28 %
    this.kindNow = kind;
    document.body.classList.add('garden-panel');
  }

  /** Kéo tay nắm xuống → đóng. */
  private swipeToClose(grip: HTMLElement): void {
    let y0: number | null = null;
    grip.addEventListener('pointerdown', (e) => {
      y0 = e.clientY;
      grip.setPointerCapture(e.pointerId);
    });
    grip.addEventListener('pointerup', (e) => {
      if (y0 !== null && e.clientY - y0 > SWIPE_CLOSE_PX) this.on.close();
      y0 = null;
    });
  }
}
