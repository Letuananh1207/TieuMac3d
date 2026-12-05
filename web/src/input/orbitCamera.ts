import * as THREE from 'three';
import { OverviewRig, type OverviewView, type ScreenBand } from './khungBaoQuat';
import { clampFrameYaw, fitDistance, framePoints, placeFrame, type FrameSettings } from './khungPhong';
import { roomPitch, screenFov } from './khungMan';
import { DEFAULT_OCCLUSION, liftedPitch, occlusionFit, withGround, type OcclusionSettings } from './tranhCan';

const MIN_PITCH = 0.12;
const MAX_PITCH = 1.2;
/** Góc nhìn khi trang trí (R-NHA-6): ~55° (0,96 rad), lùi ≥ 13 m để thấy rộng chỗ đặt. */
const DECOR_PITCH = 0.96;
const DECOR_DIST = 13;
/** V-182: vào / ra camera bao quát trượt êm (1/s) — ~0,5 s là tới; ra xong thì điểm ngắm trượt thêm bấy nhiêu giây */
const OVERVIEW_RATE = 6;
const OVERVIEW_BLEND = 0.5;
/** camera cách mặt đất tối thiểu (m) khi có địa hình */
const CAMERA_CLEARANCE = 0.8;
/** R-DIEU-3: sau khi kéo xoay camera, chờ bao lâu (s) mới tự xoay theo hướng đi */
const AUTO_DELAY = 1.5;
/** R-DIEU-3: thời gian "lò xo" tự về sau lưng (s) — càng lớn càng êm */
const AUTO_SMOOTH = 0.5;
/** R-DIEU-3: tự về sau lưng nhanh nhất (rad/s) ~75°/s — rẽ 90° ~2 s, quay đầu ~3 s; nhanh hơn dễ chóng mặt */
const AUTO_MAX_SPEED = (75 * Math.PI) / 180;
/** R-DIEU-3: tự về sau lưng tăng / giảm tốc tối đa (rad/s²) — bắt đầu xoay từ từ, ~0,4 s mới tới tốc độ lớn nhất */
const AUTO_ACCEL = (200 * Math.PI) / 180;
/** R-DIEU-3: cả dây kéo lẫn tự về sau lưng, camera không xoay nhanh hơn (rad/s) */
const YAW_MAX_SPEED = (90 * Math.PI) / 180;
/** R-DIEU-3: dây kéo — camera theo bao nhiêu phần góc bị kéo khi nhân vật đi ngang (1 = như buộc dây cứng) */
const LEASH = 0.6;
/** R-DIEU-3: nhân vật dừng thì tự xoay hãm lại (rad/s²) — ~0,2 s là đứng yên, không khựng, không xoay về chính diện */
const AUTO_BRAKE = (400 * Math.PI) / 180;
/** R-DIEU-3: đổi hướng joystick từ góc này trở lên thì thôi khoá hướng đi, tính lại theo camera */
const STEER_BREAK = (45 * Math.PI) / 180;

/** Bố cục: ngắm cao hơn tâm nhân vật một góc (rad) — nhân vật xuống ~1/3 dưới màn hình, chân trời lên gần giữa, thấy
 *  cảnh phía trước (như game góc nhìn thứ ba). Điểm ngắm nâng thêm `dist · LOOK_UP` mét. */
const LOOK_UP = 0.17;
/** R-DIEU-3: đang đi thì góc ngẩng trở dần về góc chuẩn (1/s, theo hàm mũ, khi đi hết tốc độ) */
const PITCH_RATE = 0.8;

/** Góc về (−π, π]. */
const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

/** Dò tầm nhìn (R-DIEU-4): phần t ∈ (0, 1] đoạn đầu → camera bị che đầu tiên (1 = không che). y tính từ mặt đất. */
export type SightBlock = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number) => number;

/** trong nhà: camera cách nhân vật tối đa (m) — luật R-HUD-2 */
export const ROOM_MAX_DIST = 6;

/** trong nhà (V-334): chừa cách mép sàn (m) và tốc độ trượt góc / khoảng (1/s) */
const ROOM_MARGIN = 0.2;
const ROOM_RATE = 6;

/** Sàn nhà đang đứng (toạ độ cảnh): camera không ra khỏi đây. */
export interface RoomBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/** Thông số camera do thiết kế quyết (đặc tả cảnh `camera`). Trùng hình với `SceneSpec['camera']`. */
export interface OrbitSettings {
  minDist: number;
  maxDist: number;
  /** góc gần (mặc định) và góc cả sân: khoảng cách + góc ngẩng (radian) */
  near: { dist: number; pitch: number };
  far: { dist: number; pitch: number };
  /** khi ngồi vào án thư / bàn trà (R-NGOI-1); không có → `DEFAULT_ORBIT.seated` */
  seated?: { dist: number; pitch: number };
  /** khi Ngồi ôn (R-DIEU-7): như `seated` + `side` = lệch khỏi thẳng sau lưng (rad, dương = sau vai phải) để thấy
   *  cuộn sách trên tay qua vai; không có → `DEFAULT_ORBIT.study` */
  study?: { dist: number; pitch: number; side: number };
  /** khung phòng — camera nhà búp bê (gian trong, V-71); không có / tắt = camera sau lưng */
  frame?: FrameSettings;
  /** FOV dọc (độ) — khung phòng tính khoảng cách vừa lọt phòng */
  fov?: number;
  /** vật đặc chắn → kéo gần + nâng cao (R-DIEU-4, V-203); không có → `DEFAULT_OCCLUSION` */
  occlusion?: OcclusionSettings;
  /** màn hẹp (dọc): bề ngang thấy ít nhất `minHFov` độ, góc dọc không quá `maxFov` (R-DIEU-11, V-334); thiếu = như cũ */
  minHFov?: number;
  maxFov?: number;
  /** trong nhà (R-HUD-2, V-334): cách tối đa `maxDist` m, nhìn xuống ít nhất `minPitch` độ, thiếu chỗ thì nâng góc (không kéo sát,
   *  không dò tường nhà); thiếu = như cũ (≤ `ROOM_MAX_DIST`, kẹp trong sàn, dò vật cản) */
  room?: { enabled?: boolean; maxDist: number; minPitch: number };
}


export const DEFAULT_ORBIT: OrbitSettings = {
  minDist: 5,
  maxDist: 22,
  near: { dist: 9, pitch: 0.42 },
  far: { dist: 17, pitch: 0.75 },
  seated: { dist: 5.5, pitch: 0.44 },
  study: { dist: 5.5, pitch: 0.7, side: 0.8 },
};

/** điểm đầu nhân vật (x, cao từ chân, z) để dò vật chắn — dùng lại mỗi khung */
const HEAD_AT = new THREE.Vector3();

/** đầu nhân vật cao hơn chân (m): camera ngắm / dò vật chắn từ đây */
const HEAD_Y = 1.2;
/** R-NGOI-1: ngồi thì đầu thấp xuống (m) — trùng dáng ngồi của nhân vật (`glbCharacter` hạ 0,3 m) */
const SIT_DROP = 0.3;

/** Camera bám theo nhân vật, quay quanh nó (yaw = quay ngang, pitch = ngẩng/cúi, dist = khoảng cách). */
export class OrbitCamera {
  yaw = 0;
  pitch: number;
  dist: number;
  near = true;
  /** giây kể từ lần cuối người chơi kéo xoay camera (R-DIEU-3) */
  private idle = AUTO_DELAY;
  /** vận tốc góc tự xoay (rad/s) của lò xo R-DIEU-3 */
  private yawVel = 0;
  /** R-DIEU-3 khoá hướng đi: yaw dùng để đổi joystick ra hướng trên mặt đất; null = đang không giữ joystick */
  private steer: number | null = null;
  /** hướng joystick khung trước (rad) — đổi gắt thì mở khoá */
  private steerIn = 0;
  /** khoảng cách đang dùng sau khi tránh vật chắn (R-DIEU-4) */
  private shown: number;
  /** góc nâng thêm đang dùng khi tránh vật chắn kiểu "nâng trước" (rad, trượt êm — V-334) */
  private lift = 0;
  /** đang ngồi: khoảng cách + góc ngẩng trước khi ngồi, để đứng dậy trả lại (R-NGOI-1); null = đang đứng */
  private beforeSit: { dist: number; pitch: number; yaw?: number } | null = null;
  private readonly want = new THREE.Vector3();
  private readonly target = new THREE.Vector3();
  /** khung phòng: điểm ngắm trượt êm (tâm ngắm theo nhân vật — không giật) */
  private readonly aim = new THREE.Vector3();

  /** rộng / cao của khung hình đang vẽ (camera ngôi 3 dựng tạm có aspect 1) — `main` gán mỗi khung; khung phòng dùng */
  viewAspect = 1;

  /** Đang dùng khung phòng (V-71): bật trong đặc tả và không đang ngồi (ngồi dùng camera ngồi như thường). */
  get framed(): boolean {
    return !!this.settings.frame?.enabled && this.beforeSit === null;
  }

  /** Khung phòng khoá cố định (V-134): không xoay / zoom / bám nhân vật. */
  get locked(): boolean {
    return this.framed && !!this.settings.frame?.lock;
  }

  /** Điểm camera đang ngắm (đã nâng LOOK_UP) — Canvas 3D dùng cho OrbitControls để ảnh chụp đúng bố cục app. */
  get lookTarget(): THREE.Vector3 {
    return this.target;
  }

  constructor(private readonly settings: OrbitSettings = DEFAULT_ORBIT) {
    this.pitch = settings.near.pitch;
    this.dist = settings.near.dist;
    this.shown = this.dist;
    if (settings.frame?.enabled) this.yaw = (settings.frame.yaw * Math.PI) / 180;
  }

  /**
   * Ngồi vào án thư / bàn trà (R-NGOI-1): `true` → lùi ra, chúc xuống (`seated`), ngắm thấp theo người ngồi;
   * `false` → trả khoảng cách + góc ngẩng như trước khi ngồi. Gọi lặp cùng giá trị không sao.
   * Có `facing` (hướng mặt nhân vật, rad) = Ngồi ôn (R-DIEU-7): góc `study`, xoay ra sau vai thấy cuộn sách; đứng dậy
   * trả cả hướng camera.
   */
  sit(on: boolean, facing?: number): void {
    if (on === (this.beforeSit !== null)) return;
    if (on) {
      this.beforeSit = { dist: this.dist, pitch: this.pitch };
      const study = facing === undefined ? null : (this.settings.study ?? DEFAULT_ORBIT.study!);
      const v = study ?? this.settings.seated ?? DEFAULT_ORBIT.seated!;
      this.dist = this.clampDist(v.dist);
      this.pitch = v.pitch;
      if (study) {
        this.beforeSit.yaw = this.yaw;
        this.yaw = wrap(facing! + Math.PI + study.side);
        this.yawVel = 0;
      }
    } else {
      const b = this.beforeSit!;
      this.beforeSit = null;
      this.dist = b.dist;
      this.pitch = b.pitch;
      if (b.yaw !== undefined) this.yaw = b.yaw;
    }
    this.shown = this.dist;
  }

  private beforeDecor: { dist: number; pitch: number; yaw: number } | null = null;
  /** camera bao quát cố định theo khu đang mở (V-182); null = không */
  private ov: OverviewRig | null = null;
  /** giây còn trượt điểm ngắm sau khi thoát bao quát */
  private blend = 0;

  /** Đang dùng camera bao quát cố định theo khu (V-182). */
  get overview(): boolean {
    return this.ov !== null;
  }

  /** Phần màn bị dải kho đáy / gợi ý trên che (V-191): khung bao quát fit vào phần còn trống. Không bao quát thì bỏ qua. */
  set overviewCover(cover: ScreenBand) {
    if (this.ov) this.ov.cover = cover;
  }

  /**
   * Vào / ra chế độ trang trí (R-NHA-6, 4B): `true` → camera nâng lên nhìn chéo ~55° (`DECOR_PITCH`), lùi ít nhất `DECOR_DIST` (trong
   * giới hạn zoom của cảnh); vẫn xoay / zoom được. `false` → trả khoảng cách + góc ngẩng như trước. Gọi lặp cùng giá trị không sao.
   * Có `view` (V-182) → camera **cố định theo khu**: nhìn trọn hộp vùng, không bám nhân vật; xoay / zoom nhẹ trong giới hạn
   * khung; vào / ra trượt êm ~0,5 s. Khung phòng khoá (gian trong) giữ nguyên khung phòng.
   */
  decorView(on: boolean, view?: OverviewView | null): void {
    if (on === (this.beforeDecor !== null)) return;
    if (this.locked) {
      this.beforeDecor = on ? { dist: this.dist, pitch: this.pitch, yaw: this.yaw } : null; // khoá: góc nhìn không đổi khi trang trí
      return;
    }
    if (on) {
      this.beforeDecor = { dist: this.dist, pitch: this.pitch, yaw: this.yaw };
      if (view) {
        this.ov = new OverviewRig(view);
        this.aim.copy(this.target); // điểm ngắm trượt từ chỗ đang nhìn
        this.yawVel = 0;
        return;
      }
      this.pitch = DECOR_PITCH;
      this.dist = this.clampDist(Math.max(this.dist, DECOR_DIST));
      this.clampFrame();
    } else {
      const b = this.beforeDecor!;
      this.beforeDecor = null;
      this.dist = b.dist;
      this.pitch = b.pitch;
      if (this.ov) {
        this.ov = null;
        this.yaw = b.yaw; // về sau lưng nhân vật như trước khi mở
        this.shown = this.dist;
        this.blend = OVERVIEW_BLEND;
      }
    }
  }

  /** Kéo ngón tay dx, dy pixel. */
  rotate(dx: number, dy: number): void {
    if (this.ov) return this.ov.rotate(dx, dy);
    if (this.locked) return;
    this.idle = 0;
    this.yawVel = 0;
    this.yaw -= dx * 0.006;
    if (this.steer !== null) this.steer -= dx * 0.006; // kéo tay khi đang đi → hướng đi xoay theo
    this.pitch = Math.min(MAX_PITCH, Math.max(MIN_PITCH, this.pitch + dy * 0.004));
    this.clampFrame();
  }

  /** Khung phòng: yaw trong `yaw ± yawLimit`, góc ngẩng trong `pitchMin … pitchMax` (V-71). */
  private clampFrame(): void {
    const f = this.settings.frame;
    if (!f?.enabled || !this.framed) return;
    const yaw = clampFrameYaw(f, this.yaw);
    if (this.steer !== null) this.steer += yaw - this.yaw;
    this.yaw = yaw;
    this.pitch = Math.min(f.pitchMax, Math.max(f.pitchMin, this.pitch));
  }

  /** Chụm 2 ngón: ratio = khoảng cách cũ / khoảng cách mới. */
  pinch(ratio: number): void {
    if (this.ov) return this.ov.zoomBy(ratio);
    if (this.locked) return;
    this.dist = this.clampDist(this.zoomFrom() * ratio);
  }

  /** Lăn chuột (khi thử trên máy tính). */
  wheel(deltaY: number): void {
    if (this.ov) return this.ov.zoomBy(1 + deltaY * 0.001);
    if (this.locked) return;
    this.dist = this.clampDist(this.zoomFrom() + deltaY * 0.01);
  }

  /** Zoom bắt đầu từ khoảng cách đang thấy: khung phòng không xa hơn mức lọt phòng → không có khúc zoom "chết" (V-71). */
  private zoomFrom(): number {
    return this.framed ? Math.min(this.dist, this.shown) : this.dist;
  }

  /**
   * Yaw để đổi joystick (ix, iy) ra hướng đi (R-DIEU-3 khoá hướng). Đang giữ cùng hướng → giữ yaw lúc bắt đầu bấm, nên
   * camera tự xoay (kể cả quay đầu đi về phía camera) không làm nhân vật đi vòng. Thả tay / đổi hướng ≥ 45° → theo camera.
   * Gọi mỗi khung hình, kể cả khi không bấm (để mở khoá).
   */
  steerYaw(ix: number, iy: number): number {
    if (!ix && !iy) {
      this.steer = null;
      return this.yaw;
    }
    const a = Math.atan2(ix, iy);
    if (this.steer === null || Math.abs(wrap(a - this.steerIn)) >= STEER_BREAK) this.steer = this.yaw;
    this.steerIn = a;
    return this.steer;
  }

  /**
   * Camera bám nhân vật khi đi (R-DIEU-3), êm như game góc nhìn thứ ba:
   * - dây kéo: nhân vật đi ngang (`dx`, `dz` = quãng vừa đi) thì camera bị kéo vòng theo `LEASH` phần;
   * - tự về sau lưng hướng quay mặt (`facing` = rotation.y nhân vật) bằng lò xo giảm chấn, tối đa `AUTO_MAX_SPEED`;
   *   không làm khi vừa kéo camera chưa tới `AUTO_DELAY`; nhân vật dừng thì hãm lại (`AUTO_BRAKE`), không xoay về
   *   chính diện khi đứng yên.
   * Tổng tốc độ xoay không quá `YAW_MAX_SPEED`. Đi về phía camera cũng về sau lưng — hướng đi đã khoá ở `steerYaw`.
   */
  follow(dt: number, dx: number, dz: number, facing: number, moving: boolean): void {
    this.idle += dt;
    if (dt <= 0 || this.framed || this.ov) return; // khung phòng: camera đứng theo khung, không dây kéo / tự về sau lưng (V-71)
    const from = this.yaw;
    // dây kéo: camera đứng yên, nhân vật dịch (dx, dz) → hướng từ nhân vật tới camera lệch đi
    if (moving && (dx || dz)) {
      const h = this.dist * Math.cos(this.pitch);
      const vx = Math.sin(this.yaw) * h - dx;
      const vz = Math.cos(this.yaw) * h - dz;
      this.yaw += wrap(Math.atan2(vx, vz) - this.yaw) * LEASH;
    }
    if (!moving) {
      // dừng: trượt nốt rồi đứng yên trong ~0,2 s — không tự xoay về sau lưng khi đứng
      const v = Math.max(0, Math.abs(this.yawVel) - AUTO_BRAKE * dt);
      this.yawVel = Math.sign(this.yawVel) * v;
      this.yaw += this.yawVel * dt;
    } else if (this.idle < AUTO_DELAY) this.yawVel = 0;
    else this.recenter(dt, facing + Math.PI);
    // không xoay nhanh hơn YAW_MAX_SPEED (chống chóng mặt)
    const step = wrap(this.yaw - from);
    const cap = YAW_MAX_SPEED * dt;
    this.yaw = wrap(from + Math.min(cap, Math.max(-cap, step)));
    // góc ngẩng về góc chuẩn của chế độ đang dùng (gần / cả sân) — chỉ khi đang đi
    if (moving) {
      const base = this.near ? this.settings.near.pitch : this.settings.far.pitch;
      this.pitch += (base - this.pitch) * (1 - Math.exp(-dt * PITCH_RATE));
    }
  }

  /**
   * Lò xo giảm chấn tới hạn (SmoothDamp) đưa yaw về `want`: vận tốc góc không quá `AUTO_MAX_SPEED`, tăng / giảm tốc
   * không quá `AUTO_ACCEL` (khởi động êm), không vọt quá.
   */
  private recenter(dt: number, want: number): void {
    const off = wrap(want - this.yaw);
    const goal = this.yaw + off;
    const omega = 2 / AUTO_SMOOTH;
    const x = omega * dt;
    const k = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
    const change = this.yaw - goal;
    const temp = (this.yawVel + omega * change) * dt;
    const next = goal + (change + temp) * k;
    const clamp = (v: number, m: number): number => Math.min(m, Math.max(-m, v));
    const wantVel = clamp((next - this.yaw) / dt, AUTO_MAX_SPEED);
    this.yawVel += clamp(wantVel - this.yawVel, AUTO_ACCEL * dt);
    const step = this.yawVel * dt;
    if (Math.sign(step) === Math.sign(off) && Math.abs(step) >= Math.abs(off)) {
      this.yaw = goal; // tới nơi: dừng đúng sau lưng, không vọt quá
      this.yawVel = 0;
      return;
    }
    this.yaw += step;
  }

  /** Đổi giữa góc gần và góc cả sân. Trả về true nếu đang ở góc gần. */
  toggleView(): boolean {
    this.near = !this.near;
    const v = this.near ? this.settings.near : this.settings.far;
    this.dist = v.dist;
    this.pitch = v.pitch;
    return this.near;
  }

  /**
   * Đặt camera nhìn vào `focus`. `snap` = nhảy ngay, không trượt mượt.
   * `groundAt` (có địa hình) = độ cao mặt đất: camera luôn cao hơn đất ít nhất `CAMERA_CLEARANCE`.
   */
  update(
    camera: THREE.Camera,
    focus: THREE.Vector3,
    dt: number,
    snap = false,
    groundAt?: (x: number, z: number) => number,
    room?: RoomBounds,
    sight?: SightBlock,
  ): void {
    if (this.ov) return this.updateOverview(camera, focus, dt, snap, groundAt);
    if (this.framed) return this.updateFrame(camera, focus, dt, snap);
    // độ cao đầu nhân vật tính từ chân; ngồi thì thấp xuống (R-NGOI-1)
    const head = this.beforeSit ? HEAD_Y - SIT_DROP : HEAD_Y;
    const inRoom = this.settings.room;
    if (room && inRoom && inRoom.enabled !== false) return this.updateRoom(camera, focus, dt, snap, head, room, inRoom);
    // trong nhà (R-HUD-2 cũ): kéo gần tối đa ROOM_MAX_DIST, không ra sau tường (giữ camera trong sàn nhà)
    let dist = room ? Math.min(this.dist, ROOM_MAX_DIST) : this.dist;
    // tránh vật đặc (R-DIEU-4, V-203): tường / nhà / mái / đá / cổng cắt tầm nhìn đầu → camera trượt lại đứng trước nó, càng gần
    // càng nâng cao; kéo vào nhanh, lùi ra chậm. Cả trong nhà (tường phòng). Cây không kéo — cây mờ (`scene/cayMo.ts`).
    let pitch = this.pitch;
    if (sight) {
      const o = this.settings.occlusion ?? DEFAULT_OCCLUSION;
      HEAD_AT.set(focus.x, head, focus.z);
      // nâng trước (V-334): đồi / dốc sau lưng cũng chắn — dò thêm mặt đất
      const see = o.raise && o.raise > 0 && groundAt ? withGround(sight, groundAt, focus.y) : sight;
      const fit = occlusionFit(o, HEAD_AT, this.yaw, this.pitch, dist, see);
      const goal = fit.dist;
      const rate = goal < this.shown ? o.inRate : o.outRate;
      this.shown = snap ? goal : this.shown + (goal - this.shown) * (1 - Math.exp(-dt * rate));
      this.shown = Math.min(this.shown, dist); // zoom vào / vào nhà: không trễ ở khoảng cũ
      if (o.raise && o.raise > 0) {
        // nâng trước (V-334): góc nâng thêm trượt êm — nâng nhanh, hạ chậm như kéo / lùi
        const want = Math.max(0, fit.pitch - this.pitch);
        const k = 1 - Math.exp(-dt * (want > this.lift ? o.inRate : o.outRate));
        this.lift = snap ? want : this.lift + (want - this.lift) * k;
        pitch = Math.min(MAX_PITCH + 0.2, this.pitch + this.lift);
      } else pitch = liftedPitch(o, this.pitch, dist, this.shown);
      dist = this.shown;
    } else this.shown = dist;
    const horiz = dist * Math.cos(pitch);
    this.want.set(
      focus.x + Math.sin(this.yaw) * horiz,
      focus.y + head + dist * Math.sin(pitch),
      focus.z + Math.cos(this.yaw) * horiz,
    );
    if (room) {
      this.want.x = Math.min(room.maxX, Math.max(room.minX, this.want.x));
      this.want.z = Math.min(room.maxZ, Math.max(room.minZ, this.want.z));
    }
    if (groundAt) {
      const g = groundAt(this.want.x, this.want.z);
      if (Number.isFinite(g)) this.want.y = Math.max(this.want.y, g + CAMERA_CLEARANCE);
    }
    // lerp theo hàm mũ: mượt như nhau dù fps cao hay thấp
    if (snap) camera.position.copy(this.want);
    else camera.position.lerp(this.want, 1 - Math.exp(-dt * 8));
    // ngắm cao hơn đầu nhân vật (LOOK_UP): nhân vật nằm 1/3 dưới màn hình, thấy xa phía trước
    this.target.set(focus.x, focus.y + head + dist * LOOK_UP, focus.z);
    if (this.blend > 0 && !snap) {
      this.blend -= dt; // vừa thoát bao quát: điểm ngắm trượt về nhân vật, không giật (V-182)
      this.aim.lerp(this.target, 1 - Math.exp(-dt * OVERVIEW_RATE));
      camera.lookAt(this.aim);
    } else {
      this.blend = 0;
      camera.lookAt(this.target);
    }
  }

  /**
   * Trong nhà (R-HUD-2, V-334 — nhà búp bê: mái / tường trước / tầng trên đã ẩn): cách tối đa `maxDist`, nhìn xuống ≥ `minPitch`;
   * phía sau thiếu chỗ thì nâng góc (`roomPitch`) cho camera ở trong lòng nhà — giữ khoảng cách, không dò tường nhà.
   */
  private updateRoom(camera: THREE.Camera, focus: THREE.Vector3, dt: number, snap: boolean, head: number, room: RoomBounds, s: { maxDist: number; minPitch: number }): void {
    const dist = Math.min(this.dist, s.maxDist);
    const want = roomPitch(room, focus.x, focus.z, this.yaw, dist, Math.max(this.pitch, (s.minPitch * Math.PI) / 180), ROOM_MARGIN);
    // góc / khoảng trượt êm khi vừa bước vào (không giật từ camera ngoài sân)
    const k = snap ? 1 : 1 - Math.exp(-dt * ROOM_RATE);
    this.lift += (want - this.pitch - this.lift) * k;
    this.shown += (dist - this.shown) * k;
    const pitch = this.pitch + this.lift;
    const horiz = this.shown * Math.cos(pitch);
    this.want.set(focus.x + Math.sin(this.yaw) * horiz, focus.y + head + this.shown * Math.sin(pitch), focus.z + Math.cos(this.yaw) * horiz);
    if (snap) camera.position.copy(this.want);
    else camera.position.lerp(this.want, 1 - Math.exp(-dt * 8));
    this.target.set(focus.x, focus.y + head, focus.z);
    camera.lookAt(this.target);
  }

  /** Camera bao quát (V-182): ngắm tâm vùng, lùi vừa lọt cả vùng theo màn; mặt đất lấy ở tâm vùng. */
  private updateOverview(camera: THREE.Camera, focus: THREE.Vector3, dt: number, snap: boolean, groundAt?: (x: number, z: number) => number): void {
    const rig = this.ov!;
    const p = rig.pose(this.fov, this.viewAspect);
    const g = groundAt?.(p.x, p.z);
    const base = g !== undefined && Number.isFinite(g) ? g : focus.y;
    const horiz = p.dist * Math.cos(rig.pitch);
    this.target.set(p.x, base + p.y, p.z);
    this.want.set(p.x + Math.sin(rig.yaw) * horiz, this.target.y + p.dist * Math.sin(rig.pitch), p.z + Math.cos(rig.yaw) * horiz);
    if (snap) {
      camera.position.copy(this.want);
      this.aim.copy(this.target);
    } else {
      const k = 1 - Math.exp(-dt * OVERVIEW_RATE);
      camera.position.lerp(this.want, k);
      this.aim.lerp(this.target, k);
    }
    camera.lookAt(this.aim);
  }

  /**
   * Khung phòng (V-71): khoảng cách = zoom người chơi nhưng không xa hơn mức vừa lọt cả phòng; điểm ngắm ở giữa phòng,
   * theo nhân vật một phần (`placeFrame`); không dò vật chắn (tường phía camera đã cắt thấp — `rooms.ts`).
   */
  private updateFrame(camera: THREE.Camera, focus: THREE.Vector3, dt: number, snap: boolean): void {
    const f = this.settings.frame!;
    if (snap) this.yaw = (f.yaw * Math.PI) / 180; // vào cảnh: camera đúng hướng khung (nhân vật vẫn giữ hướng cổng tới)
    this.clampFrame();
    const look: [number, number, number] = [f.center[0], f.lookY, f.center[1]];
    const fit = fitDistance(this.fov, this.viewAspect, this.yaw, this.pitch, look, framePoints(f));
    const at = placeFrame(f, this.dist, fit, focus);
    this.shown = at.dist;
    const horiz = at.dist * Math.cos(this.pitch);
    this.target.set(at.x, focus.y + f.lookY, at.z);
    this.want.set(at.x + Math.sin(this.yaw) * horiz, this.target.y + at.dist * Math.sin(this.pitch), at.z + Math.cos(this.yaw) * horiz);
    if (snap) {
      camera.position.copy(this.want);
      this.aim.copy(this.target);
    } else {
      const k = 1 - Math.exp(-dt * 6);
      camera.position.lerp(this.want, k);
      this.aim.lerp(this.target, k);
    }
    camera.lookAt(this.aim);
  }

  /** Góc nhìn dọc thật theo tỉ lệ màn (R-DIEU-11) — khung phòng / bao quát tính vừa khung bằng số này. */
  private get fov(): number {
    const s = this.settings;
    return screenFov(s.fov ?? 55, this.viewAspect, s.minHFov ?? 0, s.maxFov ?? 75);
  }

  private clampDist(d: number): number {
    return Math.min(this.settings.maxDist, Math.max(this.settings.minDist, d));
  }
}
