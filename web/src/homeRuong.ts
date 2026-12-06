/**
 * Ghép **thửa ruộng nhà mình** ở Thôn Hạnh Hoa (V-335 đợt 5 — R-LANG-7/8, thiết kế 2026-12-06.7 "Ruộng lúa"): dùng lại nguyên vòng
 * công cụ luống (`gardenWork.ts` + `ui/gardenRing.ts` của `homeGarden.ts`) với luật vòng ruộng (`zones/ruongVong.ts` `RICE_RULES`):
 * ô giữa Gặt + Cấy · Giữ nước · Bón phân; chạm thửa (từ xa tự đi tới bờ) → vòng; chọn → nhân vật ra bờ diễn (cấy = dáng gieo, giữ
 * nước = dáng tưới, gặt = dáng thu, bón) rồi mới gọi luật (`HomeGarden.act` → `gardenAct` / ví thử). Vẽ lúa + nước theo luật
 * (`scene/ruongNha.ts`), nhãn 2 dòng khi đứng gần (`ui/ruongNhan.ts`), dấu thửa giọt nước / lấp lánh (hàng dấu chung `ui/gardenHud.ts`),
 * chữ nổi gặt "+n Lúa · Gặt · n lượt giữ nước". `homeGarden.ts` tạo khi cảnh có ruộng (`World.rice`) và chỉ chuyển tiếp.
 */
import * as THREE from 'three';
import { GardenWork } from './gardenWork';
import type { Character } from './player/character';
import type { PlayerController } from './player/controller';
import type { RicePlots3D } from './scene/ruongNha';
import type { GardenSpec } from './scene/spec';
import type { MarkAt } from './ui/gardenHud';
import type { RingFrame } from './ui/gardenRing';
import { RuongNhan } from './ui/ruongNhan';
import type { VuonSound } from './ui/vuonSound';
import { RICE_RULES, riceBadges, riceLabel, riceLook } from './zones/ruongVong';
import { plotState, type Garden, type GardenAct, type GardenResult } from './zones/vuon';
import { MARK_RANGE, nearestPlot, type FloatText } from './zones/vuonHud';
import type { AnySlot } from './zones/vuonVong';
import { RING_GAP_PX, ringLiftM, RING_SIZES } from './zones/vuonVongHud';

/** Nhãn / hàng dấu / chữ nổi nổi trên mặt thửa (m). */
const LABEL_Y = 0.9;
const MARK_Y = 0.85;
const FLOAT_Y = 1.1;

export interface HomeRuongDeps {
  rice: RicePlots3D;
  /** đặc tả vườn của cảnh (lấy `reach` / `leave` / `fx`) — vùng ruộng là vườn không rào quanh 6 thửa */
  spec: GardenSpec;
  player: PlayerController;
  character: Character;
  sound: VuonSound | null;
  state(): Garden;
  now(): number;
  speed(): number;
  act(a: GardenAct): Promise<GardenResult | null>;
  harvested(crop: string, got: number): void;
  float(t: FloatText, at: { x: number; y: number }): void;
  reason(why: string, slot: AnySlot | null): void;
}

export class HomeRuong {
  readonly work: GardenWork;
  private readonly label = new RuongNhan();
  private readonly v = new THREE.Vector3();
  private readonly anchor = new THREE.Vector3();
  private camera: THREE.Camera | null = null;
  private stages: (string | null)[] = [];
  private ripeIdx: number[] = [];

  constructor(private readonly d: HomeRuongDeps) {
    const { rice } = d;
    // vùng ruộng = vườn không rào quanh các thửa (chạm thửa ≤ reach m → tự đi tới bờ; ra xa → đóng vòng — R-VUON-2 / R-LANG-8)
    const spec: GardenSpec = { ...d.spec, enabled: true, layout: 'mo', plots: [...rice.plots], size: rice.size };
    this.work = new GardenWork({
      garden: rice,
      rules: RICE_RULES,
      standOff: rice.standOff,
      edge: rice.size / 2,
      spec,
      player: d.player,
      character: d.character,
      sound: d.sound,
      state: d.state,
      now: d.now,
      speed: d.speed,
      act: d.act,
      harvested: (crop, got) => d.harvested(crop, got),
      float: (t, i) => {
        const at = this.screenOf(i, FLOAT_Y);
        if (at) d.float(t, at);
      },
      reason: d.reason,
    });
  }

  get count(): number {
    return this.d.rice.plots.length;
  }

  /** Vẽ lúa + nước theo luật; thửa vừa chín lúc đang ở làng → nảy + "ting". */
  redraw(g: Garden): void {
    const { rice } = this.d;
    const now = this.d.now();
    const speed = this.d.speed();
    const first = this.stages.length === 0;
    const next = rice.plots.map((p, i) => {
      const look = riceLook(g, p.id, now, speed);
      rice.show(i, look.dang, look.wet);
      return plotState(g, p.id, now, speed);
    });
    next.forEach((st, i) => {
      if (!first && st === 'chin' && this.stages[i] !== 'chin' && this.stages[i] != null) {
        rice.crops.bounce(i);
        this.d.sound?.play('ting');
      }
    });
    this.stages = next;
    this.ripeIdx = next.flatMap((st, i) => (st === 'chin' ? [i] : []));
  }

  update(dt: number, pos: { x: number; z: number }, busy: boolean): void {
    this.work.update(dt, pos, busy, this.ripeIdx);
  }

  /** Khung vòng (đang mở) cho `GardenRing`; đóng → `null`. */
  ringFrame(camera: THREE.Camera): RingFrame | null {
    this.camera = camera;
    const view = this.work.ring();
    if (!view) return null;
    const i = this.d.rice.plots.findIndex((p) => p.id === view.plot);
    const lift = this.screenOf(i, ringLiftM(this.d.rice.crops.topOf(i)));
    return {
      view: { ...view, grid: null },
      anchor: lift && { x: lift.x, y: lift.y - RING_SIZES.outer - RING_GAP_PX },
      target: this.screenOf(i, 0),
      corners: this.cornersOf(i, camera),
    };
  }

  /** Nhãn 2 dòng khi vòng đóng + đứng < 1,6 m (thiết kế 2026-12-06.7); [show] = false → ẩn. */
  frameLabel(camera: THREE.Camera, g: Garden, pos: { x: number; z: number }, show: boolean): void {
    this.camera = camera;
    // "đứng < 1,6 m" tính tới mép thửa (thửa ≈ 4 m — tâm cách bờ 2 m)
    const half = this.d.rice.size / 2;
    const near = show ? nearestPlot(this.d.rice.plots, pos.x, pos.z, half) : null;
    const text = near ? riceLabel(g, near.id, this.d.now(), this.d.speed()) : null;
    const i = near ? this.d.rice.plots.findIndex((p) => p.id === near.id) : -1;
    const p = this.d.rice.plots[i];
    this.label.set(text, p ? this.anchor.set(p.x, this.d.rice.beds.topY(i) + LABEL_Y, p.z) : null);
    this.label.follow(camera);
  }

  /** Dấu thửa ≤ 25 m: giọt nước (tới lượt giữ nước) · lấp lánh (chín, đứng một mình). */
  marks(g: Garden, pos: { x: number; z: number }): (MarkAt | null)[] {
    const now = this.d.now();
    const speed = this.d.speed();
    return this.d.rice.plots.map((p, i) =>
      Math.hypot(p.x - pos.x, p.z - pos.z) > MARK_RANGE ? null : { x: p.x, y: this.d.rice.beds.topY(i) + MARK_Y, z: p.z, badges: riceBadges(g, p.id, now, speed) },
    );
  }

  /** Điểm màn của tâm thửa [i] (+ [up] m); ra sau camera → `null`. */
  private screenOf(i: number, up: number): { x: number; y: number } | null {
    const cam = this.camera;
    const p = this.d.rice.plots[i];
    if (!cam || !p) return null;
    const v = this.v.set(p.x, this.d.rice.beds.topY(i) + up, p.z).project(cam);
    if (v.z > 1) return null;
    return { x: ((v.x + 1) / 2) * window.innerWidth, y: ((1 - v.y) / 2) * window.innerHeight };
  }

  /** 4 góc mặt thửa trên màn (viền vàng khi vòng mở). */
  private cornersOf(i: number, camera: THREE.Camera): { x: number; y: number }[] | null {
    const p = this.d.rice.plots[i];
    if (!p) return null;
    const half = this.d.rice.size / 2;
    const y = this.d.rice.beds.topY(i) + 0.12;
    const out: { x: number; y: number }[] = [];
    for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const v = this.v.set(p.x + dx * half, y, p.z + dz * half).project(camera);
      if (v.z > 1) return null;
      out.push({ x: ((v.x + 1) / 2) * window.innerWidth, y: ((1 - v.y) / 2) * window.innerHeight });
    }
    return out;
  }
}
