/**
 * Cuộn giấy nhiệm vụ "nghe rồi tìm" (R-VAT-5 — thiết kế 2026-11-21.3 `huong-c.png`): hai trục gỗ, 3 dòng = nút loa + bóng xám
 * vật + ô dấu (không nghĩa, không chữ). Bóng = hình của từ tô xám (hình Gemini `hinhTu` 2026-11-21.5 → ảnh chụp chính vật V-153; chưa có → "?"). Tìm được → dấu
 * son ✓, ảnh hiện màu + pinyin + chữ Hán nhỏ. Từ chưa có âm → bóng hiện pinyin mờ thay "?" để vẫn chơi được.
 * DOM dựng bằng createElement / textContent.
 */
import './tuVat.css';
import type { LuotTim } from '../zones/tuVat';
import { tuTheoMa } from '../zones/tuVung/tu';
import { h } from './chatText';
import { STROKE, svgIcon } from './decorIcons';
import { hinhVat } from './soTuPanel';
import { ngheButton } from './theTu';
import { ICON_DAT } from './tuVatIcons';

export class CuonTim {
  private readonly root = h('aside');
  private readonly giay = h('div', 'ct-giay');
  private key = '';
  private anh: (word: string) => string | null = () => null;

  constructor() {
    this.root.id = 'cuonTim';
    this.root.hidden = true;
    this.root.setAttribute('aria-label', 'Nghe rồi tìm');
    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.root.append(h('div', 'ct-truc'), this.giay, h('div', 'ct-truc'));
    document.body.append(this.root);
  }

  /** [luot] `null` = không hiện; [show] = false khi bong bóng ẩn (R-VAT-2); [anh] = ảnh vật theo mã từ. */
  set(luot: LuotTim | null, show: boolean, anh: (word: string) => string | null = () => null): void {
    this.root.hidden = !luot || !show;
    if (!luot) return;
    this.anh = anh;
    const key = `${luot.words.join()}|${luot.found.join()}|${luot.words.map((w) => +!!anh(w)).join('')}`;
    if (key === this.key) return;
    this.key = key;
    this.giay.replaceChildren(...luot.words.map((w) => this.row(w, luot.found.includes(w))));
  }

  private row(word: string, found: boolean): HTMLElement {
    const t = tuTheoMa(word);
    const row = h('div', 'ct-dong');
    if (!t) return row;
    const url = this.anh(word);
    const bong = h('div', found ? 'ct-bong' : t.am ? 'ct-bong an' : 'ct-bong goi');
    if (url) {
      bong.classList.add('co-hinh');
      bong.append(hinhVat(url, found ? 'ct-hinh' : 'ct-hinh xam'));
    }
    if (found || !t.am) {
      const chu = h('span', 'ct-chu');
      chu.append(h('b', '', t.pinyin));
      if (found) {
        const han = h('span', 'han', t.han);
        han.lang = 'zh';
        chu.append(han);
      }
      bong.append(chu);
    } else if (!url) bong.textContent = '?';
    const dau = h('span', found ? 'ct-dau co' : 'ct-dau');
    if (found) dau.append(svgIcon(ICON_DAT, 24, undefined, { ...STROKE, 'stroke-width': '3.4' }));
    dau.setAttribute('aria-label', found ? 'Đã tìm' : 'Chưa tìm');
    row.append(ngheButton(t, 20), bong, dau);
    return row;
  }
}
