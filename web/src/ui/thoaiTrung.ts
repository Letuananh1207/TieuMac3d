/**
 * **Khung thoại tiếng Trung** (thiết kế 2026-12-12.3 — `design/source/ThoaiTrung-*.dc.html`, đặc tả "Khung thoại tiếng Trung"; R-TRUYEN-2/4/5,
 * R-NPC-2, R-HUD-4, V-206): dùng lại khung thoại NPC (kính sương đáy màn, chân dung tròn 64, bảng tên ngọc) + "Bỏ qua" nhỏ góc trên phải.
 * Câu tiếng Trung = loa 36 (tự phát một lần, chạm = nghe lại; dùng lại nút loa `nutLoa`) + chữ Hán · pinyin · nghĩa; câu đáp 2–3 ô (ngang một
 * hàng, dọc một cột, xáo thứ tự) — đúng: ✓ ngọc 0,6 s rồi đi tiếp; sai: ô vàng mờ + "Thử lại nhé — ta nói lại:" + câu mẫu, chọn lại ngay
 * (không đếm, không lưu sai); Nói theo dùng lại nút micro son `tt-mic` + `ThuAm` (thu 3 giây → nghe mình → nghe mẫu, **không chấm**,
 * "Tiếp" là qua); ba kiểu đáp có hình phân giọng, không nhãn. Máy tính (R-DIEU-9): 1 / 2 / 3 chọn, R nghe lại, E / Space / Enter Tiếp (chờ thu: Nói theo), Esc
 * Bỏ qua. Chỉ vẽ + báo lại (`traLoi`, `het`, `dong`) — chấm / ghi ở `truyen.ts`. DOM bằng createElement / textContent.
 */
import { boQua, CAU_DAI, cauTen, dungBuoc, loiCoTen, soChuHan, type Buoc, type KieuDap } from '../zones/truyen/buoc';
import type { CauTrung, DapAn, Nhip } from '../zones/truyen/canh';
import { amThoaiPath } from '../zones/truyen/am';
import { TEN_NPC_TRUYEN } from '../zones/truyen/hoi1';
import { THU_GIAY } from '../zones/tuVatView';
import { phatAm } from './amTu';
import { h } from './chatText';
import { STROKE, svgIcon, type SvgNode } from './decorIcons';
import { npcFace } from './npcFace';
import { phimNho } from './phimNho';
import { nutLoa } from './theTu';
import { ThuAm } from './thuAm';
import { ICON_MIC } from './tuVatIcons';
import './tuVat.css';
import './thoaiTrung.css';

/** giữ ô đúng trước khi đi tiếp (ms) */
const DUNG_MS = 600;
/** chờ âm mẫu phát (ms) — như thẻ từ */
const MAU_MS = 1300;
const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

const path = (d: string): SvgNode => ['path', { d }];
const ICON_TIEP: readonly SvgNode[] = [path('M9 6l6 6-6 6')];
const ICON_BO_QUA: readonly SvgNode[] = [path('M6 7l5 5-5 5'), path('M13 7l5 5-5 5')];
const ICON_DUNG: readonly SvgNode[] = [path('M5.5 12.5l4.2 4.2 8.8-9.4')];
const ICON_PHAT: readonly SvgNode[] = [['path', { d: 'M8 5.5v13l10.5-6.5z', fill: 'currentColor', stroke: 'none' }]];
const ICON_LAI: readonly SvgNode[] = [path('M4 12a8 8 0 1 0 2.4-5.7'), path('M4 4v5h5')];
/** hình phân giọng ba kiểu đáp: mặt cười (hài) · tia sét (ngầu) · trái tim (thật thà) */
const ICON_KIEU: Readonly<Record<KieuDap, readonly SvgNode[]>> = {
  hai: [['circle', { cx: '12', cy: '12', r: '8.5' }], path('M8.5 13.5c1.8 2.4 5.2 2.4 7 0'), path('M9.2 9.6h.01M14.8 9.6h.01')],
  ngau: [['path', { d: 'M13.5 3L6 13.2h5.2L10.5 21 18 10.8h-5.2z', fill: 'currentColor' }]],
  that: [['path', { d: 'M12 20s-7-4.4-7-9.6A4 4 0 0 1 12 8a4 4 0 0 1 7 2.4C19 15.6 12 20 12 20z', fill: 'currentColor' }]],
};

const net = (nodes: readonly SvgNode[], size: number, w = '2.2'): SVGElement => svgIcon(nodes, size, undefined, { ...STROKE, 'stroke-width': w });

export interface ThoaiTrungMo {
  /** mã phần cảnh — mã câu hỏi `<ma>-<chỉ số nhịp>` (chấm lần đầu ở `truyen.ts`) */
  ma: string;
  npc: string;
  ten: string;
  nhip: readonly Nhip[];
  /** tên người chơi (chữ Việt) cho "我叫 [Tên]"; chưa có → "我叫……" */
  tenMinh: string | null;
  /** thay xưng hô trong lời Việt (R-NPC-11) */
  xung: (s: string) => string;
}

export interface ThoaiTrungCb {
  /** chọn một câu đáp / nói theo xong ([dung] — chỉ lần đầu được tính, `truyen.ts` giữ) */
  traLoi(q: string, dung: boolean, tag?: string): void;
  /** hết phần */
  het(): void;
  /** đóng giữa chừng (Bỏ qua ở câu hỏi / Esc) — cảnh chưa xong */
  dong(): void;
}

type CheDoNoi = 'cho' | 'thu' | 'xong';

export class ThoaiTrung {
  private readonly root = h('section', 'ttr');
  private readonly anh = h('div', 'ttr-anh');
  private readonly tenEl = h('div', 'ttr-ten');
  private readonly boQuaEl = h('button', 'ttr-bo-qua');
  private readonly than = h('div', 'ttr-than');
  private readonly day = h('div', 'ttr-day');
  private readonly thuAm = new ThuAm();
  private o: ThoaiTrungMo | null = null;
  private cb: ThoaiTrungCb | null = null;
  private buoc: Buoc[] = [];
  private j = 0;
  /** lần vẽ — việc hẹn giờ của bước cũ thì bỏ */
  private lan = 0;
  private ban: string | null = null;
  /** âm của câu đang hiện (R = nghe lại) */
  private amHien: string | null = null;
  /** nút chọn bằng phím 1–3 / nút Tiếp / nút micro của bước đang hiện */
  private chonPhim: (() => void)[] = [];
  private tiepFn: (() => void) | null = null;
  private micFn: (() => void) | null = null;
  private readonly phimFn = (e: KeyboardEvent): void => this.phim(e);

  constructor(private readonly onBan: (npc: string | null) => void) {
    this.root.setAttribute('role', 'dialog');
    this.root.hidden = true;
    this.boQuaEl.type = 'button';
    this.boQuaEl.append(h('span', '', 'Bỏ qua'), net(ICON_BO_QUA, 14), phimNho('Esc', 'tp'));
    this.boQuaEl.addEventListener('click', () => this.boQua());
    this.root.append(this.anh, this.tenEl, this.boQuaEl, this.than, this.day);
    document.body.append(this.root);
  }

  get isOpen(): boolean {
    return this.o !== null;
  }

  /** Mở một phần cảnh: dựng bước từ nhịp (câu đáp xáo trộn) rồi vẽ bước đầu. */
  mo(o: ThoaiTrungMo, cb: ThoaiTrungCb): void {
    this.buoc = dungBuoc(o.nhip, Math.random);
    if (!this.buoc.length) return void cb.het();
    this.o = o;
    this.cb = cb;
    this.root.hidden = false;
    this.root.setAttribute('aria-label', `Nói chuyện với ${o.ten}`);
    document.body.classList.add('talking');
    window.addEventListener('keydown', this.phimFn, { capture: true });
    this.onBan(o.npc);
    this.ve(0);
  }

  private dong(cach: 'het' | 'dong'): void {
    const cb = this.cb;
    if (!this.o || !cb) return;
    this.lan++;
    this.boBan();
    this.o = null;
    this.cb = null;
    this.root.hidden = true;
    document.body.classList.remove('talking');
    window.removeEventListener('keydown', this.phimFn, { capture: true });
    this.onBan(null);
    if (cach === 'het') cb.het();
    else cb.dong();
  }

  private boBan(): void {
    this.thuAm.dungThu();
    this.thuAm.bo(this.ban);
    this.ban = null;
  }

  private tiep(): void {
    if (this.j + 1 < this.buoc.length) this.ve(this.j + 1);
    else this.dong('het');
  }

  private boQua(): void {
    const k = boQua(this.buoc, this.j);
    if (typeof k === 'number') this.ve(k);
    else this.dong(k);
  }

  /* ---------- vẽ ---------- */

  private ve(j: number): void {
    const o = this.o;
    const b = this.buoc[j];
    if (!o || !b) return;
    this.j = j;
    this.lan++;
    this.boBan();
    this.amHien = null;
    this.chonPhim = [];
    this.tiepFn = null;
    this.micFn = null;
    this.than.replaceChildren();
    this.day.replaceChildren();
    this.root.className = `ttr ttr-${b.k}`;
    this.nguoi(b.k === 'noi-theo' ? undefined : b.ai);
    if (b.k === 'loi') this.veLoi(b);
    else if (b.k === 'chon') this.veChon(b);
    else if (b.k === 'noi-theo') this.veNoiTheo(b);
    else this.veDap3(b);
  }

  /** Chân dung + bảng tên: [ai] `undefined` = NPC của khung, `''` = lời kể (không chân dung), tên khác = người khác trong cảnh. */
  private nguoi(ai: string | undefined): void {
    const o = this.o;
    if (!o) return;
    const ke = ai === '';
    this.root.classList.toggle('ke', ke);
    this.anh.replaceChildren();
    if (ke) return;
    const ten = ai ?? o.ten;
    const ma = ai === undefined ? o.npc : Object.keys(TEN_NPC_TRUYEN).find((k) => TEN_NPC_TRUYEN[k] === ai);
    const f = ma ? npcFace(ma) : undefined;
    if (f) {
      const img = h('img', f.kind === 'chan-dung' ? 'chan-dung' : '');
      img.src = f.url;
      img.alt = '';
      this.anh.append(img);
    } else this.anh.append(h('span', 'ttr-anh-chu', ten.trim().charAt(0).toUpperCase()));
    this.tenEl.textContent = ten;
  }

  private veLoi(b: Extract<Buoc, { k: 'loi' }>): void {
    const o = this.o;
    if (!o) return;
    if (b.cau) {
      if (b.viet) this.than.append(h('p', 'ttr-dan', o.xung(b.viet)));
      this.than.append(this.khoiCau(b.cau, false));
      this.tuPhat(b.cau);
    } else {
      const p = h('p', 'ttr-loi', o.xung(b.viet));
      p.append(h('span', 'ttr-loi-cham'));
      this.than.append(p);
    }
    this.nutTiep(b.nut ?? 'Tiếp', () => this.tiep());
  }

  private veChon(b: Extract<Buoc, { k: 'chon' }>): void {
    const o = this.o;
    if (!o) return;
    const dan = h('p', 'ttr-dan', o.xung(b.dan));
    const cauEl = h('div', 'ttr-cau-cho');
    if (b.cau) {
      cauEl.append(this.khoiCau(b.cau, b.anNghia));
      this.tuPhat(b.cau);
    }
    this.than.append(dan, cauEl);
    const hang = h('div', 'ttr-daps');
    const lan = this.lan;
    let xong = false;
    const nuts = b.dap.map(({ d, dung }, k) => {
      const nut = this.oDap(d, k);
      const bam = (): void => {
        if (xong || nut.disabled || lan !== this.lan) return;
        this.cb?.traLoi(`${o.ma}-${b.i}`, dung, b.tag);
        if (dung) {
          xong = true;
          nut.classList.add('dung');
          const dau = h('span', 'ttr-dau');
          dau.append(net(ICON_DUNG, 13, '3'));
          nut.append(dau);
          for (const n of nuts) if (n !== nut) n.classList.add('mo');
          window.setTimeout(() => lan === this.lan && this.tiep(), DUNG_MS);
          return;
        }
        // sai: ô vàng mờ, NPC nói lại câu mẫu, chọn lại ngay (V-206 — không đếm, không lưu)
        nut.classList.add('sai');
        nut.disabled = true;
        if (typeof b.nhac === 'string') {
          dan.textContent = o.xung(b.nhac);
          return;
        }
        dan.textContent = 'Thử lại nhé — ta nói lại:';
        cauEl.replaceChildren(this.khoiCau(b.nhac, false));
        this.tuPhat(b.nhac);
      };
      nut.addEventListener('click', bam);
      this.chonPhim.push(bam);
      return nut;
    });
    hang.append(...nuts);
    this.day.append(hang);
  }

  /** Ô câu đáp: câu tiếng Trung (chữ Hán · pinyin · nghĩa) hoặc chữ Việt (hỏi nghĩa). */
  private oDap(d: DapAn, k: number): HTMLButtonElement {
    const nut = h('button', 'ttr-dap');
    nut.type = 'button';
    if (typeof d === 'string') {
      nut.classList.add('viet');
      nut.append(h('span', 'ttr-dap-viet', this.o?.xung(d) ?? d));
    } else {
      const c = cauTen(d, this.o?.tenMinh ?? null);
      const han = h('span', 'ttr-dap-han');
      han.lang = 'zh';
      han.append(c.han);
      if (c.ten) han.append(h('span', 'ttr-ten-minh', c.ten), c.cuoi);
      nut.append(han, h('span', 'ttr-dap-py', c.py), h('span', 'ttr-dap-nghia', c.nghia));
    }
    nut.append(phimNho(String(k + 1)));
    return nut;
  }

  private veNoiTheo(b: Extract<Buoc, { k: 'noi-theo' }>): void {
    const o = this.o;
    if (!o) return;
    this.than.append(h('p', 'ttr-dan', o.xung(b.dan)), this.khoiCau(b.cau, false));
    this.tuPhat(b.cau);
    const lan = this.lan;
    const mau = amThoaiPath(b.cau.am);
    const tiep = (): void => {
      this.cb?.traLoi(`${o.ma}-${b.i}`, true, b.tag);
      this.tiep();
    };
    const veCho = (che: CheDoNoi, conGiay = THU_GIAY): void => {
      if (lan !== this.lan) return;
      this.day.replaceChildren();
      this.tiepFn = null;
      this.micFn = null;
      if (che === 'xong') {
        const hang = h('div', 'ttr-noi-xong');
        if (this.ban) hang.append(this.nutPhu('Nghe mình', () => void (this.ban && this.thuAm.nghe(this.ban))));
        if (mau) hang.append(this.nutPhu('Nghe mẫu', () => phatAm(mau)));
        const lai = h('button', 'ttr-noi-lai');
        lai.type = 'button';
        lai.append(net(ICON_LAI, 16), h('span', '', 'Nói lại'));
        lai.addEventListener('click', () => void noi());
        hang.append(lai);
        this.day.append(hang);
        this.nutTiep('Tiếp', tiep);
        return;
      }
      const mic = h('button', `tt-mic ttr-mic${che === 'thu' ? ' dang' : ''}`);
      mic.type = 'button';
      const song = h('span', 'tt-song');
      for (let k = 0; k < 8; k++) song.append(h('i'));
      mic.append(net(ICON_MIC, 22), h('span', 'nhan', che === 'thu' ? 'Đang nghe…' : 'Nói theo'));
      if (che === 'thu') mic.append(song);
      mic.append(phimNho('E'));
      const bam = (): void => {
        if (che === 'thu') this.thuAm.dungThu();
        else void noi();
      };
      mic.addEventListener('click', bam);
      this.micFn = bam;
      this.day.append(mic);
      if (che === 'cho') this.day.append(h('span', 'ttr-goi-y', 'Chạm rồi nói to — 3 giây'));
      else {
        const dem = h('div', 'ttr-dem');
        const vach = h('span', 'ttr-dem-vach');
        const day = h('i');
        day.style.width = `${(conGiay / THU_GIAY) * 100}%`;
        vach.append(day);
        dem.append(h('span', 'ttr-dem-chu', `còn ${conGiay} giây`), vach);
        this.day.append(dem);
      }
    };
    /** thu 3 giây → nghe mình → nghe mẫu; không thu được → mẫu → chờ → mẫu (như thẻ từ) */
    const noi = async (): Promise<void> => {
      if (lan !== this.lan) return;
      this.boBan();
      const con = (): boolean => lan === this.lan;
      if (this.thuAm.micOk) {
        veCho('thu');
        let n = THU_GIAY;
        const hen = window.setInterval(() => {
          n = Math.max(0, n - 1);
          if (con() && this.thuAm.dangThu) veCho('thu', n);
        }, 1000);
        const url = await this.thuAm.thu(THU_GIAY * 1000);
        window.clearInterval(hen);
        if (!con()) return void (url && URL.revokeObjectURL(url));
        if (url) {
          this.ban = url;
          veCho('xong');
          await this.thuAm.nghe(url);
          if (con() && mau) phatAm(mau);
          return;
        }
      }
      if (mau) {
        phatAm(mau);
        await wait(MAU_MS + 2000);
        if (!con()) return;
        phatAm(mau);
      }
      veCho('xong');
    };
    veCho('cho');
  }

  private veDap3(b: Extract<Buoc, { k: 'dap3' }>): void {
    const o = this.o;
    if (!o) return;
    const p = h('p', 'ttr-loi', o.xung(b.viet));
    p.append(h('span', 'ttr-loi-cham'));
    this.than.append(p);
    const hang = h('div', 'ttr-daps');
    b.dap.forEach((d, k) => {
      const nut = h('button', `ttr-dap ttr-kieu ${d.kieu}`);
      nut.type = 'button';
      const hinh = h('span', 'ttr-kieu-hinh');
      hinh.append(net(ICON_KIEU[d.kieu], 18, '2'));
      nut.append(hinh, h('span', 'ttr-dap-viet', o.xung(loiCoTen(d.noi, o.tenMinh))), phimNho(String(k + 1)));
      const bam = (): void => {
        // chỉ đổi lời NPC đáp lại (R-TRUYEN-4)
        this.lan++;
        this.chonPhim = [];
        this.than.replaceChildren();
        this.day.replaceChildren();
        this.root.className = 'ttr ttr-loi';
        this.nguoi(b.ai);
        const loi = h('p', 'ttr-loi', o.xung(d.dap));
        loi.append(h('span', 'ttr-loi-cham'));
        this.than.append(loi);
        this.nutTiep('Tiếp', () => this.tiep());
      };
      nut.addEventListener('click', bam);
      this.chonPhim.push(bam);
      hang.append(nut);
    });
    this.day.append(hang);
  }

  /* ---------- thành phần ---------- */

  /** Khối câu tiếng Trung: loa 36 + chữ Hán · pinyin · nghĩa ([anNghia] = không lộ nghĩa — câu hỏi nghĩa). */
  private khoiCau(c: CauTrung, anNghia: boolean): HTMLElement {
    const khoi = h('div', 'ttr-cau');
    const src = amThoaiPath(c.am);
    const loa = nutLoa(h('button', 'ttr-loa'), src, 18, 'Nghe lại');
    loa.addEventListener('click', (e) => {
      e.stopPropagation();
      if (src) phatAm(src);
    });
    loa.append(phimNho('R'));
    const cot = h('div', 'ttr-cau-chu');
    const t = cauTen(c, this.o?.tenMinh ?? null);
    if (t.han) {
      const han = h('div', `ttr-han${soChuHan(t.han) >= CAU_DAI ? ' dai' : ''}`);
      han.lang = 'zh';
      han.append(t.han);
      if (t.ten) han.append(h('span', 'ttr-ten-minh', t.ten), t.cuoi);
      cot.append(han);
    }
    cot.append(h('div', `ttr-py${t.han ? '' : ' chinh'}`, t.py));
    if (!anNghia) cot.append(h('div', 'ttr-nghia', t.nghia));
    khoi.append(loa, cot);
    return khoi;
  }

  /** Câu hiện → tự phát một lần (R-AM-11); thiếu âm → chỉ chữ. */
  private tuPhat(c: CauTrung): void {
    const src = amThoaiPath(c.am);
    this.amHien = src;
    if (src) phatAm(src);
  }

  private nutTiep(nhan: string, fn: () => void): void {
    const b = h('button', 'ttr-tiep');
    b.type = 'button';
    b.append(h('span', '', nhan), net(ICON_TIEP, 18), phimNho('E'));
    b.addEventListener('click', fn);
    this.tiepFn = fn;
    this.day.append(b);
  }

  private nutPhu(nhan: string, fn: () => void): HTMLButtonElement {
    const b = h('button', 'ttr-phu');
    b.type = 'button';
    const tam = h('span', 'ttr-phu-tam');
    tam.append(svgIcon(ICON_PHAT, 12));
    b.append(tam, h('span', '', nhan));
    b.addEventListener('click', fn);
    return b;
  }

  /* ---------- phím (bản máy tính — R-DIEU-9) ---------- */

  private phim(e: KeyboardEvent): void {
    if (!this.o || e.repeat) return;
    const k = e.key;
    let xong = true;
    if (k === 'Escape') this.boQua();
    else if (/^[1-3]$/.test(k) && this.chonPhim[Number(k) - 1]) this.chonPhim[Number(k) - 1]();
    else if (k === 'e' || k === 'E' || k === ' ' || k === 'Enter') {
      if (this.tiepFn) this.tiepFn();
      else if (this.micFn) this.micFn();
      else xong = false;
    } else if ((k === 'r' || k === 'R') && this.amHien) phatAm(this.amHien);
    else xong = false;
    if (xong) {
      e.preventDefault();
      e.stopPropagation();
    }
  }
}
