/**
 * Khung nhiệm vụ góc màn (R-NHIEM-11; thiết kế 2026-12-02.1 (B) — `NhiemVu-khung-trang-thai`, `NhiemVu-HUD-{doc,ngang,may}`): giấy
 * kính ngay dưới bản đồ nhỏ, 8 trạng thái (từ `khungXem`; nhãn dòng chính "Việc bây giờ · …" — thiết kế 2026-12-03.3) + thu gọn (tròn 44, nhớ trên máy). Chạm khung → mở sổ; tai "‹" → thu gọn;
 * ẩn cùng bản đồ nhỏ (nơi gọi đặt `shown`). Máy tính: ô phím L góc trên phải. DOM bằng createElement / textContent.
 */
import type { KhungXem, DongChinh, DongPhu } from '../zones/nhiemVu/xem';
import { nhanNut } from '../zones/phimNut';
import { h } from './chatText';
import { hinhImg } from './hinh';
import { chuHan, dauTron, net, NV_GHIM, NV_MAT, NV_PHAI, NV_TRAI } from './nhiemVuNet';
import { phimNho } from './phimNho';

export interface KhungHooks {
  /** chạm khung → mở sổ */
  mo(): void;
  /** thu gọn / mở — nơi gọi lưu */
  gon(on: boolean): void;
}

/** Nơi của bước đang làm (khung phương án): tên NPC / nhà / vùng; [npc] = đích là người. */
export interface NoiKhung {
  ten: string;
  npc: boolean;
  /** ở cảnh khác (đi qua cổng) — không ghi số mét */
  khac: boolean;
}

/** Phương án bố cục thử (V-308, `?khung-nv=1..4`); 0 = bản hiện tại. */
export const kieuKhung = (search: string): { kieu: number; bien: '' | 'a' | 'b' | 'c' } => {
  const m = /^([1-4])([abc]?)$/.exec(new URLSearchParams(search).get('khung-nv') ?? '');
  return m ? { kieu: Number(m[1]), bien: m[1] === '1' ? (m[2] as '' | 'a' | 'b' | 'c') : '' } : { kieu: 0, bien: '' };
};

const MUI_TEN: Parameters<typeof net>[0] = [['path', { d: 'M12 4v16M5 11l7-7 7 7' }]];

export class NhiemVuKhung {
  private readonly pa = kieuKhung(location.search);
  readonly kieu = this.pa.kieu;
  /** biến thể của hướng 1 (V-308 vòng 2: 1a / 1b / 1c — khác tiêu đề + dòng phụ) */
  readonly bien = this.pa.bien;
  /** cần góc / khoảng cách mỗi khung (`huong`) */
  readonly canHuong = this.kieu === 3 || this.bien !== '';
  readonly root = h('div');
  private readonly the = h('div', 'nvk-the');
  private readonly cham = h('span', 'nvk-cham');
  private readonly chamGon = h('span', 'nvk-cham');
  private readonly than = h('div', 'nvk-than');
  private readonly gonBtn = h('button', 'nvk-gon');
  private readonly tenDau = h('b', 'nvk-ten', 'Nhiệm vụ');
  private khoa = '';
  private shown = false;
  private muiTen: HTMLElement | null = null;
  private cachEl: HTMLElement | null = null;
  private huongCu = '';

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
    if (this.kieu === 1) this.tenDau.textContent = 'Việc bây giờ';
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
    if (this.kieu) this.root.classList.add('pa', `pa-${this.kieu}`);
    if (this.bien) this.root.classList.add(`pa-1${this.bien}`);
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
  ve(k: KhungXem, noi: NoiKhung | null = null): void {
    const khoa = JSON.stringify([k, this.kieu ? noi : null]);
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
      this.muiTen = this.cachEl = null;
      this.huongCu = '';
      if (this.bien) this.tenDau.textContent = 'Nhiệm vụ';
      if (this.bien && k.chinh && !k.chinh.tra && !k.chinh.cho) {
        this.than.replaceChildren(...this.bienThe(k.chinh, noi));
        return;
      }
      if (this.kieu && k.chinh && !k.chinh.tra && !k.chinh.cho) {
        this.than.replaceChildren(...this.phuongAn(k.chinh, k.phu, noi));
        return;
      }
      if (k.chinh) out.push(k.chinh.tra ? this.o('?', k.chinh.nhan, k.chinh.buoc, 'tra') : this.chinh(k.chinh));
      if (k.phu.length) {
        if (k.chinh) out.push(h('div', 'nvk-gach'));
        out.push(this.phus(k.phu));
      }
      if (!k.chinh && !k.phu.length) out.push(h('div', 'nvk-goi-y', 'NPC có dấu ! đang có việc cho con.'));
    }
    this.than.replaceChildren(...out);
  }

  /** Phương án 3: mũi tên chỉ hướng (độ, 0 = thẳng lên màn) + khoảng cách m; `null` = ẩn. Gọi mỗi khung — chỉ ghi khi đổi. */
  huong(goc: number | null, m: number | null): void {
    if (!this.cachEl) return;
    const khoa = goc === null ? '' : `${Math.round(goc / 5) * 5}|${m === null ? '' : m < 20 ? Math.round(m) : Math.round(m / 5) * 5}`;
    if (khoa === this.huongCu) return;
    this.huongCu = khoa;
    if (this.muiTen) {
      this.muiTen.hidden = goc === null;
      if (goc !== null) this.muiTen.style.transform = `rotate(${khoa.split('|')[0]}deg)`;
    }
    const m2 = goc === null || m === null ? '' : m < 4 ? 'ngay đây' : `${khoa.split('|')[1]} m`;
    this.cachEl.textContent = this.bien ? m2 : m2 && (m2 === 'ngay đây' ? 'Ngay đây' : `Cách ${m2}`);
  }

  /**
   * Hướng 1, biến thể a / b / c (V-308 vòng 2 — `docs/tasks/2026-12-03-khung-nhiem-vu.md`): tiêu đề = mạch đang theo (tên chương / việc),
   * dòng chính = làm gì ngay, dòng phụ = đi đâu (nơi + mét, chỉ khi có đích) + còn bao nhiêu. Việc phụ không ghi trong khung.
   */
  private bienThe(c: DongChinh, noi: NoiKhung | null): HTMLElement[] {
    const [xong, tong] = c.soBuoc;
    const so = c.dem ? `${c.dem[0]}/${c.dem[1]}` : `${xong}/${tong}`;
    // nơi là NPC đã có trong câu việc → chỉ ghi mét, khỏi lặp tên
    const tenNoi = noi && !(noi.npc && c.buoc.includes(noi.ten)) ? (noi.khac ? `Ở ${noi.ten}` : noi.ten) : '';
    const cach = h('span', tenNoi || this.bien === 'c' ? 'nvk-m sau' : 'nvk-m');
    if (noi && !noi.khac) this.cachEl = cach;
    const noiDong = (): HTMLElement | null => {
      if (!noi) return null;
      const m = h('div', 'nvk-meta');
      const chu = h('span');
      if (tenNoi) chu.append(chuHan('span', '', tenNoi));
      if (!noi.khac) chu.append(cach);
      m.append(net(NV_GHIM, 14, '#8A6A52', '2.4'), chu);
      return m;
    };
    const viec = chuHan('b', 'nvk-viec', c.buoc);
    const vach = (): HTMLElement => {
      const v = h('div', 'nvk-vach');
      const i = h('i');
      i.style.width = `${Math.round(c.tiLe * 100)}%`;
      v.append(i);
      return v;
    };
    const coi = <T,>(xs: (T | null)[]): T[] => xs.filter((x): x is T => x !== null);
    if (this.bien === 'a') {
      this.tenDau.textContent = c.ten;
      const tien = h('div', 'nvk-tien');
      tien.append(vach(), h('b', 'nvk-dem', so));
      return coi([viec, noiDong(), tien]);
    }
    if (this.bien === 'b') {
      this.tenDau.replaceChildren(chuHan('span', '', c.ten), ' · ', h('b', 'nvk-dem', so));
      return coi([viec, noiDong()]);
    }
    const dong = h('div', 'nvk-meta nvk-gop');
    const chu = h('span');
    chu.append(chuHan('span', '', c.ten));
    if (noi) {
      if (tenNoi) chu.append(' · ', chuHan('span', '', tenNoi));
      if (!noi.khac) chu.append(cach);
    }
    dong.append(chu, h('b', 'nvk-dem', so));
    return [viec, dong];
  }

  /** Phương án bố cục 1–4 (V-308): việc bây giờ to nhất, tiến độ có số, phụ nhỏ / mờ. */
  private phuongAn(c: DongChinh, phu: readonly DongPhu[], noi: NoiKhung | null): HTMLElement[] {
    const [xong, tong] = c.soBuoc;
    const so = c.dem ? `${c.dem[0]}/${c.dem[1]}` : `${xong}/${tong} bước`;
    const tien = (): HTMLElement => {
      const r = h('div', 'nvk-tien');
      const vach = h('div', 'nvk-vach');
      const i = h('i');
      i.style.width = `${Math.round(c.tiLe * 100)}%`;
      vach.append(i);
      r.append(vach, h('b', 'nvk-dem', so));
      return r;
    };
    const viec = (): HTMLElement => chuHan('b', 'nvk-viec', c.buoc);
    const ghim = (text: string): HTMLElement => {
      const m = h('div', 'nvk-meta');
      m.append(net(NV_GHIM, 14, '#8A6A52', '2.4'), chuHan('span', '', text));
      return m;
    };
    const them = (): HTMLElement[] => (phu.length ? [h('div', 'nvk-them', `+${phu.length} việc phụ`)] : []);
    switch (this.kieu) {
      case 1:
        return [viec(), ghim(noi ? `${noi.ten} · ${c.ten}` : c.ten), tien(), ...them()];
      case 2: {
        const nhan = h('div', 'nvk-nhan');
        if (c.theoDoi) nhan.append(net(NV_MAT, 14, '#3E8C6A'));
        nhan.append(chuHan('span', '', noi ? `${c.ten} · ${noi.ten}` : c.ten));
        const out: HTMLElement[] = [nhan, viec(), tien()];
        if (phu.length) {
          const box = h('div', 'nvk-phus');
          for (const p of phu.slice(0, 2)) {
            const row = h('div', `nvk-phu${p.tra ? ' tra' : ''}`);
            const chu = h('div', 'nvk-phu-chu');
            chu.append(chuHan('span', 'nvk-phu-ten', p.ten), h('small', '', `Việc phụ · ${p.giaoTen}`));
            row.append(p.tra ? dauTron('?', 18) : h('i'), chu);
            if (p.dem) row.append(h('b', '', `${p.dem[0]}/${p.dem[1]}`));
            box.append(row);
          }
          out.push(h('div', 'nvk-gach'), box);
        }
        return out;
      }
      case 3: {
        const dong = h('div', 'nvk-chi');
        const tron = h('span', 'nvk-huong');
        const mui = h('span', 'nvk-mui');
        mui.append(net(MUI_TEN, 20, '#fff', '3'));
        tron.append(mui);
        const chu = h('div', 'nvk-chi-chu');
        const cach = h('small', 'nvk-cach');
        chu.append(chuHan('b', 'nvk-viec', noi ? `${noi.npc ? 'Tìm' : 'Đi tới'} ${noi.ten}` : c.buoc), cach);
        if (noi) {
          this.muiTen = mui;
          this.cachEl = cach;
          mui.hidden = true;
        } else tron.append(net(NV_GHIM, 18, '#fff', '2.6'));
        dong.append(tron, chu);
        const sau = h('div', 'nvk-sau');
        sau.append(chuHan('span', '', noi ? c.buoc : c.ten), h('b', 'nvk-dem', so));
        return [dong, sau, ...them()];
      }
      default: {
        const dong2 = h('div', 'nvk-tien4');
        dong2.append(h('b', 'nvk-dem', so));
        if (noi) dong2.append(h('span', '', `· ${noi.ten}`));
        const vach = h('div', 'nvk-vach');
        const i = h('i');
        i.style.width = `${Math.round(c.tiLe * 100)}%`;
        vach.append(i);
        return [viec(), dong2, vach];
      }
    }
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
