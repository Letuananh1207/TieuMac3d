/**
 * Gợi ý thao tác — hàng ô phím ở đáy màn (thiết kế 2026-11-22.21 "Thông báo" (d), `.tb-goi-y`; V-201): không nền; máy tính = các cặp
 * **ô phím chung** (`phimNho`, biến thể hàng `.phim-hang` — R-DIEU-9) + nhãn chữ trên cảnh, thường trực khi còn ở chế độ; cảm ứng = một
 * cặp chip biểu tượng chạm + câu ngắn, **chỉ 3 lần đầu** vào mỗi chế độ (đếm `localStorage`, hỏng thì coi như lần đầu, không ghi).
 * Nhiều nơi cùng đặt (vườn, câu cá, trang trí, măng): nơi đặt sau cùng còn hiện thắng. Nội dung: `zones/thongBao.ts` `GOI_Y`.
 */
import { conGoiYCham, docDem, GOI_Y, goiYKhoa, type CapGoiY, type CheDoGoiY } from '../zones/thongBao';
import { phimNho } from './phimNho';
import './thongBao.css';

const NS = 'http://www.w3.org/2000/svg';

function h<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

/** Biểu tượng chạm (ngón tay + vòng chạm, nét trắng 14). */
function iconCham(): SVGSVGElement {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('width', '14');
  s.setAttribute('height', '14');
  s.setAttribute('aria-hidden', 'true');
  for (const d of ['M9 12V5.5a1.5 1.5 0 0 1 3 0V11', 'M12 10.5V9a1.5 1.5 0 0 1 3 0v2', 'M15 11a1.5 1.5 0 0 1 3 0v3.5a6 6 0 0 1-6 6h-.6a5 5 0 0 1-4-2l-2.6-3.6a1.4 1.4 0 0 1 2.2-1.7L9 15', 'M6 6.5a4.5 4.5 0 0 1 9 0']) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke', 'currentColor');
    p.setAttribute('stroke-width', '2');
    p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('stroke-linejoin', 'round');
    s.append(p);
  }
  return s;
}

function demCham(c: CheDoGoiY): number {
  try {
    return docDem(localStorage.getItem(goiYKhoa(c)));
  } catch {
    return 0;
  }
}

function ghiDem(c: CheDoGoiY, n: number): void {
  try {
    localStorage.setItem(goiYKhoa(c), String(n));
  } catch {
    /* không lưu được → lần sau vẫn gợi ý */
  }
}

interface Dat {
  cheDo: CheDoGoiY;
  /** nhãn của cặp đang mờ (vd. "Đặt" khi chỗ đỏ) */
  mo: string | null;
}

class GoiYHang {
  private readonly el = h('div');
  private readonly nguon = new Map<string, Dat>();
  private ve = '';
  /** cảm ứng: chế độ đang hiện → lần này có hiện không (quyết lúc vào chế độ) */
  private chamVao: CheDoGoiY | null = null;
  private chamHien = false;
  private hen = 0;

  constructor() {
    this.el.id = 'tbGoiY';
    this.el.className = 'tb-goi-y';
    this.el.hidden = true;
    this.el.setAttribute('role', 'note');
    document.body.append(this.el);
    window.addEventListener('resize', () => this.datViTri());
  }

  dat(nguon: string, cheDo: CheDoGoiY | null, mo: string | null): void {
    const cu = this.nguon.get(nguon);
    if (cheDo === null) {
      if (!cu) return;
      this.nguon.delete(nguon);
    } else {
      if (cu && cu.cheDo === cheDo && cu.mo === mo) return;
      this.nguon.delete(nguon); // đặt lại → lên cuối (thắng)
      this.nguon.set(nguon, { cheDo, mo });
    }
    this.ve_();
  }

  private ve_(): void {
    const d = [...this.nguon.values()].pop() ?? null;
    const may = document.body.classList.contains('ban-may');
    const nd = d ? GOI_Y[d.cheDo] : null;
    // cảm ứng: vào chế độ mới → quyết hiện theo số lần đã vào, rồi đếm
    if (!may && d?.cheDo !== this.chamVao) {
      this.chamVao = d?.cheDo ?? null;
      this.chamHien = false;
      if (d && nd?.cham) {
        const n = demCham(d.cheDo);
        this.chamHien = conGoiYCham(n);
        ghiDem(d.cheDo, n + 1);
      }
    }
    const hien = !!d && !!nd && (may ? nd.may.length > 0 : !!nd.cham && this.chamHien);
    const khoa = hien && d && nd ? `${may}|${d.cheDo}|${d.mo}` : '';
    if (khoa === this.ve) return;
    const doiNoiDung = !!this.ve && !!khoa;
    this.ve = khoa;
    if (!hien || !d || !nd) {
      this.an();
      return;
    }
    const dung = (): void => {
      this.el.replaceChildren(...(may ? nd.may.map((c) => this.cap(c, c.nhan === d.mo)) : [this.capCham(nd.cham ?? '')]));
      this.el.classList.toggle('cham', !may);
      this.el.hidden = false;
      this.datViTri();
    };
    window.clearTimeout(this.hen);
    if (typeof this.el.animate !== 'function') return dung();
    this.el.getAnimations().forEach((a) => a.cancel());
    if (doiNoiDung && !this.el.hidden) {
      // đổi nội dung: mờ chéo 160
      this.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 80, fill: 'forwards' }).onfinish = () => {
        dung();
        this.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 80, fill: 'forwards' });
      };
    } else {
      dung();
      this.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: 'forwards' });
    }
  }

  private an(): void {
    if (this.el.hidden) return;
    if (typeof this.el.animate !== 'function') {
      this.el.hidden = true;
      return;
    }
    this.el.getAnimations().forEach((a) => a.cancel());
    this.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).onfinish = () => {
      if (!this.ve) this.el.hidden = true;
    };
  }

  /** Một cặp: ô phím (nhiều ô cùng việc cách 3) + nhãn. */
  private cap(c: CapGoiY, mo: boolean): HTMLElement {
    const e = h('span', `tb-cap${mo ? ' mo' : ''}`);
    const phim = h('span', 'tb-phims');
    for (const p of c.phim) phim.append(this.oPhim(phimNho(p)));
    if (c.phim.length) e.append(phim);
    e.append(h('span', 'tb-chu tb-nhan-goi-y', c.nhan));
    return e;
  }

  private oPhim(k: HTMLElement): HTMLElement {
    k.classList.add('phim-hang');
    return k;
  }

  private capCham(text: string): HTMLElement {
    const e = h('span', 'tb-cap');
    const chip = h('span', 'phim-o phim-hang tb-o-cham');
    chip.append(iconCham());
    e.append(chip, h('span', 'tb-chu tb-nhan-goi-y', text));
    return e;
  }

  /**
   * Chỗ hàng: trang trí → ngay trên dải kho cách 16; máy tính → giữa đáy cách 22, chạm thanh công cụ thì dời phải cách mép thanh 24;
   * cảm ứng dọc → đáy 196; ngang → đỉnh thanh + 8 (thanh thu gọn → 37).
   */
  private datViTri(): void {
    if (this.el.hidden) return;
    const s = this.el.style;
    s.left = '';
    s.bottom = '';
    s.transform = '';
    const body = document.body;
    const khay = body.classList.contains('decorating')
      ? [document.getElementById('decorTray'), document.getElementById('decorStrip')].find((e) => e && e.getBoundingClientRect().height > 0)
      : null;
    if (khay) {
      s.bottom = `${innerHeight - khay.getBoundingClientRect().top + 16}px`;
      return;
    }
    if (!body.classList.contains('ban-may')) return; // CSS lo dọc / ngang
    // mép phải thật của thanh = ô / tai xa nhất (nền thanh máy tính trải cả bề ngang)
    const nav = document.getElementById('toolbar');
    let phai = 0;
    if (nav && !nav.classList.contains('tb-hidden')) {
      for (const c of nav.children) {
        const r = c.getBoundingClientRect();
        if (r.width > 0 && r.right <= innerWidth && r.bottom > innerHeight - 120) phai = Math.max(phai, r.right);
      }
    }
    const trai = (innerWidth - this.el.offsetWidth) / 2;
    if (phai > 0 && trai < phai + 24) {
      s.left = `${phai + 24}px`;
      s.transform = 'none';
    }
  }
}

let mot: GoiYHang | null = null;

/**
 * Đặt / bỏ gợi ý của [nguon] ("vuon", "cau", "trangTri", "mang"…): [cheDo] `null` = bỏ. [mo] = nhãn cặp đang không làm được (ô mờ).
 * Gọi mỗi khung được — chỉ đụng DOM khi đổi.
 */
export function datGoiY(nguon: string, cheDo: CheDoGoiY | null, mo: string | null = null): void {
  if (!mot && cheDo === null) return;
  (mot ??= new GoiYHang()).dat(nguon, cheDo, mo);
}
