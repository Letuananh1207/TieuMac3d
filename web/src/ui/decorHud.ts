/**
 * HUD trang trí tự do Nhà của ta (thiết kế 2026-11-15.42 `TrangTriTuDo-*`; nút "Trang trí" từ 2026-11-14.13): nút "Trang trí", chế
 * độ trang trí — hàng nút cầm món **dưới món** (điện thoại: Xoay · Đặt · Cất · Huỷ). Gợi ý thao tác (hàng ô phím trên dải kho) và báo
 * lỗi / thông tin: hệ thông báo chung `ui/goiY.ts`, `ui/thongBao.ts` (V-201 — bỏ viên nhắc, dải phím, viên lý do, tấm báo). Túi đồ
 * trang trí ở `decorPanel.ts`. DOM dựng bằng `createElement`; luật ở `zones/decorEdit.ts` + `zones/decorPlace.ts`, ghép ở `homeDecor.ts`.
 */
import * as THREE from 'three';
import './decor.css';
import { ICON_BAG, ICON_CHECK, ICON_ROTATE, ICON_X, STROKE, svgIcon } from './decorIcons';
import { datGoiY } from './goiY';
import { hinhImg } from './hinh';
import { baoLoi } from './thongBao';

export interface DecorHudHandlers {
  open(): void;
  rotate(): void;
  place(): void;
  store(): void;
  cancel(): void;
}

function h<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

/** Bản máy tính (chuột + bàn phím — `body.ban-may`, R-DIEU-1). */
export function isDesktop(): boolean {
  return document.body.classList.contains('ban-may');
}

export class DecorHud {
  private readonly btnWrap = h('div');
  private readonly row = h('div');
  private readonly placeBtn = h('button', 'dc-place');
  private holding = false;
  private on = false;
  /** lý do đỏ vừa báo (chỗ đổi sang đỏ → báo một lần) */
  private lastReason: string | null = null;
  private readonly v = new THREE.Vector3();

  constructor(on: DecorHudHandlers) {
    // nút "Trang trí"
    this.btnWrap.id = 'decorBtn';
    this.btnWrap.hidden = true;
    const btn = h('button');
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Trang trí'); // decorButton
    btn.append(hinhImg('trang-tri', 50)); // hình minh hoạ 50 nhô 8 (2026-11-16.2)
    btn.addEventListener('click', () => on.open());
    this.btnWrap.append(btn, h('span', 'lbl', 'Trang trí'));

    // hàng nút cầm món (điện thoại): Xoay · Đặt · Cất · Huỷ
    this.row.id = 'decorCarry';
    this.row.hidden = true;
    const round = (cls: string, icon: SVGElement, label: string, f: () => void): HTMLElement => {
      const wrap = h('div', `dc-act ${cls}`);
      const b = h('button');
      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.append(icon);
      b.addEventListener('click', f);
      wrap.append(b, h('span', 'lbl', label));
      return wrap;
    };
    this.placeBtn.type = 'button';
    this.placeBtn.append(svgIcon(ICON_CHECK, 22, undefined, { ...STROKE, 'stroke-width': '3' }), 'Đặt'); // decorPlace
    this.placeBtn.addEventListener('click', () => on.place());
    this.row.append(
      round('rot', svgIcon(ICON_ROTATE, 22, undefined, { ...STROKE, 'stroke-width': '2.2' }), 'Xoay', () => on.rotate()), // decorRotate
      this.placeBtn,
      round('store', svgIcon(ICON_BAG, 22, undefined, { ...STROKE, 'stroke-width': '2.2' }), 'Cất', () => on.store()), // decorStore
      round('cancel', svgIcon(ICON_X, 22, undefined, { ...STROKE, 'stroke-width': '2.4' }), 'Huỷ', () => on.cancel()), // decorCancel
    );

    document.body.append(this.btnWrap, this.row);
  }

  /** Nút "Trang trí": chỉ khi đi lại ở nhà (ẩn khi bản đồ / thoại / ngồi / màn Flutter). */
  setButton(show: boolean): void {
    if (this.btnWrap.hidden === show) this.btnWrap.hidden = !show;
  }

  /** Bật / tắt chế độ trang trí: ẩn cụm điều khiển, thanh công cụ, bản đồ nhỏ (CSS `body.decorating` + thanh công cụ tự ẩn). */
  setMode(on: boolean): void {
    document.body.classList.toggle('decorating', on);
    this.on = on;
    if (!on) this.setHolding(null);
    datGoiY('trangTri', on ? (this.holding ? 'trangTriCam' : 'trangTri') : null);
  }

  /**
   * Đang cầm: `{ok, reason}` (đỏ → nút Đặt kính nét đứt, ô "Click Đặt" mờ, chỗ vừa đổi sang đỏ → dòng báo lỗi một lần) · `null` = không
   * cầm. Điện thoại: hàng nút dưới món; gợi ý thao tác theo trạng thái (hàng ô phím trên dải kho — V-201).
   */
  setHolding(v: { ok: boolean; reason: string | null } | null): void {
    this.holding = !!v;
    this.row.hidden = !v || isDesktop();
    if (this.on) datGoiY('trangTri', v ? 'trangTriCam' : 'trangTri', v && !v.ok ? 'Đặt' : null);
    const why = v && !v.ok ? v.reason : null;
    if (why && why !== this.lastReason) baoLoi('Không đặt được', why); // noticeErrCantPlace
    this.lastReason = why;
    if (!v) return;
    this.placeBtn.classList.toggle('bad', !v.ok);
    this.placeBtn.setAttribute('aria-disabled', String(!v.ok));
  }

  /**
   * Mỗi khung khi cầm: hàng nút neo **dưới** khung chân (cách 24 px, đẩy vào trong mép màn). [foot] = điểm mép gần camera của chân món
   * (toạ độ cảnh); đỉnh món không còn dùng (bỏ viên lý do — V-201).
   */
  follow(camera: THREE.Camera, foot: THREE.Vector3, _top: THREE.Vector3): void {
    if (!this.holding) return;
    const w = window.innerWidth;
    const hgt = window.innerHeight;
    const toScreen = (p: THREE.Vector3): { x: number; y: number; off: boolean } => {
      this.v.copy(p).project(camera);
      return { x: ((this.v.x + 1) / 2) * w, y: ((1 - this.v.y) / 2) * hgt, off: this.v.z > 1 };
    };
    if (!this.row.hidden) {
      const f = toScreen(foot);
      const rw = this.row.offsetWidth || 300;
      const rh = this.row.offsetHeight || 80;
      const x = Math.min(w - rw / 2 - 16, Math.max(rw / 2 + 16, f.x));
      const y = Math.min(hgt - rh - 110, Math.max(80, f.y + 24));
      this.row.style.left = `${x}px`;
      this.row.style.top = `${y}px`;
    }
  }
}
