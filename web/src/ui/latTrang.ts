/**
 * Lật trang bằng ← / → và vuốt ngang (R-DIEU-9, R-VAT-6 — người dùng 2026-11-21: "thao tác lật trang bằng trái phải"), dùng chung
 * cho mọi bảng có "‹ n/m ›". Phần thuần (`phimLat`, `huongVuot`) có test `latTrang.test.ts`; `ganLatTrang` nối vào DOM.
 */

/** Vuốt ngang tối thiểu (px) để tính là lật trang. */
export const VUOT_PX = 40;

/** ← = −1 (trang trước), → = +1 (trang sau); phím khác = 0. [key] = `KeyboardEvent.key`. */
export function phimLat(key: string): -1 | 0 | 1 {
  const k = key.toLowerCase();
  return k === 'arrowleft' ? -1 : k === 'arrowright' ? 1 : 0;
}

/**
 * Cử chỉ vuốt (dx, dy = ngón thả − ngón chạm, px): vuốt sang trái = trang sau (+1), sang phải = trang trước (−1). Chỉ tính khi
 * ngang ≥ [min] và trội hơn dọc (vuốt dọc để cuộn trang không bị lật nhầm); không thì 0.
 */
export function huongVuot(dx: number, dy: number, min = VUOT_PX): -1 | 0 | 1 {
  if (Math.abs(dx) < min || Math.abs(dx) <= Math.abs(dy)) return 0;
  return dx < 0 ? 1 : -1;
}

/**
 * Gắn vuốt ngang lên [el]; [lat](d) trả `true` nếu đã lật (khi đó cú chạm / bấm đi kèm bị bỏ để không mở nhầm ô). Không chặn cuộn dọc
 * (không `preventDefault`; CSS `touch-action: pan-y` ở nơi gọi nếu cần). Trả hàm gỡ.
 */
export function vuotLat(el: HTMLElement, lat: (d: -1 | 1) => boolean): () => void {
  let x0 = 0;
  let y0 = 0;
  let id: number | null = null;
  let vuot = false;
  const down = (e: PointerEvent): void => {
    if (e.pointerType === 'mouse') return; // chuột có ← / →; kéo chuột còn dùng để chọn
    id = e.pointerId;
    x0 = e.clientX;
    y0 = e.clientY;
  };
  const up = (e: PointerEvent): void => {
    if (id !== e.pointerId) return;
    id = null;
    const d = huongVuot(e.clientX - x0, e.clientY - y0);
    if (d && lat(d)) {
      vuot = true;
      window.setTimeout(() => (vuot = false), 0);
    }
  };
  const huy = (): void => void (id = null);
  const click = (e: MouseEvent): void => {
    if (!vuot) return;
    e.stopPropagation();
    e.preventDefault();
  };
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', huy);
  el.addEventListener('click', click, true);
  return () => {
    el.removeEventListener('pointerdown', down);
    el.removeEventListener('pointerup', up);
    el.removeEventListener('pointercancel', huy);
    el.removeEventListener('click', click, true);
  };
}

/**
 * Bảng có lật trang: ← / → khi [mo]() đang đúng → [lat](d) (nuốt phím — không lọt sang nhân vật; ô nhập đang gõ thì bỏ qua) +
 * vuốt ngang trên [el]. Nghe phím ở pha bắt (trước `input/keyboard.ts`). Hộp xác nhận / lớp con mở trên bảng: [mo] trả `false`.
 */
export function ganLatTrang(el: HTMLElement, mo: () => boolean, lat: (d: -1 | 1) => boolean): void {
  window.addEventListener(
    'keydown',
    (e) => {
      const d = phimLat(e.key);
      if (!d || !mo()) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (!e.repeat) lat(d);
    },
    true,
  );
  vuotLat(el, (d) => mo() && lat(d));
}
