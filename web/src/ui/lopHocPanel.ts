/**
 * Màn lớp học HSK (thiết kế 2026-11-22.19, R-LOP-2…5): **sổ "Giấy + son" của Sổ từ / túi đồ** (`bag.css`, khung bảng chung R-HUD-5 qua
 * `bangFit`), dải son đầu (khoá Bộ thủ: ngọc), nút đóng tròn son (Esc), **cột tab khoá Học Đường Nhập môn · Bộ thủ** (V-333 — ô HSK ẩn; + tab tạm giấy chứng nhận HSK cũ mở từ Túi đồ) mép phải = chọn khoá. Màn: tab cấp (chọn cấp / lộ trình /
 * chứng chỉ / đang biên soạn — `lopHocTrang.ts`) + hộp xác nhận thi. Buổi học + bài kiểm tra **không mở ở đây nữa** (V-243 — thiết kế
 * 2026-11-22.25): chạm ô buổi / "Bắt đầu thi" → đóng màn, vào lớp ngồi án, chữ trên bảng đen 3D (`web/src/buoiGiang.ts`). Bản máy tính
 * (R-DIEU-9): Esc đóng, Q / E đổi tab, Enter nút son chính. Lưu / thưởng do người gọi (`web/src/lopHoc.ts`). DOM: createElement /
 * textContent.
 */
import './bag.css';
import './tuVat.css';
import './lopHoc.css';
import { bangFit } from './bang';
import { capMoDau, laKhoaBo, trangCuaCap, type OBuoi } from '../zones/lopHocView';
import { phimLop } from '../zones/phimTu';
import { nhanNut } from '../zones/phimNut';
import type { CapView } from '../zones/lopHoc';
import { h } from './chatText';
import { STROKE, svgIcon } from './decorIcons';
import { hopXacNhan, noiDungHop, type HopMo, type LopHocData, type LopHocHooks } from './lopHocHoc';
export type { LopHocData, LopHocHooks } from './lopHocHoc';
import { matThay, tabCap, trangTab, type HaiTrang } from './lopHocTrang';
import { phimNho } from './phimNho';
import { ICON_CLOSE } from './toolbarIcons';

/** Tab cấp đang xem; [loTrinh] = xem lộ trình cả khi tab là giấy chứng nhận (cấp đã đạt). */
interface Man {
  cap: number;
  loTrinh?: boolean;
}

export class LopHocPanel {
  private readonly dim = h('div');
  private readonly root = h('section');
  private readonly dai = h('div', 'st-dai lh-dai');
  private readonly paper = h('div', 'bg-paper lh-paper');
  private readonly tabs = h('div', 'bg-tabs lh-tabs');
  private readonly phu = h('div', 'lh-phu-hop');
  private man: Man = { cap: 1 };
  private hop: HopMo | null = null;
  private dangGui = false;

  constructor(private readonly hooks: LopHocHooks) {
    this.dim.id = 'lopHocDim';
    this.dim.hidden = true;
    this.dim.addEventListener('pointerdown', () => this.dong());
    this.root.id = 'lopHocPanel';
    this.root.hidden = true;
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', 'Lớp học');
    const book = h('div', 'bg-book');
    const shut = h('button', 'bg-close');
    shut.type = 'button';
    shut.setAttribute('aria-label', 'Đóng lớp học');
    shut.append(svgIcon(ICON_CLOSE, 22, undefined, { ...STROKE, 'stroke-width': '3.4' }), phimNho(nhanNut('dong')));
    shut.addEventListener('click', () => this.dong());
    book.append(this.paper, this.dai, shut);
    this.tabs.setAttribute('role', 'tablist');
    this.phu.hidden = true;
    this.root.append(book, this.tabs, this.phu);
    document.body.append(this.dim, this.root);
    window.addEventListener('resize', () => this.isOpen && this.ve());
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  /** Mở ở tab cấp [cap] (thiếu → khoá đang học / cấp mở / cấp đạt cao nhất). */
  moCap(cap?: number): void {
    this.man = { cap: capMoDau(this.hooks.data().views, cap) };
    this.hien();
  }

  /** Mở hộp "thi" cấp [cap] trên trang cấp đó ([vuot] = thi vượt cấp). */
  moThi(cap: number, vuot: boolean): void {
    this.man = { cap };
    this.hop = { kind: 'thi', cap, vuot };
    this.hien();
  }

  /** Đóng (nút đóng / Esc / chạm nền): hộp đang mở → đóng hộp. */
  dong(): void {
    if (this.hop) return this.huyHop();
    this.tat();
  }

  /** Nút quay lại của máy = Esc. `true` = đã dùng. */
  back(): boolean {
    if (!this.isOpen) return false;
    this.dong();
    return true;
  }

  /** Phím khi mở (R-DIEU-9; [key] = `KeyboardEvent.key`). Mở → nuốt mọi phím (nhân vật đứng yên). */
  key(key: string, _shift: boolean): boolean {
    if (!this.isOpen) return false;
    const k = key.toLowerCase();
    if (this.hop) {
      if (k === 'enter') this.okHop();
      else if (k === 'escape') this.huyHop();
      return true;
    }
    const a = phimLop(k);
    if (a === 'dong') this.dong();
    else if (a === 'chinh') this.paper.querySelector<HTMLButtonElement>('.lh-son:not(:disabled)')?.click();
    else if (a === 'tabTruoc' || a === 'tabSau') this.doiTab(a === 'tabSau' ? 1 : -1);
    return true;
  }

  private hien(): void {
    this.root.hidden = false;
    this.dim.hidden = false;
    this.ve();
  }

  private tat(): void {
    this.root.hidden = true;
    this.dim.hidden = true;
    this.hop = null;
    this.hooks.closed();
  }

  private doiTab(d: 1 | -1): void {
    const vs = this.hooks.data().views;
    const i = vs.findIndex((c) => c.cap === this.man.cap);
    this.man = { cap: vs[(i + d + vs.length) % vs.length].cap };
    this.ve();
  }

  private ve(): void {
    const data = this.hooks.data();
    const m = this.man;
    const v = data.views.find((c) => c.cap === m.cap) ?? data.views[0];
    this.root.className = `lh-man-cap co-tab${laKhoaBo(v.cap) ? ' lh-bo' : ''}`; // khoá Bộ thủ: băng tiêu đề ngọc (thiết kế 2026-11-24.1)
    const trangCap = m.loTrinh ? 'lo-trinh' : trangCuaCap(v);
    this.dai.textContent = trangCap === 'lo-trinh' ? `${v.name} · Lộ trình` : trangCap === 'chung-chi' ? `Chứng chỉ ${v.name}` : trangCap === 'bien-soan' ? v.name : `Khoá ${v.name}`;
    const pages = this.trangCap(v, data, trangCap);
    this.tabs.replaceChildren(
      ...data.views.map((c) =>
        tabCap(c, c.cap === v.cap, () => {
          this.man = { cap: c.cap };
          this.ve();
        }),
      ),
    );
    const box = h('div', 'lh-trang');
    box.append(...pages);
    this.paper.replaceChildren(box);
    this.veHop();
    if (!this.root.hidden) bangFit(this.root);
  }

  private trangCap(v: CapView, data: LopHocData, loai: ReturnType<typeof trangCuaCap>): HaiTrang {
    return trangTab(loai, v, data, this.hooks.name(), {
      hocBuoi: (o: OBuoi) => {
        this.tat();
        this.hooks.vaoBuoi(o);
      },
      thi: (cap, vuot) => {
        this.hop = { kind: 'thi', cap, vuot };
        this.veHop();
      },
      dangKy: (c) => void this.dangKy(c),
      xemLoTrinh: (c) => {
        this.man = { cap: c, loTrinh: true };
        this.ve();
      },
    });
  }

  private async dangKy(cap: number): Promise<void> {
    if (this.dangGui) return;
    this.dangGui = true;
    await this.hooks.dangKy(cap).finally(() => (this.dangGui = false));
    this.man = { cap };
    if (this.isOpen) this.ve();
  }

  /* ---------- hộp xác nhận ---------- */

  private veHop(): void {
    const o = this.hop && noiDungHop(this.hop);
    this.phu.hidden = !o;
    this.root.classList.toggle('co-hop', !!o);
    if (!o) return this.phu.replaceChildren();
    this.phu.replaceChildren(hopXacNhan(o, { huy: () => this.huyHop(), ok: () => this.okHop() }, matThay()));
  }

  private huyHop(): void {
    this.hop = null;
    this.veHop();
  }

  private okHop(): void {
    const hp = this.hop;
    if (!hp) return;
    this.hop = null;
    this.tat();
    this.hooks.vaoThi(hp.cap, hp.vuot);
  }
}
