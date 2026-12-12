/**
 * Bước **Đặt tên đệ tử** + **hộp xác nhận gộp** của màn Chọn đệ tử (thiết kế 2026-12-12.9, R-NV-5…8, V-364): biển "Chọn đệ tử" (người
 * chơi cũ: "Đặt tên đệ tử") + băng "Con tên là gì?", đệ tử đã chọn trên bệ ngọc, ô nhập (`oTen.ts`), "Gợi ý tên", "Quay lại" + "Xong";
 * bàn phím mở → chỉ phần trên bàn phím (`datTenBoCuc.ts` GO_*). Hộp "Đệ tử nữ · {tên}?" / người chơi cũ "Tên con là {tên}?". Trạng thái
 * do `ChonDeTu` giữ (`chonDeTuBoCuc.ts` `buoc`); lớp này chỉ dựng + đặt mảnh.
 */
import type { Gender } from '../zones/gioiTinh';
import { kiemTen } from '../zones/tenNhanVat';
import type { HanhDong, ManChon } from './chonDeTuBoCuc';
import { anh, chu, dat, datNut, hinh, nutSang, tao, taoNut, type NutAnh } from './chonDeTuDom';
import { boCucTen, hopTen } from './datTenBoCuc';
import { CHU_TEN, OTen } from './oTen';

const TIEU_DE_CHON = 'Chọn đệ tử';
const NHAP_MON = 'Nhập môn';
const CHON = 'Chọn';
const QUAY_LAI = 'Quay lại';

/** Giữ tiêu điểm ô khi chạm nút (bàn phím không sụp giữa chừng làm nút dời chỗ dưới ngón tay). */
function giuTieuDiem(n: NutAnh): void {
  n.nut.addEventListener('pointerdown', (e) => e.preventDefault());
}

export class BuocTen {
  /** nền tối khi bàn phím mở ngang */
  readonly toiGo: HTMLDivElement;
  readonly san: HTMLDivElement;
  readonly sanHop: HTMLDivElement;
  readonly toiHop: HTMLDivElement;

  private readonly bien: HTMLImageElement;
  private readonly bienChu: HTMLDivElement;
  private readonly hoi: HTMLDivElement;
  private readonly the: HTMLImageElement;
  private readonly be: HTMLImageElement;
  readonly nv: HTMLImageElement;
  private readonly nhan: HTMLImageElement;
  private readonly nhanChu: HTMLDivElement;
  private readonly hoiGo: HTMLDivElement;
  readonly o: OTen;
  private readonly quayLai: NutAnh;
  private readonly xong: NutAnh;

  private readonly hop: HTMLDivElement;
  private readonly hopKhung: HTMLImageElement;
  private readonly hopBien: HTMLImageElement;
  private readonly hopBienChu: HTMLDivElement;
  private readonly hopNv: HTMLImageElement;
  private readonly hopHoi: HTMLDivElement;
  private readonly hopGhi1: HTMLDivElement;
  private readonly hopGhi2: HTMLDivElement;
  private readonly hopQuay: NutAnh;
  readonly hopChon: NutAnh;

  constructor(root: HTMLElement, bam: (a: HanhDong) => void, bamXong: () => void, doi: () => void) {
    this.toiGo = tao('div', 'dt-toi-go', root);
    this.san = tao('div', 'cdt-san', root);
    const s = this.san;
    this.bien = hinh('tieu-de.png', '', s);
    this.bienChu = chu('', 'cdt-bien-chu', s);
    this.hoi = chu(CHU_TEN.hoi, 'cdt-phu', s);
    this.the = hinh('the-chon.png', '', s);
    this.be = hinh('be-chon.png', 'cdt-be-ngoc', s);
    this.nv = hinh('nhan-vat-nam.png', 'cdt-nv', s);
    this.nhan = hinh('nhan.png', '', s);
    this.nhanChu = chu('', 'dt-nhan-ten', s);
    this.hoiGo = chu(CHU_TEN.hoi, 'dt-hoi-go', s);
    this.o = new OTen(s, { doi, xong: bamXong, goiY: () => this.nhun(), go: doi });
    giuTieuDiem(this.o.goiY);
    this.quayLai = taoNut('cdt-nut-da', s, () => bam({ loai: 'quay-lai' }));
    this.quayLai.nen.src = anh('nut-mo.png');
    this.quayLai.chu.textContent = QUAY_LAI;
    this.xong = taoNut('dt-xong', s, bamXong);
    this.xong.chu.textContent = CHU_TEN.xong;
    giuTieuDiem(this.xong);

    this.toiHop = tao('div', 'cdt-toi', root);
    this.sanHop = tao('div', 'cdt-san', root);
    this.hop = tao('div', 'cdt-hop', this.sanHop);
    this.hop.setAttribute('role', 'dialog');
    this.hop.setAttribute('aria-label', 'Xác nhận đệ tử');
    this.hopKhung = hinh('the.png', '', this.hop);
    this.hopBien = hinh('tieu-de.png', '', this.hop);
    this.hopBienChu = chu(NHAP_MON, 'cdt-bien-chu', this.hop);
    this.hopNv = hinh('nhan-vat-nam.png', '', this.hop);
    this.hopHoi = chu('', 'cdt-hop-hoi', this.hop);
    this.hopGhi1 = chu('', 'cdt-hop-ghi', this.hop);
    this.hopGhi2 = chu(CHU_TEN.doiDuoc, 'cdt-hop-ghi', this.hop);
    this.hopQuay = taoNut('cdt-nut-da', this.hop, () => bam({ loai: 'quay-lai' }));
    this.hopQuay.nen.src = anh('nut-mo.png');
    this.hopQuay.chu.textContent = QUAY_LAI;
    this.hopChon = taoNut('', this.hop, () => bam({ loai: 'xac-nhan' }));
    this.hopChon.chu.textContent = CHON;
  }

  /** Đệ tử nhún một lần khi vừa điền tên gợi ý (đặc tả). */
  nhun(): void {
    this.nv.classList.remove('cdt-nhun');
    void this.nv.offsetWidth;
    this.nv.classList.add('cdt-nhun');
  }

  /** Vẽ theo trạng thái màn [s] (bước tên đang hiện khi `s.buoc === 'ten'`), bàn phím [banPhim]. */
  ve(s: ManChon, kieu: 'doc' | 'ngang', banPhim: boolean): void {
    const hien = s.buoc === 'ten' && !s.vao;
    this.san.hidden = !hien;
    this.toiGo.hidden = !hien || !banPhim || kieu !== 'ngang';
    this.toiHop.hidden = !hien || !s.hop;
    this.sanHop.hidden = !hien || !s.hop;
    if (!hien) return;
    const g: Gender = s.chon ?? 'nam';
    this.bienChu.textContent = s.cu ? CHU_TEN.tieuDe : TIEU_DE_CHON;
    this.nv.src = anh(`nhan-vat-${g}.png`);
    this.hopNv.src = anh(`nhan-vat-${g}.png`);
    this.nhanChu.textContent = g === 'nu' ? CHU_TEN.nhanVatNu : CHU_TEN.nhanVatNam;
    const ten = kiemTen(this.o.gia).ten;
    this.hopHoi.textContent = s.cu ? CHU_TEN.xacNhanCu(ten) : g === 'nu' ? CHU_TEN.xacNhanNu(ten) : CHU_TEN.xacNhanNam(ten);
    this.hopGhi1.textContent = s.cu ? CHU_TEN.trenDau : CHU_TEN.gioiKhongDoi;
    const coBam = this.o.gia.trim() !== '' && !this.o.loiHien;
    nutSang(this.xong, this.o.hopLe);
    this.xong.nut.disabled = !coBam || s.hop;
    this.xong.nut.setAttribute('aria-disabled', String(!this.o.hopLe));
    this.o.input.disabled = s.hop;
    this.o.goiY.nut.disabled = s.hop;
    this.quayLai.nut.disabled = s.hop;
    this.datBoCuc(s, kieu, banPhim);
  }

  private datBoCuc(s: ManChon, kieu: 'doc' | 'ngang', banPhim: boolean): void {
    const b = boCucTen(kieu, banPhim);
    for (const e of [this.bien, this.bienChu, this.hoi]) e.hidden = !b.bien;
    if (b.bien) {
      dat(this.bien, b.bien.bien);
      dat(this.bienChu, b.bien.chu);
      this.bienChu.style.fontSize = `${b.coBien}px`;
      dat(this.hoi, b.bien.phu);
      this.hoi.style.fontSize = `${b.coPhu}px`;
    }
    const d = b.deTu;
    this.be.hidden = this.nv.hidden = !d;
    this.the.hidden = !d?.the;
    this.nhan.hidden = this.nhanChu.hidden = !d?.nhan;
    if (d) {
      if (d.the) dat(this.the, d.the);
      dat(this.be, d.be);
      dat(this.nv, d.nv);
      if (d.nhan) {
        dat(this.nhan, d.nhan);
        dat(this.nhanChu, d.nhan);
        this.nhanChu.style.fontSize = `${d.coNhan}px`;
      }
    }
    this.hoiGo.hidden = !b.hoiGo;
    if (b.hoiGo) {
      dat(this.hoiGo, b.hoiGo.r);
      this.hoiGo.style.fontSize = `${b.hoiGo.co}px`;
    }
    this.o.datBoCuc(b.o, b.nhac, b.loi, b.goiY);
    this.quayLai.nut.hidden = s.cu || !b.quayLai;
    if (b.quayLai) datNut(this.quayLai, b.quayLai, b.quayLai.co);
    const x = s.cu ? b.xongCu : b.xong;
    datNut(this.xong, x, x.co);

    const h = hopTen(kieu, s.cu);
    dat(this.hopKhung, h.hop);
    dat(this.hopBien, h.bien);
    dat(this.hopBienChu, h.chuBien);
    this.hopBienChu.style.fontSize = `${h.coBien}px`;
    dat(this.hopNv, h.nv);
    dat(this.hopHoi, h.hoi);
    this.hopHoi.style.fontSize = `${h.coHoi}px`;
    dat(this.hopGhi1, h.ghi1);
    dat(this.hopGhi2, h.ghi2);
    for (const g of [this.hopGhi1, this.hopGhi2]) g.style.fontSize = `${h.coGhi}px`;
    datNut(this.hopQuay, h.quayLai, h.quayLai.co);
    datNut(this.hopChon, h.chon, h.chon.co);
    vuaChu(this.hopHoi, h.coHoi);
  }
}

/** Câu hỏi trong hộp: tên dài (12 chữ) vẫn một dòng trong khung — co chữ tới vừa (tối thiểu 11 px). */
function vuaChu(e: HTMLElement, co: number): void {
  let c = co;
  e.style.fontSize = `${c}px`;
  while (e.scrollWidth > e.clientWidth + 1 && c > 11) {
    c -= 0.5;
    e.style.fontSize = `${c}px`;
  }
}
