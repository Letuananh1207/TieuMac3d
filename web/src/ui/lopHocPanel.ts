/**
 * Màn lớp học HSK (thiết kế 2026-11-22.19, R-LOP-2…5, R-HANH-3): **sổ "Giấy + son" của Sổ từ / túi đồ** (`bag.css`, khung bảng chung
 * R-HUD-5 qua `bangFit`), dải son đầu, nút đóng tròn son (Esc), **cột tab HSK 1…6** mép phải = chọn cấp. Màn: tab cấp (chọn cấp /
 * lộ trình / chứng chỉ / đang biên soạn — `lopHocTrang.ts`) · buổi học (trang từ → câu nhanh → cuối buổi) · bài kiểm tra · kết quả
 * (`lopHocHoc.ts`) — ba màn sau không có cột tab. Hộp xác nhận: thi (vượt cấp), nộp bài, dừng bài. Bản máy tính (R-DIEU-9): Esc đóng
 * (giữa bài → hộp dừng), Q / E đổi tab, Enter nút son chính; trang từ ← / → Space R 1 / 2 ⌫; câu 1–4, ← câu trước, Enter câu sau.
 * Lưu / thưởng do người gọi (`web/src/lopHoc.ts`). DOM: createElement / textContent.
 */
import './bag.css';
import './tuVat.css';
import './lopHoc.css';
import { bangFit } from './bang';
import { tenCap, type CapView } from '../zones/lopHoc';
import { batDauBuoi, chonNhanh, cauNhanhSau, latTu, type BuoiRun } from '../zones/lopHocBuoi';
import { batDauThi, cauCuoi, chonThi, sangCau, type ExamRun } from '../zones/lopHocThi';
import { capMoDau, luoiBuoi, tienDo, trangCuaCap, type OBuoi } from '../zones/lopHocView';
import { phimLop, phimTrang } from '../zones/phimTu';
import { nhanNut } from '../zones/phimNut';
import { phatTu } from './amTu';
import { h } from './chatText';
import { STROKE, svgIcon } from './decorIcons';
import { hopXacNhan, noiDungHop, trangCauNhanh, trangKetQua, trangThi, trangTuBuoi, trangXongBuoi, type HopMo, type KetQua, type LopHocData, type LopHocHooks, type XongBuoi } from './lopHocHoc';
export type { LopHocData, LopHocHooks } from './lopHocHoc';
import { matThay, tabCap, trangTab, type HaiTrang } from './lopHocTrang';
import { NoiTheo } from './noiTheo';
import { ganPhim, phimNho } from './phimNho';
import { vuotLat } from './latTrang';
import { ICON_CLOSE } from './toolbarIcons';


type Man =
  /** [loTrinh] = xem lộ trình cả khi tab là giấy chứng nhận (cấp đã đạt) */
  | { k: 'cap'; cap: number; loTrinh?: boolean }
  | { k: 'buoi'; run: BuoiRun; moi: boolean; xong?: XongBuoi }
  | { k: 'thi'; run: ExamRun }
  | { k: 'kq'; run: ExamRun; kq: KetQua };

export class LopHocPanel {
  private readonly dim = h('div');
  private readonly root = h('section');
  private readonly dai = h('div', 'st-dai lh-dai');
  private readonly paper = h('div', 'bg-paper lh-paper');
  private readonly tabs = h('div', 'bg-tabs lh-tabs');
  private readonly truoc = h('button', 'bg-turn st-tai st-tai-trai');
  private readonly sau = h('button', 'bg-turn st-tai st-tai-phai');
  private readonly phu = h('div', 'lh-phu-hop');
  private readonly noiTheo: NoiTheo;
  private man: Man = { k: 'cap', cap: 1 };
  private hop: HopMo | null = null;
  /** từ đang trên trang từ (phát âm + đặt Nói theo một lần khi lật tới — R-AM-5) */
  private tuDang: string | null = null;
  private dangGui = false;

  constructor(private readonly hooks: LopHocHooks) {
    this.noiTheo = new NoiTheo((t) => hooks.said(t));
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
    for (const [b, d] of [[this.truoc, -1], [this.sau, 1]] as const) {
      b.type = 'button';
      b.textContent = d < 0 ? '‹' : '›';
      b.setAttribute('aria-label', d < 0 ? 'Từ trước' : 'Từ sau');
      ganPhim(b, d < 0 ? 'trangTruoc' : 'trangSau', d < 0 ? 'tl' : 'tp');
      b.addEventListener('click', () => this.latBuoi(d));
    }
    book.append(this.paper, this.dai, this.truoc, this.sau, shut);
    this.tabs.setAttribute('role', 'tablist');
    this.phu.hidden = true;
    this.root.append(book, this.tabs, this.phu);
    document.body.append(this.dim, this.root);
    window.addEventListener('resize', () => this.isOpen && this.ve());
    vuotLat(this.root, (d) => this.man.k === 'buoi' && this.man.run.phase === 'tu' && this.latBuoi(d));
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  /** Mở ở tab cấp [cap] (thiếu → khoá đang học / cấp mở / cấp đạt cao nhất). */
  moCap(cap?: number): void {
    this.man = { k: 'cap', cap: capMoDau(this.hooks.data().views, cap) };
    this.hien();
  }

  /** Mở thẳng buổi kế của khoá đang học (cấp [cap]); hết buổi → lộ trình. */
  moBuoiKe(cap: number): void {
    const v = this.hooks.data().views.find((c) => c.cap === cap);
    const o = v ? luoiBuoi(v, this.hooks.data().lessons).find((x) => x.state === 'ke') : undefined;
    if (o) this.hocBuoi(o);
    else this.man = { k: 'cap', cap };
    this.hien();
  }

  /** Mở hộp "thi" cấp [cap] trên trang cấp đó ([vuot] = thi vượt cấp). */
  moThi(cap: number, vuot: boolean): void {
    this.man = { k: 'cap', cap };
    this.hop = { kind: 'thi', cap, vuot };
    this.hien();
  }

  /** Đóng (nút đóng / Esc / chạm nền): giữa bài kiểm tra → hộp "Dừng bài kiểm tra?". */
  dong(): void {
    if (this.hop) return this.huyHop();
    if (this.man.k === 'thi') {
      this.hop = { kind: 'dung' };
      return this.ve();
    }
    this.tat();
  }

  /** Nút quay lại của máy = Esc. `true` = đã dùng. */
  back(): boolean {
    if (!this.isOpen) return false;
    this.dong();
    return true;
  }

  /** Phím khi mở (R-DIEU-9; [key] = `KeyboardEvent.key`). Mở → nuốt mọi phím (nhân vật đứng yên). */
  key(key: string, shift: boolean): boolean {
    if (!this.isOpen) return false;
    const k = key.toLowerCase();
    if (this.hop) {
      if (k === 'enter') this.okHop();
      else if (k === 'escape') this.huyHop();
      return true;
    }
    const m = this.man;
    if (m.k === 'buoi' && m.run.phase === 'tu') {
      const a = phimTrang(k, shift);
      const t = m.run.words[m.run.page];
      if (a === 'ngheTu' || a === 'ngheCau') phatTu(t, a === 'ngheCau');
      else if (a === 'noi') this.noiTheo.bam();
      else if (a === 'giong' || a === 'chua') this.noiTheo.chamPhim(a === 'giong');
      else if (a === 'truoc' || a === 'sau') this.latBuoi(a === 'sau' ? 1 : -1);
      else if (a === 'lai') this.veLoTrinh(m.run.lesson.cap);
      else if (a === 'dong') this.dong();
      return true;
    }
    const a = phimLop(k);
    if (!a) return true;
    if (a === 'dong') this.dong();
    else if (a === 'chinh') this.nutChinh()?.click();
    else if (a === 'tabTruoc' || a === 'tabSau') this.doiTab(a === 'tabSau' ? 1 : -1);
    else if (a === 'truoc' && m.k === 'thi') this.datThi(sangCau(m.run, -1));
    else if (a === 'lai' && m.k === 'buoi') this.veLoTrinh(m.run.lesson.cap);
    else if (typeof a === 'number') {
      if (m.k === 'thi') this.datThi(chonThi(m.run, a));
      else if (m.k === 'buoi' && m.run.phase === 'cau') this.datBuoi(chonNhanh(m.run, a));
    }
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
    this.tuDang = null;
    this.noiTheo.dung();
    this.hooks.closed();
  }

  /** Nút son chính đang hiện (Enter). */
  private nutChinh(): HTMLButtonElement | null {
    return this.paper.querySelector<HTMLButtonElement>('.lh-son:not(:disabled)');
  }

  private doiTab(d: 1 | -1): void {
    if (this.man.k !== 'cap') return;
    const vs = this.hooks.data().views;
    const i = vs.findIndex((c) => c.cap === (this.man.k === 'cap' ? this.man.cap : 1));
    this.man = { k: 'cap', cap: vs[(i + d + vs.length) % vs.length].cap };
    this.ve();
  }

  /* ---------- vẽ ---------- */

  private ve(): void {
    const data = this.hooks.data();
    const m = this.man;
    this.root.className = `lh-man-${m.k}${m.k === 'cap' ? ' co-tab' : ''}${m.k === 'buoi' ? ` lh-buoi-${m.run.phase}` : ''}`;
    let pages: HaiTrang;
    if (m.k === 'cap') {
      const v = data.views.find((c) => c.cap === m.cap) ?? data.views[0];
      const trangCap = m.loTrinh ? 'lo-trinh' : trangCuaCap(v);
      this.dai.textContent = trangCap === 'lo-trinh' ? `${v.name} · Lộ trình` : trangCap === 'chung-chi' ? `Chứng chỉ ${v.name}` : trangCap === 'bien-soan' ? v.name : `Khoá ${v.name}`;
      pages = this.trangCap(v, data, trangCap);
      this.tabs.replaceChildren(...data.views.map((c) => tabCap(c, c.cap === v.cap, () => {
        this.man = { k: 'cap', cap: c.cap };
        this.ve();
      })));
    } else if (m.k === 'buoi') {
      this.dai.textContent = `Buổi ${m.run.index} / ${m.run.total}`;
      pages = this.trangBuoi(m);
    } else if (m.k === 'thi') {
      this.dai.textContent = `Kiểm tra ${tenCap(m.run.cap)}`;
      pages = trangThi(m.run, { chon: (i) => this.datThi(chonThi(m.run, i)), truoc: () => this.datThi(sangCau(m.run, -1)), sau: () => this.thiSau() });
    } else {
      this.dai.textContent = `Kết quả ${tenCap(m.run.cap)}`;
      pages = trangKetQua(m.run, m.kq, {
        xemChungChi: () => this.moCap(m.run.cap),
        veLop: () => this.moCap(),
        veLoTrinh: () => this.veLoTrinh(m.run.cap),
      });
    }
    const box = h('div', 'lh-trang');
    box.append(...pages);
    this.paper.replaceChildren(box);
    const tu = m.k === 'buoi' && m.run.phase === 'tu';
    this.truoc.hidden = this.sau.hidden = !tu;
    if (tu) this.truoc.disabled = m.run.page === 0;
    this.veHop();
    if (!this.root.hidden) bangFit(this.root);
  }

  private trangCap(v: CapView, data: LopHocData, loai: ReturnType<typeof trangCuaCap>): HaiTrang {
    const thi = (cap: number, vuot: boolean): void => {
      this.hop = { kind: 'thi', cap, vuot };
      this.veHop();
    };
    return trangTab(loai, v, data, this.hooks.name(), {
      hocBuoi: (o) => this.hocBuoi(o),
      thi,
      dangKy: (c) => void this.dangKy(c),
      xemLoTrinh: (c) => this.veLoTrinh(c, true),
    });
  }

  private trangBuoi(m: Extract<Man, { k: 'buoi' }>): HaiTrang {
    const r = m.run;
    const ve = () => this.veLoTrinh(r.lesson.cap);
    if (r.phase === 'tu') {
      const t = r.words[r.page];
      if (this.tuDang !== t.id) {
        this.tuDang = t.id;
        this.noiTheo.datTu(t, false);
        phatTu(t); // loa tự phát một lần khi lật tới (R-AM-5)
      }
      return trangTuBuoi(r, this.noiTheo.el, (w) => this.hooks.anh(w), ve);
    }
    this.tuDang = null;
    if (r.phase === 'cau') return trangCauNhanh(r, { chon: (i) => this.datBuoi(chonNhanh(r, i)), sau: () => this.datBuoi(cauNhanhSau(r)), veLoTrinh: ve });
    const data = this.hooks.data();
    const v = data.views.find((c) => c.cap === r.lesson.cap);
    const x: XongBuoi = m.xong ?? { moi: false, amount: 0, td: v ? tienDo(v, data.lessons) : { done: 0, total: r.total, words: 0, wordsTotal: 0, pct: 0 }, tiep: null };
    const tiep = (): void => {
      const o = v && x.tiep ? luoiBuoi(v, data.lessons).find((b) => b.index === x.tiep?.index) : undefined;
      if (o) this.hocBuoi(o);
      else ve();
    };
    return trangXongBuoi(r, x, { tiep, veLoTrinh: ve });
  }

  /* ---------- buổi học ---------- */

  private hocBuoi(o: OBuoi): void {
    const moi = !this.hooks.data().lessons.has(o.lesson.id);
    this.man = { k: 'buoi', run: batDauBuoi(o.lesson, o.index, this.capView(o.lesson.cap).total), moi };
    this.tuDang = null;
    this.ve();
  }

  private capView(cap: number): CapView {
    return this.hooks.data().views.find((c) => c.cap === cap) ?? this.hooks.data().views[0];
  }

  private latBuoi(d: -1 | 1): boolean {
    const m = this.man;
    if (m.k !== 'buoi' || m.run.phase !== 'tu') return false;
    const r = latTu(m.run, d);
    if (r === m.run) return false;
    this.datBuoi(r);
    return true;
  }

  /** Đổi buổi đang chạy; vừa tới cuối buổi → ghi (R-LOP-3) rồi vẽ trang cuối buổi. */
  private datBuoi(r: BuoiRun): void {
    const m = this.man;
    if (m.k !== 'buoi' || r === m.run) return;
    const toiXong = r.phase === 'xong' && m.run.phase !== 'xong';
    this.man = { ...m, run: r };
    if (toiXong) this.noiTheo.dung();
    this.ve();
    if (toiXong) void this.ghiBuoi(r, m.moi);
  }

  private async ghiBuoi(r: BuoiRun, moi: boolean): Promise<void> {
    const res = await this.hooks.xongBuoi(r);
    const m = this.man;
    if (m.k !== 'buoi' || m.run !== r) return;
    const data = this.hooks.data();
    const v = data.views.find((c) => c.cap === r.lesson.cap);
    const ke = v ? luoiBuoi(v, data.lessons).find((x) => x.state === 'ke' || (x.state === 'mo' && x.index > r.index)) : undefined;
    this.man = {
      ...m,
      xong: {
        moi: moi && !!res,
        amount: res?.amount ?? 0,
        td: v ? tienDo(v, data.lessons) : { done: 0, total: r.total, words: 0, wordsTotal: 0, pct: 0 },
        tiep: ke ? { index: ke.index, ten: ke.lesson.ten } : null,
      },
    };
    this.ve();
  }

  /** Về lộ trình cấp [cap] (buổi đang dở → chưa học — R-HANH-3). [luon] = kể cả cấp đã đạt. */
  private veLoTrinh(cap: number, luon = false): void {
    this.man = { k: 'cap', cap, loTrinh: luon || this.capView(cap).status === 'dat' };
    this.noiTheo.dung();
    this.ve();
  }

  private async dangKy(cap: number): Promise<void> {
    if (this.dangGui) return;
    this.dangGui = true;
    await this.hooks.dangKy(cap).finally(() => (this.dangGui = false));
    this.man = { k: 'cap', cap };
    if (this.isOpen) this.ve();
  }

  /* ---------- bài kiểm tra ---------- */

  private datThi(r: ExamRun): void {
    if (this.man.k !== 'thi' || r === this.man.run) return;
    this.man = { k: 'thi', run: r };
    this.ve();
  }

  private thiSau(): void {
    const m = this.man;
    if (m.k !== 'thi') return;
    if (cauCuoi(m.run)) {
      this.hop = { kind: 'nop' };
      this.veHop();
    } else this.datThi(sangCau(m.run, 1));
  }

  private async nop(): Promise<void> {
    const m = this.man;
    if (m.k !== 'thi' || this.dangGui) return;
    this.dangGui = true;
    const kq = await this.hooks.nopBai(m.run).finally(() => (this.dangGui = false));
    if (!kq) return this.moCap(m.run.cap);
    this.man = { k: 'kq', run: m.run, kq };
    this.ve();
  }

  /* ---------- hộp xác nhận ---------- */

  private veHop(): void {
    const o = this.hop && noiDungHop(this.hop, this.man.k === 'thi' ? this.man.run : null);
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
    if (hp.kind === 'thi') {
      const qs = this.hooks.deThi(hp.cap, hp.vuot);
      if (qs.length) this.man = { k: 'thi', run: batDauThi(hp.cap, hp.vuot, qs) };
      this.ve();
    } else if (hp.kind === 'nop') {
      this.veHop();
      void this.nop();
    } else {
      const cap = this.man.k === 'thi' ? this.man.run.cap : undefined;
      this.moCap(cap); // dừng giữa bài: không tính lượt (R-LOP-4)
    }
  }
}
