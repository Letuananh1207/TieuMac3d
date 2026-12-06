/**
 * Nút nổi hành động — MỘT component chung "giấy kem" cho mọi nút gần vật (thiết kế 2026-12-06.5, V-340, `NutNoi-*`): thân giấy kem
 * 46 viền vàng, huy hiệu ngọc 40 có hình nét trắng 20, chữ mực, ô phím E trong thân (chỉ máy tính — `phimNho.ts`), mũi giữa chỉ vật,
 * nhãn tên viên ngọc dưới mũi. Dùng cho: cổng / cửa (`exitButton`), Ngồi, Nói chuyện, Cho cá ăn, Cách chơi, Nghe lại bia, nút nông
 * trại, Hái măng. Cụm nút tròn góc không dùng kiểu này. CSS `nutNoi.css` (lớp `.nn*`).
 */
import './nutNoi.css';

/** Hình nét trắng trên huy hiệu (đúng bộ hình của artboard `NutNoi-trang-thai`). */
export type NutNoiHinh = 'ban-do' | 've-nha' | 'vao-nha' | 'ra-san' | 'ngoi' | 'noi-chuyen' | 'cho-ca' | 'cach-choi' | 'loa';

/** Nét (viewBox 24) + chấm tròn đặc [x, y] của từng hình. */
const HINH: Readonly<Record<NutNoiHinh, { net: readonly string[]; cham?: readonly (readonly [number, number])[]; tron?: true }>> = {
  'ban-do': { net: ['M3.5 6.5l5.5-2 6 2 5.5-2v13l-5.5 2-6-2-5.5 2z', 'M9 4.5v13', 'M15 6.5v13'] },
  've-nha': { net: ['M3 11.5l9-7 9 7', 'M5.5 10v10h13V10', 'M10 20v-5.5h4V20'] },
  'vao-nha': { net: ['M7.5 3h9A1.5 1.5 0 0 1 18 4.5v15a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19.5v-15A1.5 1.5 0 0 1 7.5 3z'], cham: [[14.6, 12.3]] },
  'ra-san': { net: ['M14 3H6.5v18H14', 'M11 12h10', 'M17.5 8.5L21 12l-3.5 3.5'] },
  ngoi: { net: ['M7 11V4.5h10V11', 'M4.5 11h15v3h-15z', 'M6.5 14l-1 6', 'M17.5 14l1 6'] },
  'noi-chuyen': { net: ['M4 5h16v11H10l-5 4v-4H4z'], cham: [[8.5, 10.5], [12, 10.5], [15.5, 10.5]] },
  'cho-ca': { net: ['M2.5 12c3.5-5.5 10-6 13.5 0-3.5 6-10 5.5-13.5 0z', 'M16 12l5.5-4v8z'], cham: [[7, 11]] },
  'cach-choi': { net: ['M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.7.3-1 .9-1 1.7'], cham: [[12, 17]], tron: true },
  loa: { net: ['M4 9.5h3.5L12.5 5v14l-5-4.5H4z', 'M15.5 9a4 4 0 0 1 0 6', 'M18 6.5a7.5 7.5 0 0 1 0 11'] },
};

const SVG_NS = 'http://www.w3.org/2000/svg';

/** Hình nét trắng 20 (nét 1,9). */
export function hinhNet(id: NutNoiHinh): SVGSVGElement {
  const d = HINH[id];
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '20');
  svg.setAttribute('height', '20');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.9');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  if (d.tron) {
    const c = document.createElementNS(SVG_NS, 'circle');
    c.setAttribute('cx', '12');
    c.setAttribute('cy', '12');
    c.setAttribute('r', '9');
    svg.append(c);
  }
  for (const p of d.net) {
    const e = document.createElementNS(SVG_NS, 'path');
    e.setAttribute('d', p);
    svg.append(e);
  }
  for (const [x, y] of d.cham ?? []) {
    const c = document.createElementNS(SVG_NS, 'circle');
    c.setAttribute('cx', String(x));
    c.setAttribute('cy', String(y));
    c.setAttribute('r', '.9');
    c.setAttribute('fill', 'currentColor');
    svg.append(c);
  }
  return svg;
}

/**
 * Huy hiệu tròn 40 bên trái thân nút: hình nét trắng trên nền ngọc; [noiDung] là Node (hình vật phẩm màu của nông trại / măng)
 * → đĩa giấy (`.mau`) cùng viền vàng, để hình màu không chìm vào nền ngọc.
 */
export function huyHieu(noiDung: NutNoiHinh | Node): HTMLSpanElement {
  const e = document.createElement('span');
  e.className = typeof noiDung === 'string' ? 'nn-huy' : 'nn-huy mau';
  e.setAttribute('aria-hidden', 'true');
  e.append(typeof noiDung === 'string' ? hinhNet(noiDung) : noiDung);
  return e;
}

/** Đổi hình trên huy hiệu đã có. */
export function doiHinh(huy: HTMLElement, id: NutNoiHinh): void {
  huy.replaceChildren(hinhNet(id));
}

/** Lề trái / phải của vùng an toàn (px) — đọc một lần, đọc lại khi đổi cỡ màn. */
let vung: { l: number; r: number } | null = null;
function vungAnToan(): { l: number; r: number } {
  if (vung) return vung;
  const p = document.createElement('div');
  p.style.cssText = 'position:fixed;top:0;height:0;left:var(--sa-left,0px);right:var(--sa-right,0px);visibility:hidden;pointer-events:none';
  document.body.append(p);
  const r = p.getBoundingClientRect();
  p.remove();
  vung = { l: r.left, r: Math.max(0, window.innerWidth - r.right) };
  return vung;
}
if (typeof window !== 'undefined') window.addEventListener('resize', () => (vung = null));

/** Bề ngang nút (cập nhật bằng ResizeObserver — khỏi đo lại mỗi khung). */
const rong = new WeakMap<Element, number>();
const theoDoi =
  typeof ResizeObserver === 'function'
    ? new ResizeObserver((ds) => {
        for (const d of ds) rong.set(d.target, (d.target as HTMLElement).offsetWidth);
      })
    : null;
const daTheoDoi = new WeakSet<Element>();

/** Lề tối thiểu từ mép vùng an toàn (px). */
const LE = 8;
/** Mũi lệch khỏi tâm thân tối đa tới chỗ bắt đầu bo (nửa chiều cao thân). */
const BO = 23;

/**
 * Đặt nút nổi [root] (`.nn`) sao cho đầu mũi ở điểm màn ([x], [y]): thân không ra ngoài vùng an toàn + 8 px — sát mép thì thân dời
 * vào trong, mũi (và nhãn tên) lệch theo để vẫn chỉ đúng vật. [y] đã được người gọi kẹp theo chiều dọc.
 */
export function datNutNoi(root: HTMLElement, x: number, y: number): void {
  if (theoDoi && !daTheoDoi.has(root)) {
    daTheoDoi.add(root);
    theoDoi.observe(root);
  }
  let w = rong.get(root) ?? 0;
  if (!w) {
    w = root.offsetWidth;
    if (w) rong.set(root, w);
  }
  const half = w / 2;
  const sa = vungAnToan();
  const lo = sa.l + LE + half;
  const hi = window.innerWidth - sa.r - LE - half;
  const cx = lo > hi ? window.innerWidth / 2 : Math.min(hi, Math.max(lo, x));
  const lechMax = Math.max(0, half - BO);
  const lech = Math.min(lechMax, Math.max(-lechMax, x - cx));
  root.style.left = `${Math.round(cx)}px`;
  root.style.top = `${Math.round(y)}px`;
  root.style.setProperty('--nn-lech', `${Math.round(lech)}px`);
}
