/**
 * Thẻ từ (R-VAT-3, R-VAT-4 — thiết kế 2026-11-21.3 `huong-a.png`): giấy kem viền gỗ góc dưới phải (dọc: giữa, trên thanh) — hình
 * vật = hình Gemini của từ (`hinhTu`, 2026-11-21.5) → thiếu thì ảnh chụp nhỏ chính vật (V-153, `anhVat.ts`) → không có thì bỏ, pinyin là chính, **pinyin to**, chữ Hán nhỏ, nghĩa tiếng Việt, nút nghe tròn, thanh **micro Nói theo**
 * (thu 3 giây → nghe mình → nghe mẫu → "Giống rồi" / "Chưa giống"; không thu được → cách cũ R-TU-3), nút "Sổ từ". Đóng: nút ×,
 * chạm cảnh, quay lại (nơi ghép gọi `close`). Bản thu bỏ khi đóng. Nói theo dùng chung `ui/noiTheo.ts` với trang từ Sổ từ. Bản máy
 * tính (R-DIEU-9): ô phím nhỏ trên nút — Space nghe, R Nói theo, 1 / 2 tự chấm, S Sổ từ, Esc / F đóng (`key`). DOM dựng bằng
 * createElement / textContent.
 */
import './tuVat.css';
import { phimThe } from '../zones/phimTu';
import { nhanNut } from '../zones/phimNut';
import { CAP_QUANH_TA, tenCap, type Tu } from '../zones/tuVung/tu';
import { amCuaTu, amDangPhat, phatTu } from './amTu';
import { h } from './chatText';
import { STROKE, svgIcon } from './decorIcons';
import { ICON_CLOSE } from './toolbarIcons';
import { NoiTheo, phimNho } from './noiTheo';
import { ICON_LOA_GACH, ICON_LOA_NUT } from './tuVatIcons';

/**
 * Nút loa 3 trạng thái (thiết kế 2026-12-02.3 `NutLoa-trang-thai`, R-AM-5): **Chờ** (kem, viền da) · **Đang phát** (`.dang` — viền đậm +
 * vòng son chạy; `amTu.ts` bật / tắt theo âm đang phát) · **Không có âm** (`.im` — mờ, loa gạch, không chạm, đọc màn hình "Chưa có
 * âm"). [src] = âm của nút (`null` = chưa có âm); [size] = cỡ biểu tượng (46 % cỡ nút).
 */
export function nutLoa(b: HTMLButtonElement, src: string | null, size: number, nhan: string): HTMLButtonElement {
  b.type = 'button';
  b.classList.add('tv-nghe');
  b.classList.toggle('im', !src);
  b.disabled = !src;
  b.setAttribute('aria-label', src ? nhan : 'Chưa có âm');
  if (src) b.dataset.am = src;
  b.classList.toggle('dang', !!src && amDangPhat() === src);
  b.append(svgIcon(src ? ICON_LOA_NUT : ICON_LOA_GACH, size));
  return b;
}

/** Nút nghe từ tròn (thẻ từ, trang từ Sổ từ dùng chung); [phim] = ô phím nhỏ bản máy tính (R-DIEU-9). */
export function ngheButton(t: Tu, size = 26, phim?: string): HTMLButtonElement {
  const b = nutLoa(h('button'), amCuaTu(t), size, `Nghe ${t.pinyin}`);
  if (phim) b.append(phimNho(phim));
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    phatTu(t);
  });
  return b;
}

/**
 * Nhãn cấp của từ ("HSK 1", "HSK 2", …, "Quanh ta" — R-VAT-6) — cấp lấy từ `Tu.cap` (nguồn sổ), không gõ tay; chữ không có chữ
 * Hán (R-HUD-4).
 */
export function nhanCap(t: Tu, cls = 'tv-cap'): HTMLSpanElement {
  const ten = tenCap(t.cap);
  const n = h('span', `${cls} cap-${t.cap}`, ten);
  n.setAttribute('aria-label', t.cap === CAP_QUANH_TA ? 'Từ quanh ta' : `Cấp ${ten}`);
  return n;
}

export interface TheTuHooks {
  /** "Giống rồi" → sao ở Sổ từ (R-VAT-4) */
  said(t: Tu): void;
  openSoTu(): void;
  closed(): void;
}

export class TheTu {
  private readonly root = h('section');
  private readonly hinh = h('img', 'tt-hinh');
  private readonly py = h('b');
  private readonly han = h('span', 'han');
  private readonly nghia = h('div', 'tt-nghia');
  private readonly ngheHost = h('span');
  private cap: HTMLElement = h('span');
  private readonly noiTheo: NoiTheo;
  private tu: Tu | null = null;

  constructor(private readonly hooks: TheTuHooks) {
    this.noiTheo = new NoiTheo((t) => hooks.said(t));
    this.root.id = 'theTu';
    this.root.hidden = true;
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', 'Thẻ từ');
    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    const dong = h('button', 'tt-dong');
    dong.type = 'button';
    dong.setAttribute('aria-label', 'Đóng thẻ từ');
    dong.append(svgIcon(ICON_CLOSE, 16, undefined, { ...STROKE, 'stroke-width': '3.4' }), phimNho(nhanNut('dong')));
    dong.addEventListener('click', () => this.close());
    const tren = h('div', 'tt-tren');
    const tu = h('div', 'tt-tu');
    this.han.lang = 'zh';
    tu.append(this.py, this.han);
    this.hinh.alt = '';
    this.hinh.hidden = true;
    tren.append(this.hinh, tu, this.ngheHost);
    const so = h('button', 'tt-so', 'Sổ từ');
    so.type = 'button';
    so.append(phimNho(nhanNut('soTu')));
    so.addEventListener('click', () => this.moSo());
    this.root.append(dong, this.cap, tren, this.nghia, this.noiTheo.el, so);
    document.body.append(this.root);
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  /** Từ đang mở. */
  get word(): string | null {
    return this.isOpen ? (this.tu?.id ?? null) : null;
  }

  /** Ảnh vật của từ đang mở (ảnh vừa chụp xong khi thẻ đang mở → hiện luôn); `null` = không hình. */
  setAnh(word: string, url: string | null): void {
    if (this.tu?.id !== word) return;
    this.hinh.hidden = !url;
    if (url) this.hinh.src = url;
    else this.hinh.removeAttribute('src');
  }

  /** Thẻ mở từ Sổ từ (nổi trên Sổ từ, không gắn vật trong cảnh — R-VAT-6). */
  get trenSo(): boolean {
    return this.isOpen && this.root.classList.contains('tren-so');
  }

  /** Mở thẻ từ [t] ([star] = đã nói được, [anh] = ảnh vật) và phát âm (R-VAT-3); [trenSo] = mở từ ô Sổ từ (R-VAT-6). */
  open(t: Tu, star: boolean, anh: string | null = null, trenSo = false): void {
    this.root.classList.toggle('tren-so', trenSo);
    this.tu = t;
    this.py.textContent = t.pinyin;
    this.py.style.setProperty('--n', String(Math.max(1, [...t.pinyin].length)));
    this.han.textContent = t.han;
    this.setAnh(t.id, anh);
    this.nghia.textContent = t.meaning;
    this.cap.replaceWith((this.cap = nhanCap(t, 'tv-cap tt-cap')));
    this.ngheHost.replaceChildren(ngheButton(t, 26, nhanNut('ngheLai')));
    this.noiTheo.datTu(t, star);
    this.root.hidden = false;
    phatTu(t);
  }

  close(): void {
    if (!this.isOpen) return;
    this.noiTheo.dung();
    this.root.hidden = true;
    this.hooks.closed();
  }

  /**
   * Phím khi thẻ đang mở (bản máy tính — R-DIEU-9; [key] chữ thường): Space nghe lại, R Nói theo, 1 / 2 tự chấm, S Sổ từ, Esc / F
   * đóng; phím đi / hành động của nhân vật bị nuốt. `true` = đã dùng phím.
   */
  key(key: string): boolean {
    const a = this.isOpen ? phimThe(key) : null;
    if (!a) return false;
    const t = this.tu;
    if (a === 'nghe' && t) phatTu(t);
    else if (a === 'noi') this.noiTheo.bam();
    else if (a === 'giong' || a === 'chua') this.noiTheo.chamPhim(a === 'giong');
    else if (a === 'so') this.moSo();
    else if (a === 'dong') this.close();
    return true;
  }

  private moSo(): void {
    this.close();
    this.hooks.openSoTu();
  }
}
