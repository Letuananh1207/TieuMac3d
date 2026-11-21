/**
 * Cỡ bảng giữa màn (R-HUD-5): đọc khung chung ở `bang.css` (`--bang-w` × `--bang-h`) bằng một que đo ẩn, rồi co bảng dựng ở cỡ
 * tự nhiên (quầy gia viên, túi đồ) cho vừa đúng khung đó. Một nguồn số duy nhất là CSS — ở đây không có số cỡ nào.
 */
import './bang.css';

let probe: HTMLElement | null = null;

/** Khung chung hiện tại (px). */
export function bangBox(): { w: number; h: number } {
  if (!probe) {
    probe = document.createElement('div');
    probe.id = 'bangDo';
    probe.setAttribute('aria-hidden', 'true');
    document.body.append(probe);
  }
  return { w: probe.offsetWidth, h: probe.offsetHeight };
}

/** Hệ số co để [el] (đo ở cỡ tự nhiên, chưa co) vừa khung chung — đặt vào `--k` của [el]. */
export function bangFit(el: HTMLElement): number {
  const box = bangBox();
  const k = Math.min(box.w / Math.max(1, el.offsetWidth), box.h / Math.max(1, el.offsetHeight));
  el.style.setProperty('--k', String(k));
  return k;
}
