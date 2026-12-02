/**
 * Ghép bản đồ vùng (R-BANDO-1…5; thiết kế 2026-11-14.20; kế hoạch `docs/tasks/2026-11-14-ban-do-vung.md`): dựng `AreaMap`
 * từ đặc tả cảnh lúc vào cảnh, bản đồ nhỏ góc trên trái mỗi khung, bản đồ lớn mở / đóng (chạm bản đồ nhỏ, phím N; đóng:
 * nút "Đóng", nút quay lại, M, Esc). Tách khỏi main.ts như walletRoom.ts — main chỉ gọi `update`, `toggle`, `back`.
 */
import type { SceneSpec } from './scene/spec';
import { loadScene } from './scene/loadSpec';
import { AreaMapPanel } from './ui/areaMapPanel';
import { MiniMap } from './ui/miniMap';
import type { MapNv } from './ui/nhiemVuMapIcons';
import { buildAreaMap, type AreaMap } from './zones/areaMap';
import { BigMapState, miniMapShown, UPPER_FLOOR_MIN, whereAmI, type MapBusy } from './zones/areaMapView';
import { shopDoor } from './zones/shop';
import { npcDisplayName } from './zones/mapHover';

export interface AreaMapHost {
  spec: SceneSpec;
  /** chỗ ngồi trong cảnh (án thư, bàn trà, bồ đoàn) — `world.seats` */
  seats: readonly { x: number; y: number; z: number }[];
  /** mặt đất tầng 1 (không tính sàn tầng trên) */
  groundAt(x: number, z: number): number;
  /** bản đồ lớn vừa mở: nhân vật dừng, joystick thả */
  opened(): void;
}

export interface AreaMapFrame {
  x: number;
  y: number;
  z: number;
  /** hướng nhân vật quay mặt */
  facing: number;
  /** hướng camera nhìn (`orbit.yaw + π`) */
  view: number;
  busy: MapBusy;
}

export class AreaMapRoom {
  private readonly state = new BigMapState();
  private readonly map: AreaMap;
  private readonly mini: MiniMap;
  private readonly panel: AreaMapPanel;
  private busy: MapBusy = { loading: true };
  private frame: AreaMapFrame | null = null;

  constructor(private readonly host: AreaMapHost) {
    const spec = host.spec;
    const floorOf = (p: { x: number; y: number; z: number }): number => (p.y - host.groundAt(p.x, p.z) >= UPPER_FLOOR_MIN ? 2 : 1);
    const sceneNames: Record<string, string> = {};
    for (const p of spec.portals) sceneNames[p.scene] ??= loadScene(p.scene).spec.site.name;
    this.map = buildAreaMap(spec, {
      seats: host.seats.map((s) => ({ x: s.x, z: s.z, floor: floorOf(s) })),
      shopDoor: shopDoor(spec.buildings),
      sceneNames,
    });
    this.mini = new MiniMap(() => this.toggle());
    this.panel = new AreaMapPanel(() => this.back());
    this.mini.setMap(this.map);
    this.panel.setMap(this.map);
    // thẻ khu khi trỏ (R-BANDO-6): NPC đứng trong khu — tên từ lời thoại
    this.panel.setNpcs(spec.npcs.flatMap((n) => {
      const name = n.trangTri ? undefined : npcDisplayName(n.id); // NPC trang trí (V-264) không ghi tên
      return name ? [{ name, x: n.x, z: n.z }] : [];
    }));
  }

  /** Bản đồ lớn đang mở: nhân vật đứng yên, joystick + cụm nút ẩn, kéo màn không xoay camera (R-BANDO-5). */
  get open(): boolean {
    return this.state.open;
  }

  /** Bản đồ nhỏ đang hiện (khung nhiệm vụ góc màn + dấu nhiệm vụ ẩn cùng — R-NHIEM-11). */
  get miniShown(): boolean {
    return !this.state.open && miniMapShown({ ...this.busy, bigMap: false });
  }

  /** Dấu nhiệm vụ trên bản đồ nhỏ / lớn (R-NHIEM-9). */
  setNv(nv: MapNv): void {
    this.mini.setNv(nv);
    this.panel.setNv(nv);
  }

  /** Mở bản đồ lớn (nút "Đi tới" của sổ nhiệm vụ); đang mở → giữ. */
  openBig(): void {
    if (!this.state.open) this.toggle();
  }

  /** Chạm bản đồ nhỏ / phím N (R-BANDO-5). */
  toggle(): void {
    const was = this.state.open;
    if (this.state.toggle(this.busy) === was) return;
    this.sync();
  }

  /** Nút "Đóng" / nút quay lại / Esc: `true` = đã đóng bản đồ lớn. */
  back(): boolean {
    if (!this.state.back()) return false;
    this.sync();
    return true;
  }

  update(dt: number, f: AreaMapFrame): void {
    this.busy = f.busy;
    this.frame = f;
    const was = this.state.open;
    this.state.update(f.busy);
    if (was !== this.state.open) this.sync();
    const where = whereAmI(this.map, f.x, f.z, f.y - this.host.groundAt(f.x, f.z));
    this.mini.setShown(miniMapShown({ ...f.busy, bigMap: this.state.open }));
    this.mini.update(dt, { x: f.x, z: f.z, facing: f.facing, view: f.view, building: where.building, floor: where.floor });
  }

  private sync(): void {
    const open = this.state.open;
    const f = this.frame;
    if (open) {
      this.mini.setShown(false);
      this.host.opened();
    }
    const where = f ? whereAmI(this.map, f.x, f.z, f.y - this.host.groundAt(f.x, f.z)) : { building: null };
    this.panel.show(open, f ? { x: f.x, z: f.z, facing: f.facing, building: where.building } : undefined);
  }
}
