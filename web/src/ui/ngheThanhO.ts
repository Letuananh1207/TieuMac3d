/**
 * Ô thanh điệu theo viện của trò Nghe thanh (thiết kế 2026-12-12.4 — `NgheThanh-*`, đặc tả "Trò Nghe thanh", thành phần "Ô thanh điệu",
 * "Hình viện tròn"): thanh 1–4 = viện Rùa · Sóng · Chép · Thác (màu + hình viện + số thanh + âm tiết có dấu + đường cao độ — không chỉ
 * dựa vào màu). Màu viện lấy từ `leBonChuong.ts` (`MAU_VIEN`); hình viện nhỏ 16–20 ở đây (huy hiệu lớn ở Lễ Bốn Chuông). DOM / SVG bằng `createElement`.
 */
import { VIEN, type VienMa } from '../zones/truyen/vien';
import type { Thanh } from '../zones/truyen/ngheThanh';
import { h } from './chatText';
import { MAU_VIEN } from './leBonChuong';

const NS = 'http://www.w3.org/2000/svg';

/** Màu viện theo thanh (đậm / nhạt dải đầu ô) — một bộ với Lễ Bốn Chuông (`MAU_VIEN`, thiết kế 2026-12-12.4 / .5). */
const maThanh = (t: Thanh): VienMa => VIEN.find((v) => v.thanh === t)?.ma ?? 'rua';
export const MAU_VIEN_THANH: Readonly<Record<Thanh, { dam: string; nhat: string }>> = Object.fromEntries(
  ([1, 2, 3, 4] as const).map((t) => [t, { dam: MAU_VIEN[maThanh(t)].mau, nhat: MAU_VIEN[maThanh(t)].nhat }]),
) as Record<Thanh, { dam: string; nhat: string }>;

/** Tên ngắn viện của thanh [t] ("Rùa") — từ `zones/truyen/vien.ts`. */
export const tenVienThanh = (t: Thanh): string => MAU_VIEN[maThanh(t)].ngan;

type Net = readonly [tag: 'path' | 'ellipse' | 'circle', attrs: Readonly<Record<string, string>>];

/** Hình viện trắng (khung 24): rùa trên mặt nước phẳng · sóng vút lên · cá uốn chữ V · thác gãy khúc. */
const HINH_VIEN: Readonly<Record<Thanh, readonly Net[]>> = {
  1: [
    ['path', { d: 'M4 15 H20', stroke: '#fff', 'stroke-width': '2.6', 'stroke-linecap': 'round' }],
    ['ellipse', { cx: '12', cy: '11', rx: '5', ry: '3.2', fill: '#fff' }],
  ],
  2: [['path', { d: 'M4 17 Q10 17 13 11 T20 5', stroke: '#fff', 'stroke-width': '2.6', fill: 'none', 'stroke-linecap': 'round' }]],
  3: [
    ['path', { d: 'M4 7 Q8 18 12 16 T20 6', stroke: '#fff', 'stroke-width': '2.6', fill: 'none', 'stroke-linecap': 'round' }],
    ['circle', { cx: '19', cy: '6', r: '1.6', fill: '#fff' }],
  ],
  4: [['path', { d: 'M6 4 L10 10 L8 12 L16 20', stroke: '#fff', 'stroke-width': '2.6', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }]],
};

/** Đường cao độ (khung 60 × 40): 1 ngang cao · 2 lên chéo · 3 xuống rồi lên · 4 xuống mạnh. */
const CAO_DO: Readonly<Record<Thanh, string>> = {
  1: 'M8 13 H52',
  2: 'M8 30 L52 8',
  3: 'M8 20 Q22 40 34 34 T52 10',
  4: 'M8 6 L52 34',
};

function svg(w: number, hgt: number, box: string, nets: readonly Net[]): SVGSVGElement {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', box);
  s.setAttribute('width', String(w));
  s.setAttribute('height', String(hgt));
  s.setAttribute('aria-hidden', 'true');
  for (const [tag, attrs] of nets) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    s.append(e);
  }
  return s;
}

/** Hình viện tròn cỡ [co] (16–20) của thanh [t]: tròn màu viện + hình trắng. */
export function hinhVien(t: Thanh, co = 20): HTMLElement {
  const o = h('span', 'nt-hinh-vien');
  o.style.width = o.style.height = `${co}px`;
  o.style.background = MAU_VIEN_THANH[t].dam;
  o.append(svg(Math.round(co * 0.8), Math.round(co * 0.8), '0 0 24 24', HINH_VIEN[t]));
  return o;
}

/** Đường cao độ 88 × 40 trên lưới 5 bậc mảnh, nét 4 màu viện. */
function duongCaoDo(t: Thanh): SVGSVGElement {
  const m = MAU_VIEN_THANH[t].dam;
  const luoi: Net[] = [6, 13, 20, 27, 34].map((y) => ['path', { d: `M4 ${y} H56`, stroke: m, 'stroke-opacity': '.16', 'stroke-width': '1' }]);
  luoi.push(['path', { d: CAO_DO[t], stroke: m, 'stroke-width': '4', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }]);
  return svg(88, 40, '0 0 60 40', luoi);
}

/** Một ô thanh (nút 168 × 156): dải đầu nhạt · hình viện + "Thanh n" · âm tiết có dấu (đặt bằng `.nt-am`) · đường cao độ · "viện X". */
export function oThanh(t: Thanh): { nut: HTMLButtonElement; am: HTMLElement } {
  const { dam, nhat } = MAU_VIEN_THANH[t];
  const nut = h('button', 'nt-o');
  nut.type = 'button';
  nut.style.setProperty('--m', dam);
  nut.style.setProperty('--n', nhat);
  nut.style.setProperty('--v', `${dam}55`); // viền màu viện 33 %
  const dau = h('div', 'nt-o-dau');
  dau.append(hinhVien(t, 20), h('span', '', `Thanh ${t}`));
  const am = h('div', 'nt-am');
  const ten = tenVienThanh(t);
  nut.append(h('i', 'nt-o-dai'), dau, am, duongCaoDo(t), h('div', 'nt-o-vien', `viện ${ten}`));
  nut.setAttribute('aria-label', `Thanh ${t}, viện ${ten}`);
  return { nut, am };
}

/** Dấu tròn 28 góc trên phải ô: ✓ xanh (đúng) / × son (chọn sai). */
export function dauO(dung: boolean): HTMLElement {
  const o = h('span', `nt-o-dau-tron ${dung ? 'dung' : 'sai'}`);
  o.append(
    dung
      ? svg(15, 15, '0 0 24 24', [['path', { d: 'M5 12l5 5 9-10', fill: 'none', stroke: '#fff', 'stroke-width': '3.4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }]])
      : svg(13, 13, '0 0 24 24', [['path', { d: 'M6 6l12 12M18 6L6 18', fill: 'none', stroke: '#fff', 'stroke-width': '3.6', 'stroke-linecap': 'round' }]]),
  );
  return o;
}
