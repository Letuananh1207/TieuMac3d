import type { Joystick } from './joystick';
import type { OrbitCamera } from './orbitCamera';

/** Ngón chạm vào nửa trái màn hình (tỉ lệ chiều rộng) thì thành joystick. */
const JOYSTICK_ZONE = 0.45;
/** Chạm ngắn: di chuyển < 8px và nhả trong 300ms */
const TAP_MOVE_PX = 8;
const TAP_MS = 300;
/**
 * Chỉ-chạm (bản đồ truyền tống mở — R-HANH-2, L-?1): không kéo xoay / cuộn gì nên không cần ngưỡng chặt — ngón rung
 * < 24 px, giữ tới 1,5 s vẫn là chạm (chạm chậm trên điện thoại, nhấp chuột giữ lâu); kéo dài hơn = bỏ.
 */
const TAP_ONLY_MOVE_PX = 24;
const TAP_ONLY_MS = 1500;

/** Nhả ngón / chuột sau khi dời (dx, dy) px trong `ms` có tính là chạm không; `tapOnly` = đang chỉ nhận chạm. */
export function isTap(dx: number, dy: number, ms: number, tapOnly: boolean): boolean {
  const [px, t] = tapOnly ? [TAP_ONLY_MOVE_PX, TAP_ONLY_MS] : [TAP_MOVE_PX, TAP_MS];
  return Math.hypot(dx, dy) < px && ms < t;
}

interface LookPointer {
  x: number;
  y: number;
  sx: number;
  sy: number;
  t: number;
}

export interface PointerHandlers {
  joystick: Joystick;
  orbit: OrbitCamera;
  /** chạm ngắn ở nửa phải (hoặc chuột) — chỉ để chạm vật học trong nhà, không còn đi tới đó (R-DIEU-2) */
  onTap(clientX: number, clientY: number): void;
  /** joystick bắt đầu: bỏ điểm đến đang có */
  onJoystickStart(): void;
  /** `true` = chỉ nhận chạm ngắn (bản đồ truyền tống đang mở — R-HANH-2): không joystick, không xoay / zoom camera */
  tapOnly?(): boolean;
  /** `true` = không joystick, mọi ngón xoay / zoom camera (chế độ trang trí — R-NHA-2: đứng yên, vẫn xoay camera) */
  noJoystick?(): boolean;
  /**
   * `true` = đang ngồi, nhìn từ mắt (R-DIEU-7, R-DIEU-1): một ngón kéo (ngoài joystick) → `onLook` thay xoay camera;
   * chụm / lăn chuột không zoom.
   */
  lookMode?(): boolean;
  onLook?(dx: number, dy: number): void;
  /**
   * Kéo món trang trí (R-NHA-6): `start` khi một ngón / chuột nhấn xuống — `true` = ngón này kéo món (không xoay camera, không
   * tính chạm); `move` / `end` theo ngón đó. `hover` = chuột di không nhấn (máy tính: món đang cầm theo con trỏ).
   */
  decorDrag?: {
    start(x: number, y: number, mouse: boolean): boolean;
    move(x: number, y: number): void;
    end(): void;
    hover(x: number, y: number): void;
  };
}

/**
 * Phân luồng cảm ứng trên canvas:
 * - ngón ở nửa trái → joystick
 * - một ngón nửa phải → xoay camera; chạm ngắn → đi tới điểm đó
 * - hai ngón nửa phải → chụm để zoom
 * Dùng Pointer Events (gộp chuột + cảm ứng) thay vì Touch Events.
 */
export function attachPointerInput(canvas: HTMLCanvasElement, h: PointerHandlers): void {
  const { joystick, orbit } = h;
  const looks = new Map<number, LookPointer>();
  let pinchDist = 0;
  let dragId: number | null = null;

  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    if (dragId === null && looks.size === 0 && h.decorDrag?.start(e.clientX, e.clientY, e.pointerType === 'mouse')) {
      dragId = e.pointerId;
      return;
    }
    if (h.tapOnly?.()) {
      looks.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now() });
      return;
    }
    if (e.clientX < window.innerWidth * JOYSTICK_ZONE && joystick.id === null && e.pointerType !== 'mouse' && !h.noJoystick?.()) {
      joystick.start(e.pointerId, e.clientX, e.clientY);
      h.onJoystickStart();
    } else {
      looks.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now() });
      if (looks.size === 2) {
        const [a, b] = [...looks.values()];
        pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
      }
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerId === dragId) {
      h.decorDrag?.move(e.clientX, e.clientY);
      return;
    }
    if (e.pointerType === 'mouse' && e.buttons === 0) h.decorDrag?.hover(e.clientX, e.clientY);
    if (e.pointerId === joystick.id) {
      joystick.move(e.clientX, e.clientY);
      return;
    }
    const p = looks.get(e.pointerId);
    if (!p) return;
    if (h.tapOnly?.()) return; // chỉ chờ nhả để tính chạm
    if (looks.size === 2) {
      p.x = e.clientX;
      p.y = e.clientY;
      const [a, b] = [...looks.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchDist && d && !h.lookMode?.()) orbit.pinch(pinchDist / d);
      pinchDist = d;
      return;
    }
    if (h.lookMode?.()) h.onLook?.(e.clientX - p.x, e.clientY - p.y);
    else orbit.rotate(e.clientX - p.x, e.clientY - p.y);
    p.x = e.clientX;
    p.y = e.clientY;
  });

  function endPointer(e: PointerEvent): void {
    if (e.pointerId === dragId) {
      dragId = null;
      h.decorDrag?.end();
      return;
    }
    if (e.pointerId === joystick.id) {
      joystick.end();
      return;
    }
    const p = looks.get(e.pointerId);
    if (!p) return;
    looks.delete(e.pointerId);
    pinchDist = 0;
    const tap = isTap(e.clientX - p.sx, e.clientY - p.sy, performance.now() - p.t, !!h.tapOnly?.());
    if (tap && e.type === 'pointerup') h.onTap(p.sx, p.sy); // chỗ ngón chạm xuống (ngón rung lúc nhả không đổi nơi được chọn)
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);

  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      if (!h.tapOnly?.() && !h.lookMode?.()) orbit.wheel(e.deltaY);
    },
    { passive: false },
  );
}
