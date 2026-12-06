/**
 * Hình trang phục (thiết kế 2026-11-22.29): hình minh hoạ đất sét `tp-*` của từng món (ô sách mẫu, ô Túi đồ, thông báo) + **người mẫu
 * giữ chỗ** của một bộ. Người mẫu thật = ảnh chụp model 3D nhân vật mặc cả bộ (thiết kế 2026-11-22.28 — chờ model đồ, phần A / E); tới
 * lúc đó dựng chồng hình các món của bộ (đầu trên, thân giữa, chân dưới, món nhỏ hai bên) trên đĩa cỏ. Dựng bằng createElement.
 */
import { hinhImg, isHinh, type HinhId } from './hinh';
import { outfitItem, type OutfitSet, type OutfitSlot } from '../zones/trangPhuc';

/** Mã món → mã hình (`design/icons/hinh.json` nhóm `trang-phuc`). Đồ nhập môn chưa có hình riêng → hình tab `trang-phuc` / giày vải. */
const HINH_MON: Readonly<Record<string, string>> = {
  'ao-nhap-mon': 'trang-phuc',
  'giay-nhap-mon': 'tp-giay-vai',
  'khan-vuong': 'tp-khan-vuong',
  'ao-giao-linh': 'tp-ao-giao-linh',
  'giay-vai-den': 'tp-giay-vai',
  'tui-sach': 'tp-tui-sach',
  'non-la': 'tp-non-la',
  'ao-vai-tho': 'tp-ao-ngan',
  'giay-co': 'tp-giay-co',
  'tram-hoa-dao': 'tp-tram-hoa-dao',
  'khan-lua': 'tp-khan-lua',
  'quat-tron': 'tp-quat-tron',
};

const hinhCua = (id: string): HinhId | null => {
  const ma = HINH_MON[id];
  return ma && isHinh(ma) ? ma : null;
};

/** Hình món [id] cỡ [size] px; chưa có hình → ô trống cùng cỡ. */
export function monHinh(id: string, size: number, cls = ''): Element {
  const ma = hinhCua(id);
  if (ma) return hinhImg(ma, size, cls);
  const s = document.createElement('span');
  s.className = cls;
  s.style.cssText = `display:inline-block;width:${size}px;height:${size}px`;
  return s;
}

/** Chỗ của từng vị trí trong người mẫu giữ chỗ. */
const CHO: Readonly<Record<OutfitSlot, string>> = { dau: 'dau', mat: 'dau', co: 'co', tay: 'ben', than: 'than', chan: 'chan', 'trang-tri': 'ben' };

/** Người mẫu giữ chỗ của bộ [set] (lớp `sm-mau`; CSS ở `sachMau.css`). Bộ không có Thân → áo nhập môn. */
export function nguoiMau(set: OutfitSet, cls = ''): HTMLElement {
  const box = document.createElement('div');
  box.className = cls ? `sm-mau ${cls}` : 'sm-mau';
  box.setAttribute('aria-hidden', 'true');
  const dia = document.createElement('span');
  dia.className = 'sm-dia';
  box.append(dia);
  const mon = set.mon.map((id) => outfitItem(id)).filter((i) => !!i);
  if (!mon.some((i) => i.slot === 'than')) box.append(monHinh('ao-nhap-mon', 160, 'sm-m-than'));
  let ben = 0;
  for (const i of mon) box.append(monHinh(i.id, 160, CHO[i.slot] === 'ben' ? `sm-m-ben${ben++ ? ' sm-m-ben2' : ''}` : `sm-m-${CHO[i.slot]}`));
  return box;
}

/**
 * Ảnh người mẫu thật (thiết kế 2026-11-22.28 — `design/source/sach-mau/mau-*.png`, ảnh chụp model 3D nhân vật Nam mặc bộ) + các món chồng
 * lên ảnh theo đúng chỗ ở artboard `SachMau-trang-*` (tỉ lệ theo khung ảnh: trái, trên, rộng, xoay). Chưa có ảnh (bộ mới / nhân vật nữ)
 * → người mẫu giữ chỗ `nguoiMau`.
 */
const ANH = import.meta.glob('../../../design/source/sach-mau/mau-*.png', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const anhUrl = (ten: string): string | undefined => ANH[`../../../design/source/sach-mau/${ten}.png`];

interface MonChong {
  mon: string;
  l: number;
  t: number;
  w: number;
  r?: number;
}

const MAU_ANH: Readonly<Record<string, { anh: string; chong: readonly MonChong[] }>> = {
  'thu-sinh': { anh: 'mau-thu-sinh', chong: [{ mon: 'khan-vuong', l: 0.33, t: -0.035, w: 0.34 }, { mon: 'tui-sach', l: 0.62, t: 0.55, w: 0.26, r: 8 }] },
  'nong-gia': { anh: 'mau-non-la', chong: [] },
  'du-xuan': {
    anh: 'mau-nhap-mon',
    chong: [{ mon: 'tram-hoa-dao', l: 0.52, t: -0.02, w: 0.3, r: 10 }, { mon: 'khan-lua', l: 0.3, t: 0.33, w: 0.4 }, { mon: 'quat-tron', l: -0.06, t: 0.42, w: 0.34, r: -14 }],
  },
};

/** Tỉ lệ rộng / cao của ảnh người mẫu (350 × 600). */
export const MAU_TI_LE = 0.585;

/** Ảnh người mẫu của bộ [set] cao [h] px (lớp `sm-anh`), chỉ món còn trong bộ được chồng lên; không có ảnh / [gioi] nữ → `null`. */
export function nguoiMauAnh(set: OutfitSet, h: number, gioi: 'nam' | 'nu' = 'nam'): HTMLElement | null {
  const m = MAU_ANH[set.id];
  const url = m && gioi === 'nam' ? anhUrl(m.anh) : undefined;
  if (!m || !url) return null;
  const w = Math.round(h * MAU_TI_LE);
  const box = document.createElement('div');
  box.className = 'sm-anh';
  box.setAttribute('aria-hidden', 'true');
  box.style.width = `${w}px`;
  box.style.height = `${h}px`;
  const img = document.createElement('img');
  img.src = url;
  img.alt = '';
  img.draggable = false;
  img.decoding = 'async';
  box.append(img);
  for (const c of m.chong) {
    if (!set.mon.includes(c.mon)) continue;
    const e = monHinh(c.mon, Math.round(w * c.w), 'sm-chong');
    if (e instanceof HTMLElement || e instanceof SVGElement) {
      const s = (e as HTMLElement).style;
      s.left = `${c.l * w}px`;
      s.top = `${c.t * h}px`;
      s.width = `${Math.round(w * c.w)}px`;
      if (c.r) s.transform = `rotate(${c.r}deg)`;
    }
    box.append(e);
  }
  return box;
}
