/**
 * Ô nhập tên đệ tử (thiết kế 2026-12-12.9, R-NV-6): ô giấy 9 lát `nhan.png` + đếm "n/12", vòng ngọc khi gõ / viền son khi lỗi, dòng nhắc
 * "Đặt biệt danh…" ↔ dải lỗi giấy (một câu một lúc), nút "Gợi ý tên" (xúc xắc). Dùng ở bước Đặt tên (`chonDeTuTen.ts`) và hộp Đổi tên
 * ở Sổ (`doiTen.ts`). Mảnh đặt theo khung artboard của nơi dùng. Luật tên thuần ở `zones/tenNhanVat.ts`.
 */
import { CAU_LOI_TEN, catTen, goiYTen, kiemTen, loiKhiGo, TEN_GOI_Y, TEN_MAX, type LoiTen } from '../zones/tenNhanVat';
import type { BoCucO } from './datTenBoCuc';
import type { Rect } from './chonDeTuBoCuc';
import { anh, chu, CHAM_THAN, dat, datNut, svg, tao, taoNut, XUC_XAC, type NutAnh } from './chonDeTuDom';
import './datTen.css';

/** Chuỗi `datTen*` (design/l10n/vi.arb). */
export const CHU_TEN = {
  hoi: 'Con tên là gì?',
  tieuDe: 'Đặt tên đệ tử',
  goChu: 'Nhập biệt danh…',
  goiY: 'Gợi ý tên',
  xong: 'Xong',
  nhac: 'Đặt biệt danh, đừng dùng họ tên thật.',
  xacNhanNu: (ten: string): string => `Đệ tử nữ · ${ten}?`,
  xacNhanNam: (ten: string): string => `Đệ tử nam · ${ten}?`,
  gioiKhongDoi: 'Giới tính không đổi được.',
  doiDuoc: 'Tên đổi được trong Sổ.',
  xacNhanCu: (ten: string): string => `Tên con là ${ten}?`,
  trenDau: 'Tên hiện trên đầu đệ tử.',
  nhanVatNu: 'Đệ tử nữ',
  nhanVatNam: 'Đệ tử nam',
} as const;

export interface OTenHooks {
  /** chữ / lỗi đổi (nút "Xong" / "Lưu tên" sáng / mờ) */
  doi(): void;
  /** Enter trên bàn phím = "Xong" */
  xong(): void;
  /** vừa điền tên gợi ý (đệ tử nhún) */
  goiY?(): void;
  /** ô vừa vào / ra trạng thái gõ (bàn phím ảo mở / đóng) */
  go?(): void;
}

export class OTen {
  readonly vong: HTMLDivElement;
  readonly hop: HTMLDivElement;
  readonly input: HTMLInputElement;
  private readonly dem: HTMLDivElement;
  private readonly nhac: HTMLDivElement;
  private readonly loi: HTMLDivElement;
  private readonly loiChu: HTMLSpanElement;
  readonly goiY: NutAnh;
  private readonly xuc: SVGSVGElement;
  private bao: LoiTen | null = null;

  constructor(parent: HTMLElement, private readonly hooks: OTenHooks) {
    this.vong = tao('div', 'dt-vong', parent);
    this.vong.setAttribute('aria-hidden', 'true');
    this.hop = tao('div', 'dt-o', parent);
    this.hop.style.borderImageSource = `url("${anh('nhan.png')}")`;
    const hang = tao('label', 'dt-o-hang', this.hop);
    this.input = tao('input', 'dt-o-nhap', hang);
    const i = this.input;
    i.type = 'text';
    i.placeholder = CHU_TEN.goChu;
    i.autocomplete = 'off';
    i.spellcheck = false;
    i.setAttribute('autocapitalize', 'words');
    i.setAttribute('autocorrect', 'off');
    i.enterKeyHint = 'done';
    i.setAttribute('aria-label', 'Tên đệ tử');
    this.dem = tao('div', 'dt-o-dem', hang);
    this.nhac = chu(CHU_TEN.nhac, 'dt-nhac', parent);
    this.loi = tao('div', 'dt-loi', parent);
    this.loi.style.borderImageSource = `url("${anh('nhan.png')}")`;
    this.loi.setAttribute('role', 'alert');
    this.loi.append(svg(13, '0 0 14 14', CHAM_THAN));
    this.loiChu = tao('span', '', this.loi);
    this.goiY = taoNut('cdt-nut-da dt-goi-y', parent, () => this.dienGoiY());
    this.goiY.nen.src = anh('nut-mo.png');
    this.xuc = svg(17, '0 0 20 20', XUC_XAC, 'dt-xuc');
    this.goiY.chu.append(this.xuc, CHU_TEN.goiY);

    i.addEventListener('input', (e) => {
      if (!(e as InputEvent).isComposing) this.chuan();
      else this.ve();
    });
    i.addEventListener('compositionend', () => this.chuan());
    i.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault();
        this.hooks.xong();
      }
    });
    i.addEventListener('focus', () => (this.ve(), this.hooks.go?.()));
    i.addEventListener('blur', () => (this.ve(), this.hooks.go?.()));
    this.ve();
  }

  /** Chữ đang có trong ô (chưa chuẩn hoá). */
  get gia(): string {
    return this.input.value;
  }

  get dangGo(): boolean {
    return document.activeElement === this.input;
  }

  /** Lỗi đang báo dưới ô. */
  get loiHien(): LoiTen | null {
    return this.bao;
  }

  /** Tên trong ô hợp lệ (nút "Xong" sáng). */
  get hopLe(): boolean {
    return !this.bao && kiemTen(this.gia).loi === null;
  }

  /** Điền chữ [s] (giữ chữ khi quay lại, tên cũ…), bỏ lỗi. */
  datGia(s: string): void {
    this.input.value = catTen(s).chu;
    this.bao = null;
    this.ve();
  }

  /** Báo lỗi [l] (bấm "Xong" với tên ngắn / xấu — R-NV-6). */
  baoLoi(l: LoiTen | null): void {
    this.bao = l;
    this.ve();
    this.hooks.doi();
  }

  datBoCuc(o: BoCucO, nhac: { r: Rect; co: number; trai: boolean }, loi: { r: Rect; vien: readonly [number, number]; co: number }, goiY: { nut: Rect; chu: Rect; co: number }): void {
    const vien = 3;
    dat(this.vong, { x: o.o.x - vien, y: o.o.y - vien, w: o.o.w + 2 * vien, h: o.o.h + 2 * vien });
    this.vong.style.borderRadius = `${0.32 * (o.o.h + 2 * vien)}px`;
    dat(this.hop, o.o);
    this.hop.style.borderWidth = `${o.vien[0]}px ${o.vien[1]}px`;
    this.hop.style.borderImageWidth = `${o.vien[0]}px ${o.vien[1]}px`;
    this.input.style.fontSize = `${o.co}px`;
    this.dem.style.fontSize = `${o.coDem}px`;
    dat(this.nhac, nhac.r);
    this.nhac.style.fontSize = `${nhac.co}px`;
    this.nhac.classList.toggle('dt-nhac-trai', nhac.trai);
    dat(this.loi, loi.r);
    this.loi.style.borderWidth = `${loi.vien[0]}px ${loi.vien[1]}px`;
    this.loi.style.borderImageWidth = `${loi.vien[0]}px ${loi.vien[1]}px`;
    this.loi.style.fontSize = `${loi.co}px`;
    datNut(this.goiY, goiY, goiY.co);
  }

  /** Cắt chữ thứ 13, NFC, tính lỗi khi gõ (ký tự → dài; ngắn / xấu đợi "Xong"). */
  private chuan(): void {
    const c = catTen(this.input.value);
    if (c.chu !== this.input.value) this.input.value = c.chu;
    this.bao = loiKhiGo(c.chu, c.cat);
    this.ve();
    this.hooks.doi();
  }

  /** "Gợi ý tên": thay chữ đang có bằng một tên an toàn ngẫu nhiên (khác tên đang có), xúc xắc lắc. */
  private dienGoiY(): void {
    const cu = this.input.value;
    let t = goiYTen(Math.floor(Math.random() * TEN_GOI_Y.length));
    for (let n = 0; t === cu && n < 4; n++) t = goiYTen(Math.floor(Math.random() * TEN_GOI_Y.length));
    this.datGia(t);
    this.xuc.classList.remove('dt-lac');
    void this.xuc.getBoundingClientRect();
    this.xuc.classList.add('dt-lac');
    this.hooks.doi();
    this.hooks.goiY?.();
  }

  private ve(): void {
    const n = [...this.input.value].length;
    this.dem.textContent = `${Math.min(n, TEN_MAX)}/${TEN_MAX}`;
    const bao = this.bao;
    this.dem.classList.toggle('dt-son', bao === 'dai');
    this.vong.classList.toggle('dt-vong-loi', !!bao);
    this.vong.hidden = !bao && !this.dangGo;
    this.nhac.hidden = !!bao;
    this.loi.hidden = !bao;
    this.loiChu.textContent = bao ? CAU_LOI_TEN[bao] : '';
    this.input.setAttribute('aria-invalid', String(!!bao));
  }
}
