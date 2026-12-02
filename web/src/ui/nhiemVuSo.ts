/**
 * Sổ nhiệm vụ (R-NHIEM-8/11; thiết kế 2026-12-02.1 (A)): **khung sổ Lớp học** (gỗ đệm, giấy, dải son "Nhiệm vụ", nút đóng son —
 * `bag.css` + khung bảng chung R-HUD-5 qua `bangFit`) + cột tab phải **Đang làm · Đã xong · Danh hiệu**. Dọc: một trang (danh sách →
 * thẻ chi tiết khi chạm dòng); ngang / máy: hai trang (trái danh sách, phải chi tiết việc đang chọn, mặc định việc theo dõi). Hết
 * tuyến → trang Đạt mục tiêu. Esc / chạm nền / × đóng; Q / E đổi tab. Trang dựng ở `nhiemVuSoTrang.ts`. DOM bằng createElement.
 */
import './bag.css';
import './tuVat.css';
import './nhiemVuSo.css';
import { bangFit } from './bang';
import type { Chuong } from '../zones/nhiemVu/kieu';
import type { ViecTd } from '../zones/nhiemVu/xem';
import { nhanNut } from '../zones/phimNut';
import { h } from './chatText';
import { STROKE, svgIcon } from './decorIcons';
import { phimNho } from './phimNho';
import { ICON_CLOSE } from './toolbarIcons';
import { trangChiTiet, trangDang, trangDanhHieu, trangDat, trangXong, type SoData } from './nhiemVuSoTrang';

export type { SoData } from './nhiemVuSoTrang';

type Tab = 'dang' | 'xong' | 'danh-hieu';
const TABS: readonly Tab[] = ['dang', 'xong', 'danh-hieu'];

export interface SoHooks {
  data(): SoData;
  /** theo dõi việc [v]; `null` = bỏ theo dõi */
  theoDoi(v: ViecTd | null): void;
  /** "Đi tới": mở bản đồ lớn chỉ đích của việc (không tự dịch chuyển) */
  diToi(v: ViecTd | null): void;
  deo(c: Chuong): Promise<void>;
  /** sổ vừa mở / đóng (nhân vật đứng / đi lại) */
  doi(open: boolean): void;
}

const ngang = (): boolean => document.body.classList.contains('ban-may') || matchMedia('(orientation: landscape)').matches;

export class NhiemVuSo {
  private readonly dim = h('div');
  private readonly root = h('section');
  private readonly paper = h('div', 'bg-paper nvs-paper');
  private readonly tabs = h('div', 'bg-tabs nvs-tabs');
  private tab: Tab = 'dang';
  /** việc đang xem chi tiết (dọc: `null` = danh sách) */
  private xem: string | null = null;
  private chonDh: Chuong | null = null;
  /** người chơi bấm "Để sau" ở trang Đạt mục tiêu → xem danh sách */
  private boDat = false;

  constructor(private readonly hooks: SoHooks) {
    this.dim.id = 'nhiemVuDim';
    this.dim.hidden = true;
    this.dim.addEventListener('pointerdown', () => this.dong());
    this.root.id = 'nhiemVuPanel';
    this.root.hidden = true;
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', 'Nhiệm vụ');
    const book = h('div', 'bg-book');
    const shut = h('button', 'bg-close');
    shut.type = 'button';
    shut.setAttribute('aria-label', 'Đóng sổ nhiệm vụ');
    shut.append(svgIcon(ICON_CLOSE, 22, undefined, { ...STROKE, 'stroke-width': '3.4' }), phimNho(nhanNut('dong')));
    shut.addEventListener('click', () => this.dong());
    book.append(this.paper, h('div', 'st-dai nvs-dai', 'Nhiệm vụ'), shut);
    this.tabs.setAttribute('role', 'tablist');
    this.root.append(book, this.tabs);
    document.body.append(this.dim, this.root);
    window.addEventListener('resize', () => this.isOpen && this.ve());
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  /** Mở ở tab Đang làm (cuộn tới việc theo dõi); [tab] = tab khác (thông báo danh hiệu → Danh hiệu). */
  mo(tab: Tab = 'dang'): void {
    this.tab = tab;
    this.xem = null;
    this.chonDh = null;
    this.root.hidden = false;
    this.dim.hidden = false;
    document.body.classList.add('nv-so-open');
    this.ve();
    this.hooks.doi(true);
  }

  dong(): void {
    if (!this.isOpen) return;
    if (this.xem && !ngang()) {
      this.xem = null; // dọc: thẻ chi tiết → về danh sách trước
      this.ve();
      return;
    }
    this.root.hidden = true;
    this.dim.hidden = true;
    document.body.classList.remove('nv-so-open');
    this.hooks.doi(false);
  }

  /** Mở / đóng (phím L). */
  toggle(): void {
    if (this.isOpen) {
      this.xem = null;
      this.dong();
    } else this.mo();
  }

  back(): boolean {
    if (!this.isOpen) return false;
    this.dong();
    return true;
  }

  /** Phím khi mở: Esc đóng, L đóng, Q / E đổi tab; mở → nuốt mọi phím (nhân vật đứng yên). */
  key(key: string): boolean {
    if (!this.isOpen || !key) return this.isOpen;
    const k = key.toLowerCase();
    if (k === 'escape') this.dong();
    else if (k === 'l') this.toggle();
    else if (k === 'q' || k === 'e') this.doiTab(k === 'e' ? 1 : -1);
    return true;
  }

  /** Dữ liệu đổi khi đang mở → vẽ lại. */
  lamMoi(): void {
    if (this.isOpen) this.ve();
  }

  private doiTab(d: 1 | -1): void {
    this.tab = TABS[(TABS.indexOf(this.tab) + d + TABS.length) % TABS.length];
    this.xem = null;
    this.ve();
  }

  private ve(): void {
    const d = this.hooks.data();
    const hai = ngang();
    this.root.className = `co-tab${hai ? ' hai' : ''}`;
    this.tabs.replaceChildren(...TABS.map((t) => this.nutTab(t, d)));
    const pages: HTMLElement[] = [];
    if (this.tab === 'dang') {
      const viec = [...d.t.dang, ...d.t.phu];
      const dangXem = viec.find((v) => v.id === this.xem) ?? null;
      if (d.t.dat && !this.boDat && !dangXem) {
        pages.push(trangDat(d, { nang: () => this.diToi(null), deSau: () => ((this.boDat = true), this.ve()) }));
        if (hai) pages.push(trangDang(d, (v) => this.chon(v)));
      } else if (hai) {
        const ct = dangXem ?? d.theoDoi ?? viec[0] ?? null;
        pages.push(trangDang(d, (v) => this.chon(v)));
        if (ct) pages.push(this.chiTiet(ct, d, false));
      } else pages.push(dangXem ? this.chiTiet(dangXem, d, true) : trangDang(d, (v) => this.chon(v)));
    } else if (this.tab === 'xong') pages.push(trangXong(d));
    else {
      pages.push(trangDanhHieu(d, this.chonDh, { chon: (c) => ((this.chonDh = c), this.ve()), deo: (c) => void this.hooks.deo(c).then(() => this.ve()) }));
    }
    const box = h('div', 'nvs-trangs');
    box.append(...pages);
    this.paper.replaceChildren(box);
    bangFit(this.root);
    // cuộn tới việc theo dõi
    box.querySelector('.nvs-chuong.dang')?.scrollIntoView?.({ block: 'nearest' });
  }

  private chiTiet(v: ViecTd, d: SoData, quay: boolean): HTMLElement {
    return trangChiTiet(v, d, {
      quay: quay
        ? () => {
            this.xem = null;
            this.ve();
          }
        : null,
      theoDoi: (on) => {
        this.hooks.theoDoi(on ? v : null);
        this.ve();
      },
      diToi: () => this.diToi(v),
    });
  }

  private chon(v: ViecTd): void {
    this.xem = v.id;
    this.ve();
  }

  private diToi(v: ViecTd | null): void {
    this.xem = null;
    this.dong();
    if (this.isOpen) this.dong();
    this.hooks.diToi(v);
  }

  private nutTab(t: Tab, d: SoData): HTMLButtonElement {
    const on = t === this.tab;
    const b = h('button', `bg-tab st-tab nvs-tab${on ? ' on' : ''}`);
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', String(on));
    const ten = t === 'dang' ? 'Đang làm' : t === 'xong' ? 'Đã xong' : 'Danh hiệu';
    const phu =
      t === 'dang' ? `${d.t.dang.filter((v) => !v.cho).length + d.t.phu.length} việc` : t === 'xong' ? `${d.daCo.length + d.t.phuXong.length} việc` : (d.deo?.danhHieu ?? '—');
    b.append(h('b', '', ten), h('span', 'nvs-tab-phu', phu));
    if (t === 'dang' && d.t.soTra > 0) b.append(h('span', 'nvs-tab-cham', String(d.t.soTra)));
    b.addEventListener('click', () => {
      this.tab = t;
      this.xem = null;
      this.ve();
    });
    return b;
  }
}
