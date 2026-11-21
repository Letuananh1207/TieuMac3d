/**
 * Nút nổi của cổng bấm nút (R-HANH-4, R-NHA-1 — V-71 cửa gian trong "Ra sân", V-81 mọi cổng có nhãn: "Đi Trúc Lâm", "Về nhà"…)
 * — cùng kiểu nút "Ngồi" / "Nói chuyện": viên thuốc ngọc lục, mũi nhọn chỉ xuống cổng. Đứng trong vùng cổng thì hiện, bấm
 * (phím E) thì sang cảnh. DOM có sẵn trong index.html (#exit).
 */
import * as THREE from 'three';
import { el } from './dom';
import { hinhImg, type HinhId } from './hinh';
import { ganPhim } from './phimNho';

/** nút bám nhân vật: cao hơn chân (m) — ngay trên đầu nhân vật (~2,2 m), dưới nhãn tên (2,5 m); chạm nhãn thì `avoid` dời xuống */
export const EXIT_ABOVE_PLAYER = 1.95;
/** treo nút cao hơn chân chỗ đứng (m) khi không có nhân vật để bám (thiếu `foot`) */
const ABOVE = 3.2;

/** Chỗ treo nút (toạ độ cảnh, `y` = chân) + chữ trên nút. */
export interface ExitSpot {
  x: number;
  y: number;
  z: number;
  label: string;
  /** treo cao hơn chân bấy nhiêu mét (thiếu = `ABOVE`); cổng có vòng chữ (V-81) treo thấp hơn — điện thoại dọc không vướng bản đồ nhỏ */
  above?: number;
}

/**
 * Hình minh hoạ hợp nghĩa chữ trên nút (V-81): "Về nhà" → mái nhà · vào / ra cửa ("Vào nhà", "Ra sân") → cánh cửa · đi nơi
 * khác ("Đi Trúc Lâm", "Về Khởi Nguyên Trấn") → cuộn bản đồ. Thuần.
 */
export function exitHinh(label: string): HinhId {
  if (label === 'Về nhà') return 've-nha';
  if (/^(Vào|Ra)\s/u.test(label)) return 'ra-san';
  return 'ban-do';
}

export class ExitButton<T extends ExitSpot> {
  private readonly root = el('exit');
  private readonly label = el('exitLabel');
  private readonly v = new THREE.Vector3();
  private spot: T | null = null;
  private img: HTMLImageElement = hinhImg('ra-san', 28);
  private hinh: HinhId = 'ra-san';

  constructor(onExit: (spot: T) => void) {
    const btn = el('exitBtn');
    ganPhim(btn, 'hanhDong'); // phím E (R-DIEU-9)
    btn.prepend(this.img); // hình minh hoạ 28 bên trái nhãn (2026-11-16.3)
    btn.addEventListener('click', () => {
      if (this.spot) onExit(this.spot);
    });
  }

  /** Cửa đang đứng trước (`null` = không / đang bận → ẩn). */
  set(spot: T | null): void {
    if (spot && spot.label !== this.spot?.label) {
      this.label.textContent = spot.label;
      const h = exitHinh(spot.label);
      if (h !== this.hinh) {
        const img = hinhImg(h, 28);
        this.img.replaceWith(img);
        this.img = img;
        this.hinh = h;
      }
    }
    this.spot = spot;
    this.root.hidden = !spot;
  }

  get current(): T | null {
    return this.spot;
  }

  /**
   * Mỗi khung: đặt nút theo camera; điểm ra sau camera thì giấu. Có `foot` (chân nhân vật) → nút bám ngay trên đầu nhân vật
   * (đứng trong vòng cổng — V-165, đừng treo xa ở tâm vòng); không → treo ở chỗ của cổng.
   */
  follow(camera: THREE.Camera, foot?: THREE.Vector3): void {
    const s = this.spot;
    if (this.root.hidden || !s) return;
    if (foot) this.v.set(foot.x, foot.y + EXIT_ABOVE_PLAYER, foot.z).project(camera);
    else this.v.set(s.x, s.y + (s.above ?? ABOVE), s.z).project(camera);
    this.root.style.visibility = this.v.z > 1 ? 'hidden' : 'visible';
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.root.style.left = `${Math.min(w - 90, Math.max(90, ((this.v.x + 1) / 2) * w))}px`;
    this.root.style.top = `${Math.min(h - 120, Math.max(130, ((1 - this.v.y) / 2) * h))}px`;
  }

  /** Không đè nhãn tên: hai khung chồng nhau → dời nút xuống tới khi cách ≥ 8 px. Gọi sau `follow`. */
  avoid(other: HTMLElement): void {
    if (this.root.hidden || other.hidden) return;
    const a = this.root.getBoundingClientRect();
    const b = other.getBoundingClientRect();
    const gap = 8;
    const overlap = a.left < b.right + gap && b.left < a.right + gap && a.top < b.bottom + gap && b.top < a.bottom + gap;
    if (!overlap) return;
    const top = parseFloat(this.root.style.top) || 0;
    this.root.style.top = `${top + (b.bottom + gap - a.top)}px`;
  }
}
