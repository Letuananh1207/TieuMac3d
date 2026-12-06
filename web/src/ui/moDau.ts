/**
 * Giao diện mở đầu người chơi mới ở Thôn Hạnh Hoa (R-LANG-3, ngoại lệ R-NPC-2 — thiết kế 2026-12-06.6, `design/source/MoDau-*.dc.html`,
 * mục "Mở đầu người chơi mới ở Thôn Hạnh Hoa"). **Không khung mới** — ghép từ chữ trên cảnh V-201 (`.tb-chu`, vầng sáng + sao của thông
 * báo), khung thoại NPC (kính sương, chân dung tròn, bảng tên ngọc) và thẻ "Việc bây giờ" của sổ nhiệm vụ:
 * (A) [MoMat] lớp mở mắt (chớp 2 nhịp) + tên nơi · (A2) [GoiYRaSan] "Ra sân thôi" · (B) [ThoaiTrang] khung thoại dạng trang ·
 * (C) [theViecDau] thẻ "Việc đầu tiên" bay vào khung nhiệm vụ góc màn. DOM bằng createElement / textContent.
 */
import { h } from './chatText';
import { npcFace } from './npcFace';
import { phimNho } from './phimNho';
import { nutTrang, sauTiep, type NutTrang } from '../zones/moDau';
import './moDau.css';

const NS = 'http://www.w3.org/2000/svg';
const giamChuyenDong = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Hình nét (24 × 24) từ các đường `d`. */
function net(paths: readonly string[], size: number, stroke = '#fff', width = 2): SVGSVGElement {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('width', String(size));
  s.setAttribute('height', String(size));
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('fill', 'none');
  s.setAttribute('stroke', stroke);
  s.setAttribute('stroke-width', String(width));
  s.setAttribute('stroke-linecap', 'round');
  s.setAttribute('stroke-linejoin', 'round');
  s.setAttribute('aria-hidden', 'true');
  for (const d of paths) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    s.append(p);
  }
  return s;
}

const HINH_CUA = ['M14 3H6.5v18H14', 'M11 12h10', 'M17.5 8.5L21 12l-3.5 3.5'];
const HINH_TIEP = ['M9 5l7 7-7 7'];
const HINH_BAN_DO = ['M3.5 6.5l5.5-2 6 2 5.5-2v13l-5.5 2-6-2-5.5 2z', 'M9 4.5v13', 'M15 6.5v13'];

/* ---------- (A) tỉnh dậy ---------- */

/** Màn mở mắt + tên nơi (A): tối hẳn từ lúc dựng (dưới màn tải), [mo] → chớp 2 nhịp mở hết trong 1,2 s; 1,4 s tên nơi, giữ 2 s rồi mờ. */
export class MoMat {
  private readonly root = h('div', 'md-mo-mat');
  private readonly am = h('div', 'md-mo-mat-am');
  private readonly ten = h('div', 'md-ten-noi');

  constructor(noi: string, phu: string) {
    this.root.setAttribute('aria-hidden', 'true');
    this.ve(0);
    this.ten.append(h('div', 'tb-chu md-ten-noi-chinh', noi), h('div', 'tb-chu md-ten-noi-phu', phu));
    this.ten.hidden = true;
    document.body.append(this.root, this.am, this.ten);
  }

  /** Độ mở mắt [k] 0 … 1 (1 = elip lớn hơn màn — hết tối). */
  private ve(k: number): void {
    const w = 4 + k * 300;
    const hh = 2 + k * 150;
    this.root.style.background = `radial-gradient(ellipse ${w}% ${hh}% at 50% 58%,rgba(12,9,6,0) 55%,rgba(12,9,6,.55) 78%,rgba(12,9,6,.97) 100%)`;
  }

  /** Chạy hoạt cảnh; xong hết (tên nơi đã mờ) → resolve. */
  mo(): Promise<void> {
    const t0 = performance.now();
    const giam = giamChuyenDong();
    // chớp 2 nhịp: hé (0–.35 s) → khép (.35–.55) → mở hẳn (.55–1,2)
    const mo = (t: number): number => {
      if (giam) return Math.min(1, t / 1.2);
      if (t < 0.35) return 0.16 * (t / 0.35);
      if (t < 0.55) return 0.16 - 0.1 * ((t - 0.35) / 0.2);
      return Math.min(1, 0.06 + 0.94 * Math.pow((t - 0.55) / 0.65, 1.6));
    };
    return new Promise((xong) => {
      const buoc = (): void => {
        const t = (performance.now() - t0) / 1000;
        this.ve(mo(t));
        this.am.style.opacity = String(Math.max(0, 1 - t / 1.6));
        if (t < 1.2) requestAnimationFrame(buoc);
        else {
          this.root.remove();
          this.am.remove();
        }
      };
      requestAnimationFrame(buoc);
      window.setTimeout(() => {
        this.ten.hidden = false;
        this.ten.classList.add('vao');
      }, 1400);
      window.setTimeout(() => this.ten.classList.add('ra'), 3400);
      window.setTimeout(() => {
        this.ten.remove();
        xong();
      }, 3900);
    });
  }
}

/* ---------- (A2) gợi ý ra sân ---------- */

/** Chữ trên cảnh "Ra sân thôi" (kiểu dòng thông tin V-201, không nền) — giữ tới khi ra khỏi gian (rời cảnh). */
export class GoiYRaSan {
  readonly root = h('div', 'md-goi-y');

  constructor(chinh: string, phu: string) {
    this.root.setAttribute('role', 'status');
    const chu = h('div', 'md-goi-y-chu');
    chu.append(h('span', 'tb-chu md-goi-y-chinh', chinh), h('span', 'tb-chu md-goi-y-phu', phu));
    this.root.append(net(HINH_CUA, 34, '#fff', 2), chu);
    this.root.hidden = true;
    document.body.append(this.root);
  }

  set shown(on: boolean) {
    this.root.hidden = !on;
  }
}

/* ---------- (B) khung thoại dạng trang ---------- */

/** Chân dung tạm của Trưởng làng (hình vẽ tạm trên artboard) khi chưa có ảnh mặt NPC. */
function chanDungTam(): SVGSVGElement {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('width', '58');
  s.setAttribute('height', '58');
  s.setAttribute('viewBox', '0 0 60 60');
  const ve = (tag: 'circle' | 'path', a: Record<string, string>): void => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(a)) e.setAttribute(k, v);
    s.append(e);
  };
  ve('circle', { cx: '30', cy: '27', r: '15', fill: '#F2D2B4' });
  ve('path', { d: 'M15 24 Q16 10 30 10 Q44 10 45 24 Q40 16 30 16 Q20 16 15 24Z', fill: '#EDEDED' });
  ve('circle', { cx: '30', cy: '9', r: '5', fill: '#EDEDED' });
  ve('path', { d: 'M19 31 Q22 50 30 54 Q38 50 41 31 Q36 37 30 37 Q24 37 19 31Z', fill: '#F7F7F4' });
  ve('path', { d: 'M23 26 q2 -2 4 0 M33 26 q2 -2 4 0', stroke: '#5B3B26', 'stroke-width': '1.6', fill: 'none', 'stroke-linecap': 'round' });
  ve('path', { d: 'M8 60 Q10 46 30 46 Q50 46 52 60Z', fill: '#9C7A55' });
  return s;
}

/** Chữ nút (l10n `introNext` / `introSkip` / `introSetOff`). */
const CHU_NUT: Record<NutTrang, string> = { tiep: 'Tiếp', 'bo-qua': 'Bỏ qua', 'len-duong': 'Lên đường' };
const GO_CPS = 70;

/**
 * Khung thoại NPC **dạng trang** (ngoại lệ R-NPC-2 cho lời mở đầu): kính sương đáy màn, chân dung tròn 64 + bảng tên ngọc, lời chạy dần,
 * chấm trang + "n / tổng"; ngang: cột 190 bên phải ("Tiếp ›" ngọc 46 + "Bỏ qua" viền 40), dọc: chấm trái, nút phải dưới lời; trang cuối
 * chỉ "Lên đường". Chạm lời = hiện hết; E / Space = nút chính; Esc = Bỏ qua. Đang mở: `body.talking` (HUD ẩn như thoại thường).
 */
export class ThoaiTrang {
  private readonly root = h('section', 'md-thoai');
  private readonly loi = h('p', 'md-loi');
  private readonly cham = h('span', 'md-loi-cham');
  private readonly trangEl = h('div', 'md-trang');
  private readonly nutEl = h('div', 'md-nut');
  private i = 0;
  private go = 0;
  private hen = 0;
  private mo_ = false;
  private readonly phimFn = (e: KeyboardEvent): void => this.phim(e);

  constructor(
    ten: string,
    npc: string,
    private readonly trang: readonly string[],
    private readonly xong: (cach: 'het' | 'bo-qua') => void,
  ) {
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', `Lời ${ten}`);
    const anh = h('div', 'md-anh');
    const f = npcFace(npc);
    if (f) {
      const img = h('img');
      img.src = f.url;
      img.alt = '';
      if (f.kind === 'chan-dung') img.className = 'chan-dung';
      anh.append(img);
    } else anh.append(chanDungTam());
    const bang = h('div', 'md-ten', ten);
    const than = h('div', 'md-than');
    const loiKhung = h('div', 'md-loi-khung');
    loiKhung.append(this.loi);
    loiKhung.addEventListener('click', () => this.hienHet());
    than.append(loiKhung, this.trangEl);
    this.root.append(anh, bang, than, this.nutEl);
    this.root.hidden = true;
    document.body.append(this.root);
  }

  get isOpen(): boolean {
    return this.mo_;
  }

  open(): void {
    this.mo_ = true;
    this.root.hidden = false;
    document.body.classList.add('talking');
    window.addEventListener('keydown', this.phimFn, { capture: true });
    this.ve(0);
  }

  private dong(cach: 'het' | 'bo-qua'): void {
    if (!this.mo_) return;
    this.mo_ = false;
    window.clearInterval(this.hen);
    window.removeEventListener('keydown', this.phimFn, { capture: true });
    this.root.hidden = true;
    document.body.classList.remove('talking');
    this.xong(cach);
  }

  private ve(i: number): void {
    this.i = i;
    const tong = this.trang.length;
    const s = this.trang[i] ?? '';
    // chấm trang: đang = vạch ngọc, khác = chấm mờ + "n / tổng" (l10n `introPage`)
    const chams = h('span', 'md-chams');
    for (let k = 0; k < tong; k++) chams.append(h('i', k === i ? 'dang' : ''));
    this.trangEl.replaceChildren(chams, h('span', 'md-so', `${i + 1} / ${tong}`));
    this.nutEl.replaceChildren(...nutTrang(i, tong).map((n) => this.taoNut(n)));
    this.root.classList.toggle('cuoi', i >= tong - 1);
    // gõ chữ nhanh như thoại thường (R-NPC-2)
    window.clearInterval(this.hen);
    this.go = 0;
    this.loi.textContent = '';
    this.cham.hidden = true;
    if (giamChuyenDong()) {
      this.hienHet();
      return;
    }
    this.hen = window.setInterval(() => {
      this.go = Math.min(s.length, this.go + 1);
      this.loi.textContent = s.slice(0, this.go);
      if (this.go >= s.length) this.hienHet();
    }, 1000 / GO_CPS);
  }

  private hienHet(): void {
    window.clearInterval(this.hen);
    const s = this.trang[this.i] ?? '';
    this.go = s.length;
    this.loi.textContent = s;
    this.cham.hidden = false;
    this.loi.append(this.cham);
  }

  private taoNut(n: NutTrang): HTMLButtonElement {
    const b = h('button', `md-nut-${n}`);
    b.type = 'button';
    const chu = h('span', '', CHU_NUT[n]);
    if (n === 'tiep') b.append(chu, net(HINH_TIEP, 18, '#fff', 2.2));
    else if (n === 'len-duong') b.append(net(HINH_BAN_DO, 18, '#fff', 2), chu);
    else b.append(chu);
    b.append(phimNho(n === 'bo-qua' ? 'Esc' : 'E'));
    b.addEventListener('click', () => this.bam(n));
    return b;
  }

  private bam(n: NutTrang): void {
    if (n === 'bo-qua') return this.dong('bo-qua');
    const ke = sauTiep(this.i, this.trang.length);
    if (ke === null) this.dong('het');
    else this.ve(ke);
  }

  private phim(e: KeyboardEvent): void {
    if (!this.mo_ || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'e' || k === ' ' || k === 'enter') {
      if (this.go < (this.trang[this.i]?.length ?? 0)) this.hienHet();
      else this.bam(sauTiep(this.i, this.trang.length) === null ? 'len-duong' : 'tiep');
    } else if (k === 'escape') this.bam('bo-qua');
    else return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }
}

/* ---------- (C) thẻ "Việc đầu tiên" ---------- */

export interface TheViec {
  nhan: string;
  chuong: string;
  ten: string;
  cach: string;
  noi: string;
}

/**
 * Thẻ "Việc đầu tiên" giữa màn (C): nảy vào 280 ms + vầng sáng + 6 sao như thông báo sự kiện, giữ 3 s hoặc chạm bất kỳ → bay vào
 * khung nhiệm vụ góc màn ([dich] — ẩn / không có → mờ tại chỗ) rồi [toi] (quầng son khung).
 */
export function theViecDau(v: TheViec, dich: () => Element | null, toi: () => void): void {
  const lop = h('div', 'md-viec-lop');
  const the = h('div', 'md-viec');
  const sang = h('div', 'md-viec-sang');
  const saos = h('div', 'md-viec-saos');
  for (let i = 0; i < 6; i++) saos.append(h('i', `s${i}`));
  const nhan = h('div', 'md-viec-nhan', v.nhan.toUpperCase());
  nhan.append(h('span', '', ` · ${v.chuong}`));
  const chi = h('div', 'md-viec-chi');
  chi.append(net(['M5 12h14', 'M13 6l6 6-6 6'], 18, '#2B5446', 2.4), h('span', '', 'Mũi tên đang chỉ tới '), h('b', '', v.noi));
  const giay = h('div', 'md-viec-giay');
  giay.append(nhan, h('div', 'md-viec-ten', v.ten), h('div', 'md-viec-cach', v.cach), chi);
  the.append(sang, saos, giay);
  lop.append(the);
  document.body.append(lop);
  const giam = giamChuyenDong();
  if (!giam && typeof the.animate === 'function')
    the.animate([{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.06)', opacity: 1, offset: 0.7 }, { transform: 'translate(-50%,-50%) scale(1)' }], { duration: 280, easing: 'ease-out' });
  let di = false;
  const bay = (): void => {
    if (di) return;
    di = true;
    window.clearTimeout(hen);
    lop.style.pointerEvents = 'none';
    const d = dich();
    const r = the.getBoundingClientRect();
    const xong = (): void => {
      lop.remove();
      toi();
    };
    if (typeof the.animate !== 'function') return xong();
    if (!d || giam) {
      the.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).onfinish = xong;
      return;
    }
    const t = d.getBoundingClientRect();
    const dx = t.left + t.width / 2 - (r.left + r.width / 2);
    const dy = t.top + t.height / 2 - (r.top + r.height / 2);
    the.animate(
      [
        { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.12)`, opacity: 0.2 },
      ],
      { duration: 520, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' },
    ).onfinish = xong;
  };
  const hen = window.setTimeout(bay, 3280);
  lop.addEventListener('pointerdown', bay);
}
