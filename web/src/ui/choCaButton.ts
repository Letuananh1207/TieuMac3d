/**
 * Nút nổi "Cho cá ăn" trên khe bậc thuỷ tạ Mặc Trì (R-AO-1) — cùng kiểu nút "Ngồi" (`seatButton.ts`): viên thuốc ngọc lục, hình minh
 * hoạ rắc hạt bên trái, mũi nhọn chỉ xuống chỗ đứng; ô phím E (R-DIEU-10). DOM có sẵn trong index.html (#feed).
 */
import * as THREE from 'three';
import { el } from './dom';
import { hinhImg } from './hinh';
import { ganPhim } from './phimNho';

export class ChoCaButton<T extends { x: number; y: number; z: number }> {
  private readonly root = el('feed');
  private readonly v = new THREE.Vector3();
  private spot: T | null = null;
  /** ô phím E */
  readonly phim: HTMLElement;

  constructor(onFeed: (spot: T) => void) {
    const btn = el('feedBtn');
    this.phim = ganPhim(btn, 'hanhDong');
    btn.prepend(hinhImg('gieo', 28));
    btn.addEventListener('click', () => {
      if (this.spot) onFeed(this.spot);
    });
  }

  /** Chỗ cho cá đang nhắm (`null` = ẩn). */
  set(spot: T | null): void {
    this.spot = spot;
    this.root.hidden = !spot;
  }

  get current(): T | null {
    return this.spot;
  }

  /** Mỗi khung: đặt nút phía trên chỗ đứng theo camera; điểm ra sau camera thì giấu. */
  follow(camera: THREE.Camera): void {
    const s = this.spot;
    if (this.root.hidden || !s) return;
    this.v.set(s.x, s.y + 1.3, s.z).project(camera);
    this.root.style.visibility = this.v.z > 1 ? 'hidden' : 'visible';
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.root.style.left = `${Math.min(w - 90, Math.max(90, ((this.v.x + 1) / 2) * w))}px`;
    this.root.style.top = `${Math.min(h - 120, Math.max(130, ((1 - this.v.y) / 2) * h))}px`;
  }
}
