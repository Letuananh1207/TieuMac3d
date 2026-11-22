/**
 * Màn Chọn đệ tử Nam / Nữ (thiết kế 2026-11-22.37, R-NV-1/2): toàn màn trước khi vào cảnh, máy mới. Dựng theo ảnh mẫu A — mọi đồ hoạ
 * cắt sẵn ở `design/icons/chon-de-tu/` (Vite gói thẳng từ design/, không vẽ lại bằng CSS); chỉ chữ do code (tiếng Việt — R-HUD-4).
 * Không có nút đóng / bỏ qua. Bố cục + trạng thái thuần ở `chonDeTuBoCuc.ts`: artboard dọc / ngang khớp vào vùng an toàn thật.
 * "Chọn" trong hộp xác nhận → `chon` trả giới; màn chuyển sang màn tải (đệ tử trên bệ ngọc) theo tiến độ dựng cảnh tới khi xong.
 */
import type { Gender } from '../zones/gioiTinh';
import { buoc, DOC, khop, kieuMan, MAN_DAU, NGANG, type BoCuc, type HanhDong, type ManChon, type Rect } from './chonDeTuBoCuc';
import './chonDeTu.css';

const FILES = import.meta.glob('../../../design/icons/chon-de-tu/*.{png,jpg}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const anh = (ten: string): string => FILES[`../../../design/icons/chon-de-tu/${ten}`] ?? '';

/** Chuỗi `chonDeTu*` (design/l10n/vi.arb). */
const CHU = {
  tieuDe: 'Chọn đệ tử',
  hoi: 'Con muốn là đệ tử nào?',
  nam: 'Nam',
  nu: 'Nữ',
  vao: 'Vào Học Xá',
  ghi: 'Chọn một lần — sau này không đổi được.',
  hopTieuDe: 'Nhập môn',
  hopNam: 'Chọn đệ tử nam?',
  hopNu: 'Chọn đệ tử nữ?',
  hopGhi: 'Sau này không đổi được.',
  chon: 'Chọn',
  quayLai: 'Quay lại',
  dangVao: 'Đang vào Học Xá…',
} as const;

/** Bằng `transition` của `.cdt` trong chonDeTu.css (mờ ra cùng màn tải — loadingScreen FADE_MS). */
const FADE_MS = 400;

/** Theo tiến độ màn tải (`LoadingScreen.theo`): gọi ngay với tiến độ hiện có; trả hàm bỏ theo. */
export type TheoTai = (fn: (phanTram: number, xong: boolean) => void) => () => void;

function tao<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, parent?: HTMLElement): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  parent?.append(e);
  return e;
}

function hinh(ten: string, cls: string, parent: HTMLElement): HTMLImageElement {
  const i = tao('img', `cdt-anh ${cls}`, parent);
  i.src = anh(ten);
  i.alt = '';
  i.draggable = false;
  return i;
}

function chu(text: string, cls: string, parent: HTMLElement): HTMLDivElement {
  const d = tao('div', `cdt-chu ${cls}`, parent);
  d.textContent = text;
  return d;
}

/** Đặt [e] theo khung [r] (px artboard), tương đối với gốc [goc] của khung cha. */
function dat(e: HTMLElement, r: Rect, goc: { x: number; y: number } = { x: 0, y: 0 }): void {
  e.style.left = `${r.x - goc.x}px`;
  e.style.top = `${r.y - goc.y}px`;
  e.style.width = `${r.w}px`;
  e.style.height = `${r.h}px`;
}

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

function taoNut(cls: string, parent: HTMLElement, bam: () => void): { nut: HTMLButtonElement; nen: HTMLImageElement; chu: HTMLDivElement } {
  const nut = tao('button', `cdt-nut ${cls}`, parent);
  nut.type = 'button';
  nut.addEventListener('click', bam);
  return { nut, nen: hinh('nut.png', '', nut), chu: chu('', 'cdt-nut-chu', nut) };
}

/** Màn chọn — một lần mỗi máy mới; `chon` xong thì tự ở lại làm màn tải tới khi cảnh vẽ khung đầu. */
export class ChonDeTu {
  private readonly root = tao('div', 'cdt');
  private readonly nen = hinh('nen-doc.jpg', 'cdt-nen', this.root);
  private readonly sang = tao('div', 'cdt-phu-sang', this.root);
  private readonly an = tao('div', 'cdt-an-toan', this.root);
  private readonly sanChon = tao('div', 'cdt-san', this.root);
  private readonly toi = tao('div', 'cdt-toi', this.root);
  private readonly sanHop = tao('div', 'cdt-san', this.root);
  private readonly sanVao = tao('div', 'cdt-san', this.root);

  private readonly bien = hinh('tieu-de.png', '', this.sanChon);
  private readonly tieuDe = chu(CHU.tieuDe, 'cdt-bien-chu', this.sanChon);
  private readonly hoi = chu(CHU.hoi, 'cdt-phu', this.sanChon);
  private readonly the: Record<Gender, The>;
  private readonly vao: ReturnType<typeof taoNut>;
  private readonly ghi = chu(CHU.ghi, 'cdt-ghi', this.sanChon);

  private readonly hop = tao('div', 'cdt-hop', this.sanHop);
  private readonly hopKhung = hinh('the.png', '', this.hop);
  private readonly hopBien = hinh('tieu-de.png', '', this.hop);
  private readonly hopBienChu = chu(CHU.hopTieuDe, 'cdt-bien-chu', this.hop);
  private readonly hopNv = hinh('nhan-vat-nam.png', '', this.hop);
  private readonly hopHoi = chu('', 'cdt-hop-hoi', this.hop);
  private readonly hopGhi = chu(CHU.hopGhi, 'cdt-hop-ghi', this.hop);
  private readonly quayLai: ReturnType<typeof taoNut>;
  private readonly chonNut: ReturnType<typeof taoNut>;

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

  private s: ManChon = MAN_DAU;
  private bc: BoCuc = DOC;
  private xong: ((g: Gender) => void) | null = null;
  /** Giới đã chọn — resolve khi bấm "Chọn" trong hộp xác nhận. */
  readonly chon: Promise<Gender>;
  private readonly onResize = (): void => this.khopMan();

  constructor(tenNoi: string) {
    this.chon = new Promise((r) => (this.xong = r));
    const bam = (a: HanhDong): void => this.lam(a);
    this.the = { nam: taoThe('nam', this.sanChon, bam), nu: taoThe('nu', this.sanChon, bam) };
    this.vao = taoNut('cdt-nut-vao', this.sanChon, () => bam({ loai: 'vao-hoc-xa' }));
    this.vao.chu.textContent = CHU.vao;
    this.quayLai = taoNut('cdt-nut-da', this.hop, () => bam({ loai: 'quay-lai' }));
    this.quayLai.nen.src = anh('nut-mo.png');
    this.quayLai.chu.textContent = CHU.quayLai;
    this.chonNut = taoNut('', this.hop, () => bam({ loai: 'xac-nhan' }));
    this.chonNut.chu.textContent = CHU.chon;
    this.vaoTen.textContent = tenNoi;
    this.hop.setAttribute('role', 'dialog');
    this.hop.setAttribute('aria-label', 'Xác nhận chọn đệ tử');
    this.vaoThanh.setAttribute('role', 'progressbar');
    this.vaoThanh.setAttribute('aria-label', 'Đang tải cảnh');
    this.vaoThanh.setAttribute('aria-valuemin', '0');
    this.vaoThanh.setAttribute('aria-valuemax', '100');
    this.root.hidden = true;
    document.body.append(this.root);
    addEventListener('resize', this.onResize);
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
    this.root.remove();
  }

  private lam(a: HanhDong): void {
    const truoc = this.s;
    this.s = buoc(this.s, a);
    if (this.s === truoc) return;
    if (a.loai === 'chon' && truoc.chon !== a.gioi) this.nhun(a.gioi);
    this.ve();
    if (this.s.vao && !truoc.vao && this.s.chon) this.xong?.(this.s.chon);
  }

  /** Bên vừa chọn nhún nhẹ một lần (gợi ý đặc tả). */
  private nhun(g: Gender): void {
    const nv = this.the[g].nv;
    nv.classList.remove('cdt-nhun');
    void nv.offsetWidth; // chạy lại hoạt ảnh
    nv.classList.add('cdt-nhun');
  }

  /** Vẽ theo trạng thái (ảnh thường / chọn, mờ bên kia, nút sáng / tối, hộp, màn tải). */
  private ve(): void {
    const { chon, hop, vao } = this.s;
    for (const g of ['nam', 'nu'] as const) {
      const t = this.the[g];
      const dang = chon === g;
      t.the.src = anh(dang ? 'the-chon.png' : 'the.png');
      t.be.src = anh(dang ? 'be-chon.png' : 'be.png');
      t.be.classList.toggle('cdt-be-ngoc', dang);
      t.dau.hidden = !dang;
      t.nut.classList.toggle('cdt-mo', chon !== null && !dang);
      t.nut.setAttribute('aria-pressed', String(dang));
      t.nut.disabled = hop || vao;
    }
    this.vao.nen.src = anh(chon ? 'nut.png' : 'nut-mo.png');
    this.vao.nut.classList.toggle('cdt-nut-mo', !chon);
    this.vao.nut.disabled = !chon || hop || vao;
    this.toi.hidden = !hop;
    this.sanHop.hidden = !hop;
    this.sanChon.hidden = vao;
    this.sanVao.hidden = !vao;
    this.sang.hidden = !vao;
    if (chon) {
      this.hopNv.src = anh(`nhan-vat-${chon}.png`);
      this.vaoNv.src = anh(`nhan-vat-${chon}.png`);
      this.hopHoi.textContent = chon === 'nu' ? CHU.hopNu : CHU.hopNam;
    }
    this.datBoCuc();
    if (hop) this.chonNut.nut.focus({ preventScroll: true });
  }

  private khopMan(): void {
    const bc = kieuMan(innerWidth, innerHeight) === 'ngang' ? NGANG : DOC;
    if (bc !== this.bc) {
      this.bc = bc;
      this.datBoCuc();
    }
    const r = this.an.getBoundingClientRect();
    const { k, dx, dy } = khop(this.bc, { x: r.left, y: r.top, w: r.width, h: r.height });
    for (const san of [this.sanChon, this.sanHop, this.sanVao]) {
      san.style.width = `${this.bc.W}px`;
      san.style.height = `${this.bc.H}px`;
      san.style.transform = `translate(${dx}px, ${dy}px) scale(${k})`;
    }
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
    dat(this.vao.nut, bc.vao.nut);
    dat(this.vao.nen, bc.vao.nut, bc.vao.nut);
    dat(this.vao.chu, bc.vao.chu, bc.vao.nut);
    this.vao.chu.style.fontSize = `${bc.coNut}px`;
    dat(this.ghi, bc.ghi);
    this.ghi.style.fontSize = `${bc.coGhi}px`;

    const h = bc.hop;
    dat(this.hopKhung, h.hop);
    dat(this.hopBien, h.bien);
    dat(this.hopBienChu, h.chuBien);
    this.hopBienChu.style.fontSize = `${bc.coHop.bien}px`;
    dat(this.hopNv, h.nv);
    dat(this.hopHoi, h.hoi);
    this.hopHoi.style.fontSize = `${bc.coHop.hoi}px`;
    dat(this.hopGhi, h.ghi);
    this.hopGhi.style.fontSize = `${bc.coHop.ghi}px`;
    for (const [n, r, co] of [[this.quayLai, h.quayLai, bc.coHop.quayLai], [this.chonNut, h.chon, bc.coHop.chon]] as const) {
      dat(n.nut, r.nut);
      dat(n.nen, r.nut, r.nut);
      dat(n.chu, r.chu, r.nut);
      n.chu.style.fontSize = `${co}px`;
    }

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
