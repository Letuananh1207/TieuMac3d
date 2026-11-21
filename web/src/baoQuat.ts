/**
 * Chế độ nhìn bao quát (V-147, V-182): Trang trí (R-NHA-6) và Kho nông trại (R-NONG-12) cùng dùng — ẩn nhân vật người chơi
 * (thân + đĩa bóng + nhãn tên) và đưa camera về **khung cố định theo khu** (`OrbitCamera.decorView` + `overviewView`): nhìn trọn
 * vùng đặt trang trí / khu chăn nuôi + ao, không phụ thuộc chỗ nhân vật đứng. Nhiều nguồn cùng bật thì chỉ vào / ra một lần;
 * thoát nguồn cuối → hiện lại đúng chỗ cũ, camera trả như trước. Cùng tầng với `main.ts` (ghép lớp).
 */
import { boxOf, yawFrom, type OverviewView } from './input/khungBaoQuat';
import type { SceneSpec } from './scene/spec';

export interface OverviewTarget {
  /** gốc nhân vật người chơi (thân + đĩa bóng giả là con của nó) */
  root: { visible: boolean };
}
export interface OverviewCamera {
  decorView(on: boolean, view?: OverviewView | null): void;
}

/** Nguồn bật chế độ bao quát. */
export type OverviewSource = 'trang-tri' | 'kho-nong';

/** bờ đá + cỏ nến quanh mặt ao (m) — khung bao gồm cả bờ */
const POND_RIM = 1;
type Rect = { x0: number; x1: number; z0: number; z1: number };
const rect = (x: number, z: number, hx: number, hz: number): Rect => ({ x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz });

/** Hộp vùng của nguồn: vùng đặt trang trí (sân / phòng) · khu chăn nuôi + ao (nông trại). Không có → null. */
function regionRects(spec: SceneSpec, source: OverviewSource): Rect[] {
  if (source === 'trang-tri') {
    const b = spec.decorArea?.bounds ?? [];
    return b.map(([x, z]) => rect(x, z, 0, 0));
  }
  const f = spec.farm;
  if (!f.enabled) return [];
  const out = [rect(f.coop.x, f.coop.z, f.coop.w / 2, f.coop.d / 2), rect(f.cowPen.x, f.cowPen.z, f.cowPen.w / 2, f.cowPen.d / 2)];
  const rim = f.pond.r + POND_RIM;
  out.push(rect(f.pond.x, f.pond.z, rim, rim));
  if (f.feeder) out.push(rect(f.feeder.x, f.feeder.z, f.feeder.w / 2, f.feeder.d / 2));
  return out;
}

/**
 * Khung bao quát của nguồn theo đặc tả (`camera.overview`): hộp = `center` / `half` nếu đặt (`half` > 0), không thì hộp bao
 * vùng; hướng = từ chỗ xuất phát nhìn vào tâm (tròn 90°) hoặc `yaw`. Tắt / không có vùng → null (camera như cũ — V-147).
 */
export function overviewView(spec: SceneSpec, source: OverviewSource): OverviewView | null {
  const o = spec.camera.overview;
  if (!o.enabled) return null;
  const box = o.half[0] > 0 && o.half[1] > 0 ? { center: o.center, half: o.half } : boxOf(regionRects(spec, source));
  if (!box) return null;
  const deg = Math.PI / 180;
  return {
    center: box.center,
    half: box.half,
    height: o.height,
    yaw: o.autoYaw ? yawFrom(box.center, spec.player.start, 90) : o.yaw * deg,
    pitch: o.pitch,
    yawLimit: o.yawLimit * deg,
    pitchMin: o.pitchMin,
    pitchMax: o.pitchMax,
    zoomIn: o.zoomIn,
    zoomOut: o.zoomOut,
    maxDist: o.maxDist,
  };
}

export class BaoQuat {
  private readonly on = new Set<OverviewSource>();

  constructor(
    private readonly who: OverviewTarget,
    private readonly cam: OverviewCamera,
    /** khung theo nguồn (`overviewView`); không có → camera như cũ */
    private readonly views: (source: OverviewSource) => OverviewView | null = () => null,
  ) {}

  /** có nguồn nào đang bật (nhãn tên người chơi cũng ẩn theo) */
  get active(): boolean {
    return this.on.size > 0;
  }

  /** Bật / tắt theo nguồn; gọi lặp cùng giá trị không sao. */
  set(source: OverviewSource, on: boolean): void {
    const was = this.active;
    if (on) this.on.add(source);
    else this.on.delete(source);
    if (this.active === was) return;
    this.who.root.visible = !this.active;
    this.cam.decorView(this.active, this.active ? this.views(source) : null);
  }
}
