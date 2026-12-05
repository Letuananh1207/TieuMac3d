/**
 * Chế độ nhìn bao quát (V-147, V-182, V-191): Trang trí (R-NHA-6) và Kho nông trại (R-NONG-12) cùng dùng — ẩn nhân vật người chơi
 * (thân + đĩa bóng + nhãn tên) và đưa camera về **khung cố định theo khu** (`OrbitCamera.decorView` + `overviewView`): nhìn trọn
 * vùng đặt trang trí / khu chăn nuôi + ao **trong phần màn không bị dải kho / gợi ý che** (đo DOM mỗi 0,25 s), không phụ thuộc chỗ
 * nhân vật đứng; ẩn cây che tầm nhìn (`scene/cayAn.ts`). Nhiều nguồn cùng bật thì chỉ vào / ra một lần; thoát nguồn cuối → hiện
 * lại đúng chỗ cũ, camera + cây trả như trước. Cùng tầng với `main.ts` (ghép lớp).
 */
import { boxOf, coverBand, yawFrom, type OverviewView, type ScreenBand } from './input/khungBaoQuat';
import type { AreaBox } from './scene/cayAn';
import type { SceneSpec } from './scene/spec';
import { farmHasPens, farmHasPond } from './scene/nongSpec';

export interface OverviewTarget {
  /** gốc nhân vật người chơi (thân + đĩa bóng giả là con của nó) */
  root: { visible: boolean };
}
export interface OverviewCamera {
  decorView(on: boolean, view?: OverviewView | null): void;
  /** phần màn bị HUD che (V-191) */
  overviewCover?: ScreenBand;
}
/** Ẩn cây quanh vùng (`scene/cayAn.ts`). */
export interface OverviewTrees {
  set(box: AreaBox | null, margin?: number): void;
  keep(): void;
}
/** Phụ trợ tuỳ chọn: ẩn cây + đo phần màn bị che. */
export interface OverviewExtras {
  trees?: OverviewTrees;
  /** khoảng nới hộp vùng khi xét cây (m) — `camera.overview.hideMargin`; âm = không ẩn cây */
  hideMargin?: number;
  /** phần màn bị dải kho đáy / gợi ý trên che lúc này */
  cover?: () => ScreenBand;
}

/** Lớp HUD che màn khi bao quát (V-191): dải kho trang trí, thanh Kho nông trại, hàng gợi ý thao tác trên dải (V-201). */
export const COVER_IDS = ['decorTray', 'khoNong', 'tbGoiY'] as const;

/** Đo phần màn bị các lớp `ids` che (DOM thật). */
export function measureCover(doc: Document, ids: readonly string[] = COVER_IDS): ScreenBand {
  const rects: { top: number; bottom: number }[] = [];
  for (const id of ids) {
    const e = doc.getElementById(id);
    if (!e || e.hidden) continue;
    const r = e.getBoundingClientRect();
    rects.push({ top: r.top, bottom: r.bottom });
  }
  return coverBand(doc.defaultView?.innerHeight ?? 0, rects);
}

/** Nguồn bật chế độ bao quát. */
export type OverviewSource = 'trang-tri' | 'kho-nong';

/** bờ đá + cỏ nến quanh mặt ao (m) — khung bao gồm cả bờ */
const POND_RIM = 1;
/** nông trại: mái chuồng gà / chuồng bò cao cỡ này (m) — đỉnh mái phía xa cũng lọt khung */
const FARM_ROOF = 3;
type Rect = { x0: number; x1: number; z0: number; z1: number };
const rect = (x: number, z: number, hx: number, hz: number): Rect => ({ x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz });

/** Hộp vùng của nguồn: vùng đặt trang trí (sân / phòng) · khu chăn nuôi + ao (nông trại). Không có → null. */
function regionRects(spec: SceneSpec, source: OverviewSource): Rect[] {
  if (source === 'trang-tri') return outlineOf(spec, source).map(([x, z]) => rect(x, z, 0, 0));
  const f = spec.farm;
  if (!farmHasPens(f)) return []; // bảng Kho chỉ ở khu chuồng (V-335: khu nhà không ao, ao làng không kho)
  const out = [rect(f.coop.x, f.coop.z, f.coop.w / 2, f.coop.d / 2), rect(f.cowPen.x, f.cowPen.z, f.cowPen.w / 2, f.cowPen.d / 2)];
  const rim = f.pond.r + POND_RIM;
  if (farmHasPond(f)) out.push(rect(f.pond.x, f.pond.z, rim, rim));
  if (f.feeder) out.push(rect(f.feeder.x, f.feeder.z, f.feeder.w / 2, f.feeder.d / 2));
  return out;
}

/** Đa giác vùng đặt trang trí (trong tường) — khung bám đúng đa giác; nông trại: không (hộp bao). */
function outlineOf(spec: SceneSpec, source: OverviewSource): [number, number][] {
  return source === 'trang-tri' ? (spec.decorArea?.bounds ?? []).map(([x, z]) => [x, z]) : [];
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
  const custom = o.half[0] > 0 && o.half[1] > 0;
  const outline = custom ? [] : outlineOf(spec, source);
  return {
    center: box.center,
    half: box.half,
    ...(outline.length >= 3 ? { outline } : {}),
    height: source === 'kho-nong' ? Math.max(o.height, FARM_ROOF) : o.height,
    yaw: o.autoYaw ? yawFrom(box.center, spec.player.start, 90) : o.yaw * deg,
    pitch: o.pitch,
    yawLimit: o.yawLimit * deg,
    pitchMin: o.pitchMin,
    pitchMax: o.pitchMax,
    zoomIn: o.zoomIn,
    zoomOut: o.zoomOut,
    maxDist: o.maxDist,
    margin: o.margin,
    wideSlack: o.wideSlack,
  };
}

/** Giây giữa hai lần đo phần màn bị che (đo DOM — không đo mỗi khung). */
const COVER_EVERY = 0.25;

export class BaoQuat {
  private readonly on = new Set<OverviewSource>();

  constructor(
    private readonly who: OverviewTarget,
    private readonly cam: OverviewCamera,
    /** khung theo nguồn (`overviewView`); không có → camera như cũ */
    private readonly views: (source: OverviewSource) => OverviewView | null = () => null,
    private readonly extras: OverviewExtras = {},
  ) {}

  private coverIn = 0;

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
    const view = this.active ? this.views(source) : null;
    this.cam.decorView(this.active, view);
    const m = this.extras.hideMargin ?? 8;
    this.extras.trees?.set(view && m >= 0 ? view : null, m);
    this.coverIn = 0;
  }

  /** Mỗi khung (khi đang bao quát): giữ cây ẩn, đo lại phần màn bị che mỗi `COVER_EVERY` giây. */
  update(dt: number): void {
    if (!this.active) return;
    this.extras.trees?.keep();
    this.coverIn -= dt;
    if (this.coverIn > 0 || !this.extras.cover) return;
    this.coverIn = COVER_EVERY;
    this.cam.overviewCover = this.extras.cover();
  }
}
