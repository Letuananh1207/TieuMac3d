/**
 * Sổ nhiệm vụ làm lại (R-NHIEM-8/9/11; thiết kế 2026-12-03.3 — `design/source/SoNhiemVu-*.dc.html`): **khung sổ Lớp học** (gỗ đệm,
 * giấy, dải son, nút đóng son — `bag.css`; dọc: khung bảng chung R-HUD-5 qua `bangFit`; ngang: khổ thiết kế 1180 × 572 qua
 * `bangFitKho` — ngoại lệ R-HUD-5) **không cột tab**, một màn đọc từ trên xuống:
 * dòng trên (mục tiêu · danh hiệu đang đeo · Thành tích) → thẻ Việc bây giờ (các bước mở trong thẻ) → việc phụ "Bạn đang ở đây" /
 * "Nơi khác" → "Chương khác". Ngang / máy: hai trang khác vai (trái dòng trên + thẻ; phải việc phụ hoặc các bước). Trang Thành tích
 * (Danh hiệu + Đã xong) riêng, "‹ Nhiệm vụ" quay lại. Esc / chạm nền / × đóng; L mở / đóng. Khối dựng ở `nhiemVuSoTrang.ts`, `nhiemVuThanhTich.ts`.
 */
import './bag.css';
import './tuVat.css';
import './nhiemVuSo.css';
import { bangFit, bangFitKho } from './bang';
import type { Chuong } from '../zones/nhiemVu/kieu';
import { chuongChinh, type ViecTd } from '../zones/nhiemVu/xem';
import { nhanNut } from '../zones/phimNut';
import { h } from './chatText';
import { STROKE, svgIcon } from './decorIcons';
import { phimNho } from './phimNho';
import { ICON_CLOSE } from './toolbarIcons';
import { dongTren, khoiDat, mucChuongKhac, mucPhu, theBayGio, trangCacBuoc, type SoData } from './nhiemVuSoTrang';
import { hangQuay, mucDanhHieu, mucDaXong } from './nhiemVuThanhTich';
import { DoiTen } from './doiTen';
import type { KetQuaTen } from '../zones/tenNhanVat';

export type { SoData } from './nhiemVuSoTrang';

export interface SoHooks {
  data(): SoData;
  /** chỉ đường (mũi tên) tới việc [v]; `null` = tắt */
  chiDuong(v: ViecTd | null): void;
  /** "Nâng mục tiêu" ở khối Đạt mục tiêu = chỉ đường tới Mặc Ông */
  nangMucTieu(): void;
  deo(c: Chuong): Promise<void>;
  /** vừa mở trang Thành tích (hết chấm son danh hiệu mới) */
  xemThanhTich(): void;
  /** sổ vừa mở / đóng (nhân vật đứng / đi lại) */
  doi(open: boolean): void;
  /** mở bảng điểm viện (sổ đóng trước) */
  diemVien(): void;
  /** lưu tên mới (hộp Đổi tên ở trang Thành tích — R-NV-8): Flutter `setName` / ví thử; ok → nhãn tên đã đổi */
  luuTen(ten: string): Promise<KetQuaTen>;
}

/** Hai trang khi màn ngang (cả máy tính — khổ riêng 1180 × 572, ngoại lệ R-HUD-5); dọc → một trang, khung bảng chung. */
const ngang = (): boolean => matchMedia('(orientation: landscape)').matches;

export class NhiemVuSo {
  private readonly dim = h('div');
  private readonly root = h('section');
  private readonly paper = h('div', 'bg-paper nvs-paper');
  private readonly dai = h('div', 'st-dai nvs-dai', 'Nhiệm vụ');
  private readonly shut = h('button', 'bg-close');
  private trang: 'chinh' | 'thanh-tich' = 'chinh';
  /** các bước của thẻ Việc bây giờ đang mở */
  private moBuoc = false;
  /** việc phụ đang mở tại chỗ */
  private moPhu: string | null = null;
  private moKhac = false;
  private xemThem = false;
  private chonDh: Chuong | null = null;
  /** "Để sau" ở khối Đạt mục tiêu → thu khối */
  private boDat = false;
  private readonly doiTen: DoiTen;

  constructor(private readonly hooks: SoHooks) {
    this.doiTen = new DoiTen((t) => this.hooks.luuTen(t));
    this.dim.id = 'nhiemVuDim';
    this.dim.hidden = true;
    this.dim.addEventListener('pointerdown', () => this.dong());
    this.root.id = 'nhiemVuPanel';
    this.root.hidden = true;
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', 'Nhiệm vụ');
    const book = h('div', 'bg-book');
    const shut = this.shut;
    shut.type = 'button';
    shut.setAttribute('aria-label', 'Đóng sổ nhiệm vụ');
    shut.append(svgIcon(ICON_CLOSE, 22, undefined, { ...STROKE, 'stroke-width': '3.4' }), phimNho(nhanNut('dong')));
    shut.addEventListener('click', () => this.dong());
    book.append(this.paper, this.dai, shut);
    this.root.append(book);
    document.body.append(this.dim, this.root);
    window.addEventListener('resize', () => this.isOpen && this.ve());
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  /** Mở ở màn chính (thẻ Việc bây giờ đầu sổ). */
  mo(): void {
    this.trang = 'chinh';
    this.moBuoc = false;
    this.moPhu = null;
    this.moKhac = false;
    this.chonDh = null;
    this.root.hidden = false;
    this.dim.hidden = false;
    document.body.classList.add('nv-so-open');
    this.ve();
    this.hooks.doi(true);
  }

  dong(): void {
    if (!this.isOpen) return;
    this.doiTen.dong();
    this.root.hidden = true;
    this.dim.hidden = true;
    document.body.classList.remove('nv-so-open');
    this.hooks.doi(false);
  }

  /** Mở / đóng (phím L). */
  toggle(): void {
    if (this.isOpen) this.dong();
    else this.mo();
  }

  /** Nút quay lại của máy: trang Thành tích → màn chính; màn chính → đóng. */
  back(): boolean {
    if (!this.isOpen) return false;
    if (this.doiTen.isOpen) this.doiTen.dong();
    else if (this.trang === 'thanh-tich') this.veTrang('chinh');
    else this.dong();
    return true;
  }

  /** Phím khi mở: Esc / L đóng; mở → nuốt mọi phím (nhân vật đứng yên). */
  key(key: string): boolean {
    if (!this.isOpen || !key) return this.isOpen;
    const k = key.toLowerCase();
    if (this.doiTen.isOpen) {
      if (k === 'escape') this.doiTen.dong();
      return true;
    }
    if (k === 'escape' || k === 'l') this.dong();
    return true;
  }

  /** Dữ liệu đổi khi đang mở → vẽ lại. */
  lamMoi(): void {
    if (this.isOpen) this.ve();
  }

  private veTrang(t: 'chinh' | 'thanh-tich'): void {
    this.trang = t;
    this.chonDh = null;
    this.xemThem = false;
    if (t === 'thanh-tich') this.hooks.xemThanhTich();
    this.ve();
  }

  private ve(): void {
    const d = this.hooks.data();
    const hai = ngang();
    this.root.className = hai ? 'hai' : '';
    this.dai.textContent = this.trang === 'thanh-tich' ? 'Thành tích' : 'Nhiệm vụ';
    const trai = h('div', 'nvs-trang');
    const phai = h('div', 'nvs-trang');
    if (this.trang === 'thanh-tich') this.veThanhTich(d, trai, hai ? phai : trai);
    else this.veChinh(d, trai, hai ? phai : trai, hai);
    const box = h('div', 'nvs-trangs');
    box.append(trai);
    if (hai) box.append(h('div', 'nvs-gay'), phai);
    // giữ chỗ cuộn khi vẽ lại (chạm dòng mở tại chỗ)
    const cu = [...this.paper.querySelectorAll<HTMLElement>('.nvs-trang')].map((e) => e.scrollTop);
    this.paper.replaceChildren(box);
    [trai, phai].forEach((e, i) => (e.scrollTop = cu[i] ?? 0));
    // ngang: ngoại lệ R-HUD-5 — khổ thiết kế (nhiemVuSo.css `.hai`), to nhất trong vùng an toàn, nút đóng không bị cắt
    if (hai) bangFitKho(this.root, [this.shut, this.dai]);
    else bangFit(this.root);
  }

  private veChinh(d: SoData, trai: HTMLElement, phai: HTMLElement, hai: boolean): void {
    trai.append(
      dongTren(
        d,
        () => this.veTrang('thanh-tich'),
        () => {
          this.dong();
          this.hooks.diemVien();
        },
      ),
    );
    const chinh = chuongChinh(d.t);
    if (d.t.dat) {
      trai.append(
        ...khoiDat(d, {
          gon: this.boDat,
          nang: () => {
            this.hooks.nangMucTieu();
            this.dong();
          },
          deSau: () => ((this.boDat = true), this.ve()),
        }),
      );
    } else if (chinh) {
      trai.append(
        theBayGio(chinh, d, {
          chi: (v) => this.chi(v),
          buoc: () => ((this.moBuoc = !this.moBuoc), this.ve()),
          moBuoc: this.moBuoc,
          ngang: hai,
        }),
      );
    }
    if (hai && this.moBuoc && chinh && !d.t.dat) {
      phai.classList.add('cac-buoc');
      phai.append(...trangCacBuoc(chinh, d));
      return;
    }
    phai.append(
      ...mucPhu(d, {
        mo: this.moPhu,
        chon: (v) => ((this.moPhu = this.moPhu === v.id ? null : v.id), this.ve()),
        chi: (v) => this.chi(v),
      }),
    );
    const khac = mucChuongKhac(d.t, chinh, this.moKhac, () => ((this.moKhac = !this.moKhac), this.ve()));
    if (khac) phai.append(khac);
  }

  private veThanhTich(d: SoData, trai: HTMLElement, phai: HTMLElement): void {
    trai.append(
      hangQuay(
        () => this.veTrang('chinh'),
        d.ten,
        () => this.doiTen.mo(d.ten, () => this.ve()),
      ),
      ...mucDanhHieu(d, this.chonDh, {
        chon: (c) => ((this.chonDh = c), this.ve()),
        deo: (c) => void this.hooks.deo(c).then(() => ((this.chonDh = null), this.ve())),
      }),
    );
    phai.append(...mucDaXong(d, this.xemThem, () => ((this.xemThem = true), this.ve())));
  }

  /** Chỉ đường một việc một lúc (R-NHIEM-9). */
  private chi(v: ViecTd | null): void {
    this.hooks.chiDuong(v);
    this.ve();
  }
}
