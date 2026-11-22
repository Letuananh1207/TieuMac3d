/**
 * Nút "Cửa hàng gia viên" (R-VUON-14, thiết kế 2026-11-19.2): hình minh hoạ giỏ rau quả (`thu`) trong đĩa kính sương + nhãn
 * "Cửa hàng", ngay trên nút Trang trí (safe area — `cuaHang.css`). Chỉ dựng ở cảnh có vườn (Nhà của ta); ẩn khi HUD vườn ẩn / bảng mở
 * (`homeGarden.ts` gọi `set`). DOM dựng bằng `createElement`.
 */
import { CUA_HANG_BUTTON, CUA_HANG_TITLE } from '../zones/cuaHang';
import { hinhImg } from './hinh';
import type { HinhId } from './hinh.g';
import './cuaHang.css';

export interface CuaHangButtonOpt {
  id?: string;
  hinh?: HinhId;
  label?: string;
  title?: string;
}

export class CuaHangButton {
  private readonly wrap = document.createElement('div');

  /** `opt` mặc định = nút Cửa hàng gia viên; nút nông trại dùng lại cùng khung (V-143) với id / hình / nhãn riêng. */
  constructor(onOpen: () => void, opt: CuaHangButtonOpt = {}) {
    this.wrap.id = opt.id ?? 'cuaHangBtn';
    this.wrap.hidden = true;
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', opt.title ?? CUA_HANG_TITLE);
    b.append(hinhImg(opt.hinh ?? 'thu', 48));
    b.addEventListener('click', () => onOpen());
    const lbl = document.createElement('span');
    lbl.className = 'lbl';
    lbl.textContent = opt.label ?? CUA_HANG_BUTTON;
    this.wrap.append(b, lbl);
    document.body.append(this.wrap);
  }

  /** Khung nút (nút + nhãn) — gắn thêm phần tử đi theo vị trí nút (chỉ báo dắt đi dạo — R-NONG-20). */
  get el(): HTMLElement {
    return this.wrap;
  }

  /** Hiện khi đi lại bình thường ở nhà và bảng cửa hàng đóng. */
  set(shown: boolean): void {
    if (this.wrap.hidden === !shown) return;
    this.wrap.hidden = !shown;
  }

  /** Điểm màn tâm nút (xu bay khi bán lúc bảng đã đóng); ẩn → `null`. */
  get point(): { x: number; y: number } | null {
    const r = this.wrap.getBoundingClientRect();
    return r.width > 0 ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
  }
}
