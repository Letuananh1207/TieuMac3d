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
