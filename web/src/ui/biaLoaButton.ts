/**
 * Nút loa nổi trên bia Vườn Bia (R-AM-8): đứng trong tầm bia có tiếng → nút nổi giấy kem chung kiểu "chỉ hình" (`nutNoi.ts`, thiết kế
 * 2026-12-06.5 — tròn 46, huy hiệu loa) trên đầu bia, cùng cách bám như nút "Cho cá ăn" (`choCaButton.ts`); chạm / phím E
 * (R-DIEU-10) → nghe lại câu. Đang phát → `.dang` (quầng vàng quanh huy hiệu). Bia không có tiếng → không hiện. DOM có sẵn trong
 * index.html (#biaLoa).
 */
import * as THREE from "three";
import { el } from "./dom";
import { datNutNoi, huyHieu } from "./nutNoi";
import { ganPhim } from "./phimNho";

export interface BiaLoaSpot {
  x: number;
  /** độ cao đặt nút (trên đầu bia) */
  y: number;
  z: number;
  am: string;
}

export class BiaLoaButton {
  private readonly root = el("biaLoa");
  private readonly btn = el("biaLoaBtn") as HTMLButtonElement;
  private readonly v = new THREE.Vector3();
  private spot: BiaLoaSpot | null = null;
  /** ô phím E */
  readonly phim: HTMLElement;

  constructor(onNghe: (spot: BiaLoaSpot) => void) {
    this.btn.setAttribute("aria-label", "Nghe lại câu trên bia");
    this.btn.append(huyHieu("loa"));
    this.phim = ganPhim(this.btn, "hanhDong");
    this.btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (this.spot) onNghe(this.spot);
    });
  }

  /** Bia đang đứng gần (`null` = ẩn). */
  set(spot: BiaLoaSpot | null): void {
    this.spot = spot;
    this.root.hidden = !spot;
  }

  get current(): BiaLoaSpot | null {
    return this.spot;
  }

  /** Trạng thái "Đang phát" của nút. */
  setDang(on: boolean): void {
    this.btn.classList.toggle("dang", on);
  }

  /** Mỗi khung: đặt nút trên đầu bia theo camera; điểm ra sau camera thì giấu. */
  follow(camera: THREE.Camera): void {
    const s = this.spot;
    if (this.root.hidden || !s) return;
    this.v.set(s.x, s.y, s.z).project(camera);
    this.root.style.visibility = this.v.z > 1 ? "hidden" : "visible";
    const w = window.innerWidth;
    const h = window.innerHeight;
    datNutNoi(this.root, ((this.v.x + 1) / 2) * w, Math.min(h - 120, Math.max(130, ((1 - this.v.y) / 2) * h)));
  }
}
