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

let vungProbe: HTMLElement | null = null;

/**
 * Ngoại lệ R-HUD-5 (sổ nhiệm vụ màn ngang): co [el] — dựng ở khổ thiết kế riêng (cỡ tự nhiên do CSS đặt) — to nhất vừa vùng an toàn
 * trừ lề 12 mỗi bên (`--bang-aw` × `--bang-ah`), không phóng to quá cỡ gốc. [nho] = các phần nhô ra ngoài khung (nút đóng, dải
 * tiêu đề): tính chỗ nhô lớn nhất về cả hai phía để khung vẫn ở giữa mà phần nhô không bị cắt.
 */
export function bangFitKho(el: HTMLElement, nho: readonly HTMLElement[] = []): number {
  if (!vungProbe) {
    vungProbe = document.createElement('div');
    vungProbe.id = 'bangVung';
    vungProbe.setAttribute('aria-hidden', 'true');
    document.body.append(vungProbe);
  }
  const k0 = Number(el.style.getPropertyValue('--k')) || 1;
  const r = el.getBoundingClientRect();
  let nx = 0;
  let ny = 0;
  for (const n of nho) {
    const q = n.getBoundingClientRect();
    nx = Math.max(nx, r.left - q.left, q.right - r.right);
    ny = Math.max(ny, r.top - q.top, q.bottom - r.bottom);
  }
  // số đo ở cỡ đang co k0 → quy về cỡ tự nhiên
  nx /= k0;
  ny /= k0;
  const w = el.offsetWidth + 2 * nx;
  const hh = el.offsetHeight + 2 * ny;
  const k = Math.min(1, vungProbe.offsetWidth / Math.max(1, w), vungProbe.offsetHeight / Math.max(1, hh));
  el.style.setProperty('--k', String(k));
  return k;
}
