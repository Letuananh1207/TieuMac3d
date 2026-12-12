/**
 * Lễ Bốn Chuông + viện (R-VIEN-1…4, V-363 — thiết kế 2026-12-12.5, `design/source/LeBonChuong-*.dc.html`, mục "Lễ Bốn Chuông + viện"):
 * (A) cụm 4 chuông — thẻ kính sương dưới bản đồ nhỏ (không dải đỉnh màn — V-201), chưa / đang (quầng nhấp nháy 1,6 s; giảm chuyển động:
 * viền tĩnh) / xong (✓); (B) thẻ "Hai chuông gọi con" — hai ô viện (ô điểm cao bên trái; hoà → thứ tự Rùa, Sóng, Chép, Thác), chọn → hộp
 * xác nhận "Vào viện X?", "Xem lại bốn chuông" mở điểm từng chuông; (C) huy hiệu tròn (SVG giữ chỗ của thiết kế) + huy hiệu 18 cạnh nhãn
 * tên; (D) bảng điểm viện (Vảy 4 viện, viện mình nổi bật) + ô Trăm Lời Chào. Màu + hình viện dùng lại từ trò Nghe thanh. Không chữ Hán
 * (R-HUD-4). DOM bằng createElement / textContent.
 */
import { chamNgan, MA_VIEN, TRAM_LOI_CHAO, vienTheoMa, type HaiChuong, type TrangChuong, type VienMa } from '../zones/truyen/vien';
import { h } from './chatText';
import './leBonChuong.css';

const NS = 'http://www.w3.org/2000/svg';

/** Màu viện (thiết kế 2026-12-12.4 / .5): chính · nhạt · đậm; tên ngắn; tính cách (kịch bản §4). */
export const MAU_VIEN: Readonly<Record<VienMa, { mau: string; nhat: string; dam: string; ngan: string; tinh: string }>> = {
  rua: { mau: '#2E8C7A', nhat: '#DDF0EA', dam: '#1D6457', ngan: 'Rùa', tinh: 'Điềm tĩnh, chính xác, bền bỉ' },
  song: { mau: '#D9781E', nhat: '#FCEBD8', dam: '#A0551A', ngan: 'Sóng', tinh: 'Tò mò, hay hỏi, thích đi xa' },
  chep: { mau: '#C24A3A', nhat: '#F9E1DC', dam: '#8E3226', ngan: 'Chép', tinh: 'Lì đòn, xuất phát thấp, ngã rồi dậy' },
  thac: { mau: '#4B4A8C', nhat: '#E4E3F2', dam: '#33326A', ngan: 'Thác', tinh: 'Thẳng thắn, nhiệt, thích tranh luận' },
};

/** Chuỗi (design/l10n/vi.arb — `leBonChuong*`, `vien*`, `diemVien*`, `vay*`, `tramLoiChao*`). */
const CHU = {
  le: 'Lễ Bốn Chuông',
  goi: 'Hai chuông gọi con',
  goiSub: 'Hai chuông con đánh vang nhất đang ngân. Con chọn một viện nhé — đó chỉ là gợi ý, quyết định là của con.',
  hoaSub: 'Hai chuông ngân bằng nhau — xếp theo thứ tự Rùa, Sóng, Chép, Thác. Con chọn một viện nhé.',
  chon: 'Chọn viện này',
  xemLai: 'Xem lại bốn chuông',
  xacNhan: (ten: string) => `Vào viện ${ten}?`,
  xacNhanBody: (ten: string) => `Năm học này con sẽ ở viện ${ten}. Đổi viện chỉ ở Lễ Khai Giảng năm sau.`,
  nghiLai: 'Nghĩ lại',
  vao: (ten: string) => `Vào viện ${ten}`,
  ngan: 'Chuông ngân',
  cuaCon: 'viện của con',
  banNpc: 'bạn NPC',
  diem: 'Điểm viện',
  nam: '· Năm 1',
  dau: 'Đầu năm — viện nào cũng mới bắt đầu.',
  vay: 'Vảy',
  tram: 'Trăm Lời Chào',
  tram0: 'Chưa có lời chào nào. Chào 10 người khác nhau để góp.',
  tramGop: (a: number, b: number, c: number) => `Con góp ${a} · các bạn góp ${b}. Còn ${c} lời chào nữa.`,
  tramDu: 'Đủ trăm lời chào! Cả học viện chào nhau đủ rồi — thác Hậu Sơn dâng thêm một vệt.',
  luat: 'Vảy: +5 mỗi bài có dấu ấn · +10 mỗi chương truyện · +1 mỗi lời chào. Sai không bị trừ.',
  dong: 'Đóng',
};

const giamChuyenDong = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string>, ...kids: SVGElement[]): SVGElementTagNameMap[K] {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  e.append(...kids);
  return e;
}

const net = (d: string, w: string, extra: Record<string, string> = {}): SVGPathElement =>
  svg('path', { d, stroke: '#fff', 'stroke-width': w, fill: 'none', 'stroke-linecap': 'round', ...extra });
const to = (d: string): SVGPathElement => svg('path', { d, fill: '#fff' });

/** Hình viện trắng trong huy hiệu (viewBox 48): rùa trên mặt hồ phẳng · sóng vút lên · cá chép uốn võng · thác gãy khúc. */
function hinhVien(ma: VienMa, dam: string): SVGElement[] {
  switch (ma) {
    case 'rua':
      return [
        net('M6 32 H42', '3'),
        net('M6 38 H42', '2', { 'stroke-opacity': '.55' }),
        svg('ellipse', { cx: '24', cy: '24', rx: '10', ry: '6.5', fill: '#fff' }),
        svg('circle', { cx: '36', cy: '22', r: '3.6', fill: '#fff' }),
        net('M17 29 l-3 3 M31 29 l3 3', '2.4'),
        svg('path', { d: 'M19 22 q5 -4 10 0', stroke: dam, 'stroke-width': '1.6', fill: 'none' }),
      ];
    case 'song':
      return [net('M6 36 Q16 36 22 26 T40 10', '3.4'), to('M40 10 q-6 2 -6 8 q4 -3 8 -2z'), net('M6 42 Q20 40 30 32', '2', { 'stroke-opacity': '.55' })];
    case 'chep':
      return [
        net('M8 12 Q14 34 24 34 Q34 34 40 12', '3'),
        to('M10 14 q4 -6 10 -2 q-2 4 -6 4z'),
        to('M38 14 l4 -6 l-1 7z'),
        svg('circle', { cx: '24', cy: '38', r: '2', fill: '#fff', 'fill-opacity': '.6' }),
        net('M14 40 Q24 44 34 40', '2', { 'stroke-opacity': '.55' }),
      ];
    case 'thac':
      return [
        net('M14 6 L20 18 L16 22 L28 40', '3.4', { 'stroke-linejoin': 'round' }),
        net('M24 6 L30 16 L27 19 L36 34', '2.2', { 'stroke-opacity': '.6', 'stroke-linejoin': 'round' }),
        net('M10 42 Q24 36 38 42', '2.2'),
      ];
  }
}

const svgHinh = (ma: VienMa, px: number): SVGSVGElement =>
  svg('svg', { width: String(px), height: String(px), viewBox: '0 0 48 48', 'aria-hidden': 'true' }, ...hinhVien(ma, MAU_VIEN[ma].dam));

/** Huy hiệu viện tròn cỡ [co] px: ≥ 40 viền trắng + vòng vàng; nhỏ hơn chỉ viền trắng 1,5 (thiết kế (C)). */
export function huyHieu(ma: VienMa, co: number): HTMLElement {
  const m = MAU_VIEN[ma];
  const e = h('span', `vh-huy${co >= 40 ? ' lon' : ''}`);
  e.style.cssText = `width:${co}px;height:${co}px;background:radial-gradient(circle at 35% 30%,${m.mau},${m.dam})`;
  e.setAttribute('role', 'img');
  e.setAttribute('aria-label', vienTheoMa(ma).ten);
  e.append(svgHinh(ma, Math.round(co * 0.82)));
  return e;
}

/** Huy hiệu 18 bên trái nhãn tên (thiết kế `nhan-ten-ngang`): `::before` của nhãn — đổi chữ nhãn không mất; `null` = chưa có viện. */
export function datHuyHieuTen(tag: HTMLElement | null, ma: VienMa | null): void {
  if (!tag) return;
  if (!ma) {
    delete tag.dataset.vien;
    return;
  }
  const m = MAU_VIEN[ma];
  const anh = svgHinh(ma, 48);
  anh.setAttribute('xmlns', NS);
  const url = `url("data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(anh))}")`;
  tag.style.setProperty('--vh-hinh', url);
  tag.style.setProperty('--vh-a', m.mau);
  tag.style.setProperty('--vh-b', m.dam);
  tag.dataset.vien = ma;
}

/** Vạch dấu thanh trên thân chuông (viewBox 40): ngang · lên · võng · xuống. */
const VACH: Readonly<Record<VienMa, string>> = { rua: 'M14 23 H26', song: 'M14 26 L26 18', chep: 'M14 18 Q20 30 26 18', thac: 'M14 17 L26 27' };

/** Chuông viện nhỏ cỡ [co]: chưa = thân kem nét xám; đang / xong = màu viện. */
function chuong(ma: VienMa, co: number, chua: boolean): SVGSVGElement {
  const m = MAU_VIEN[ma];
  const nen = chua ? '#F4F2EC' : m.mau;
  const vien = chua ? '#B8B2A6' : m.dam;
  return svg(
    'svg',
    { width: String(co), height: String(co), viewBox: '0 0 40 40', 'aria-hidden': 'true' },
    svg('path', { d: 'M20 2 v4', stroke: vien, 'stroke-width': '2.4', 'stroke-linecap': 'round' }),
    svg('path', { d: 'M20 6 C11 6 9 14 9 22 L6 31 H34 L31 22 C31 14 29 6 20 6Z', fill: nen, stroke: vien, 'stroke-width': '2', 'stroke-linejoin': 'round' }),
    svg('circle', { cx: '20', cy: '34.5', r: '3', fill: vien }),
    svg('path', { d: VACH[ma], stroke: chua ? '#B8B2A6' : '#fff', 'stroke-width': '2.4', fill: 'none', 'stroke-linecap': 'round' }),
  );
}

/** Dấu ✓ trắng (viewBox 24). */
const dauTick = (px: number): SVGSVGElement =>
  svg(
    'svg',
    { width: String(px), height: String(px), viewBox: '0 0 24 24', 'aria-hidden': 'true' },
    svg('path', { d: 'M5 12l5 5 9-10', stroke: '#fff', 'stroke-width': '4', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
  );

const tick = (cls: string, px: number): HTMLElement => {
  const e = h('span', cls);
  e.append(dauTick(px));
  return e;
};

const mauVar = (e: HTMLElement, ma: VienMa): void => {
  const m = MAU_VIEN[ma];
  e.style.setProperty('--v', m.mau);
  e.style.setProperty('--vn', m.nhat);
  e.style.setProperty('--vd', m.dam);
};

/** 5 chấm "Chuông ngân" (điểm chuông 0…1). */
function chamChuong(ma: VienMa, diem: number): HTMLElement {
  const e = h('span', 'lbc-cham');
  const n = chamNgan(diem);
  for (let i = 0; i < 5; i++) {
    const c = h('i');
    if (i < n) c.style.background = MAU_VIEN[ma].mau;
    e.append(c);
  }
  return e;
}

/* ---------- (A) cụm 4 chuông ---------- */

/** Cụm 4 chuông dưới bản đồ nhỏ; chạm → [cham] (đi tiếp chuông đang làm). */
export class CumChuong {
  private readonly root = h('div');
  private readonly dem = h('span', 'lc-dem');
  private readonly o = new Map<VienMa, HTMLElement>();

  constructor(cham: () => void) {
    const r = this.root;
    r.id = 'leChuong';
    r.hidden = true;
    r.setAttribute('role', 'button');
    r.setAttribute('aria-label', CHU.le);
    const dau = h('div', 'lc-dau');
    dau.append(h('span', '', CHU.le), this.dem);
    const ds = h('div', 'lc-ds');
    for (const ma of MA_VIEN) {
      const e = h('span', 'lc-o');
      mauVar(e, ma);
      ds.append(e);
      this.o.set(ma, e);
    }
    r.append(dau, ds);
    r.addEventListener('click', cham);
    document.body.append(r);
  }

  /** Trạng thái 4 chuông; `null` = đóng cụm (chưa vào lễ / đã chọn viện). */
  set(t: Readonly<Record<VienMa, TrangChuong>> | null): void {
    this.root.hidden = !t;
    document.body.classList.toggle('le-chuong', !!t);
    if (!t) return;
    this.dem.textContent = `${MA_VIEN.filter((m) => t[m] === 'xong').length} / 4`;
    for (const ma of MA_VIEN) {
      const e = this.o.get(ma) as HTMLElement;
      const tr = t[ma];
      if (e.dataset.t === tr) continue;
      e.dataset.t = tr;
      const bao = h('span', 'lc-chuong');
      bao.append(chuong(ma, 34, tr === 'chua'));
      if (tr === 'xong') bao.append(tick('lc-tick', 9));
      e.replaceChildren(bao, h('span', 'lc-ten', MAU_VIEN[ma].ngan));
    }
  }
}

/* ---------- (B) Hai chuông gọi con + xác nhận ---------- */

let haiMo = false;

/** Thẻ "Hai chuông gọi con" đang mở (cảnh tự mở chờ). */
export const haiChuongMo = (): boolean => haiMo;

/** Mở thẻ "Hai chuông gọi con"; người chơi chọn + xác nhận → [chon] (thẻ đóng). Không có nút đóng: phải chọn một viện (R-VIEN-2). */
export function moHaiChuong(o: HaiChuong, chon: (v: VienMa) => void): void {
  if (haiMo) return;
  haiMo = true;
  const dim = h('div', 'lbc-dim');
  dim.id = 'haiChuong';
  dim.setAttribute('role', 'dialog');
  dim.setAttribute('aria-label', CHU.goi);
  const the = h('div', 'lbc-the');
  const hai = h('div', 'lbc-hai');
  hai.append(...o.goiY.map((m) => chuong(m, 24, false)));
  const ds = h('div', 'lbc-ds');
  let daChon: VienMa | null = null;
  const oVien = new Map<VienMa, HTMLElement>();
  const xn = h('div', 'lbc-xn-dim');
  xn.hidden = true;

  const ve = (): void => {
    for (const [ma, e] of oVien) {
      e.classList.toggle('chon', daChon === ma);
      e.classList.toggle('mo', daChon !== null && daChon !== ma);
    }
  };
  const xacNhan = (ma: VienMa): void => {
    daChon = ma;
    ve();
    const ten = MAU_VIEN[ma].ngan;
    const hop = h('div', 'lbc-xn');
    const nghi = h('button', 'lbc-nut vien', CHU.nghiLai);
    nghi.type = 'button';
    nghi.addEventListener('click', () => {
      xn.hidden = true;
      xn.replaceChildren();
    });
    const vao = h('button', 'lbc-nut jade', CHU.vao(ten));
    vao.type = 'button';
    vao.addEventListener('click', () => {
      haiMo = false;
      dim.remove();
      chon(ma);
    });
    const nut = h('div', 'lbc-xn-nut');
    nut.append(nghi, vao);
    hop.append(huyHieu(ma, 52), h('b', 'lbc-xn-tieu', CHU.xacNhan(ten)), h('p', 'lbc-xn-body', CHU.xacNhanBody(ten)), nut);
    xn.replaceChildren(hop);
    xn.hidden = false;
    vao.focus();
  };

  for (const ma of o.goiY) {
    const v = vienTheoMa(ma);
    const e = h('div', 'lbc-o');
    mauVar(e, ma);
    const chu = h('div', 'lbc-o-chu');
    const ngan = h('span', 'lbc-ngan', CHU.ngan);
    ngan.append(chamChuong(ma, o.diem[ma]));
    const b = h('button', 'lbc-chon', CHU.chon);
    b.type = 'button';
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      xacNhan(ma);
    });
    chu.append(h('b', 'lbc-o-ten', v.ten), h('i', 'lbc-o-cau', `“${v.cau}”`), h('span', 'lbc-o-tinh', MAU_VIEN[ma].tinh), ngan, b);
    e.append(huyHieu(ma, 46), chu, tick('lbc-o-tick', 14));
    e.addEventListener('click', () => xacNhan(ma));
    oVien.set(ma, e);
    ds.append(e);
  }

  // "Xem lại bốn chuông": điểm từng chuông (5 chấm)
  const bon = h('div', 'lbc-bon');
  bon.hidden = true;
  for (const ma of MA_VIEN) {
    const e = h('span', 'lbc-bon-o');
    e.append(chuong(ma, 22, false), h('span', '', MAU_VIEN[ma].ngan), chamChuong(ma, o.diem[ma]));
    bon.append(e);
  }
  const xl = h('button', 'lbc-xl');
  xl.type = 'button';
  xl.append(
    svg(
      'svg',
      { width: '15', height: '15', viewBox: '0 0 24 24', 'aria-hidden': 'true' },
      svg('path', { d: 'M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5', stroke: 'currentColor', 'stroke-width': '2.4', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    ),
    CHU.xemLai,
  );
  xl.addEventListener('click', () => (bon.hidden = !bon.hidden));

  the.append(hai, h('h2', 'lbc-tieu', CHU.goi), h('p', 'lbc-sub', o.hoa ? CHU.hoaSub : CHU.goiSub), ds, bon, xl);
  dim.append(the, xn);
  document.body.append(dim);
  if (!giamChuyenDong()) the.classList.add('vao');
}

/* ---------- (D) bảng điểm viện + Trăm Lời Chào ---------- */

export interface DiemVien {
  /** viện của mình (`null` = chưa chọn) */
  vien: VienMa | null;
  /** Vảy từng viện (R-VIEN-3) */
  vay: Readonly<Record<VienMa, number>>;
  /** Vảy của riêng mình (0 = đầu năm) */
  vayMinh: number;
  chao: { tong: number; minh: number; ban: number };
}

let diemDong: (() => void) | null = null;

/** Bảng điểm viện đang mở. */
export const diemVienMo = (): boolean => diemDong !== null;

/** Mở bảng điểm viện (× / chạm nền / Esc đóng). */
export function moDiemVien(d: DiemVien): void {
  diemDong?.();
  const dim = h('div', 'lbc-dim');
  dim.id = 'diemVien';
  dim.setAttribute('role', 'dialog');
  dim.setAttribute('aria-label', CHU.diem);
  const the = h('div', 'lbc-the lbc-diem');
  const dong = (): void => {
    dim.remove();
    window.removeEventListener('keydown', phim, true);
    diemDong = null;
  };
  const phim = (ev: KeyboardEvent): void => {
    if (ev.key !== 'Escape') return;
    ev.stopPropagation();
    dong();
  };
  diemDong = dong;
  dim.addEventListener('pointerdown', (ev) => ev.target === dim && dong());
  window.addEventListener('keydown', phim, true);

  const x = h('button', 'lbc-x');
  x.type = 'button';
  x.setAttribute('aria-label', CHU.dong);
  x.append(
    svg(
      'svg',
      { width: '16', height: '16', viewBox: '0 0 24 24', 'aria-hidden': 'true' },
      svg('path', { d: 'M6 6l12 12M18 6L6 18', stroke: 'currentColor', 'stroke-width': '2.6', 'stroke-linecap': 'round' }),
    ),
  );
  x.addEventListener('click', dong);

  const dau = h('div', 'lbc-diem-dau');
  dau.append(h('b', 'lbc-diem-tieu', CHU.diem), h('span', 'lbc-diem-nam', CHU.nam));
  const trai = h('div', 'lbc-cot');
  trai.append(dau);
  if (d.vayMinh <= 0) trai.append(h('p', 'lbc-diem-dau-nam', CHU.dau));
  const xep = [...MA_VIEN].sort((a, b) => d.vay[b] - d.vay[a] || MA_VIEN.indexOf(a) - MA_VIEN.indexOf(b));
  const max = Math.max(1, ...MA_VIEN.map((m) => d.vay[m]));
  for (const ma of xep) {
    const minh = ma === d.vien;
    const hang = h('div', `lbc-hang${minh ? ' minh' : ''}`);
    mauVar(hang, ma);
    const tren = h('div', 'lbc-hang-tren');
    const so = h('span', 'lbc-hang-so');
    so.append(h('b', '', String(d.vay[ma])), ` ${CHU.vay}`);
    tren.append(h('b', 'lbc-hang-ten', vienTheoMa(ma).ten), h('span', minh ? 'lbc-nhan-con' : 'lbc-nhan-ban', minh ? CHU.cuaCon : CHU.banNpc), so);
    const thanh = h('div', 'lbc-thanh');
    const day = h('i');
    day.style.width = `${Math.round((d.vay[ma] / max) * 100)}%`;
    thanh.append(day);
    const chu = h('div', 'lbc-hang-chu');
    chu.append(tren, thanh);
    hang.append(huyHieu(ma, 30), chu);
    trai.append(hang);
  }

  const phai = h('div', 'lbc-cot');
  const c = d.chao;
  const du = c.tong >= TRAM_LOI_CHAO;
  const tram = h('div', `lbc-tram${du ? ' du' : ''}`);
  const tTren = h('div', 'lbc-tram-tren');
  const icon = svg(
    'svg',
    { width: '18', height: '18', viewBox: '0 0 24 24', 'aria-hidden': 'true' },
    svg('path', { d: 'M4 5h16v11H9l-5 4z', stroke: 'currentColor', 'stroke-width': '2', fill: 'none', 'stroke-linejoin': 'round' }),
    svg('path', { d: 'M8 10.5h.01M12 10.5h.01M16 10.5h.01', stroke: 'currentColor', 'stroke-width': '2.6', 'stroke-linecap': 'round' }),
  );
  tTren.append(icon, h('b', 'lbc-tram-ten', CHU.tram), h('b', 'lbc-tram-so', `${c.tong} / ${TRAM_LOI_CHAO}`));
  const tThanh = h('div', 'lbc-tram-thanh');
  const tDay = h('i');
  tDay.style.width = `${Math.round((c.tong / TRAM_LOI_CHAO) * 100)}%`;
  tThanh.append(tDay);
  const tChu = c.tong <= 0 ? CHU.tram0 : du ? CHU.tramDu : CHU.tramGop(c.minh, c.ban, TRAM_LOI_CHAO - c.tong);
  tram.append(tTren, tThanh, h('p', 'lbc-tram-chu', tChu));
  phai.append(tram, h('p', 'lbc-luat', CHU.luat));

  const cot = h('div', 'lbc-diem-cot');
  cot.append(trai, phai);
  the.append(cot, x);
  dim.append(the);
  document.body.append(dim);
  if (!giamChuyenDong()) the.classList.add('vao');
}
