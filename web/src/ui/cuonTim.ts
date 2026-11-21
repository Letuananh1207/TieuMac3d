/**
 * Cuộn giấy nhiệm vụ "nghe rồi tìm" (R-VAT-5 — thiết kế 2026-11-21.3 `huong-c.png`): hai trục gỗ, 3 dòng = nút loa + bóng xám
 * vật + ô dấu (không nghĩa, không chữ). Tìm được → dấu son ✓, bóng thành pinyin + chữ Hán nhỏ. Từ chưa có âm → bóng hiện pinyin
 * mờ thay "?" để vẫn chơi được. Chưa có hình từng từ (phiếu `docs/phieu_thiet_ke/2026-11-21-hinh-tu-vat.md`) → bóng là "?".
 * DOM dựng bằng createElement / textContent.
 */
import './tuVat.css';
import type { LuotTim } from '../zones/tuVat';
import { tuTheoMa } from '../zones/tuVung/tu';
import { h } from './chatText';
import { STROKE, svgIcon } from './decorIcons';
import { ngheButton } from './theTu';
import { ICON_DAT } from './tuVatIcons';

export class CuonTim {
  private readonly root = h('aside');
  private readonly giay = h('div', 'ct-giay');
  private key = '';

  constructor() {
    this.root.id = 'cuonTim';
    this.root.hidden = true;
    this.root.setAttribute('aria-label', 'Nghe rồi tìm');
    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.root.append(h('div', 'ct-truc'), this.giay, h('div', 'ct-truc'));
    document.body.append(this.root);
  }

  /** [luot] `null` = không hiện; [show] = false khi bong bóng ẩn (R-VAT-2). */
  set(luot: LuotTim | null, show: boolean): void {
    this.root.hidden = !luot || !show;
    if (!luot) return;
    const key = `${luot.words.join()}|${luot.found.join()}`;
    if (key === this.key) return;
    this.key = key;
    this.giay.replaceChildren(...luot.words.map((w) => this.row(w, luot.found.includes(w))));
  }

  private row(word: string, found: boolean): HTMLElement {
    const t = tuTheoMa(word);
    const row = h('div', 'ct-dong');
    if (!t) return row;
    const bong = h('div', found ? 'ct-bong' : t.am ? 'ct-bong an' : 'ct-bong goi');
    if (found || !t.am) {
      bong.append(h('b', '', t.pinyin));
      if (found) {
        const han = h('span', 'han', t.han);
        han.lang = 'zh';
        bong.append(han);
      }
    } else bong.textContent = '?';
    const dau = h('span', found ? 'ct-dau co' : 'ct-dau');
    if (found) dau.append(svgIcon(ICON_DAT, 24, undefined, { ...STROKE, 'stroke-width': '3.4' }));
    dau.setAttribute('aria-label', found ? 'Đã tìm' : 'Chưa tìm');
    row.append(ngheButton(t, 20), bong, dau);
    return row;
  }
}
