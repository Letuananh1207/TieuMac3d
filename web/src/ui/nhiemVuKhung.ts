/**
 * Khung nhiệm vụ góc màn (R-NHIEM-11; thiết kế 2026-12-02.1 (B) — `NhiemVu-khung-trang-thai`, `NhiemVu-HUD-{doc,ngang,may}`; bố cục
 * V-308 hướng 1a — `docs/tasks/2026-12-03-khung-nhiem-vu.md`): giấy kính ngay dưới bản đồ nhỏ. Tiêu đề = mạch đang theo (tên chương /
 * việc), dòng chính 16 px = làm gì ngay, dòng ghim = nơi · mét (chỉ khi có đích), vạch + số "1/3". Việc phụ không ghi trong khung (chấm
 * son = số việc trả được). Thu gọn (tròn 44, nhớ trên máy). Chạm khung → mở sổ; tai "‹" (chạm 44) → thu gọn; ẩn cùng bản đồ nhỏ (nơi
 * gọi đặt `shown`). Máy tính: ô phím L góc trên phải. DOM bằng createElement / textContent.
 */
import type { KhungXem, DongChinh } from '../zones/nhiemVu/xem';
import { nhanNut } from '../zones/phimNut';
import { h } from './chatText';
import { hinhImg } from './hinh';
import { chuHan, dauTron, net, NV_GHIM, NV_PHAI, NV_TRAI } from './nhiemVuNet';
import { phimNho } from './phimNho';

export interface KhungHooks {
  /** chạm khung → mở sổ */
  mo(): void;
  /** thu gọn / mở — nơi gọi lưu */
  gon(on: boolean): void;
}

/** Nơi của bước đang làm: tên NPC / nhà / vùng; [npc] = đích là người; [khac] = ở cảnh khác (đi qua cổng — không ghi mét). */
export interface NoiKhung {
  ten: string;
  npc: boolean;
  khac: boolean;
}

const TIEU_DE = 'Nhiệm vụ';

export class NhiemVuKhung {
  readonly root = h('div');
  private readonly the = h('div', 'nvk-the');
  private readonly cham = h('span', 'nvk-cham');
  private readonly chamGon = h('span', 'nvk-cham');
  private readonly than = h('div', 'nvk-than');
  private readonly gonBtn = h('button', 'nvk-gon');
  private readonly tenDau = h('b', 'nvk-ten', TIEU_DE);
  private khoa = '';
  private shown = false;
  /** chỗ ghi số mét (bước có đích ở cảnh này); `null` = không ghi */
  private cachEl: HTMLElement | null = null;
  private cachCu = '';

  constructor(private readonly hooks: KhungHooks, gon: boolean) {
    this.root.id = 'nvKhung';
    this.root.hidden = true;
    this.the.setAttribute('role', 'button');
    this.the.tabIndex = 0;
    this.the.setAttribute('aria-label', 'Nhiệm vụ — chạm để mở sổ');
    const dau = h('div', 'nvk-dau');
    const tai = h('button', 'nvk-tai');
    tai.type = 'button';
    tai.setAttribute('aria-label', 'Thu gọn khung nhiệm vụ');
    tai.append(net(NV_TRAI, 13, '#8A6A52'));
    tai.addEventListener('click', (e) => {
      e.stopPropagation();
      this.datGon(true);
    });
    dau.append(hinhImg('nhiem-vu', 20), this.tenDau, this.cham, tai);
    this.the.append(dau, this.than, phimNho(nhanNut('soNhiemVu'), 'tp'));
    this.the.addEventListener('click', () => this.hooks.mo());
    this.gonBtn.type = 'button';
    this.gonBtn.setAttribute('aria-label', 'Mở khung nhiệm vụ');
    const tron = h('span', 'nvk-gon-tron');
    tron.append(hinhImg('nhiem-vu', 30), this.chamGon);
    const taiGon = h('span', 'nvk-gon-tai');
    taiGon.append(net(NV_PHAI, 12, '#8A6A52'));
    this.gonBtn.append(tron, taiGon);
    this.gonBtn.addEventListener('click', () => this.datGon(false));
    this.root.append(this.the, this.gonBtn);
    this.root.classList.toggle('gon', gon);
    document.body.append(this.root);
  }

  /** Phần tử đích bay của thông báo danh hiệu (thu gọn → hình tròn); khung ẩn → `null`. */
  get dich(): Element | null {
    if (!this.shown) return null;
    return this.root.classList.contains('gon') ? this.gonBtn.querySelector('.nvk-gon-tron') : this.the.querySelector('img');
  }

  setShown(on: boolean): void {
    if (on === this.shown) return;
    this.shown = on;
    this.root.hidden = !on;
  }

  /** Số đếm vừa tăng → nảy 1,18× (thông báo xong bước — thiết kế (E)). */
  /** Vừa nhận việc (thẻ "Việc đầu tiên" bay vào — thiết kế 2026-12-06.6 C2): quầng son 4 px 1,2 s rồi tắt. */
  quangSon(): void {
    const e = this.root.classList.contains('gon') ? this.gonBtn : this.the;
    if (typeof e.animate !== 'function') return;
    const q = '0 0 0 4px rgba(224,83,59,.35),0 4px 12px rgba(36,50,58,.22)';
    e.animate([{ boxShadow: q }, { boxShadow: q, offset: 0.75 }, { boxShadow: '0 0 0 0 rgba(224,83,59,0),0 4px 12px rgba(36,50,58,.22)' }], { duration: 1200 });
  }

  nay(): void {
    const so = this.than.querySelector('.nvk-dem');
    if (so && typeof so.animate === 'function') so.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 220 });
  }

  private datGon(on: boolean): void {
    this.root.classList.toggle('gon', on);
    this.hooks.gon(on);
  }

  /** Khoảng cách (m) từ người chơi tới nơi của bước; `null` = không biết. Gọi mỗi khung — chỉ ghi khi đổi. */
  cach(m: number | null): void {
    if (!this.cachEl) return;
    const chu = m === null ? '' : m < 4 ? 'ngay đây' : `${m < 20 ? Math.round(m) : Math.round(m / 5) * 5} m`;
    if (chu === this.cachCu) return;
    this.cachCu = chu;
    this.cachEl.textContent = chu;
  }

  /** Vẽ theo trạng thái (chỉ khi đổi). [noi] = nơi của bước dòng chính. */
  ve(k: KhungXem, noi: NoiKhung | null = null): void {
    const khoa = JSON.stringify([k, noi]);
    if (khoa === this.khoa) return;
    this.khoa = khoa;
    for (const c of [this.cham, this.chamGon]) {
      c.textContent = String(k.soTra);
      c.hidden = k.soTra <= 0;
    }
    this.cachEl = null;
    this.cachCu = '';
    let tieuDe = TIEU_DE;
    const out: HTMLElement[] = [];
    if (k.loai === 'chua-muc-tieu') {
      tieuDe = 'Nhập môn';
      out.push(chuHan('b', 'nvk-viec', k.viec));
    } else if (k.loai === 'dat') out.push(this.o('✓', `Đã đạt mục tiêu HSK ${k.mt === 7 ? '7–9' : k.mt}`, 'Nâng mục tiêu ở Học Đường', 'dat'));
    else if (!k.chinh) out.push(h('div', 'nvk-goi-y', 'NPC có dấu ! đang có việc cho con.'));
    else {
      const c = k.chinh;
      tieuDe = c.ten;
      if (c.tra) out.push(this.o('?', c.buoc, `Xong ${c.soBuoc[0]}/${c.soBuoc[1]} bước`, 'tra'));
      else if (c.cho) out.push(this.cho(c));
      else out.push(...this.viec(c, noi));
    }
    this.tenDau.textContent = tieuDe;
    this.than.replaceChildren(...out);
  }

  /** Việc đang làm: dòng việc 16 px · ghim "nơi · mét" · vạch + "1/3" (hoặc số đếm của bước "2/5"). */
  private viec(c: DongChinh, noi: NoiKhung | null): HTMLElement[] {
    const out: HTMLElement[] = [chuHan('b', 'nvk-viec', c.buoc)];
    if (noi) {
      // nơi là NPC đã có trong câu việc → chỉ ghi mét, khỏi lặp tên
      const ten = noi.npc && c.buoc.includes(noi.ten) ? '' : noi.khac ? `Ở ${noi.ten}` : noi.ten;
      const chu = h('span');
      if (ten) chu.append(chuHan('span', '', ten));
      if (!noi.khac) {
        this.cachEl = h('span', ten ? 'nvk-m sau' : 'nvk-m');
        chu.append(this.cachEl);
      }
      const dong = h('div', 'nvk-meta');
      dong.append(net(NV_GHIM, 14, '#8A6A52', '2.4'), chu);
      out.push(dong);
    }
    const tien = h('div', 'nvk-tien');
    const vach = h('div', 'nvk-vach');
    const i = h('i');
    i.style.width = `${Math.round(c.tiLe * 100)}%`;
    vach.append(i);
    tien.append(vach, h('b', 'nvk-dem', c.dem ? `${c.dem[0]}/${c.dem[1]}` : `${c.soBuoc[0]}/${c.soBuoc[1]}`));
    out.push(tien);
    return out;
  }

  /** Chương chờ nội dung (4): dòng mờ + "Sắp có" + gợi ý. */
  private cho(c: DongChinh): HTMLElement {
    const e = h('div', 'nvk-chinh nvk-cho');
    const hang = h('div', 'nvk-hang');
    hang.append(chuHan('b', 'nvk-buoc', c.buoc), h('span', 'nvk-nhan-sap', 'Sắp có'));
    e.append(hang, h('span', 'nvk-goi-y', 'Làm việc phụ trong lúc chờ'));
    return e;
  }

  /** Ô có dấu tròn bên trái (3b trả được · 6 đạt): chữ to trên, nhỏ dưới. */
  private o(dau: '?' | '✓', tren: string, duoi: string, cls: string): HTMLElement {
    const e = h('div', `nvk-o ${cls}`);
    const chu = h('div', 'nvk-o-chu');
    chu.append(chuHan('b', '', tren), h('small', '', duoi));
    e.append(dauTron(dau, 22), chu);
    return e;
  }
}
