import { el } from './dom';
import { STROKE, svgIcon, ICON_X } from './decorIcons';
import { ganPhim } from './phimNho';
import './cuaHang.css'; // `.ch-close`: nút đóng chuẩn của game (vòng son, dấu ×)

/** Bằng thời gian thẻ "sắp mở" tự ẩn (đặc tả "Bản đồ truyền tống": 3 s). */
const CARD_MS = 3000;

/** Một nơi chưa đi được (chưa có cảnh): tên Việt (R-HUD-4 — không kèm chữ Hán). */
export interface MapPlaceName {
  name: string;
}

/**
 * Lớp HUD của bản đồ truyền tống (R-HANH-2): lớp phủ khi mở, viên gợi ý, thẻ "sắp mở" khi chạm nơi chưa có cảnh (không
 * khoá vùng theo tiến độ — R-HANH-1), nút đóng tròn son (nhãn "Đóng bản đồ") ở góc trên phải cuộn. Cuộn bản đồ là vật 3D (`scene/banDo.ts`); lớp này không biết
 * tới cảnh. Chuỗi: `design/l10n/vi.arb` `map*`.
 */
export class MapHud {
  private readonly root = el('mapHud');
  private readonly card = el('mapCard');
  private readonly title = el('mapCardTitle');
  private readonly sub = el('mapCardSub');
  private timer = 0;

  private readonly close = el('mapClose');

  constructor(onClose: () => void) {
    this.close.append(svgIcon(ICON_X, 26, undefined, { ...STROKE, 'stroke-width': '3.4' }));
    ganPhim(this.close, 'dong', 'tp'); // Esc đóng bản đồ (R-DIEU-9)
    this.close.addEventListener('click', onClose);
  }

  /** Đặt nút đóng ở góc trên phải của cuộn (`anchor`: px màn, `null` = cuộn chưa trải xong → ẩn); luôn trong vùng an toàn. */
  placeClose(anchor: { x: number; y: number } | null): void {
    if (!anchor) {
      this.close.style.visibility = 'hidden';
      return;
    }
    const R = 27; // nửa đường kính nút (54 px)
    const m = parseFloat(getComputedStyle(this.root).getPropertyValue('--sa-top')) || 0;
    const sr = parseFloat(getComputedStyle(this.root).getPropertyValue('--sa-right')) || 0;
    const x = Math.min(window.innerWidth - sr - R - 8, Math.max(R + 8, anchor.x));
    const y = Math.min(window.innerHeight - R - 8, Math.max(m + R + 8, anchor.y));
    this.close.style.visibility = 'visible';
    this.close.style.transform = `translate(${Math.round(x - R)}px,${Math.round(y - R)}px)`;
  }

  show(on: boolean): void {
    this.root.hidden = !on;
    document.body.classList.toggle('map-open', on);
    if (!on) this.hideCard();
  }

  /** Thẻ "Bồng Lai — sắp mở" (mapSoon). */
  soon(n: MapPlaceName): void {
    this.title.textContent = `${n.name} — sắp mở`;
    this.sub.hidden = true; // dòng "Bạn đã học N chữ" chỉ có nghĩa khi còn mốc mở vùng — đã bỏ
    this.card.hidden = false;
    clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.hideCard(), CARD_MS);
  }

  hideCard(): void {
    clearTimeout(this.timer);
    this.card.hidden = true;
  }
}
