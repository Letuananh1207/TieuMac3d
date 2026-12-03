/**
 * Hình đơn vị điểm trò (thiết kế 2026-12-02.2 `DoiQua-don-vi`, SVG `design/icons/diem/diem-*.svg` — Vite đóng gói, chạy offline) và
 * **dòng điểm** dùng chung cho thẻ kết quả Cờ caro / Đàn cầm / 4 trò Cung Ngọc (R-DIEM-7). Vật của trò, không đĩa tròn (đĩa vàng lỗ
 * vuông chỉ dành Văn tiền); bóng `drop-shadow` theo cỡ. DOM bằng `createElement`.
 */
import './diemHinh.css';
import type { DiemDong, DiemMa } from '../zones/diemTro';

const SVG = import.meta.glob('../../../design/icons/diem/diem-*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;

/** Mã trò → tên tệp hình đơn vị. */
const TEP: Readonly<Record<DiemMa, string>> = {
  co: 'quan-co',
  'dan-cam': 'not-nhac',
  'cau-ca': 'vay-ca',
  'dua-ca': 'bot-bien',
  'xau-chuoi': 'hat-ngoc',
  'mo-ngoc': 'ngoc-trai',
};

export function diemUrl(ma: DiemMa): string | undefined {
  const tep = `/diem-${TEP[ma]}.svg`;
  return Object.entries(SVG).find(([p]) => p.endsWith(tep))?.[1];
}

/** `<img>` hình đơn vị cỡ [size] (trang trí — `alt=""`, chữ bên cạnh mang nghĩa). */
export function diemIcon(ma: DiemMa, size: number): HTMLImageElement {
  const img = document.createElement('img');
  img.className = 'diem-hinh';
  img.alt = '';
  img.width = img.height = size;
  img.draggable = false;
  const u = diemUrl(ma);
  if (u) img.src = u;
  img.style.filter = size >= 24 ? 'drop-shadow(0 2px 2px rgba(60,36,20,.28))' : 'drop-shadow(0 1px 1px rgba(60,36,20,.28))';
  return img;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};

/**
 * Dòng điểm (a)–(d): hình [size] + "+n {đơn vị}" (+ "· Hôm nay đã đủ 30" ngọc) và dòng phụ "gồm n sao mới"; đủ trần từ trước → viên
 * mờ, hình nhỏ hơn (artboard `TroCungNgoc-ket-qua-du-thuong`). Lớp `.diem-dong` (diemHinh.css).
 */
export function diemDong(d: DiemDong, size = 22): HTMLElement {
  const box = el('div', d.off ? 'diem-dong off' : 'diem-dong');
  const hang = el('div', 'diem-hang');
  hang.append(diemIcon(d.game, d.off ? Math.round(size * 0.85) : size));
  hang.append(el('b', '', d.text));
  if (d.du) hang.append(el('span', 'diem-du', d.du));
  box.append(hang);
  if (d.phu) box.append(el('span', 'diem-phu', d.phu));
  return box;
}
