/**
 * Camera + kênh âm của buổi giảng (R-LOP-9, R-LOP-8, R-AM-6 — V-243), tách khỏi `buoiGiang.ts`:
 * - `CameraGiang`: camera nghe giảng cố định sau – trên chỗ ngồi án (ngoại lệ R-DIEU-4 / R-DIEU-7), không xoay / zoom; dọc — bảng gần hết
 *   bề ngang, nửa trên; ngang / máy — bảng ≈ 76 % cao (`SceneSpec.camera.lecture`). Thôi nghe giảng → trả fov thường.
 * - `KenhGiang`: một kênh âm — âm Trung của từ / câu (R-AM-5) hoặc lời Việt tạo sẵn (R-AM-6) nối tiếp, không chồng; chưa có file / bị chặn
 *   → chờ theo độ dài chữ.
 */
import * as THREE from 'three';
import { hallYaw, toWorldXZ, type HallFrame } from './buoiGiangThay';
import type { LectureSpots } from './scene/kien_truc/hoc_duong';
import type { LectureSpec } from './scene/spec';
import { amCuaTu, dungAm } from './ui/amTu';
import { amGiangPath, coAmGiang, thoiLuongUoc, type Am } from './zones/lopHocGiang';

export class CameraGiang {
  private readonly eye = new THREE.Vector3();
  private readonly tam = new THREE.Vector3();
  private khung = { a: 0, t: 1, tilt: 0 };
  private fovDat = 0;

  constructor(
    private readonly frame: HallFrame,
    private readonly spots: LectureSpots,
    private readonly lecture: LectureSpec,
    private readonly fovThuong: number,
  ) {
    const s = spots.seat;
    const [ex, ez] = toWorldXZ(frame, s.x + lecture.eye[0], s.z + lecture.eye[2]);
    this.eye.set(ex, frame.y0 + s.y + lecture.eye[1], ez);
    const b = spots.board;
    const [bx, bz] = toWorldXZ(frame, b.x, b.z);
    this.tam.set(bx, frame.y0 + b.y, bz);
  }

  /** Áp camera nghe giảng khi [on]; tắt → trả fov thường (một lần). `true` = đã áp. */
  ap(cam: THREE.PerspectiveCamera, on: boolean): boolean {
    if (!on) {
      if (this.fovDat) {
        cam.fov = this.fovThuong;
        cam.updateProjectionMatrix();
        this.fovDat = 0;
      }
      return false;
    }
    if (cam.aspect !== this.khung.a) this.khung = this.vua(cam, cam.aspect);
    const fov = THREE.MathUtils.radToDeg(2 * Math.atan(this.khung.t));
    if (Math.abs(fov - cam.fov) > 0.01) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    this.fovDat = fov;
    this.dat(cam, this.khung.tilt);
    return true;
  }

  private dat(cam: THREE.PerspectiveCamera, tilt: number): void {
    cam.position.copy(this.eye);
    cam.up.set(0, 1, 0);
    cam.lookAt(this.tam);
    cam.rotateX(-tilt);
  }

  /** Khung cho tỉ lệ màn [a]: ước theo khoảng cách rồi chỉnh 5 lượt bằng chiếu 4 góc bảng thật (góc nhìn rộng kéo giãn mép). */
  private vua(cam: THREE.PerspectiveCamera, a: number): { a: number; t: number; tilt: number } {
    const b = this.spots.board;
    const yaw = hallYaw(this.frame);
    const d = Math.max(1, (this.eye.x - this.tam.x) * Math.sin(yaw) + (this.eye.z - this.tam.z) * Math.cos(yaw));
    const doc = a < 1;
    const k = doc ? this.lecture.portrait : this.lecture.landscape;
    let t = doc ? b.w / (2 * d * a * k.fit) : b.h / (2 * d * k.fit);
    let tilt = Math.atan(k.centerY * t);
    const goc = [-1, 1].flatMap((sx) =>
      [-1, 1].map((sy) => {
        const [x, z] = toWorldXZ(this.frame, b.x + (sx * b.w) / 2, b.z);
        return new THREE.Vector3(x, this.tam.y + (sy * b.h) / 2, z);
      }),
    );
    const c = cam.clone();
    c.aspect = a;
    const p = new THREE.Vector3();
    for (let i = 0; i < 5; i++) {
      c.fov = THREE.MathUtils.radToDeg(2 * Math.atan(t));
      c.updateProjectionMatrix();
      this.dat(c, tilt);
      c.updateMatrixWorld(true);
      let x0 = Infinity;
      let x1 = -Infinity;
      let y0 = Infinity;
      let y1 = -Infinity;
      for (const g of goc) {
        p.copy(g).project(c);
        x0 = Math.min(x0, p.x);
        x1 = Math.max(x1, p.x);
        y0 = Math.min(y0, p.y);
        y1 = Math.max(y1, p.y);
      }
      t *= (doc ? (x1 - x0) / 2 : (y1 - y0) / 2) / k.fit;
      tilt -= ((y0 + y1) / 2 - k.centerY) * Math.atan(t) * 0.8;
    }
    return { a, t, tilt };
  }
}

export class KenhGiang {
  private audio: HTMLAudioElement | null = null;
  private so = 0;

  /**
   * Phát [a]; phát xong → `xong(nghi)`; không có file / lỗi / bị chặn → `xong(ước độ dài + nghi)` (đọc thầm). Trả `true` khi đang
   * phát thật (chờ âm hết).
   */
  phat(a: Am, nghi: number, xong: (giay: number) => void): boolean {
    const src = a.k === 'zh' ? amCuaTu(a.tu, a.cau) : coAmGiang(a.text) ? amGiangPath(a.text) : null;
    const uoc = thoiLuongUoc(a) + nghi;
    if (!src || typeof Audio === 'undefined') {
      xong(uoc);
      return false;
    }
    dungAm(); // âm thẻ từ (nếu đang phát) dừng — một kênh
    this.audio ??= new Audio();
    const so = ++this.so;
    const au = this.audio;
    let xongRoi = false;
    const het = (giay: number) => {
      if (so !== this.so || xongRoi) return;
      xongRoi = true;
      xong(giay);
    };
    au.onended = () => het(nghi);
    au.onerror = () => het(uoc);
    au.src = src;
    au.currentTime = 0;
    void au.play().catch(() => het(uoc));
    return true;
  }

  /** Dừng âm đang phát; lời gọi `xong` cũ bị bỏ. */
  dung(): void {
    this.so++;
    this.audio?.pause();
  }
}
