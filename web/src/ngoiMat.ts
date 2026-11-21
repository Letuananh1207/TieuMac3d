/**
 * Ghép "ngồi — góc toàn cảnh nghiêng" (R-DIEU-7, R-NGOI-1, R-ON-8, R-GIAO-1, R-VA-4; V-181 — thiết kế 2026-11-21.40
 * `design/concept/goc-ngoi/toan-canh.png`, thay góc nhìn từ mắt + hai tay): mọi kiểu ngồi → camera trượt 0,4 s ra chỗ lùi xa
 * chếch 3/4 trước bên phải, nhìn xuống chỗ ngồi (bàn chơi: sau lưng chếch phải, ngắm tâm bàn — `input/seatView.ts`); thân
 * mình luôn hiện; ngồi thường: camera sau lưng nhìn cùng hướng nhân vật, sau lưng có tường / mái → kéo gần + nâng cao (V-192, `sight`); kéo màn xoay quanh chỗ ngồi có giới hạn, thả tay đứng yên; đứng dậy → trượt về camera ngôi 3 như trước khi ngồi.
 *
 * Bảng chọn Tĩnh toạ (R-ON-8): cuộn treo dọc mép trái (`ui/cuonTreo.ts`) — giấy vẽ bằng `ui/cuonMucPaint.ts` (nền giấy, ô đất sét,
 * hình cắt từ concept — V-192) theo bố cục
 * `cuonLayoutTreo` (4 ô 2 × 2), hiện khi ngồi ôn đủ 1 giây, mờ → rõ 0,2 s; chạm ô dùng được → ô nhấn 0,15 s rồi `onPick`.
 * `main.ts` (và Canvas 3D) chỉ: `sit(chỗ)` / `stand()`, chuyển kéo màn vào `drag`, mỗi khung `update` với camera ngôi 3.
 */
import * as THREE from 'three';
import { blendCamera, stepBlend, type CamPose } from './input/eyeCamera';
import { gameAim, orbitPoint, SeatOrbit, seatAim, seatYaw, type SeatSight } from './input/seatView';
import type { Character } from './player/character';
import { LAYER_THAN, setLayer, viewLayers } from './scene/layers';
import type { SceneSpec } from './scene/spec';
import { CuonA11y, loadCuonFonts, loadCuonHinh, paintCuon, type CuonPaintState } from './ui/cuonMucPaint';
import { CuonTreo } from './ui/cuonTreo';
import { cuonHit, cuonLayoutTreo, cuonUsable, type CuonRowId, type CuonView } from './zones/cuonMuc';

/** Chỗ đang ngồi — quyết góc camera. */
export type SitPlace =
  /** Tĩnh toạ tại chỗ, bồ đoàn khu tự học: có cuộn bảng chọn (R-ON-8) */
  | { kind: 'on' }
  /** án thư, bàn trà, đôn, sập, ghế lan can (R-NGOI-1) */
  | { kind: 'ngoi'; hold?: 'tra' | 'sach' | 'lan-can'; rail?: { d: number; h: number } }
  /** ghế bàn chơi (R-GIAO-1) — `center` tâm chỗ chơi, `rotY` hướng nhìn của ghế */
  | { kind: 'ban-choi'; game: 'co' | 'dau-chu'; center: THREE.Vector3; rotY: number };

/** Ngồi ôn đủ bấy nhiêu giây thì cuộn bảng chọn hiện (nhập định — R-ON-8). */
const MENU_AT = 1;

export class NgoiMat {
  private place: SitPlace | null = null;
  /** 0 = ngôi 3 · 1 = góc toàn cảnh (trong `blend` giây) */
  private w = 0;
  private readonly blend: number;
  private readonly orbit: SeatOrbit;
  private readonly aim = new THREE.Camera(); // Camera.lookAt: −z hướng về điểm ngắm (như camera thật)
  private readonly target = new THREE.Vector3();
  private readonly third: CamPose = { position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), fov: 55 };
  private readonly view: CamPose = { position: new THREE.Vector3(), quaternion: new THREE.Quaternion(), fov: 55 };
  /** mục in trên cuộn (thiết kế 2026-11-16.12 — ô; khung treo 2026-11-21.40) */
  private menu: CuonView | null = null;
  private onPick: ((id: CuonRowId) => void) | null = null;
  private layout = cuonLayoutTreo();
  private readonly paperCanvas = document.createElement('canvas');
  private readonly hud: CuonTreo;
  private readonly paint: CuonPaintState = { alpha: 0, press: null, flash: null };
  private paperOn = false;
  private dirty = true;
  /** giây còn lại: chữ mờ → rõ · viền vàng trước khi mở · chữ mờ đi trước khi đứng dậy · viền ngọc nhấp */
  private fadeIn = 0;
  private pressT = 0;
  private fadeOut = 0;
  private flashT = 0;
  private picked: CuonRowId | null = null;
  private readonly a11y = new CuonA11y((id) => this.pick(id));
  /** dò tường / nhà / mái giữa điểm ngắm và camera (`Colliders.sightBlock`) — không có thì không tránh tường */
  sight: SeatSight | undefined;
  /** ngồi thường: khoảng cách + góc nhìn xuống đang hiện (trượt êm khi tránh tường); null = khung đầu (đặt ngay) */
  private fit: { dist: number; pitch: number } | null = null;

  constructor(
    private readonly character: Character,
    private readonly cam: SceneSpec['camera'],
  ) {
    this.blend = cam.firstPerson.blend;
    setLayer(character.root, LAYER_THAN); // thân mình ở lớp riêng: tia dò chạm (lớp 0) không trúng chính mình; camera luôn bật lớp này
    this.orbit = new SeatOrbit(cam.seatView);
    this.hud = new CuonTreo(this.paperCanvas, (u, v) => this.tapPaper(u, v));
    void loadCuonFonts().then(() => (this.dirty = true)); // chữ Việt (Lora, Be Vietnam Pro) nạp xong → vẽ lại giấy
    void loadCuonHinh().then(() => (this.dirty = true)); // giấy / ô / hình cắt từ concept tải xong → vẽ lại (V-192)
  }

  /**
   * Các mục in trên cuộn (R-ON-8). `flash` = mục vừa dùng (đóng màn → viền ngọc nhấp 0,6 s); cuộn đang hiện chữ thì không
   * chạy lại nhịp mờ → rõ. `null` = bỏ mục (ẩn cuộn).
   */
  setMenu(view: CuonView | null, onPick?: (id: CuonRowId) => void, flash: CuonRowId | null = null): void {
    const wasShown = this.paperOn && this.menu !== null;
    this.menu = view;
    this.onPick = onPick ?? null;
    this.picked = null;
    this.pressT = 0;
    this.fadeOut = 0;
    this.paint.press = null;
    this.paint.flash = flash;
    this.flashT = flash ? 0.6 : 0;
    if (!wasShown) this.paint.alpha = 0;
    this.dirty = true;
    this.a11y.set(view);
  }

  /** Chọn một mục (chạm giấy / nút trợ năng): mục mờ bỏ qua; viền vàng 0,15 s rồi gọi `onPick` ("Đứng dậy": chữ mờ thêm 0,15 s). */
  private pick(id: CuonRowId): boolean {
    if (!this.menu || this.picked || !cuonUsable(this.menu, id)) return false;
    this.picked = id;
    this.pressT = 0.15;
    this.paint.press = id;
    this.dirty = true;
    return true;
  }

  /** Chạm giấy cuộn treo tại (u, v) (0…1, v từ dưới lên): trúng ô dùng được khi chữ đã hiện → chọn. */
  private tapPaper(u: number, v: number): void {
    if (!this.menu || !this.paperOn || this.paint.alpha < 1) return;
    const id = cuonHit(this.layout, this.menu, u, v);
    if (id) this.pick(id);
  }

  /** Mỗi khung: cuộn hiện khi ngồi ôn đủ `MENU_AT` giây; nhịp mờ → rõ / nhấn / đứng dậy; vẽ lại giấy khi đổi. */
  private updatePaper(dt: number, studyT: number | null): void {
    const show = !!this.menu && this.place?.kind === 'on' && studyT !== null && studyT >= MENU_AT;
    if (show !== this.paperOn) {
      this.paperOn = show;
      if (show) this.hud.setLayout(this.layout);
      this.hud.show(show);
      if (show && this.paint.alpha < 1) this.fadeIn = 0.2;
      this.dirty = true;
    }
    if (!show) return;
    const landscape = window.innerWidth > window.innerHeight;
    const hint = !!this.menu?.hint;
    if (landscape !== this.layout.landscape || hint !== this.layout.hint.h > 0) {
      this.layout = cuonLayoutTreo(landscape, hint); // màn ngang ô thấp; có dòng gợi ý mới chừa chỗ (R-ON-8)
      this.hud.setLayout(this.layout);
      this.dirty = true;
    }
    if (this.fadeIn > 0) {
      this.fadeIn = Math.max(0, this.fadeIn - dt);
      this.paint.alpha = 1 - this.fadeIn / 0.2;
      this.dirty = true;
    } else if (this.paint.alpha < 1 && !this.fadeOut && !this.picked) this.paint.alpha = 1;
    if (this.flashT > 0 && (this.flashT -= dt) <= 0) {
      this.paint.flash = null;
      this.dirty = true;
    }
    if (this.picked && this.pressT > 0 && (this.pressT -= dt) <= 0) {
      const id = this.picked;
      if (id === 'stand') this.fadeOut = 0.15;
      else {
        this.paint.press = null;
        this.picked = null;
        this.dirty = true;
        this.onPick?.(id);
      }
    }
    if (this.fadeOut > 0) {
      this.fadeOut = Math.max(0, this.fadeOut - dt);
      this.paint.alpha = this.fadeOut / 0.15;
      this.dirty = true;
      if (this.fadeOut === 0) {
        this.picked = null;
        this.onPick?.('stand');
      }
    }
    if (this.dirty && this.menu) {
      paintCuon(this.paperCanvas, this.layout, this.menu, this.paint);
      this.dirty = false;
    }
  }

  /** Ngồi xuống (mọi kiểu ngồi): bắt đầu trượt ra góc toàn cảnh, góc xoay về mặc định. */
  sit(place: SitPlace): void {
    this.place = place;
    this.orbit.reset();
    this.fit = null;
  }

  /** Đứng dậy: trượt về camera ngôi 3 (giữ khung toàn cảnh cuối cùng làm điểm đầu). */
  stand(): void {
    this.place = null;
  }

  /** Đang ngồi (đã gọi `sit`, chưa `stand`) — kéo màn là xoay quanh chỗ ngồi, chụm / lăn không zoom. */
  get seated(): boolean {
    return this.place !== null;
  }

  /** Kéo màn khi đang ngồi (trừ bàn chơi — chạm là chạm bàn, R-GIAO-1): xoay quanh chỗ ngồi, thả tay đứng yên (R-DIEU-7). */
  drag(dx: number, dy: number): void {
    const p = this.place;
    if (!p || p.kind === 'ban-choi') return;
    this.orbit.drag(dx, dy, this.cam.seatView.pitch);
  }

  /** Canvas 3D (`?dang=ngoi-mat&moi`): ô `id` giữ dáng "vừa cập nhật" (viền vàng + ✓) để chụp. */
  previewFlash(id: CuonRowId): void {
    this.paint.flash = id;
    this.flashT = Infinity;
    this.dirty = true;
  }

  /** Canvas 3D (`?dang=ngoi-mat&nhan=<ô>`): ô `id` đang nhấn, giữ yên để chụp — không mở gì. */
  previewPress(id: CuonRowId): void {
    this.paint.press = id;
    this.dirty = true;
  }

  /** Ngồi thường: đặt `aim` sau lưng; tránh tường trượt êm — kéo vào nhanh (12/s), lùi ra chậm (3/s); khung đầu đặt ngay. */
  private seatPose(dt: number): void {
    const s = this.cam.seatView;
    const facing = this.character.facing.rotation.y;
    const goal = seatAim(s, this.character.root.position, facing, this.orbit, this.aim.position, this.target, this.sight);
    const f = this.fit;
    if (!f) {
      this.fit = { ...goal };
      return;
    }
    const k = 1 - Math.exp(-dt * (goal.dist < f.dist ? 12 : 3));
    f.dist += (goal.dist - f.dist) * k;
    f.pitch += (goal.pitch - f.pitch) * k;
    orbitPoint(this.target, seatYaw(s, facing, this.orbit), f.pitch, f.dist, this.aim.position);
  }

  /**
   * Mỗi khung (sau khi OrbitCamera vẽ vào `third`): đặt `camera` thật — trộn ngôi 3 ↔ góc toàn cảnh; cuộn bảng chọn.
   * `studyT` = giây đã ngồi ôn (cuộn hiện từ 1 s, R-ON-8); `null` = không có cuộn.
   */
  update(dt: number, camera: THREE.PerspectiveCamera, third: THREE.Camera, studyT: number | null): void {
    const p = this.place;
    this.w = stepBlend(this.w, p !== null, dt, this.blend);
    this.third.position.copy(third.position);
    this.third.quaternion.copy(third.quaternion);
    this.third.fov = this.cam.fov;
    if (p) {
      if (p.kind === 'ban-choi') gameAim(this.cam.seatView, p.center, p.rotY, this.aim.position, this.target);
      else this.seatPose(dt);
      this.aim.lookAt(this.target);
      this.view.position.copy(this.aim.position);
      this.view.quaternion.copy(this.aim.quaternion);
      this.view.fov = this.cam.fov;
    }
    if (this.w <= 0) {
      camera.position.copy(third.position);
      camera.quaternion.copy(third.quaternion);
      if (camera.fov !== this.cam.fov) {
        camera.fov = this.cam.fov;
        camera.updateProjectionMatrix();
      }
    } else blendCamera(camera, this.third, this.view, this.w);
    camera.updateMatrixWorld();
    viewLayers(camera, false); // luôn thấy thân mình + cuộn trước ngực (không còn góc từ mắt — V-181)
    this.updatePaper(dt, p?.kind === 'on' ? studyT : null);
  }
}
