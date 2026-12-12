/**
 * Hộp **Đổi tên** đệ tử ở Sổ nhiệm vụ › Thành tích (thiết kế 2026-12-12.9 `DatTen-so-sua-ngang`, R-NV-8): màn tối + khung `the.png` giữa
 * màn, biển "Đổi tên", "Tên mới của con là gì?", ô nhập (`oTen.ts` — cùng đếm / lỗi / Gợi ý), "Tên cũ: {tên}", "Thôi" · "Lưu tên" (mờ khi
 * chưa hợp lệ hoặc trùng tên cũ). Lưu → đổi ngay, không hỏi lại. Dọc: cùng hộp giữa màn. Bàn phím mở → phần trên hộp (tới "Gợi ý tên")
 * vừa vùng nhìn thấy; Enter = "Lưu tên".
 */
import { chuanHoaTen, loiKhiXong, type KetQuaTen } from '../zones/tenNhanVat';
import { bien, khop, type Rect } from './chonDeTuBoCuc';
import { anh, chu, dat, datNut, hinh, nutSang, tao, taoNut, type NutAnh } from './chonDeTuDom';
import { banPhimMo, catVungThay } from './datTenBoCuc';
import { OTen } from './oTen';
import './datTen.css';

/** Chuỗi `doiTen*` (design/l10n/vi.arb). */
const CHU = {
  tieuDe: 'Đổi tên',
  hoi: 'Tên mới của con là gì?',
  cu: (ten: string): string => `Tên cũ: ${ten}`,
  luu: 'Lưu tên',
  thoi: 'Thôi',
} as const;

/** Khung hộp (px; gốc = góc trên trái biển / khung, từ artboard ngang: hộp 270 × 345 tại (287; 30), biển từ y −2). */
const W = 270;
const H = 377;
/** phần trên hộp (tới hết "Gợi ý tên") — giữ thấy khi bàn phím mở */
const H_GO = 232;
const r = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });
const nutTrai = (x: number, y: number, w: number): { nut: Rect; chu: Rect } => ({ nut: r(x, y, w, w / 3.08), chu: r(x, y - (0.03 * w) / 3.08, w, w / 3.08) });

export class DoiTen {
  private readonly root = tao('div', 'dt-man');
  private readonly an = tao('div', 'cdt-an-toan', this.root);
  private readonly toi = tao('div', 'cdt-toi', this.root);
  private readonly san = tao('div', 'cdt-san', this.root);
  private readonly o: OTen;
  private readonly cu: HTMLDivElement;
  private readonly thoi: NutAnh;
  private readonly luuNut: NutAnh;
  private tenCu = '';
  private dangLuu = false;
  private caoDu = 0;
  private xong: ((ten: string) => void) | null = null;
  private readonly onResize = (): void => this.khop();

  constructor(private readonly luu: (ten: string) => Promise<KetQuaTen>) {
    this.root.hidden = true;
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-modal', 'true');
    this.root.setAttribute('aria-label', 'Đổi tên đệ tử');
    const s = this.san;
    dat(hinh('the.png', '', s), r(0, 32, 270, 345));
    const b = bien(135, 0, 216);
    dat(hinh('tieu-de.png', '', s), b.bien);
    const bc = chu(CHU.tieuDe, 'cdt-bien-chu', s);
    dat(bc, b.chu);
    bc.style.fontSize = '19px';
    const hoi = chu(CHU.hoi, 'dt-hoi', s);
    dat(hoi, r(0, 80, 270, 22));
    hoi.style.fontSize = '12px';
    this.o = new OTen(s, { doi: () => this.ve(), xong: () => void this.bamLuu(), go: () => this.khop() });
    this.o.datBoCuc(
      { o: r(25, 108, 220, 46), vien: [12.4, 16.8], co: 15.5, coDem: 10.5 },
      { r: r(25, 158, 220, 20), co: 10.5, trai: false },
      { r: r(25, 157, 220, 24), vien: [7.2, 9.8], co: 10.5 },
      { ...nutTrai(69, 184, 132), co: 12.5 },
    );
    this.cu = chu('', 'dt-cu', s);
    dat(this.cu, r(25, 242, 220, 20));
    this.cu.style.fontSize = '11px';
    this.thoi = taoNut('cdt-nut-da', s, () => this.dong());
    this.thoi.nen.src = anh('nut-mo.png');
    this.thoi.chu.textContent = CHU.thoi;
    datNut(this.thoi, nutTrai(26, 286, 102), 13);
    this.luuNut = taoNut('', s, () => void this.bamLuu());
    this.luuNut.chu.textContent = CHU.luu;
    datNut(this.luuNut, nutTrai(142, 286, 102), 13.5);
    for (const n of [this.o.goiY, this.luuNut]) n.nut.addEventListener('pointerdown', (e) => e.preventDefault()); // giữ bàn phím
    this.toi.addEventListener('pointerdown', () => this.dong());
    this.root.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        this.dong();
      }
    });
    document.body.append(this.root);
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  /** Mở với tên đang dùng [tenCu]; lưu được → [xong](tên mới). Ô trống (chữ mờ "Nhập biệt danh…"). */
  mo(tenCu: string, xong: (ten: string) => void): void {
    this.tenCu = tenCu;
    this.xong = xong;
    this.cu.textContent = CHU.cu(tenCu);
    this.o.datGia('');
    this.root.hidden = false;
    this.caoDu = 0;
    addEventListener('resize', this.onResize);
    visualViewport?.addEventListener('resize', this.onResize);
    visualViewport?.addEventListener('scroll', this.onResize);
    this.ve();
    this.khop();
  }

  dong(): void {
    if (!this.isOpen) return;
    this.o.input.blur();
    this.root.hidden = true;
    removeEventListener('resize', this.onResize);
    visualViewport?.removeEventListener('resize', this.onResize);
    visualViewport?.removeEventListener('scroll', this.onResize);
  }

  /** Trùng tên cũ (so sau chuẩn hoá). */
  private trung(): boolean {
    return chuanHoaTen(this.o.gia) === chuanHoaTen(this.tenCu);
  }

  private ve(): void {
    nutSang(this.luuNut, this.o.hopLe && !this.trung());
    this.luuNut.nut.disabled = this.dangLuu || !this.o.gia.trim() || !!this.o.loiHien || this.trung();
  }

  /** "Lưu tên" / Enter: lỗi (ngắn / xấu…) → báo dưới ô; hợp lệ → lưu ngay (Flutter / ví thử), đóng — R-NV-8. */
  private async bamLuu(): Promise<void> {
    if (this.dangLuu || this.trung()) return;
    const k = loiKhiXong(this.o.gia);
    if (!k) return;
    if (k.loi) return this.o.baoLoi(k.loi);
    this.dangLuu = true;
    this.ve();
    const kq = await this.luu(k.ten);
    this.dangLuu = false;
    if (!kq.ok) {
      this.o.baoLoi(kq.reason);
      return;
    }
    const xong = this.xong;
    this.dong();
    xong?.(kq.name);
  }

  /** Hộp giữa vùng an toàn; bàn phím mở → phần trên hộp vừa vùng nhìn thấy. */
  private khop(): void {
    if (!this.isOpen) return;
    const vv = visualViewport;
    const cao = vv?.height ?? innerHeight;
    if (!this.o.dangGo || !this.caoDu) this.caoDu = cao; // chưa gõ: đo chiều cao đủ
    const go = this.o.dangGo && banPhimMo(cao, this.caoDu);
    const b = this.an.getBoundingClientRect();
    const an = { x: b.left, y: b.top, w: b.width, h: b.height };
    const thay = vv ? catVungThay(an, vv.offsetTop, vv.height) : an;
    const h = go ? H_GO : H;
    const t = khop({ an: r(-10, -4, W + 20, h + 8) }, thay);
    const k = Math.min(t.k, 1.15);
    const dx = thay.x + (thay.w - W * k) / 2;
    const dy = go ? thay.y + 4 * k : thay.y + (thay.h - h * k) / 2;
    this.san.style.width = `${W}px`;
    this.san.style.height = `${H}px`;
    this.san.style.transform = `translate(${dx}px, ${dy}px) scale(${k})`;
  }
}
