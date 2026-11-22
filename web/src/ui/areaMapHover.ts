/**
 * Trỏ vào khu trên bản đồ lớn (R-BANDO-6): khu dưới con trỏ sáng quầng vàng ấm theo đúng hình khu, nhô nhẹ (bóng dưới,
 * mặt khu nhấc 2 px), thẻ thông tin cạnh con trỏ. Chuột: di = hiện, ra ngoài khu / rời bản đồ = ẩn. Chạm: chạm khu =
 * hiện, chạm lại khu đó / ra ngoài khu = ẩn (bản đồ lớn không đưa đi đâu — R-BANDO-5). Vẽ trên một canvas phủ riêng —
 * không vẽ lại mặt bằng.
 */
import type { AreaMap, Bounds } from '../zones/areaMap';
import { areaAt, areaCard, areaRect, tapSelect, type HoverNpc } from '../zones/mapHover';
import type { MapHoverCard } from './mapHoverCard';

/** Mặt khu nhấc lên (px) khi được trỏ. */
const LIFT = 2;

export interface HoverView {
  map: AreaMap;
  /** khung đang vẽ (m) + tỉ lệ px / m — như `paintAreaMap` */
  bounds: Bounds;
  scale: number;
  dpr: number;
  w: number;
  h: number;
  me: { x: number; z: number };
}

export class AreaMapHover {
  private readonly canvas = document.createElement('canvas');
  private view: HoverView | null = null;
  private npcs: readonly HoverNpc[] = [];
  private area: number | null = null;

  constructor(
    private readonly frame: HTMLElement,
    private readonly card: MapHoverCard,
  ) {
    this.canvas.className = 'bm-hover';
    this.canvas.setAttribute('aria-hidden', 'true');
    frame.append(this.canvas);
    frame.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse') this.pointAt(e.clientX, e.clientY);
    });
    frame.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'mouse') this.clear();
    });
    frame.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
      const at = this.areaUnder(e.clientX, e.clientY);
      const next = tapSelect(this.area, at);
      if (next === null) this.clear();
      else this.select(next, e.clientX, e.clientY);
    });
  }

  setNpcs(npcs: readonly HoverNpc[]): void {
    this.npcs = npcs;
  }

  /** Bản đồ vừa vẽ lại (mở / đổi cỡ): canvas phủ theo cỡ mới, bỏ khu đang trỏ. */
  setView(v: HoverView): void {
    this.view = v;
    this.canvas.width = Math.round(v.w * v.dpr);
    this.canvas.height = Math.round(v.h * v.dpr);
    this.canvas.style.width = `${v.w}px`;
    this.canvas.style.height = `${v.h}px`;
    this.clear();
  }

  clear(): void {
    this.area = null;
    this.card.hide();
    this.canvas.getContext('2d')?.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  private areaUnder(cx: number, cy: number): number | null {
    const v = this.view;
    if (!v) return null;
    const box = this.frame.getBoundingClientRect();
    return areaAt(v.map, v.bounds.minX + (cx - box.left) / v.scale, v.bounds.minZ + (cy - box.top) / v.scale);
  }

  private pointAt(cx: number, cy: number): void {
    const at = this.areaUnder(cx, cy);
    if (at === null) this.clear();
    else if (at !== this.area) this.select(at, cx, cy);
    else this.card.move(cx, cy);
  }

  private select(index: number, cx: number, cy: number): void {
    const v = this.view;
    const c = v && areaCard(v.map, index, this.npcs, v.me);
    if (!v || !c) return this.clear();
    this.area = index;
    this.glow(index);
    this.card.show(c, cx, cy);
  }

  /** Quầng vàng ấm theo hình khu: bóng dưới, mặt khu nhấc [LIFT] px phủ vàng nhạt, viền vàng cam toả sáng. */
  private glow(index: number): void {
    const v = this.view;
    const g = this.canvas.getContext('2d');
    const r = v && areaRect(v.map, index);
    if (!v || !g || !r) return;
    g.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
    g.clearRect(0, 0, v.w, v.h);
    const x = (r.x - r.w / 2 - v.bounds.minX) * v.scale;
    const y = (r.z - r.d / 2 - v.bounds.minZ) * v.scale;
    const w = r.w * v.scale;
    const h = r.d * v.scale;
    const rad = Math.min(8, w / 6, h / 6);
    const path = (dy: number): void => {
      g.beginPath();
      g.roundRect(x, y + dy, w, h, rad);
    };
    g.save();
    // bóng dưới: khu như nhấc khỏi giấy
    path(LIFT + 1);
    g.fillStyle = 'rgba(91,59,38,.22)';
    g.fill();
    // mặt khu: phủ vàng nhạt
    path(-LIFT);
    g.fillStyle = 'rgba(255,214,120,.30)';
    g.fill();
    // quầng: viền vàng cam toả sáng (hai lượt: quầng rộng mờ + nét đậm)
    g.shadowColor = 'rgba(255,170,40,.95)';
    g.shadowBlur = 14;
    g.lineJoin = 'round';
    g.strokeStyle = 'rgba(255,196,80,.75)';
    g.lineWidth = 7;
    g.stroke();
    g.shadowBlur = 4;
    g.strokeStyle = '#E8962A';
    g.lineWidth = 2.6;
    g.stroke();
    g.restore();
  }
}
