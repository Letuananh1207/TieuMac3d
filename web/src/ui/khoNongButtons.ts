/**
 * Hai nút mép phải map Nông trại (thiết kế 2026-11-21.1, mẫu `kho.png`): **Cửa hàng nông trại** (thùng gỗ có gà con) trên,
 * **Kho nông trại** (giỏ tre rỗng) dưới; dưới mỗi hình một dải nhãn kem (chữ code). Hình cắt từ ảnh mẫu (`ui/khoNong/*.webp`).
 * Chỉ dựng ở cảnh có nông trại (`nongTrai.ts`); ẩn khi HUD vườn ẩn / bảng nông trại mở.
 */
import './khoNong.css';
import { CUA_HANG_NONG_TITLE, KHO_NONG_TITLE } from '../zones/khoNong';
import { h } from './chatText';

export class KhoNongButtons {
  private readonly wrap = h('div');

  constructor(on: { shop(): void; kho(): void }) {
    this.wrap.id = 'nongBtns';
    this.wrap.hidden = true;
    for (const [cls, label, go] of [
      ['shop', CUA_HANG_NONG_TITLE, on.shop],
      ['kho', KHO_NONG_TITLE, on.kho],
    ] as const) {
      const b = h('button', `nb ${cls}`);
      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.append(h('i', 'nb-pic'), h('span', 'nb-lbl', label));
      b.addEventListener('click', () => go());
      this.wrap.append(b);
    }
    document.body.append(this.wrap);
  }

  /** Xếp thêm nút khác (Cửa hàng gia viên — V-141) làm hàng cuối cột: Cửa hàng nông trại · Kho nông trại · [el]. */
  dock(el: HTMLElement): void {
    this.wrap.append(el);
  }

  set(shown: boolean): void {
    if (this.wrap.hidden === !shown) return;
    this.wrap.hidden = !shown;
  }
}
