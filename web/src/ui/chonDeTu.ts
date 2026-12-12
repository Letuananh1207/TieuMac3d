/**
 * Màn Chọn đệ tử Nam / Nữ (thiết kế 2026-11-22.37, R-NV-1/2): toàn màn trước khi vào cảnh, máy mới. Dựng theo ảnh mẫu A — mọi đồ hoạ
 * cắt sẵn ở `design/icons/chon-de-tu/` (Vite gói thẳng từ design/, không vẽ lại bằng CSS); chỉ chữ do code (tiếng Việt — R-HUD-4).
 * Không có nút đóng / bỏ qua. Bố cục + trạng thái thuần ở `chonDeTuBoCuc.ts`: artboard dọc / ngang khớp vào vùng an toàn thật.
 * "Vào Học Xá" → bước Đặt tên + hộp xác nhận gộp (thiết kế 2026-12-12.9, R-NV-5…8 — `chonDeTuTen.ts`); "Chọn" → `chon` trả giới + tên;
 * màn chuyển sang màn tải (đệ tử trên bệ ngọc) theo tiến độ dựng cảnh tới khi xong.
 */
import type { Gender } from '../zones/gioiTinh';
import { kiemTen, loiKhiXong } from '../zones/tenNhanVat';
import { buoc, DOC, khop, kieuMan, MAN_DAU, manCu, NGANG, type BoCuc, type HanhDong, type ManChon } from './chonDeTuBoCuc';
import { anh, chu, dat, datNut, hinh, nutSang, tao, taoNut, type NutAnh } from './chonDeTuDom';
import { BuocTen } from './chonDeTuTen';
import { banPhimMo, boCucTen, catVungThay } from './datTenBoCuc';
import './chonDeTu.css';

/** Chuỗi `chonDeTu*` (design/l10n/vi.arb). */
const CHU = {
  tieuDe: 'Chọn đệ tử',
  hoi: 'Con muốn là đệ tử nào?',
  nam: 'Nam',
  nu: 'Nữ',
  vao: 'Vào Học Xá',
  ghi: 'Chọn một lần — sau này không đổi được.',
  dangVao: 'Đang vào Học Xá…',
} as const;

/** Bằng `transition` của `.cdt` trong chonDeTu.css (mờ ra cùng màn tải — loadingScreen FADE_MS). */
const FADE_MS = 400;

/** Theo tiến độ màn tải (`LoadingScreen.theo`): gọi ngay với tiến độ hiện có; trả hàm bỏ theo. */
export type TheoTai = (fn: (phanTram: number, xong: boolean) => void) => () => void;

/** Kết quả màn: giới + tên (đã kiểm R-NV-6, chuẩn hoá NFC) — chưa lưu, người gọi lưu. */
export type DeTuChon = { gioi: Gender; ten: string };

type The = { nut: HTMLButtonElement; the: HTMLImageElement; be: HTMLImageElement; nv: HTMLImageElement; nhan: HTMLImageElement; ten: HTMLDivElement; dau: HTMLImageElement };

function taoThe(gioi: Gender, parent: HTMLElement, bam: (a: HanhDong) => void): The {
  const nut = tao('button', `cdt-the cdt-the-${gioi}`, parent);
  nut.type = 'button';
  nut.setAttribute('aria-label', gioi === 'nam' ? 'Đệ tử nam' : 'Đệ tử nữ');
  nut.addEventListener('click', () => bam({ loai: 'chon', gioi }));
  return {
    nut,
    the: hinh('the.png', 'cdt-mo-duoc', nut),
    be: hinh('be.png', 'cdt-mo-duoc cdt-be', nut),
    nv: hinh(`nhan-vat-${gioi}.png`, 'cdt-mo-duoc cdt-nv', nut),
    nhan: hinh('nhan.png', 'cdt-mo-duoc', nut),
    ten: chu(gioi === 'nam' ? CHU.nam : CHU.nu, 'cdt-ten', nut),
    dau: hinh('dau.png', 'cdt-dau', nut),
  };
}

/**
 * Màn chọn — máy mới: chọn giới → bước Đặt tên → hộp xác nhận gộp; người chơi cũ chưa có tên ([cu] = giới đã lưu — R-NV-8): chỉ bước
 * tên. `chon` xong thì tự ở lại làm màn tải tới khi cảnh vẽ khung đầu.
 */
export class ChonDeTu {
  private readonly root = tao('div', 'cdt');
  private readonly nen = hinh('nen-doc.jpg', 'cdt-nen', this.root);
  private readonly sang = tao('div', 'cdt-phu-sang', this.root);
  private readonly an = tao('div', 'cdt-an-toan', this.root);
  private readonly sanChon = tao('div', 'cdt-san', this.root);
  private readonly ten: BuocTen;
  private readonly sanVao = tao('div', 'cdt-san', this.root);

  private readonly bien = hinh('tieu-de.png', '', this.sanChon);
  private readonly tieuDe = chu(CHU.tieuDe, 'cdt-bien-chu', this.sanChon);
  private readonly hoi = chu(CHU.hoi, 'cdt-phu', this.sanChon);
  private readonly the: Record<Gender, The>;
  private readonly vao: NutAnh;
  private readonly ghi = chu(CHU.ghi, 'cdt-ghi', this.sanChon);

  private readonly vaoBien = hinh('tieu-de.png', '', this.sanVao);
  private readonly vaoTen = chu('', 'cdt-bien-chu', this.sanVao);
  private readonly vaoPhu = chu(CHU.dangVao, 'cdt-phu', this.sanVao);
  private readonly vaoBe = hinh('be-chon.png', 'cdt-be-ngoc', this.sanVao);
  private readonly vaoNv = hinh('nhan-vat-nam.png', '', this.sanVao);
  private readonly vaoThanh = tao('div', 'cdt-thanh', this.sanVao);
  private readonly vaoKhung = hinh('nhan.png', '', this.vaoThanh);
  private readonly vaoRay = tao('div', 'cdt-ray', this.vaoThanh);
  private readonly vaoDay = tao('div', 'cdt-day', this.vaoRay);
  private readonly vaoSo = chu('', 'cdt-ghi', this.sanVao);

  private s: ManChon;
  private bc: BoCuc = DOC;
  /** bàn phím ảo đang mở (ô tên đang gõ + vùng nhìn thấy thấp hẳn — `visualViewport`) */
  private banPhim = false;
  /** chiều cao vùng nhìn thấy lúc chưa gõ (so để biết bàn phím mở) + bề ngang lúc đo (xoay máy → đo lại) */
  private caoDu = 0;
  private rongDo = 0;
  private xong: ((v: DeTuChon) => void) | null = null;
  /** Giới + tên đã chọn — resolve khi bấm "Chọn" trong hộp xác nhận. */
  readonly chon: Promise<DeTuChon>;
  private readonly onResize = (): void => this.khopMan();

  constructor(tenNoi: string, cu?: Gender) {
    this.chon = new Promise((r) => (this.xong = r));
    this.s = cu ? manCu(cu) : MAN_DAU;
    const bam = (a: HanhDong): void => this.lam(a);
    this.the = { nam: taoThe('nam', this.sanChon, bam), nu: taoThe('nu', this.sanChon, bam) };
    this.vao = taoNut('cdt-nut-vao', this.sanChon, () => bam({ loai: 'vao-hoc-xa' }));
    this.vao.chu.textContent = CHU.vao;
    this.ten = new BuocTen(this.root, bam, () => this.bamXong(), () => this.ve());
    this.root.append(this.sanVao); // màn tải trên cùng
    this.vaoTen.textContent = tenNoi;
    this.vaoThanh.setAttribute('role', 'progressbar');
    this.vaoThanh.setAttribute('aria-label', 'Đang tải cảnh');
    this.vaoThanh.setAttribute('aria-valuemin', '0');
    this.vaoThanh.setAttribute('aria-valuemax', '100');
    this.root.hidden = true;
    document.body.append(this.root);
    addEventListener('resize', this.onResize);
    visualViewport?.addEventListener('resize', this.onResize);
    visualViewport?.addEventListener('scroll', this.onResize);
    this.ve();
  }

  /** Hiện màn khi ảnh đã giải mã (không chớp từng mảnh); tối đa 1,5 s rồi hiện luôn. */
  async mo(): Promise<void> {
    const imgs = [...this.root.querySelectorAll('img')];
    await Promise.race([Promise.allSettled(imgs.map((i) => i.decode())), new Promise((r) => setTimeout(r, 1500))]);
    this.root.hidden = false;
    this.khopMan();
  }

  /** Màn tải sau khi chọn theo tiến độ dựng cảnh; xong → mờ ra rồi gỡ khỏi trang. */
  theoTai(theo: TheoTai): void {
    const bo = theo((p, xong) => {
      this.vaoDay.style.width = `${p}%`;
      this.vaoThanh.setAttribute('aria-valuenow', String(p));
      this.vaoSo.textContent = `${p}%`;
      if (!xong) return;
      bo?.();
      this.root.classList.add('cdt-xong');
      setTimeout(() => this.go(), FADE_MS);
    });
  }

  private go(): void {
    removeEventListener('resize', this.onResize);
    visualViewport?.removeEventListener('resize', this.onResize);
    visualViewport?.removeEventListener('scroll', this.onResize);
    this.root.remove();
  }

  /** "Xong" / Enter ở bước tên: ô trống → không gì; lỗi (ngắn / xấu…) → báo dưới ô; hợp lệ → hộp xác nhận gộp (R-NV-5/6). */
  private bamXong(): void {
    if (this.s.buoc !== 'ten' || this.s.hop) return;
    const k = loiKhiXong(this.ten.o.gia);
    if (!k) return;
    if (k.loi) {
      this.ten.o.baoLoi(k.loi);
      return;
    }
    this.ten.o.input.blur(); // bàn phím đóng, hộp giữa màn
    this.lam({ loai: 'xong', ok: true });
  }

  private lam(a: HanhDong): void {
    const truoc = this.s;
    this.s = buoc(this.s, a);
    if (this.s === truoc) return;
    if (a.loai === 'chon' && truoc.chon !== a.gioi) this.nhun(a.gioi);
    this.ve();
    if (this.s.vao && !truoc.vao && this.s.chon) this.xong?.({ gioi: this.s.chon, ten: kiemTen(this.ten.o.gia).ten });
  }

  /** Bên vừa chọn nhún nhẹ một lần (gợi ý đặc tả). */
  private nhun(g: Gender): void {
    const nv = this.the[g].nv;
    nv.classList.remove('cdt-nhun');
    void nv.offsetWidth; // chạy lại hoạt ảnh
    nv.classList.add('cdt-nhun');
  }

  /** Vẽ theo trạng thái (ảnh thường / chọn, mờ bên kia, nút sáng / tối, bước tên, hộp, màn tải). */
  private ve(): void {
    const { chon, buoc: b, vao } = this.s;
    const dangChon = b === 'gioi' && !vao;
    for (const g of ['nam', 'nu'] as const) {
      const t = this.the[g];
      const dang = chon === g;
      t.the.src = anh(dang ? 'the-chon.png' : 'the.png');
      t.be.src = anh(dang ? 'be-chon.png' : 'be.png');
      t.be.classList.toggle('cdt-be-ngoc', dang);
      t.dau.hidden = !dang;
      t.nut.classList.toggle('cdt-mo', chon !== null && !dang);
      t.nut.setAttribute('aria-pressed', String(dang));
      t.nut.disabled = !dangChon;
    }
    nutSang(this.vao, !!chon);
    this.vao.nut.disabled = !chon || !dangChon;
    this.sanChon.hidden = !dangChon;
    this.sanVao.hidden = !vao;
    this.sang.hidden = !vao;
    if (chon) this.vaoNv.src = anh(`nhan-vat-${chon}.png`);
    this.banPhim = this.doBanPhim();
    this.datBoCuc();
    this.ten.ve(this.s, this.bc.kieu, this.banPhim);
    if (this.s.hop) this.ten.hopChon.nut.focus({ preventScroll: true });
  }

  /** Bàn phím ảo mở: ô tên đang gõ và vùng nhìn thấy thấp hơn hẳn lúc chưa gõ (máy tính: không đổi → bố cục thường). */
  private doBanPhim(): boolean {
    const cao = visualViewport?.height ?? innerHeight;
    if (!this.ten.o.dangGo || !this.caoDu || innerWidth !== this.rongDo) {
      if (!this.ten.o.dangGo) {
        this.caoDu = cao;
        this.rongDo = innerWidth;
      }
      return false;
    }
    return banPhimMo(cao, this.caoDu);
  }

  private khopMan(): void {
    const bc = kieuMan(innerWidth, this.ten.o.dangGo && this.caoDu ? this.caoDu : innerHeight) === 'ngang' ? NGANG : DOC;
    const banPhim = this.doBanPhim();
    if (bc !== this.bc || banPhim !== this.banPhim) {
      this.bc = bc;
      this.banPhim = banPhim;
      this.datBoCuc();
      this.ten.ve(this.s, bc.kieu, banPhim);
    }
    const r = this.an.getBoundingClientRect();
    const an = { x: r.left, y: r.top, w: r.width, h: r.height };
    const vv = visualViewport;
    const thay = vv ? catVungThay(an, vv.offsetTop, vv.height) : an;
    const k1 = khop(this.bc, thay);
    for (const san of [this.sanChon, this.sanVao]) this.datSan(san, this.bc.W, this.bc.H, k1);
    const go = boCucTen(this.bc.kieu, this.banPhim);
    const k2 = khop(go, thay);
    this.datSan(this.ten.san, this.bc.W, this.bc.H, k2);
    this.datSan(this.ten.sanHop, this.bc.W, this.bc.H, khop(this.bc, an));
  }

  private datSan(san: HTMLElement, w: number, h: number, t: { k: number; dx: number; dy: number }): void {
    san.style.width = `${w}px`;
    san.style.height = `${h}px`;
    san.style.transform = `translate(${t.dx}px, ${t.dy}px) scale(${t.k})`;
  }

  /** Đặt mọi mảnh theo bố cục dọc / ngang hiện tại. */
  private datBoCuc(): void {
    const bc = this.bc;
    this.nen.src = anh(bc.kieu === 'ngang' ? 'nen-ngang.jpg' : 'nen-doc.jpg');
    dat(this.bien, bc.bien.bien);
    dat(this.tieuDe, bc.bien.chu);
    this.tieuDe.style.fontSize = `${bc.coBien}px`;
    dat(this.hoi, bc.bien.phu);
    this.hoi.style.fontSize = `${bc.coPhu}px`;
    for (const g of ['nam', 'nu'] as const) {
      const t = this.the[g];
      const b = bc[g];
      const dang = this.s.chon === g;
      const goc = b.the;
      dat(t.nut, { x: goc.x, y: goc.y, w: goc.w, h: b.nhan.y + b.nhan.h - goc.y });
      dat(t.the, dang ? b.theChon : b.the, goc);
      dat(t.be, dang ? b.beChon : b.be, goc);
      dat(t.nv, b.nv, goc);
      dat(t.nhan, b.nhan, goc);
      dat(t.ten, b.nhan, goc);
      t.ten.style.fontSize = `${b.coTen}px`;
      dat(t.dau, b.dau, goc);
    }
    datNut(this.vao, bc.vao, bc.coNut);
    dat(this.ghi, bc.ghi);
    this.ghi.style.fontSize = `${bc.coGhi}px`;

    const v = bc.manVao;
    dat(this.vaoBien, v.bien);
    dat(this.vaoTen, v.chu);
    this.vaoTen.style.fontSize = `${bc.coVao.bien}px`;
    dat(this.vaoPhu, v.phu);
    this.vaoPhu.style.fontSize = `${bc.coVao.phu}px`;
    dat(this.vaoBe, v.beChon);
    dat(this.vaoNv, v.nv);
    dat(this.vaoThanh, v.khung);
    dat(this.vaoKhung, v.khung, v.khung);
    dat(this.vaoRay, v.ray, v.khung);
    dat(this.vaoSo, v.so);
    this.vaoSo.style.fontSize = `${bc.coVao.so}px`;
  }
}
