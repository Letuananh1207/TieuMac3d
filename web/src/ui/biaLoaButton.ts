/**
 * Nút loa nổi trên bia Vườn Bia (R-AM-8): đứng trong tầm bia có tiếng → nút loa tròn 3 trạng thái của thẻ từ (`nutLoa` — thiết kế
 * 2026-12-02.3 `NutLoa-trang-thai`, V-285) nổi trên đầu bia, cùng cách bám như nút "Cho cá ăn" (`choCaButton.ts`); chạm / phím E
 * (R-DIEU-10) → nghe lại câu. Đang phát → `.dang`. Bia không có tiếng → không hiện. DOM có sẵn trong index.html (#biaLoa).
 */
import * as THREE from "three";
import "./tuVat.css";
import { el } from "./dom";
import { ganPhim } from "./phimNho";
import { nutLoa } from "./theTu";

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
  phim: HTMLElement;

  constructor(onNghe: (spot: BiaLoaSpot) => void) {
    this.phim = this.dung(null);
    this.btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (this.spot) onNghe(this.spot);
    });
  }

  /** Bia đang đứng gần (`null` = ẩn). */
  set(spot: BiaLoaSpot | null): void {
    if (spot?.am !== this.spot?.am) this.phim = this.dung(spot?.am ?? null);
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
    this.root.style.left = `${Math.min(w - 60, Math.max(60, ((this.v.x + 1) / 2) * w))}px`;
    this.root.style.top = `${Math.min(h - 120, Math.max(130, ((1 - this.v.y) / 2) * h))}px`;
  }

  /** Dựng lại ruột nút loa cho âm [src] (giữ trạng thái đang phát), gắn lại ô phím E. */
  private dung(src: string | null): HTMLElement {
    const dang = this.btn.classList.contains("dang");
    this.btn.replaceChildren();
    nutLoa(this.btn, src, 26, "Nghe lại câu trên bia");
    delete this.btn.dataset.am; // trạng thái "Đang phát" do ngâm bia tự bật (không theo âm từ của `amTu.ts`)
    this.btn.classList.toggle("dang", dang && !!src);
    return ganPhim(this.btn, "hanhDong");
  }
}
