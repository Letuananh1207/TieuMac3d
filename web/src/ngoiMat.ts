/**
 * Ghép "ngồi — góc toàn cảnh nghiêng" (R-DIEU-7, R-NGOI-1, R-GIAO-1, R-VA-4; V-181 — thiết kế 2026-11-21.40
 * `design/concept/goc-ngoi/toan-canh.png`, thay góc nhìn từ mắt + hai tay): mọi kiểu ngồi → camera trượt 0,4 s ra chỗ lùi xa
 * chếch 3/4 trước bên phải, nhìn xuống chỗ ngồi (bàn chơi: sau lưng chếch phải, ngắm tâm bàn — `input/seatView.ts`); thân
 * mình luôn hiện; ngồi thường: camera sau lưng nhìn cùng hướng nhân vật, sau lưng có tường / mái → kéo gần + nâng cao (V-192, `sight`); kéo màn xoay quanh chỗ ngồi có giới hạn, thả tay đứng yên; đứng dậy → trượt về camera ngôi 3 như trước khi ngồi.
 * Ngồi chỉ là tư thế (cuộn Tĩnh toạ R-ON-8 bỏ — V-288).
 * `main.ts` (và Canvas 3D) chỉ: `sit(chỗ)` / `stand()`, chuyển kéo màn vào `drag`, mỗi khung `update` với camera ngôi 3.
 */
import * as THREE from 'three';
import { blendCamera, stepBlend, type CamPose } from './input/eyeCamera';
import { screenFov } from './input/khungMan';
import { gameAim, orbitPoint, SeatOrbit, seatAim, seatYaw, type SeatSight } from './input/seatView';
import type { Character } from './player/character';
import { LAYER_THAN, setLayer, viewLayers } from './scene/layers';
import type { SceneSpec } from './scene/spec';

/** Chỗ đang ngồi — quyết góc camera. */
export type SitPlace =
  /** Tĩnh toạ tại chỗ, bồ đoàn khu tự học */
  | { kind: 'on' }
  /** án thư, bàn trà, đôn, sập, ghế lan can (R-NGOI-1) */
  | { kind: 'ngoi'; hold?: 'tra' | 'sach' | 'lan-can'; rail?: { d: number; h: number } }
  /** ghế bàn chơi (R-GIAO-1) — `center` tâm chỗ chơi, `rotY` hướng nhìn của ghế */
  | { kind: 'ban-choi'; game: 'co'; center: THREE.Vector3; rotY: number };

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
   * Mỗi khung (sau khi OrbitCamera vẽ vào `third`): đặt `camera` thật — trộn ngôi 3 ↔ góc toàn cảnh.
   */
  update(dt: number, camera: THREE.PerspectiveCamera, third: THREE.Camera): void {
    const p = this.place;
    this.w = stepBlend(this.w, p !== null, dt, this.blend);
    this.third.position.copy(third.position);
    this.third.quaternion.copy(third.quaternion);
    // góc nhìn theo tỉ lệ màn (R-DIEU-11, V-334): màn dọc nới góc, màn ngang giữ fov cảnh
    const fov = screenFov(this.cam.fov, camera.aspect, this.cam.minHFov, this.cam.maxFov);
    this.third.fov = fov;
    if (p) {
      if (p.kind === 'ban-choi') gameAim(this.cam.seatView, p.center, p.rotY, this.aim.position, this.target);
      else this.seatPose(dt);
      this.aim.lookAt(this.target);
      this.view.position.copy(this.aim.position);
      this.view.quaternion.copy(this.aim.quaternion);
      this.view.fov = fov;
    }
    if (this.w <= 0) {
      camera.position.copy(third.position);
      camera.quaternion.copy(third.quaternion);
      if (camera.fov !== fov) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
    } else blendCamera(camera, this.third, this.view, this.w);
    camera.updateMatrixWorld();
    viewLayers(camera, false); // luôn thấy thân mình (không còn góc từ mắt — V-181)
  }
}
