/**
 * Khung nhiệm vụ góc màn (R-NHIEM-11; thiết kế 2026-12-02.1 (B) — `NhiemVu-khung-trang-thai`, `NhiemVu-HUD-{doc,ngang,may}`): giấy
 * kính ngay dưới bản đồ nhỏ, 8 trạng thái (từ `khungXem`; nhãn dòng chính "Việc bây giờ · …" — thiết kế 2026-12-03.3) + thu gọn (tròn 44, nhớ trên máy). Chạm khung → mở sổ; tai "‹" → thu gọn;
 * ẩn cùng bản đồ nhỏ (nơi gọi đặt `shown`). Máy tính: ô phím L góc trên phải. DOM bằng createElement / textContent.
 */
import type { KhungXem, DongChinh, DongPhu } from '../zones/nhiemVu/xem';
import { nhanNut } from '../zones/phimNut';
import { h } from './chatText';
import { hinhImg } from './hinh';
import { chuHan, dauTron, net, NV_MAT, NV_PHAI, NV_TRAI } from './nhiemVuNet';
import { phimNho } from './phimNho';

export interface KhungHooks {
  /** chạm khung → mở sổ */
  mo(): void;
  /** thu gọn / mở — nơi gọi lưu */
  gon(on: boolean): void;
}

export class NhiemVuKhung {
  readonly root = h('div');
  private readonly the = h('div', 'nvk-the');
  private readonly cham = h('span', 'nvk-cham');
  private readonly chamGon = h('span', 'nvk-cham');
  private readonly than = h('div', 'nvk-than');
  private readonly gonBtn = h('button', 'nvk-gon');
  private khoa = '';
  private shown = false;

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
    dau.append(hinhImg('nhiem-vu', 20), h('b', 'nvk-ten', 'Nhiệm vụ'), this.cham, tai);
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
  nay(): void {
    const so = this.than.querySelector('.nvk-dem');
    if (so && typeof so.animate === 'function') so.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 220 });
  }

  private datGon(on: boolean): void {
    this.root.classList.toggle('gon', on);
    this.hooks.gon(on);
  }

  /** Vẽ theo trạng thái (chỉ khi đổi). */
  ve(k: KhungXem): void {
    const khoa = JSON.stringify(k);
    if (khoa === this.khoa) return;
    this.khoa = khoa;
    for (const c of [this.cham, this.chamGon]) {
      c.textContent = String(k.soTra);
      c.hidden = k.soTra <= 0;
    }
    const out: HTMLElement[] = [];
    if (k.loai === 'chua-muc-tieu') out.push(this.o('!', 'Việc bây giờ · Nhập môn', 'Lên Học Đường gặp Mặc Ông', ''));
    else if (k.loai === 'dat') {
      const o = this.o('✓', `Đã đạt mục tiêu HSK ${k.mt === 7 ? '7–9' : k.mt}`, 'Nâng mục tiêu ở Học Đường', 'dat', true);
      out.push(o);
      if (k.phu.length) out.push(h('div', 'nvk-gach'), this.phus(k.phu));
    } else {
      if (k.chinh) out.push(k.chinh.tra ? this.o('?', k.chinh.nhan, k.chinh.buoc, 'tra') : this.chinh(k.chinh));
      if (k.phu.length) {
        if (k.chinh) out.push(h('div', 'nvk-gach'));
        out.push(this.phus(k.phu));
      }
      if (!k.chinh && !k.phu.length) out.push(h('div', 'nvk-goi-y', 'NPC có dấu ! đang có việc cho con.'));
    }
    this.than.replaceChildren(...out);
  }

  /** Ô có dấu tròn bên trái (5 chưa chọn · 3b trả được · 6 đạt). [dao] = chữ to trên, nhỏ dưới. */
  private o(dau: '!' | '?' | '✓', tren: string, duoi: string, cls: string, dao = false): HTMLElement {
    const e = h('div', `nvk-o${cls ? ` ${cls}` : ''}`);
    const chu = h('div', 'nvk-o-chu');
    if (dao) chu.append(h('b', '', tren), h('small', '', duoi));
    else chu.append(h('small', '', tren), chuHan('b', '', duoi));
    e.append(dauTron(dau, 22), chu);
    return e;
  }

  private chinh(c: DongChinh): HTMLElement {
    const e = h('div', `nvk-chinh${c.cho ? ' nvk-cho' : ''}`);
    const nhan = h('span', 'nvk-nhan');
    if (c.theoDoi) nhan.append(net(NV_MAT, 11, '#3E8C6A'));
    nhan.append(c.nhan);
    const hang = h('div', 'nvk-hang');
    hang.append(chuHan('b', 'nvk-buoc', c.buoc));
    if (c.cho) hang.append(h('span', 'nvk-nhan-sap', 'Sắp có'));
    else if (c.dem) hang.append(h('b', 'nvk-dem', `${c.dem[0]} / ${c.dem[1]}`));
    e.append(nhan, hang);
    if (c.cho) e.append(h('span', 'nvk-goi-y', 'Làm việc phụ trong lúc chờ'));
    else {
      const vach = h('div', 'nvk-vach');
      const i = h('i');
      i.style.width = `${Math.round(c.tiLe * 100)}%`;
      vach.append(i);
      e.append(vach);
    }
    return e;
  }

  private phus(ds: readonly DongPhu[]): HTMLElement {
    const box = h('div', 'nvk-phus');
    for (const p of ds) {
      const row = h('div', `nvk-phu${p.tra ? ' tra' : ''}`);
      row.append(p.tra ? dauTron('?', 16) : h('i'), chuHan('span', '', p.ten));
      if (p.dem) row.append(h('b', '', `${p.dem[0]}/${p.dem[1]}`));
      box.append(row);
    }
    return box;
  }
}
