/**
 * Bản đồ nhỏ vuông góc trên trái (R-BANDO-1, 3, 4; thiết kế 2026-11-14.20 `BanDoVung-HUD-*`, `BanDoVung-nho-trang-thai`;
 * người dùng đổi tròn → vuông + to hơn 2026-11-15): khung vuông đứng yên, tấm mặt bằng vẽ sẵn (`areaMapPaint`, cả cảnh)
 * chỉ dịch + xoay bằng CSS transform bên trong khung cắt vuông (`overflow:hidden`) — tấm phủ cả cảnh nên góc khung không
 * lộ khoảng trống khi xoay (ngoài rìa cảnh là màu mây). Lớp trên (biểu tượng đứng thẳng, dấu mép, mũi tên "mình") vẽ
 * lại khi mình dời > 5 cm / xoay > 0,5°. Dấu bắc + dấu mép chiếu ra cạnh hình vuông (`squareEdge`). Chạm cả khung → bản
 * đồ lớn (nút DOM nằm trên canvas cảnh → không thành joystick — R-DIEU-1). Dấu bắc ghi "B" (R-BANDO-3, R-HUD-4 — không 北).
 */
import type { AreaMap } from '../zones/areaMap';
import { EDGE_KINDS, edgeMarks, MINI_RADIUS, EDGE_MARGIN, inMiniSquare, miniArrow, miniPoint, miniRotation, squareEdge, toMap } from '../zones/areaMapView';
import { drawEdgeMark, drawMapIcon, drawMe } from './areaMapIcons';
import { paintAreaMap } from './areaMapPaint';
import { MAP_NV_TRONG, veDau, veDich, veGhimMep, type MapNv } from './nhiemVuMapIcons';
import './areaMap.css';

const MOVE_EPS = 0.05;
const TURN_EPS = (0.5 * Math.PI) / 180;
/** cạnh khung khi chưa đo được (token size.minimap-portrait, đổi 2026-11-15) */
const DEFAULT_SIZE = 148;

function node<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

export interface MiniFrame {
  x: number;
  z: number;
  /** hướng nhân vật quay mặt (`facing.rotation.y`) */
  facing: number;
  /** hướng camera nhìn (`orbit.yaw + π`) */
  view: number;
  /** nhà đang đứng trong + tầng (R-BANDO-4) */
  building: string | null;
  floor: number;
}

export class MiniMap {
  readonly root = node('div', 'mini-map');
  private readonly btn = node('button', 'mm-btn');
  private readonly base = node('canvas', 'mm-base');
  private readonly over = node('canvas', 'mm-over');
  private readonly north = node('span', 'mm-north', 'B');
  private readonly floorTag = node('span', 'mm-floor', 'Tầng 2');
  private map: AreaMap | null = null;
  private here: string | null = null;
  private last = { x: NaN, z: NaN, facing: NaN, view: NaN, size: 0 };
  private shown = false;
  private nv: MapNv = MAP_NV_TRONG;
  private nvKhoa = '';

  constructor(onOpen: () => void) {
    this.btn.type = 'button';
    this.btn.setAttribute('aria-label', 'Bản đồ — chạm để mở');
    const clip = node('div', 'mm-clip');
    clip.append(this.base, this.over);
    this.btn.append(clip, node('span', 'mm-ring'));
    this.north.setAttribute('aria-hidden', 'true');
    this.floorTag.hidden = true;
    this.root.append(this.btn, this.north, this.floorTag);
    this.root.hidden = true;
    this.btn.addEventListener('click', () => onOpen());
    document.body.append(this.root);
  }

  /** Vào cảnh: vẽ tấm mặt bằng ở tỉ lệ bản đồ nhỏ. */
  setMap(map: AreaMap): void {
    this.map = map;
    this.repaint();
  }

  /** Khung vuông trên màn (px) — cho kiểm chạm (`hitsMiniMap`) / chụp. */
  get square(): { cx: number; cy: number; half: number } {
    const r = this.btn.getBoundingClientRect();
    return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, half: r.width / 2 };
  }

  /** Ẩn / hiện (R-BANDO-1); hiện lại mờ vào 0,2 s (CSS). */
  setShown(on: boolean): void {
    if (on === this.shown) return;
    this.shown = on;
    this.root.hidden = !on;
  }

  /** Dấu nhiệm vụ: "!" / "?" ở chỗ NPC + đích theo dõi (R-NHIEM-9); đổi → vẽ lại lớp trên. */
  setNv(nv: MapNv): void {
    const khoa = JSON.stringify(nv);
    if (khoa === this.nvKhoa) return;
    this.nvKhoa = khoa;
    this.nv = nv;
    this.last.size = -1;
  }

  update(_dt: number, f: MiniFrame): void {
    if (!this.map || !this.shown) return;
    const size = this.btn.clientWidth || DEFAULT_SIZE;
    if (f.building !== this.here) {
      this.here = f.building;
      this.repaint();
      this.last.size = 0;
    }
    this.floorTag.hidden = f.floor < 2;
    const l = this.last;
    const moved = Math.hypot(f.x - l.x, f.z - l.z) > MOVE_EPS || Number.isNaN(l.x);
    const turned = Math.abs(f.view - l.view) > TURN_EPS || Math.abs(f.facing - l.facing) > TURN_EPS;
    if (!moved && !turned && size === l.size) return;
    if (size !== l.size && l.size !== -1) this.repaint(size);
    this.last = { x: f.x, z: f.z, facing: f.facing, view: f.view, size };
    this.place(f, size);
  }

  /** "!" / "?" tròn 16 ở chỗ NPC trong khung; đích ngọc 26 (ngoài khung → ghim 20 ở mép + mũi nhọn). */
  private veNv(c: CanvasRenderingContext2D, me: { x: number; z: number }, view: number, half: number, inner: number): void {
    for (const d of this.nv.dau) {
      const q = miniPoint(me, view, d.x, d.z);
      if (inMiniSquare(q, inner)) veDau(c, d.dau, half + q.x * half, half + q.y * half, 16);
    }
    const t = this.nv.dich;
    if (!t) return;
    const q = miniPoint(me, view, t.x, t.z);
    if (inMiniSquare(q, inner)) return veDich(c, half + q.x * half, half + q.y * half, 26);
    const goc = Math.atan2(q.x, -q.y);
    const e = squareEdge(goc);
    const r = half - 13;
    veGhimMep(c, half + r * e.x, half + r * e.y, goc);
  }

  private scale(size: number): number {
    return size / 2 / MINI_RADIUS;
  }

  private repaint(size = this.btn.clientWidth || DEFAULT_SIZE): void {
    if (!this.map) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    paintAreaMap(this.base, this.map, { scale: this.scale(size), dpr, big: false, here: this.here });
    this.over.width = this.over.height = Math.round(size * dpr);
  }

  private place(f: MiniFrame, size: number): void {
    const map = this.map;
    if (!map) return;
    const s = this.scale(size);
    const half = size / 2;
    const rot = miniRotation(f.view);
    const p = toMap(map.bounds, s, f.x, f.z);
    this.base.style.transform = `translate(${half}px,${half}px) rotate(${rot}rad) translate(${-p.x}px,${-p.y}px)`;
    // dấu bắc trên cạnh khung vuông, theo góc xoay (hướng bắc chiếu ra cạnh)
    const n = squareEdge(rot);
    this.north.style.transform = `translate(${half + n.x * half - 10}px,${half + n.y * half - 10}px)`;
    const c = this.over.getContext('2d');
    if (!c) return;
    const dpr = this.over.width / size;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, size, size);
    const me = { x: f.x, z: f.z };
    const inner = MINI_RADIUS - EDGE_MARGIN;
    for (const i of map.icons) {
      if (i.kind === 'son-mon') continue;
      const q = miniPoint(me, f.view, i.x, i.z);
      if (!inMiniSquare(q, inner)) continue;
      drawMapIcon(c, i.kind, half + q.x * half, half + q.y * half, 15);
    }
    for (const m of edgeMarks(map, me, f.view, inner)) {
      if (!EDGE_KINDS.includes(m.kind)) continue;
      const r = half - 9;
      drawEdgeMark(c, m.kind, half + r * m.edge.x, half + r * m.edge.y, m.angle);
    }
    this.veNv(c, me, f.view, half, inner);
    drawMe(c, half, half, miniArrow(f.facing, f.view), 0.9);
  }
}
