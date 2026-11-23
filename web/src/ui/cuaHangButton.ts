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
  /** ảnh thay hình minh hoạ (URL — vd. cá cắt từ ảnh mẫu trò Câu cá, R-TRO-1); có thì bỏ qua `hinh` */
  img?: string;
}

export class CuaHangButton {
  private readonly wrap = document.createElement('div');

  /** `opt` mặc định = nút Cửa hàng gia viên; nút nông trại (V-143), nút trò từ vựng (R-TRO-1) dùng lại cùng khung với id / hình / nhãn riêng. */
  constructor(onOpen: () => void, opt: CuaHangButtonOpt = {}) {
    this.wrap.id = opt.id ?? 'cuaHangBtn';
    this.wrap.hidden = true;
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', opt.title ?? CUA_HANG_TITLE);
    if (opt.img) {
      const im = document.createElement('img');
      im.className = 'hinh';
      im.src = opt.img;
      im.alt = '';
      im.draggable = false;
      im.style.objectFit = 'contain';
      b.append(im);
    } else b.append(hinhImg(opt.hinh ?? 'thu', 48));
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
}
