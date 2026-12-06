/**
 * Màn lớp học (thiết kế 2026-11-22.19, R-LOP-2…5): **sổ "Giấy + son" của Sổ từ / túi đồ** (`bag.css`, khung bảng chung R-HUD-5 qua
 * `bangFit`), dải đầu, nút đóng tròn son (Esc), cột tab mép phải = chọn khoá. Bốn cách mở:
 * - **lớp Mặc Ông** (V-333 — thiết kế 2026-12-06.4 `LopHoc-nhap-mon-*`): cột 2 ô cao có hình **Nhập môn** (lam, "Đang biên soạn" —
 *   `lopHocNhapMon.ts`) · **Bộ thủ** (ngọc — chọn cấp / lộ trình / chứng chỉ, `lopHocTrang.ts`) + hộp xác nhận thi;
 * - **giấy chứng nhận** mở thẳng từ Túi đồ (R-LOP-5 — không cột tab, không nút lộ trình / đăng ký);
 * - **lớp thầy vùng** (V-353 — `LopVung-*`, màu trúc, `lopVungTrang.ts`): tab HSK 1 · HSK 2, Sổ tiến độ, lưới 10 bài, "BÀI KẾ";
 * - **kết thử thách** của bài (đạt / chưa đạt).
 * Buổi học + bài kiểm tra **không mở ở đây** (V-243): chạm ô / "Bắt đầu thi" → đóng màn, vào lớp, chữ trên bảng đen 3D. Bản máy tính
 * (R-DIEU-9): Esc đóng, Q / E đổi tab, Enter nút chính. Lưu / thưởng do người gọi (`web/src/lopHoc.ts`). DOM: createElement / textContent.
 */
import './bag.css';
import './tuVat.css';
import './lopHoc.css';
import { bangFit } from './bang';
import { capMoDau, laKhoaBo, trangCuaCap, type OBuoi } from '../zones/lopHocView';
import { laGiayVung, oBaiVung, soTrang, trangCuaBai, type KetThuThach, type OBaiVung } from '../zones/lopVungView';
import { baiHsk12 } from '../zones/giaoTrinh/hsk12';
import { soTienDo } from '../zones/vongHoc';
import { TEN_THAY_THUNG_TRUC } from '../zones/vongHocThoai';
import { phimLop } from '../zones/phimTu';
import { nhanNut } from '../zones/phimNut';
import { KHOA_NHAP_MON, type CapView } from '../zones/lopHoc';
import { h } from './chatText';
import { STROKE, svgIcon } from './decorIcons';
import { hopXacNhan, noiDungHop, type HopMo, type LopHocHooks } from './lopHocHoc';
export type { LopHocData, LopHocHooks, LopVungHooks } from './lopHocHoc';
import { ICON_BO_THU, ICON_NHAP_MON, trangNhapMon } from './lopHocNhapMon';
import { matThay, tabCap, trangChungChi, trangTab, type HaiTrang } from './lopHocTrang';
import { trangChungChiVung, trangKetThuThach, trangKhoaVung } from './lopVungTrang';
import { matLaoTruc } from './anTruc';
import { phimNho } from './phimNho';
import { ICON_CLOSE } from './toolbarIcons';

/**
 * Màn đang xem: `hd` lớp Mặc Ông ([loTrinh] = lộ trình cả khi tab là giấy chứng nhận) · `giay` giấy chứng nhận từ Túi đồ · `vung` lớp
 * thầy vùng (trang lưới [trang], bài đang xem [bai]) · `ket` kết thử thách.
 */
type Man =
  | { k: 'hd'; cap: number; loTrinh?: boolean }
  | { k: 'giay'; v: CapView }
  | { k: 'vung'; cap: number; trang: number | null; bai: string | null; loTrinh?: boolean }
  | { k: 'ket'; cap: number; r: KetThuThach };

export class LopHocPanel {
  private readonly dim = h('div');
  private readonly root = h('section');
  private readonly dai = h('div', 'st-dai lh-dai');
  private readonly paper = h('div', 'bg-paper lh-paper');
  private readonly tabs = h('div', 'bg-tabs lh-tabs');
  private readonly phu = h('div', 'lh-phu-hop');
  private man: Man = { k: 'hd', cap: 1 };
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

  /** Lớp Mặc Ông ở tab [cap] (thiếu → khoá đang học / cấp mở / cấp đạt cao nhất). */
  moCap(cap?: number): void {
    this.man = { k: 'hd', cap: capMoDau(this.hooks.data().views, cap) };
    this.hien();
  }

  /** Mở hộp "thi" cấp [cap] trên trang cấp đó ([vuot] = thi vượt cấp). */
  moThi(cap: number, vuot: boolean): void {
    this.man = { k: 'hd', cap };
    this.hop = { kind: 'thi', cap, vuot };
    this.hien();
  }

  /** Giấy chứng nhận cấp [v] mở thẳng (Túi đồ — R-LOP-5): không cột tab. */
  moGiay(v: CapView): void {
    this.man = { k: 'giay', v };
    this.hien();
  }

  /** Lớp thầy vùng ở tab [cap] (thiếu → cấp đang học / cấp đầu). */
  moVung(cap?: number): void {
    const vs = this.vungViews();
    if (!vs.length) return;
    this.man = { k: 'vung', cap: capMoDau(vs, cap), trang: null, bai: null };
    this.hien();
  }

  /** Trang kết thử thách bài (R-VONG-2/3). */
  moKet(r: KetThuThach): void {
    this.man = { k: 'ket', cap: r.cap, r };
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

  private vungViews(): CapView[] {
    return this.hooks.vung?.data().views ?? [];
  }

  /** Các tab của màn đang xem (giấy từ Túi đồ: không tab). */
  private tabViews(): CapView[] {
    const m = this.man;
    return m.k === 'hd' ? this.hooks.data().views : m.k === 'giay' ? [] : this.vungViews();
  }

  private chonTab(cap: number): void {
    const m = this.man;
    this.man = m.k === 'hd' ? { k: 'hd', cap } : { k: 'vung', cap, trang: null, bai: null };
    this.ve();
  }

  private doiTab(d: 1 | -1): void {
    const vs = this.tabViews();
    if (!vs.length || this.man.k === 'giay') return;
    const cap = this.man.cap;
    const i = vs.findIndex((c) => c.cap === cap);
    this.chonTab(vs[(i + d + vs.length) % vs.length].cap);
  }

  private ve(): void {
    const m = this.man;
    const vs = this.tabViews();
    const v = m.k === 'giay' ? m.v : (vs.find((c) => c.cap === m.cap) ?? vs[0]);
    if (!v) return this.tat();
    const vung = m.k === 'vung' || m.k === 'ket';
    this.root.className = `lh-man-cap${vs.length ? ' co-tab' : ''}${m.k === 'hd' ? ' lh-hd' : ''}${laKhoaBo(v.cap) && m.k === 'hd' ? ' lh-bo' : ''}${v.cap === KHOA_NHAP_MON ? ' lh-nm-man' : ''}${vung ? ' lh-vung' : ''}`;
    const [dai, pages] = m.k === 'giay' ? this.giay(v) : m.k === 'hd' ? this.hd(v, m.loTrinh) : m.k === 'ket' ? this.ket(m.r) : this.vung(v, m);
    this.dai.textContent = dai;
    this.tabs.replaceChildren(
      ...vs.map((c) => {
        const hinh = m.k === 'hd' ? (c.cap === KHOA_NHAP_MON ? ICON_NHAP_MON : ICON_BO_THU) : undefined;
        return tabCap(c, c.cap === v.cap, () => this.chonTab(c.cap), hinh, vung ? 'lv-tab' : '');
      }),
    );
    const box = h('div', 'lh-trang');
    box.append(...pages);
    this.paper.replaceChildren(box);
    this.veHop();
    if (!this.root.hidden) bangFit(this.root);
  }

  /* ---------- lớp Mặc Ông ---------- */

  private hd(v: CapView, loTrinh?: boolean): [string, HaiTrang] {
    if (v.cap === KHOA_NHAP_MON) return ['Khoá Nhập môn', trangNhapMon(v, () => this.chonTab(this.hooks.data().views.find((c) => c.cap !== KHOA_NHAP_MON)?.cap ?? 0))];
    const data = this.hooks.data();
    const loai = loTrinh ? 'lo-trinh' : trangCuaCap(v);
    const dai = loai === 'lo-trinh' ? `${v.name} · Lộ trình` : loai === 'chung-chi' ? `Chứng chỉ ${v.name}` : loai === 'bien-soan' ? v.name : `Khoá ${v.name}`;
    return [
      dai,
      trangTab(loai, v, data, this.hooks.name(), {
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
          this.man = { k: 'hd', cap: c, loTrinh: true };
          this.ve();
        },
      }),
    ];
  }

  /** Giấy chứng nhận mở từ Túi đồ: bản vùng (cấp học ở thầy vùng) hay bản Học Đường — chỉ xem. */
  private giay(v: CapView): [string, HaiTrang] {
    const data = this.hooks.data();
    const t = data.khoa.exams[String(v.cap)] ?? { best: 0, passDay: data.today };
    const dai = `Chứng chỉ ${v.name}`;
    if (laGiayVung(data.khoa, v.cap)) {
      const s = soTienDo(data.khoa, v.cap, this.hooks.vung?.data().daGap ?? new Set());
      return [dai, trangChungChiVung(s, t, this.hooks.name(), undefined, { hocCap: () => {}, veLop: () => this.tat() }, true)];
    }
    const nop = () => {};
    return [dai, trangChungChi(v, t, this.hooks.name(), undefined, { dangKyTiep: nop, xemLoTrinh: nop })];
  }

  /* ---------- lớp thầy vùng ---------- */

  private vung(v: CapView, m: Extract<Man, { k: 'vung' }>): [string, HaiTrang] {
    const data = this.hooks.data();
    const vh = this.hooks.vung!;
    const daGap = vh.data().daGap;
    const lessons = [...data.lessons];
    const s = soTienDo(data.khoa, v.cap, daGap);
    if (v.status === 'dat' && !m.loTrinh && laGiayVung(data.khoa, v.cap)) {
      const t = data.khoa.exams[String(v.cap)] ?? { best: 0, passDay: data.today };
      const sau = this.vungViews().find((c) => c.cap === v.cap + 1);
      return [
        `Chứng chỉ ${v.name}`,
        trangChungChiVung(s, t, this.hooks.name(), sau, {
          hocCap: (cap) => this.chonTab(cap),
          veLop: () => {
            this.man = { ...m, loTrinh: true };
            this.ve();
          },
        }),
      ];
    }
    const ds = oBaiVung(v, baiHsk12(v.cap), data.khoa, lessons);
    const trang = Math.min(soTrang(ds.length) - 1, Math.max(0, m.trang ?? trangCuaBai(ds)));
    const bai = ds.find((o) => o.bai.id === m.bai) ?? ds.find((o) => o.state === 'dang') ?? ds[ds.length - 1] ?? null;
    const doi = (x: Partial<typeof m>) => {
      this.man = { ...m, trang, ...x };
      this.ve();
    };
    const pages = trangKhoaVung({ v, s, ds, trang, bai, khoa: data.khoa, lessons }, {
      chonBai: (o: OBaiVung) => doi({ bai: o.bai.id }),
      latTrang: (d) => doi({ trang: trang + d }),
      ngheGiang: (o) => {
        this.tat();
        vh.ngheGiang(o);
      },
      ...(vh.choiTro ? { choiTro: (o: OBaiVung, tro: string) => (this.tat(), vh.choiTro!(o, tro)) } : {}),
      ...(vh.thuThach ? { thuThach: (o: OBaiVung) => (this.tat(), vh.thuThach!(o)) } : {}),
      thi: (cap, vuot) => {
        this.hop = { kind: 'thi', cap, vuot };
        this.veHop();
      },
    });
    return [`${v.name} · ${TEN_THAY_THUNG_TRUC}`, pages];
  }

  private ket(r: KetThuThach): [string, HaiTrang] {
    const veLop = () => {
      this.man = { k: 'vung', cap: r.cap, trang: null, bai: null };
      this.ve();
    };
    const vh = this.hooks.vung;
    const pages = trangKetThuThach(r, {
      lamLai: () => {
        if (!vh?.thuThach) return veLop();
        const o = oBaiVung(this.vungViews().find((c) => c.cap === r.cap)!, baiHsk12(r.cap), this.hooks.data().khoa, [...this.hooks.data().lessons]).find((x) => x.index === r.index);
        this.tat();
        if (o) vh.thuThach(o);
      },
      baiKe: () => {
        const id = baiHsk12(r.cap)[r.index]?.id ?? null;
        this.man = { k: 'vung', cap: r.cap, trang: null, bai: id };
        this.ve();
      },
      veLop,
    });
    return [`Thử thách bài ${r.index}`, pages];
  }

  private async dangKy(cap: number): Promise<void> {
    if (this.dangGui) return;
    this.dangGui = true;
    await this.hooks.dangKy(cap).finally(() => (this.dangGui = false));
    this.man = { k: 'hd', cap };
    if (this.isOpen) this.ve();
  }

  /* ---------- hộp xác nhận ---------- */

  private veHop(): void {
    const o = this.hop && noiDungHop(this.hop);
    this.phu.hidden = !o;
    this.root.classList.toggle('co-hop', !!o);
    if (!o) return this.phu.replaceChildren();
    this.phu.replaceChildren(hopXacNhan(o, { huy: () => this.huyHop(), ok: () => this.okHop() }, this.man.k === 'hd' ? matThay() : matLaoTruc()));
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
