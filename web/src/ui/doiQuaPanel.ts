/**
 * Bảng Đổi quà ở NPC chủ trò (R-DIEM-5/6, thiết kế 2026-12-02.2 — artboard `DoiQua-{doc,ngang,moi-choi-doc,da-doi-doc,xac-nhan-*,
 * vua-doi-*}`, đặc tả `design/docs/screen_specs.md` mục "Điểm trò + bảng Đổi quà"). Khung gỗ + giấy (Thung Trúc: khung trúc), băng tên
 * theo vùng (Long Cung: ô đề mây cắt từ bộ trò 2026-11-24.2; Thung Trúc: băng trúc; Kỳ Văn Uyển: biển gỗ), nút son × cắt từ bộ trò.
 * Dọc: thẻ nằm; ngang: thẻ đứng 5 cột. Hộp xác nhận = hộp xác nhận Sách mẫu (`.sm-*` — sachMau.css). Vừa đổi: thông báo sự kiện
 * V-201 trên bảng (`baoNhan` `taiCho` — không bay). Cỡ gốc co theo khung bảng chung (`bangFit`, R-HUD-5). DOM bằng `createElement`.
 */
import './sachMau.css';
import './doiQua.css';
import type { BangQua, QuaThe } from '../zones/doiQuaView';
import type { DiemMa, Qua } from '../zones/diemTro';
import type { FarmGood } from '../zones/nong';
import { bangFit } from './bang';
import { diemIcon } from './diemHinh';
import { isHinh } from './hinh';
import { hinhUrl } from './hinh.g';
import { goodImg } from './khoNongArt';
import { npcFace } from './npcFace';
import { ganPhim } from './phimNho';
import { ANH_KHUNG_DE } from './tro/troArt';
import nutDong from './tro/nut-dong.webp';

/** Băng tên + khung theo vùng của chủ trò. */
export type DoiQuaVung = 'long-cung' | 'thung-truc' | 'ky-van';

export interface DoiQuaMo {
  npc: string;
  ten: string;
  noi: string;
  vung: DoiQuaVung;
  bang: BangQua;
}

export interface DoiQuaHooks {
  /** người chơi bấm "Đổi · n" trong hộp xác nhận; trả bảng mới (đã trừ điểm) hoặc `null` = không đổi được */
  doi(q: Qua): Promise<BangQua | null>;
  dong(): void;
  tap?(): void;
}

const h = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};

const NS = 'http://www.w3.org/2000/svg';
/** Hình chờ concept: áo (trang phục) / mái nhà (đồ trang trí) nét mờ + "hình chờ concept". */
function choConcept(loai: Qua['loai'], size: number): HTMLElement {
  const box = h('div', 'dq-cho');
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('width', String(Math.round(size * 0.36)));
  s.setAttribute('height', String(Math.round(size * 0.36)));
  s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', loai === 'trang-phuc' ? 'M8 4l-5 3 2 4 3-1v10h8V10l3 1 2-4-5-3a4 4 0 0 1-8 0z' : 'M3 11l9-7 9 7M5 10v10h14V10');
  p.setAttribute('fill', 'none');
  p.setAttribute('stroke', '#A8977F');
  p.setAttribute('stroke-width', '1.8');
  p.setAttribute('stroke-linecap', 'round');
  p.setAttribute('stroke-linejoin', 'round');
  s.append(p);
  box.append(s, h('span', '', 'hình chờ concept'));
  return box;
}

const CA: ReadonlySet<string> = new Set(['ca-diec-giong', 'ca-chep-giong', 'ca-vang-giong', 'ga-trang', 'ga-nau', 'vit', 'ngong', 'tho', 'bo-con']);

/**
 * Hình món quà cỡ [size]: hình minh hoạ nhóm `qua-diem-tro` (`qua-<mã>`, thiết kế 2026-12-03.1) → hình vật nuôi có sẵn của Kho nông
 * trại → ô "hình chờ concept".
 */
export function quaHinh(q: Pick<Qua, 'id' | 'loai'>, size: number): HTMLElement {
  const ma = `qua-${q.id}`;
  if (isHinh(ma)) {
    const img = h('img', 'dq-hinh');
    img.src = hinhUrl(ma);
    img.alt = '';
    img.draggable = false;
    img.style.width = img.style.height = `${Math.round(size * 0.86)}px`;
    return img;
  }
  if (CA.has(q.id)) {
    const img = goodImg(q.id as FarmGood, '');
    img.classList.add('dq-hinh');
    img.style.width = `${Math.round(size * 0.78)}px`;
    return img;
  }
  return choConcept(q.loai, size);
}

const LOAI_CLS: Readonly<Record<Qua['loai'], string>> = { 'trang-phuc': 'tp', 'trong-nha': 'nha', vuon: 'vuon', 'vat-nuoi': 'nuoi' };

export class DoiQuaPanel {
  private readonly root = h('div', 'dq');
  private mo: DoiQuaMo | null = null;
  private hop: Qua | null = null;
  private dang = false;
  /** món vừa đổi → dòng phụ thẻ nảy khi vẽ lại */
  private nay: string | null = null;

  constructor(private readonly k: DoiQuaHooks) {
    this.root.id = 'doiQua';
    this.root.hidden = true;
    document.body.append(this.root);
    window.addEventListener('resize', () => this.mo && this.ve());
  }

  get isOpen(): boolean {
    return !!this.mo;
  }

  open(o: DoiQuaMo): void {
    this.mo = o;
    this.hop = null;
    this.root.hidden = false;
    document.body.classList.add('doi-qua-open');
    this.ve();
  }

  close(): void {
    if (!this.mo) return;
    this.mo = null;
    this.hop = null;
    this.root.hidden = true;
    this.root.replaceChildren();
    document.body.classList.remove('doi-qua-open');
    this.k.dong();
  }

  /** Nút quay lại / Esc: đóng hộp xác nhận trước, rồi bảng. */
  back(): boolean {
    if (!this.mo) return false;
    if (this.hop) {
      this.hop = null;
      this.ve();
    } else this.close();
    return true;
  }

  /** Phím: Esc = quay lại; Enter trong hộp = Đổi. */
  key(key: string): boolean {
    if (!this.mo) return false;
    if (key === 'Escape') return this.back();
    if (key === 'Enter' && this.hop) {
      void this.doi();
      return true;
    }
    return false;
  }

  private ve(): void {
    const o = this.mo;
    if (!o) return;
    const doc = window.innerHeight > window.innerWidth;
    const b = o.bang;
    const khung = h('div', `dq-khung ${doc ? 'doc' : 'ngang'} vung-${o.vung}`);
    khung.setAttribute('role', 'dialog');
    khung.setAttribute('aria-label', b.tieuDe);
    const giay = h('div', 'dq-giay');
    const trong = h('div', 'dq-trong');
    trong.append(this.dau(o, doc));
    if (doc) {
      const dem = h('div', 'dq-dem');
      dem.append(h('b', '', b.soMon), h('span', '', b.loai), h('i'));
      trong.append(dem);
    }
    if (b.goiY) trong.append(h('div', 'dq-goiy', b.goiY));
    const ds = h('div', 'dq-ds');
    for (const m of b.mon) ds.append(this.the(m, b.game));
    trong.append(ds);
    if (doc) trong.append(h('span', 'dq-chan', b.chan));
    giay.append(trong);
    khung.append(giay, this.bangTen(o), this.nutDong());
    const kids: HTMLElement[] = [h('div', 'dq-veil'), khung];
    if (this.hop) kids.push(h('div', 'dq-veil hop'), this.hopXacNhan(this.hop, b, doc));
    this.root.replaceChildren(...kids);
    bangFit(khung); // khung bảng chung (R-HUD-5)
    this.nay = null;
  }

  private dau(o: DoiQuaMo, doc: boolean): HTMLElement {
    const b = o.bang;
    const dau = h('div', 'dq-dau');
    const mat = h('span', 'dq-mat');
    const face = npcFace(o.npc);
    if (face) {
      const img = h('img');
      img.src = face.url;
      img.alt = '';
      mat.append(img);
    } else mat.hidden = true; // chủ trò chưa có ảnh mặt (`design/models/anh/<mã>-mat.png`) → không ô tròn trống
    const ten = h('div', 'dq-ten');
    ten.append(h('b', '', o.ten), h('span', '', o.noi));
    const quy = h('div', 'dq-quy');
    const so = h('span', 'dq-so');
    so.append(diemIcon(b.game, doc ? 28 : 30), String(b.tong));
    so.setAttribute('aria-label', `${b.tong} ${b.don}`);
    const hn = h('span', b.du ? 'dq-hn du' : 'dq-hn', b.homNay);
    const vach = h('i', 'dq-vach');
    const v = h('i');
    v.style.width = `${Math.round(b.vach * 100)}%`;
    vach.append(v);
    hn.append(vach);
    quy.append(so, hn);
    dau.append(mat, ten, quy);
    return dau;
  }

  private the(m: QuaThe, game: DiemMa): HTMLElement {
    const t = h('div', `dq-the${m.nut.k === 'co' ? ' co' : ''}`);
    const o = h('div', 'dq-o');
    o.append(quaHinh(m.qua, 74));
    const tt = h('div', 'dq-tt');
    const loai = h('span', `dq-loai ${LOAI_CLS[m.qua.loai]}`, m.nhan);
    const phu = h('span', 'dq-phu', m.phu);
    if (this.nay === m.qua.id) phu.classList.add('nay');
    tt.append(h('div', '', ''), h('b', 'dq-tenmon', m.qua.ten), phu);
    tt.firstElementChild?.append(loai);
    const gia = h('div', 'dq-gia');
    const g = h('span', 'dq-gia-so');
    g.append(diemIcon(game, 18), String(m.qua.gia));
    const nut = h('button', `dq-nut ${m.nut.k}`);
    nut.type = 'button';
    if (m.nut.k === 'doi') {
      nut.textContent = 'Đổi';
      nut.addEventListener('click', () => {
        this.k.tap?.();
        this.hop = m.qua;
        this.ve();
      });
    } else if (m.nut.k === 'thieu') {
      nut.disabled = true;
      nut.append(`Còn thiếu ${m.nut.n}`, diemIcon(game, 16));
    } else {
      nut.disabled = true;
      nut.append('✓ Đã có');
    }
    gia.append(g, nut);
    t.append(o, tt, gia);
    return t;
  }

  private bangTen(o: DoiQuaMo): HTMLElement {
    const box = h('div', 'dq-bang');
    const chu = h('b', '', o.bang.tieuDe);
    if (o.vung === 'long-cung' && ANH_KHUNG_DE) {
      const img = h('img');
      img.src = ANH_KHUNG_DE;
      img.alt = '';
      box.append(img);
    } else if (o.vung === 'thung-truc') for (const x of [18, 50, 82]) {
      const d = h('i', 'dq-dot');
      d.style.left = `${x}%`;
      box.append(d);
    }
    box.append(chu);
    return box;
  }

  private nutDong(): HTMLElement {
    const b = h('button', 'dq-dong');
    b.type = 'button';
    b.setAttribute('aria-label', 'Đóng');
    const img = h('img');
    img.src = nutDong;
    img.alt = '';
    b.append(img);
    b.addEventListener('click', () => {
      this.k.tap?.();
      this.close();
    });
    return b;
  }

  /** Hộp xác nhận (artboard `DoiQua-xac-nhan-*`) = hộp Sách mẫu: ô hình + "Đổi {món}?" · Đang có · Giá −n · Còn lại · Thôi / Đổi · n. */
  private hopXacNhan(q: Qua, b: BangQua, doc: boolean): HTMLElement {
    const dlg = h('div', 'sm-dlg dq-hop');
    dlg.setAttribute('role', 'alertdialog');
    dlg.setAttribute('aria-label', `Đổi ${q.ten}?`);
    dlg.style.width = `${doc ? 330 : 420}px`;
    const inner = h('div', 'sm-in');
    const hd = h('div', 'sm-hd');
    const slot = h('div', 'sm-slot dq-o');
    slot.append(quaHinh(q, 70));
    const tx = h('div');
    const noi = q.loai === 'vat-nuoi' ? 'vào Kho nông trại' : q.loai === 'trang-phuc' ? 'vào Túi đồ' : 'vào túi, về nhà để đặt';
    const nhan = { 'trang-phuc': 'Trang phục', 'trong-nha': 'Trong nhà', vuon: 'Vườn', 'vat-nuoi': 'Vật nuôi' }[q.loai];
    tx.append(h('div', 'sm-ti', `Đổi ${q.ten}?`), h('div', 'sm-st', `${nhan} · ${noi}`));
    hd.append(slot, tx);
    const row = (label: string, val: string, icon: boolean, am = false): HTMLElement => {
      const r = h('div', 'sm-r', label);
      const v = h('b', am ? 'am' : '');
      if (icon) v.append(diemIcon(b.game, 22));
      v.append(val);
      r.append(v);
      return r;
    };
    const bts = h('div', 'sm-bts');
    const thoi = h('button', 'sm-bt sm-thoi', 'Thôi');
    thoi.type = 'button';
    ganPhim(thoi, 'huy');
    thoi.addEventListener('click', () => {
      this.k.tap?.();
      this.hop = null;
      this.ve();
    });
    const doi = h('button', 'sm-bt sm-buy');
    doi.type = 'button';
    doi.append(diemIcon(b.game, 22), `Đổi · ${q.gia}`);
    ganPhim(doi, 'xacNhan');
    doi.addEventListener('click', () => void this.doi());
    bts.append(thoi, doi);
    inner.append(hd, h('div', 'sm-line'), row('Đang có', String(b.tong), true), row('Giá', `−${q.gia}`, false, true), row('Còn lại', String(b.tong - q.gia), true), bts);
    dlg.append(inner);
    return dlg;
  }

  private async doi(): Promise<void> {
    const q = this.hop;
    const o = this.mo;
    if (!q || !o || this.dang) return;
    this.dang = true;
    try {
      this.hop = null;
      const moi = await this.k.doi(q);
      if (moi && this.mo === o) {
        o.bang = moi;
        this.nay = q.id;
      }
    } finally {
      this.dang = false;
      if (this.mo) this.ve();
    }
  }
}
