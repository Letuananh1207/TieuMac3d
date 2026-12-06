/**
 * Hệ thông báo chung "vật phẩm bay" (thiết kế 2026-11-22.21 — `design/docs/screen_specs.md` mục "Thông báo", components `.tb-*`; V-201):
 * **không khung, không dải / viên thuốc**. (a) [baoNhan] — hình món to giữa màn + vầng sáng + sao + "{Tên} x{n}", giữ rồi bay theo vệt
 * chấm vào **nút Túi đồ** (mọi món, kể cả món Nông trại; Văn tiền = xu to); gộp cùng món, khác món xếp hàng (`zones/thongBao.ts`).
 * (b) [baoLoi] chữ đỏ ấm viền nâu son, rung ngang, hình món xám + ✕. (c) [baoTin] chữ trắng viền. Gợi ý thao tác: `ui/goiY.ts`.
 * Lớp trên cảnh + HUD, dưới bảng; `pointer-events: none`. DOM dựng bằng `createElement`.
 */
import { HangThongBao, MA_NHIEU_MON, NHIP, NHIP_DONG, NHIP_GIAM, type DangHien, type MonBao } from '../zones/thongBao';
import { canhAm } from './canhAm';
import { hinhImg } from './hinh';
import './thongBao.css';

/** Vẽ hình món ở cỡ [size] px (mỗi lần gọi một phần tử mới). */
export type VeHinh = (size: number) => Element;

/** Một món nhận được. */
export interface MonNhan {
  /** mã món — cùng mã thì gộp "x{n}" */
  id: string;
  ten: string;
  n?: number;
  ve: VeHinh;
  /** Văn tiền: chữ "+{n} Văn tiền" + dòng lý do */
  tien?: boolean;
  lyDo?: string | null;
  /** đang trong bảng (cửa hàng): hiện trên bảng, không bay, mờ tại chỗ */
  taiCho?: boolean;
  /** chữ dòng chính thay "{Tên} x{n}" (vd "Đã mua {món}" — sách mẫu trang phục, thiết kế 2026-11-22.28) */
  chu?: string;
  /** phần chữ vàng sau [chu] ("Danh hiệu mới: **Tú tài**" — thiết kế 2026-12-02.1 (E)) */
  vang?: string;
  /** đích bay thay nút Túi đồ (danh hiệu mới → khung nhiệm vụ góc màn — R-NHIEM-8); trả `null` → mờ tại chỗ */
  dich?: () => Element | null;
}

type Mon = MonBao & Omit<MonNhan, 'n'>;

/** Bảng đang mở → không bay, mờ tại chỗ (thiết kế: "bảng khác đang mở"). */
const BANG_MO = ['bag-open', 'sach-mau-open', 'doi-qua-open', 'thung-open', 'kho-nong-open', 'cua-hang-nong-open', 'cua-hang', 'ao-open', 'map-open', 'area-map', 'garden-panel', 'talking', 'at-table'];

const giamChuyenDong = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const banMay = (): boolean => document.body.classList.contains('ban-may');
const ngang = (): boolean => typeof matchMedia === 'function' && matchMedia('(orientation: landscape) and (max-height: 600px)').matches;

/** Cỡ hình món / cỡ khi chạm đích theo màn (dọc 96 / 36 · ngang 80 / 32 · máy 112 / 40). */
function coHinh(): { co: number; dich: number } {
  if (banMay()) return { co: 112, dich: 40 };
  return ngang() ? { co: 80, dich: 32 } : { co: 96, dich: 36 };
}

function h<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

const canAnimate = (e: Element): boolean => typeof e.animate === 'function';

/** Đích bay: nút Túi đồ; thanh thu gọn → tai "‹"; thanh ẩn / không thấy → `null` (thu nhỏ + mờ tại chỗ). */
function dichTuiDo(): Element | null {
  const nav = document.getElementById('toolbar');
  if (!nav || nav.classList.contains('tb-hidden')) return null;
  const e = nav.classList.contains('tb-an') ? nav.querySelector('.tb-tab') : nav.querySelector('.tb-tuiDo .tb-disc');
  const r = e?.getBoundingClientRect();
  return e && r && r.width > 0 && r.bottom > 0 && r.top < innerHeight ? e : null;
}

const tam = (e: Element): { x: number; y: number } => {
  const r = e.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

/** Đích chạm: nảy 1,12× 200 ms + quầng vàng 400 ms (giảm chuyển động: sáng tĩnh 600 ms). */
function nayDich(e: Element): void {
  if (!canAnimate(e)) return;
  if (giamChuyenDong()) {
    e.animate([{ filter: 'drop-shadow(0 0 8px rgba(255,214,120,.95))' }, { filter: 'drop-shadow(0 0 8px rgba(255,214,120,.95))' }], { duration: 600 });
    return;
  }
  e.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 200, easing: 'ease-out' });
  e.animate([{ filter: 'drop-shadow(0 0 0 rgba(255,214,120,0))' }, { filter: 'drop-shadow(0 0 10px rgba(255,214,120,.95))' }, { filter: 'drop-shadow(0 0 0 rgba(255,214,120,0))' }], { duration: 400 });
}

/** Điểm trên đường bậc hai [a] → [c] (điểm uốn [b]) tại [t]. */
const bacHai = (a: { x: number; y: number }, b: { x: number; y: number }, c: { x: number; y: number }, t: number): { x: number; y: number } => ({
  x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * b.x + t * t * c.x,
  y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * b.y + t * t * c.y,
});

class ThongBao {
  private readonly lop = h('div');
  private readonly dong = h('div', 'tb-dong');
  private readonly giam = giamChuyenDong();
  private readonly hang = new HangThongBao<Mon>((n) => ({ id: MA_NHIEU_MON, n, ten: `${n} món vào túi`, ve: (s) => hinhImg('tui-do', s) }), this.giam);
  private readonly dom = new Map<DangHien<Mon>, HTMLElement>();
  private chay = false;
  private moc = 0;
  private dongTimer = 0;
  private dongKhoa = '';

  constructor() {
    this.lop.id = 'thongBao';
    this.lop.setAttribute('aria-live', 'polite');
    this.dong.hidden = true;
    this.dong.setAttribute('role', 'status');
    this.lop.append(this.dong);
    document.body.append(this.lop);
  }

  nhan(m: MonNhan): void {
    const che = document.body.classList.contains('covered');
    const mon: Mon = { ...m, n: m.n ?? 1, lyDo: m.lyDo ?? null };
    const g = this.hang.dangGiu;
    const kieu = this.hang.them(mon, che);
    if (kieu === 'gopHien' && g) this.capNhatSo(g, true);
    this.batDau();
  }

  private batDau(): void {
    if (this.chay) return;
    this.chay = true;
    this.moc = performance.now();
    requestAnimationFrame(this.buoc);
  }

  private readonly buoc = (now: number): void => {
    const dt = Math.min(100, now - this.moc);
    this.moc = now;
    if (!document.body.classList.contains('covered')) {
      for (const b of this.hang.tick(dt)) {
        if (b.loai === 'vao') this.vao(b.hien);
        else if (b.loai === 'bay') this.bay(b.hien);
        else this.xong(b.hien);
      }
    } else this.hang.catKhiChe();
    if (this.hang.rong) {
      this.chay = false;
      return;
    }
    requestAnimationFrame(this.buoc);
  };

  /** Dựng báo món + hoạt ảnh vào (hình 0,6 → 1,08 → 1, y +24 → 0, mờ 0 → 1). */
  private vao(d: DangHien<Mon>): void {
    const m = d.mon;
    const { co } = coHinh();
    const size = Math.round(m.tien ? co * 0.88 : co);
    const tren = m.taiCho || BANG_MO.some((c) => document.body.classList.contains(c));
    const el = h('div', `tb-nhan${tren ? ' tb-tren-bang' : ''}${m.tien ? ' tb-tien' : ''}`);
    el.style.setProperty('--tb-co', `${size}px`);
    const than = h('div', 'tb-than');
    const sang = h('span', 'tb-sang');
    const hinh = h('span', 'tb-hinh');
    hinh.append(m.ve(size));
    const sao = h('span', 'tb-saos');
    for (let i = 0; i < 6; i++) sao.append(h('i', `tb-sao s${i}`));
    const chu = h('div', 'tb-chu tb-ten');
    than.append(sang, sao, hinh, chu);
    than.append(h('div', 'tb-chu tb-lydo')); // lý do Văn tiền / dòng phụ ("Vào Kho nông trại") — trống thì ẩn
    el.append(than);
    this.lop.append(el);
    this.dom.set(d, el);
    this.capNhatSo(d, false);
    if (!canAnimate(than)) return;
    if (this.giam) than.animate([{ opacity: 0 }, { opacity: 1 }], { duration: NHIP_GIAM.vao, fill: 'both' });
    else {
      than.animate(
        [
          { opacity: 0, transform: 'translateY(24px) scale(.6)' },
          { opacity: 1, transform: 'translateY(0) scale(1.08)', offset: 0.7 },
          { opacity: 1, transform: 'translateY(0) scale(1)' },
        ],
        { duration: NHIP.vao, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'both' },
      );
      sang.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 400, easing: 'ease-out', fill: 'both' });
    }
  }

  /** Chữ "{Tên} x{n}" / "+{n} Văn tiền" + lý do; [nay] = vừa gộp → số nảy 1,18× + màu `notice-count`. */
  private capNhatSo(d: DangHien<Mon>, nay: boolean): void {
    const el = this.dom.get(d);
    if (!el) return;
    const m = d.mon;
    const ten = el.querySelector('.tb-ten');
    const so = h('b', 'tb-so', m.tien ? `+${m.n}` : `x${m.n}`);
    if (m.tien) ten?.replaceChildren(so, ' Văn tiền'); // noticeCoin
    else if (m.chu && m.vang) ten?.replaceChildren(m.chu, h('span', 'tb-vang', m.vang)); // questNewTitle
    else if (m.chu) ten?.replaceChildren(m.chu); // outfitBought
    else if (m.id === MA_NHIEU_MON) ten?.replaceChildren(h('b', 'tb-so', String(m.n)), ' món vào túi'); // noticeManyToBag
    else ten?.replaceChildren(`${m.ten} `, so); // noticeItemCount
    const lyDo = el.querySelector('.tb-lydo');
    if (lyDo) lyDo.textContent = m.lyDo ?? '';
    if (nay && !this.giam && canAnimate(so)) {
      so.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 120 });
      so.animate([{ color: 'var(--notice-count)' }, { color: 'var(--notice-count)' }], { duration: 300 });
    }
  }

  /** Bay vào đích theo đường cong + vệt chấm; không có đích / đang trên bảng / giảm chuyển động → mờ tại chỗ. */
  private bay(d: DangHien<Mon>): void {
    const el = this.dom.get(d);
    const than = el?.querySelector<HTMLElement>('.tb-than');
    const hinh = el?.querySelector<HTMLElement>('.tb-hinh');
    if (!el || !than || !hinh || !canAnimate(than)) return;
    const dich = d.mon.taiCho || el.classList.contains('tb-tren-bang') ? null : d.mon.dich ? d.mon.dich() : dichTuiDo();
    if (this.giam || !dich) {
      than.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: `scale(${this.giam ? 1 : 0.7})` }], {
        duration: this.giam ? NHIP_GIAM.bay : NHIP.bay,
        easing: 'ease-in',
        fill: 'both',
      });
      if (dich && this.giam) nayDich(dich);
      return;
    }
    for (const c of than.querySelectorAll<HTMLElement>('.tb-chu,.tb-sang,.tb-saos')) c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'both' });
    const a = tam(hinh);
    const c = tam(dich);
    const lech = Math.min(160, Math.max(60, Math.abs(c.x - a.x) * 0.4));
    const b = { x: (a.x + c.x) / 2, y: Math.min(a.y, c.y) - lech };
    const ti = coHinh().dich / (hinh.getBoundingClientRect().height || 1);
    const khung: Keyframe[] = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12;
      const p = bacHai(a, b, c, t);
      khung.push({ transform: `translate(${p.x - a.x}px, ${p.y - a.y}px) scale(${1 + (ti - 1) * t})` });
    }
    const anim = hinh.animate(khung, { duration: NHIP.bay, easing: 'cubic-bezier(.55,0,.75,.4)', fill: 'both' });
    this.vet(a, b, c);
    anim.onfinish = () => {
      hinh.style.opacity = '0';
      nayDich(dich);
    };
  }

  /** Vệt 8 chấm `notice-trail` 6 px tắt dần sau hình. */
  private vet(a: { x: number; y: number }, b: { x: number; y: number }, c: { x: number; y: number }): void {
    const n = 8;
    for (let i = 1; i <= n; i++) {
      const t = i / (n + 1);
      const p = bacHai(a, b, c, t);
      const dot = h('i', 'tb-vet');
      dot.style.left = `${p.x}px`;
      dot.style.top = `${p.y}px`;
      this.lop.append(dot);
      const tre = t * NHIP.bay * 0.8;
      const an = dot.animate([{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 0 }], { duration: 360, delay: tre, fill: 'both' });
      an.onfinish = () => dot.remove();
      an.oncancel = () => dot.remove();
    }
  }

  private xong(d: DangHien<Mon>): void {
    this.dom.get(d)?.remove();
    this.dom.delete(d);
  }

  /* ---------- dòng báo: lỗi / thông tin ---------- */

  /** Dòng báo (lỗi / thông tin) — một dòng, mới thay cũ; cùng lỗi lặp khi đang hiện → rung lại, giữ tính lại. */
  dongBao(loai: 'loi' | 'tin', chinh: string, phu: string | null, ve?: VeHinh, bayVao?: Element | null): void {
    const khoa = `${loai}|${chinh}|${phu ?? ''}`;
    const nhip = loai === 'tin' ? NHIP_DONG.tin : this.giam ? NHIP_DONG.loiGiam : NHIP_DONG.loi;
    const lap = !this.dong.hidden && khoa === this.dongKhoa;
    this.dongKhoa = khoa;
    if (!lap) {
      this.dong.className = `tb-dong tb-${loai}`;
      const may = banMay();
      const parts: Node[] = [];
      if (ve) {
        const size = loai === 'loi' ? (may ? 52 : 44) : may ? 40 : 34;
        const pic = h('span', 'tb-dong-hinh');
        pic.style.setProperty('--tb-dong-co', `${size}px`);
        pic.append(ve(size));
        if (loai === 'loi') pic.append(h('i', 'tb-x', '✕'));
        parts.push(pic);
        if (bayVao && !this.giam) this.bayNho(ve, bayVao);
      }
      const chu = h('span', 'tb-dong-chu');
      chu.append(h('span', 'tb-chu tb-dong-chinh', chinh));
      if (phu) chu.append(h('span', 'tb-chu tb-dong-phu', phu));
      parts.push(chu);
      this.dong.replaceChildren(...parts);
    }
    this.dong.hidden = false;
    this.datViTriDong();
    if (canAnimate(this.dong)) {
      this.dong.getAnimations().forEach((a) => a.cancel());
      const vao: Keyframe[] = loai === 'tin' && !this.giam ? [{ opacity: 0, transform: 'translate(-50%,8px)' }, { opacity: 1, transform: 'translate(-50%,0)' }] : [{ opacity: lap ? 1 : 0 }, { opacity: 1 }];
      this.dong.animate(vao, { duration: nhip.vao, fill: 'both' });
      if (loai === 'loi' && !this.giam) {
        const x = (v: number): Keyframe => ({ transform: `translate(calc(-50% + ${v}px),0)` });
        this.dong.animate([x(0), x(-6), x(6), x(-6), x(6), x(-6), x(0)], { duration: NHIP_DONG.rung, delay: nhip.vao });
      }
    }
    window.clearTimeout(this.dongTimer);
    this.dongTimer = window.setTimeout(() => {
      if (!canAnimate(this.dong)) {
        this.dong.hidden = true;
        return;
      }
      const ra = this.dong.animate([{ opacity: 1 }, { opacity: 0 }], { duration: nhip.ra, fill: 'both' });
      ra.onfinish = () => (this.dong.hidden = true);
    }, nhip.vao + nhip.giu);
  }

  /** Trang trí: dòng báo nằm trên dải kho + hàng gợi ý; còn lại theo CSS (dưới khe sự kiện). */
  private datViTriDong(): void {
    this.dong.style.top = '';
    if (!document.body.classList.contains('decorating')) return;
    const khay = [document.getElementById('decorTray'), document.getElementById('decorStrip')].find((e) => e && e.getBoundingClientRect().height > 0);
    if (!khay) return;
    const goiY = document.getElementById('tbGoiY');
    const top = Math.min(khay.getBoundingClientRect().top, goiY && !goiY.hidden ? goiY.getBoundingClientRect().top : Infinity);
    this.dong.style.top = `${Math.max(60, top - 12 - (this.dong.offsetHeight || 40))}px`;
  }

  /** Hình mini 36 bay từ dòng báo vào [dich] (trang trí: ô của món trên dải kho). */
  private bayNho(ve: VeHinh, dich: Element): void {
    const r = dich.getBoundingClientRect();
    if (!r.width) return;
    const pic = h('span', 'tb-mini');
    pic.append(ve(36));
    this.lop.append(pic);
    const a = { x: innerWidth / 2, y: this.dong.getBoundingClientRect().top || innerHeight / 2 };
    const c = tam(dich);
    const b = { x: (a.x + c.x) / 2, y: Math.min(a.y, c.y) - 80 };
    const khung: Keyframe[] = [];
    for (let i = 0; i <= 10; i++) {
      const p = bacHai(a, b, c, i / 10);
      khung.push({ transform: `translate(${p.x - 18}px, ${p.y - 18}px)`, opacity: i === 10 ? 0.6 : 1 });
    }
    const an = pic.animate(khung, { duration: NHIP.bay, easing: 'cubic-bezier(.55,0,.75,.4)', fill: 'both' });
    an.onfinish = () => {
      pic.remove();
      nayDich(dich);
    };
    an.oncancel = () => pic.remove();
  }
}

let mot: ThongBao | null = null;

/** Tiếng xu (bản thu, `nhac/canh/xu.mp3`) — mua / bán / nhận / trừ Văn tiền. Chưa mở tiếng / file lỗi → im. */
export function tiengXu(): void {
  canhAm()?.phat('xu', 0.45, 0, 0.97 + Math.random() * 0.06);
}
const tb = (): ThongBao => (mot ??= new ThongBao());

/** (a) Sự kiện — nhận món: hình to giữa màn rồi bay vào nút Túi đồ (`noticeItemCount`). */
export function baoNhan(m: MonNhan): void {
  if (m.taiCho || m.tien) tiengXu(); // mua / đổi tại quầy, nhận Văn tiền → tiếng xu (V-354, R-AM-10)
  tb().nhan(m);
}

/** (b) Lỗi — chữ đỏ ấm viền nâu son + rung; [phu] lý do / cách gỡ; [ve] hình món (xám + ✕). */
export function baoLoi(chinh: string, phu: string | null = null, ve?: VeHinh): void {
  tb().dongBao('loi', chinh, phu, ve);
}

/** (c) Thông tin có dòng phụ ("Nhận nhiệm vụ: …" / "Bước 1: …" — thiết kế 2026-12-02.1 (E)); [ve] = dấu 30 bên trái. */
export function baoTinPhu(chu: string, phu: string | null, ve?: VeHinh): void {
  tb().dongBao('tin', chu, phu, ve);
}

/** (c) Thông tin — chữ trắng viền; [ve] hình nhỏ bên trái; [bayVao] = đích hình mini (ô dải kho). */
export function baoTin(chu: string, ve?: VeHinh, bayVao?: Element | null): void {
  tb().dongBao('tin', chu, null, ve, bayVao);
}
