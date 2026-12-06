/**
 * Khoá **Nhập môn** của Mặc Ông (thiết kế 2026-12-06.4 `LopHoc-nhap-mon-{ngang,doc}`, V-333, R-LOP-2): trang "Đang biên soạn" màu **lam**
 * (`lop-lam`) — chip "Nhập môn" + "Đang biên soạn", dòng phụ, lời Mặc Ông, chồng cuộn; trang phải "Khoá sẽ dạy" 3 dòng mờ "Sắp có"
 * (Pinyin · Nét bút · Cấu tạo chữ) + nút ngọc "Sang khoá Bộ thủ". Hình nhỏ trên ô tab cao (Nhập môn = chữ "a" có dấu thanh, Bộ thủ = khung
 * ngọc). Chữ chỉ tiếng Việt (R-HUD-4). DOM: createElement / textContent.
 */
import type { CapView } from '../zones/lopHoc';
import { h } from './chatText';
import type { SvgNode } from './decorIcons';
import { icon, loiThay, nut, trang, type HaiTrang } from './lopHocTrang';

const p = (d: string): SvgNode => ['path', { d }];
/** Pinyin: chữ "p" + "y" có dấu thanh (hình ô tab + dòng Pinyin). */
export const ICON_NHAP_MON: readonly SvgNode[] = [p('M5 17V7M5 7h4a3 3 0 0 1 0 6H5'), p('M14 9l3 5 3-5M17 14v4')];
/** Ba ô ghép (Bộ thủ, Cấu tạo chữ). */
export const ICON_BO_THU: readonly SvgNode[] = [
  ['rect', { x: '4', y: '4', width: '7', height: '7', rx: '1' }],
  ['rect', { x: '13', y: '4', width: '7', height: '16', rx: '1' }],
  ['rect', { x: '4', y: '13', width: '7', height: '7', rx: '1' }],
];
const ICON_NET: readonly SvgNode[] = [p('M5 19l1-4L16 5l3 3L9 18z'), p('M14 7l3 3')];

const SE_DAY: readonly [readonly SvgNode[], string, string][] = [
  [ICON_NHAP_MON, 'Pinyin', 'thanh mẫu, vận mẫu, 4 thanh, biến điệu'],
  [ICON_NET, 'Nét bút', 'nét cơ bản, bút thuận — nhận biết'],
  [ICON_BO_THU, 'Cấu tạo chữ', 'chữ ghép từ bộ thủ và phần chỉ âm'],
];

/** Trang Nhập môn "Đang biên soạn"; [sangBoThu] = nút "Sang khoá Bộ thủ". */
export function trangNhapMon(v: CapView, sangBoThu: () => void): HaiTrang {
  const p1 = trang('lh-nm');
  const dau = h('div', 'lh-nm-dau');
  const r = h('div', 'lh-nm-tit');
  r.append(h('span', 'lh-nm-chip', v.name), h('b', '', 'Đang biên soạn'));
  dau.append(r, h('span', 'lh-nm-phu', 'Thầy Mặc Ông đang soạn khoá này: pinyin, nét bút, cấu tạo chữ. Học Bộ thủ trước nhé.'));
  const cuon = h('div', 'lh-nm-cuon');
  cuon.setAttribute('aria-hidden', 'true');
  cuon.append(h('i'), h('i'), h('i'));
  p1.append(dau, loiThay('Pinyin, nét bút, cách chữ ghép nên — lão soạn kỹ rồi mới dạy. Cháu học Bộ thủ trước đã.', 'lh-thay-nho'), cuon);
  const p2 = trang('lh-p-phai lh-nm');
  p2.append(h('div', 'lh-nhan', 'Khoá sẽ dạy'));
  for (const [n, ten, phu] of SE_DAY) {
    const row = h('div', 'lh-nm-dong');
    const hinh = h('span', 'lh-nm-hinh');
    hinh.append(icon(n, 22, '2'));
    const t = h('div', 'lh-nm-t');
    t.append(h('b', '', ten), h('span', '', phu));
    row.append(hinh, t, h('span', 'lh-nm-sap', 'Sắp có'));
    p2.append(row);
  }
  const b = nut('son', 'Sang khoá Bộ thủ', sangBoThu, { icon: ICON_BO_THU, phim: 'xacNhan' });
  b.classList.add('lh-nut-ngoc');
  const nuts = h('div', 'lh-nuts');
  nuts.append(b);
  p2.append(h('div', 'lh-gian'), nuts);
  return [p1, p2];
}
