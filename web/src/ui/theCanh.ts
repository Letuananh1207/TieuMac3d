/**
 * Thẻ cảnh chuyển 2D (R-TRUYEN-3, thiết kế 2026-12-12.2 — `design/source/TheCanh-*.dc.html`, mục "Thẻ cảnh chuyển"): lớp phủ toàn màn trên
 * cảnh 3D (HUD ẩn — `body.talking`): tranh phủ kín (dọc: tranh 16:9 giữa màn trên nền chính tranh làm mờ) + dải lời = khung thoại dạng
 * trang của Mở đầu bỏ chân dung (lời dẫn không bảng tên; lời NPC bảng tên ngọc + dòng chỉ dẫn nghiêng), chấm trang cho chuỗi 2–3 thẻ,
 * "Bỏ qua" đóng cả chuỗi. Tranh = hình `tranh-<mã>` trong bảng hình (`design/icons/hinh.json` → `npm run hinh`); chưa có / lỗi tải →
 * nền giấy đất sét + hoạ tiết đò / sóng ("không tranh") — thêm tranh không sửa code. Thẻ chương kết chỉ "Tiếp". Mờ chéo 300 ms, lời chạy
 * ≈ 40 chữ / s; giảm chuyển động: cắt thẳng, chữ hiện ngay. Space / Enter / E = Tiếp, Esc = Bỏ qua. Không chữ Hán (R-HUD-4).
 * DOM bằng createElement / textContent.
 */
import type { ChuongKet, TheCanh } from '../zones/truyen/theCanh';
import { h } from './chatText';
import { isHinh } from './hinh';
import { hinhUrl } from './hinh.g';
import { phimNho } from './phimNho';
import './thongBao.css'; // chữ trên cảnh `.tb-chu` (thẻ chương)
import './theCanh.css';

const NS = 'http://www.w3.org/2000/svg';
const MO_MS = 300;
const GO_CPS = 40;
/** Cỡ tranh xin từ bảng hình (rộng px — tranh 16:9). */
const CO_TRANH = 1280;
/** Chuỗi l10n `sceneCardNext` / `sceneCardSkip`. */
const CHU_TIEP = 'Tiếp';
const CHU_BO_QUA = 'Bỏ qua';

const giamChuyenDong = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Đường dẫn tranh [ma] (`tranh-<mã>` trong bảng hình); chưa vẽ → `null` (thẻ "không tranh"). */
export function tranhUrl(ma: string): string | null {
  const id = `tranh-${ma}`;
  return ma && isHinh(id) ? hinhUrl(id, CO_TRANH) : null;
}

function svgEl<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string>): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
}

/** Hoạ tiết đất sét giữ chỗ (mặt trời, đò buồm, ba lằn sóng mờ dần) — không chữ. */
function hoaTiet(): SVGSVGElement {
  const s = svgEl('svg', { class: 'tc-hoa', viewBox: '0 0 200 128', 'aria-hidden': 'true' });
  s.append(
    svgEl('circle', { cx: '100', cy: '52', r: '46', fill: '#E7C9A0', opacity: '.55' }),
    svgEl('path', { d: 'M64 70 q10-22 24-30 q-4 18 4 30z', fill: '#C79D6E', opacity: '.55' }),
    svgEl('path', { d: 'M70 74 h70 q-6 12 -32 12 h-12 q-20 0 -26 -12z', fill: '#A9774A', opacity: '.7' }),
    svgEl('path', { d: 'M104 74 v-30 l16 26z', fill: '#F3E6D0', stroke: '#A9774A', 'stroke-width': '1.5', opacity: '.8' }),
  );
  [
    [20, 92, 3, 0.6],
    [26, 103, 2.4, 0.46],
    [32, 114, 1.8, 0.32],
  ].forEach(([x, y, w, o]) =>
    s.append(svgEl('path', { d: `M${x} ${y} q20 -10 40 0 t40 0 t40 0 t40 0`, stroke: '#B98B5C', 'stroke-width': String(w), fill: 'none', 'stroke-linecap': 'round', opacity: String(o) })),
  );
  return s;
}

/** Nền "không tranh": giấy đất sét + thớ + hoạ tiết. */
function nenGiay(): HTMLElement {
  const lop = h('div', 'tc-lop tc-khong');
  lop.append(h('div', 'tc-giay'), hoaTiet());
  return lop;
}

/** Lớp cảnh của thẻ: tranh (+ nền mờ cho màn dọc, dải tối đáy) hoặc nền giấy; tranh lỗi tải → nền giấy. */
function lopCanh(ma: string): HTMLElement {
  const url = tranhUrl(ma);
  if (!url) return nenGiay();
  const lop = h('div', 'tc-lop');
  const nen = h('div', 'tc-nen');
  nen.style.backgroundImage = `url("${url}")`;
  const img = h('img', 'tc-tranh');
  img.src = url;
  img.alt = '';
  img.decoding = 'async';
  img.draggable = false;
  img.addEventListener('error', () => lop.replaceWith(nenGiay()), { once: true });
  lop.append(nen, img, h('div', 'tc-toi'));
  return lop;
}

function nutTiep(): HTMLButtonElement {
  const b = h('button', 'tc-tiep');
  b.type = 'button';
  const mui = svgEl('svg', { width: '18', height: '18', viewBox: '0 0 24 24', fill: 'none', stroke: '#fff', 'stroke-width': '2.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' });
  mui.append(svgEl('path', { d: 'M9 5l7 7-7 7' }));
  b.append(h('span', 'tc-tiep-chu', CHU_TIEP), mui, phimNho('E'));
  return b;
}

let dangMo: Lop | null = null;

/** Đang mở thẻ cảnh chuyển / thẻ chương (truyện chờ, người chơi đứng yên). */
export function theCanhMo(): boolean {
  return dangMo !== null;
}

/** Lớp phủ chung: mở / đóng mờ 300 ms, phím, `body.talking`. */
class Lop {
  readonly root = h('div', 'tc');
  private readonly canh = h('div', 'tc-canh');
  private dong_ = false;
  private readonly phimFn = (e: KeyboardEvent): void => {
    if (this.dong_ || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'e' || k === ' ' || k === 'enter') this.tiep();
    else if (k === 'escape') this.boQua();
    else return;
    e.preventDefault();
    e.stopImmediatePropagation();
  };

  constructor(
    ten: string,
    private readonly tiep: () => void,
    private readonly boQua: () => void,
  ) {
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', ten);
    this.root.append(this.canh);
  }

  mo(): void {
    dangMo?.dong(() => {});
    dangMo = this;
    document.body.classList.add('talking');
    window.addEventListener('keydown', this.phimFn, { capture: true });
    document.body.append(this.root);
    if (!giamChuyenDong()) this.root.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: MO_MS, easing: 'ease-out' });
  }

  /** Đổi lớp cảnh: lớp mới mờ dần lên trên lớp cũ (mờ chéo), rồi bỏ lớp cũ. */
  doiCanh(lop: HTMLElement): void {
    const cu = [...this.canh.children];
    this.canh.append(lop);
    if (!cu.length || giamChuyenDong() || typeof lop.animate !== 'function') {
      cu.forEach((c) => c.remove());
      return;
    }
    lop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: MO_MS, easing: 'ease-in-out' }).finished.then(
      () => cu.forEach((c) => c.remove()),
      () => cu.forEach((c) => c.remove()),
    );
  }

  dong(xong: () => void): void {
    if (this.dong_) return;
    this.dong_ = true;
    window.removeEventListener('keydown', this.phimFn, { capture: true });
    if (dangMo === this) dangMo = null;
    this.root.style.pointerEvents = 'none';
    const het = (): void => {
      this.root.remove();
      if (!dangMo) document.body.classList.remove('talking');
      xong();
    };
    if (giamChuyenDong() || typeof this.root.animate !== 'function') return het();
    this.root.animate([{ opacity: 1 }, { opacity: 0 }], { duration: MO_MS, easing: 'ease-in', fill: 'forwards' }).finished.then(het, het);
  }
}

/**
 * Mở chuỗi thẻ cảnh chuyển [the] (1–3 thẻ). "Tiếp" ở thẻ cuối hoặc "Bỏ qua" (đóng cả chuỗi) → [xong] sau khi lớp mờ hết.
 */
export function moTheCanh(the: readonly TheCanh[], xong: () => void): void {
  if (!the.length) return xong();
  let i = 0;
  let go = 0;
  let hen = 0;
  const loiEl = h('p', 'tc-chu');
  const cham = h('span', 'tc-cham');
  const chiEl = h('div', 'tc-chi');
  const tenEl = h('div', 'tc-ten');
  const than = h('div', 'tc-than');
  than.append(chiEl, loiEl);
  const trang = h('div', 'tc-trang');
  const boQua = h('button', 'tc-bo-qua');
  boQua.type = 'button';
  boQua.append(h('span', '', CHU_BO_QUA), phimNho('Esc'));
  const tiep = nutTiep();
  const nut = h('div', 'tc-nut');
  nut.append(boQua, tiep);
  const cot = h('div', 'tc-cot');
  cot.append(trang, nut);
  const dai = h('section', 'tc-loi');
  dai.append(tenEl, than, cot);

  const hienHet = (): void => {
    window.clearInterval(hen);
    const s = the[i].loi;
    go = s.length;
    loiEl.textContent = s;
    loiEl.append(cham);
  };
  const ve = (k: number): void => {
    i = k;
    const t = the[k];
    lop.doiCanh(lopCanh(t.tranh));
    tenEl.textContent = t.ten ?? '';
    tenEl.hidden = !t.ten;
    dai.classList.toggle('co-ten', !!t.ten);
    chiEl.textContent = t.chiDan ?? '';
    chiEl.hidden = !t.chiDan;
    // chữ nút Tiếp = nút của nhịp ("Lên cổng" — L-?1), không có → "Tiếp"
    const chuTiep = tiep.querySelector('.tc-tiep-chu');
    if (chuTiep) chuTiep.textContent = t.nut ?? CHU_TIEP;
    // chấm trang: đang = vạch ngọc 16, khác = chấm 6 + "n / tổng" (l10n `sceneCardPage`); một thẻ → không chấm
    trang.replaceChildren();
    if (the.length > 1) {
      const chams = h('span', 'tc-chams');
      for (let j = 0; j < the.length; j++) chams.append(h('i', j === k ? 'dang' : ''));
      trang.append(chams, h('span', 'tc-so', `${k + 1} / ${the.length}`));
    }
    window.clearInterval(hen);
    go = 0;
    loiEl.textContent = '';
    if (giamChuyenDong()) return hienHet();
    hen = window.setInterval(() => {
      go = Math.min(t.loi.length, go + 1);
      loiEl.textContent = t.loi.slice(0, go);
      if (go >= t.loi.length) hienHet();
    }, 1000 / GO_CPS);
  };
  const ket = (): void => {
    window.clearInterval(hen);
    lop.dong(xong);
  };
  const bamTiep = (): void => {
    if (go < the[i].loi.length) return hienHet();
    if (i + 1 < the.length) ve(i + 1);
    else ket();
  };
  const lop = new Lop('Cảnh truyện', bamTiep, ket);
  than.addEventListener('click', hienHet);
  tiep.addEventListener('click', bamTiep);
  boQua.addEventListener('click', ket);
  lop.root.append(dai);
  lop.mo();
  ve(0);
}

/** Thẻ chương kết (`TheCanh-chuong-*`): nền giấy + hoạ tiết phủ tối, "NĂM 1" · "Chương 1" · tên chương · dòng phụ; chỉ "Tiếp" → [xong]. */
export function theChuongKet(v: ChuongKet, xong: () => void): void {
  let lop: Lop | null = null;
  const ket = (): void => lop?.dong(xong);
  lop = new Lop(`${v.chuong} — ${v.ten}`, ket, () => {});
  lop.root.classList.add('tc-la-chuong');
  lop.doiCanh(nenGiay());
  const nam = h('div', 'tc-nam');
  nam.append(h('i', ''), h('span', '', v.nam.toUpperCase()), h('i', 'phai'));
  const giua = h('div', 'tc-chuong');
  giua.append(nam);
  if (v.chuong) giua.append(h('div', 'tb-chu tc-chuong-so', v.chuong));
  giua.append(h('div', 'tb-chu tc-chuong-ten', v.ten), h('div', 'tc-chuong-phu', v.phu));
  const tiep = nutTiep();
  tiep.addEventListener('click', ket);
  const goc = h('div', 'tc-nut-goc');
  goc.append(tiep);
  lop.root.append(h('div', 'tc-phu-toi'), giua, goc);
  lop.mo();
}
