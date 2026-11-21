/**
 * Hai nút mép phải map Nông trại (thiết kế 2026-11-21.1, mẫu `kho.png`): **Cửa hàng nông trại** (thùng gỗ có gà con) trên,
 * **Kho nông trại** (giỏ tre rỗng) dưới; dưới mỗi hình một dải nhãn kem (chữ code). Hình minh hoạ `cua-hang-nong` / `kho-nong` (thiết kế 2026-11-21.2).
 * Chỉ dựng ở cảnh có nông trại (`nongTrai.ts`); ẩn khi HUD vườn ẩn / bảng nông trại mở.
 */
import './khoNong.css';
import { CUA_HANG_NONG_TITLE, KHO_NONG_TITLE } from '../zones/khoNong';
import { h } from './chatText';
import { hinhImg } from './hinh';
import type { HinhId } from './hinh.g';

export class KhoNongButtons {
  private readonly wrap = h('div');

  constructor(on: { shop(): void; kho(): void }) {
    this.wrap.id = 'nongBtns';
    this.wrap.hidden = true;
    for (const [cls, label, go, pic] of [
      ['shop', CUA_HANG_NONG_TITLE, on.shop, 'cua-hang-nong'],
      ['kho', KHO_NONG_TITLE, on.kho, 'kho-nong'],
    ] as const) {
      const b = h('button', `nb ${cls}`);
      b.type = 'button';
      b.setAttribute('aria-label', label);
      const i = h('i', 'nb-pic');
      i.append(hinhImg(pic as HinhId, 64));
      b.append(i, h('span', 'nb-lbl', label));
      b.addEventListener('click', () => go());
      this.wrap.append(b);
    }
    document.body.append(this.wrap);
  }

  set(shown: boolean): void {
    if (this.wrap.hidden === !shown) return;
    this.wrap.hidden = !shown;
  }
}
