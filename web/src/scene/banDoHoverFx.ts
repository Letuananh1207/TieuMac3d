/**
 * Viền khi trỏ chuột vào một nơi trên bản đồ truyền tống (R-BANDO-7, V-241 — đúng kiểu bản đồ 摩尔,
 * `docs/tham_khao/moly/ban-do-hover.md`): dải chuyển màu cam đỏ → cam → vàng tươi → vàng nhạt chạy sát **bên ngoài
 * đường bao vùng đất** của nơi (`vung`, px tranh), dày ≈ 1 % bề rộng tranh, không quầng toả; không phóng, không làm sáng /
 * tối gì khác, không hoạt hình. Ảnh viền mỗi nơi dựng một lần ở lần trỏ đầu (canvas đúng khung vùng) → tấm đè trên
 * giấy; rê vào / ra chỉ đổi độ mờ (0,1 s).
 */
import * as THREE from 'three';
import { dayNightTag } from './materials';

export interface HoverOutlinePlace {
  id: string;
  vung?: ReadonlyArray<readonly [number, number]>;
}

/** một nét của dải viền (dữ liệu từ `zones/mapHover.ts` `hoverBandStrokes`, ghép qua bản đồ) */
export interface HoverBandStroke {
  w: number;
  color: string;
  inside: boolean;
}

interface Built {
  tex: THREE.CanvasTexture;
  cx: number;
  cy: number;
  w: number;
  h: number;
}

const FADE_S = 0.1;

/** Đường bao mềm góc (Chaikin ×2) — đo tay theo điểm gãy, vẽ ra mượt như nét bút. */
function smooth(poly: ReadonlyArray<readonly [number, number]>): Array<[number, number]> {
  let p: Array<[number, number]> = poly.map(([x, y]) => [x, y]);
  for (let it = 0; it < 2; it++) {
    const out: Array<[number, number]> = [];
    for (let i = 0; i < p.length; i++) {
      const [ax, ay] = p[i];
      const [bx, by] = p[(i + 1) % p.length];
      out.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25], [ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]);
    }
    p = out;
  }
  return p;
}

export class MapHoverFx {
  readonly mesh: THREE.Mesh;
  private readonly mat: THREE.MeshBasicMaterial;
  private readonly built = new Map<string, Built | null>();
  private target = 0;

  constructor(
    private readonly paperW: number,
    private readonly paperH: number,
    private readonly mapW: number,
    private readonly mapH: number,
    private readonly band: readonly HoverBandStroke[],
  ) {
    this.mat = new THREE.MeshBasicMaterial({ toneMapped: false, depthTest: false, depthWrite: false, fog: false, transparent: true, opacity: 0 });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), dayNightTag(this.mat, 'bo'));
    this.mesh.renderOrder = 21.5; // trên giấy, dưới hai trục
    this.mesh.visible = false;
  }

  /** đổi nơi đang trỏ; `null` = bỏ (mờ dần đi, giữ ảnh viền cũ tới khi tắt hẳn) */
  set(place: HoverOutlinePlace | null): void {
    const b = place ? this.build(place) : null;
    if (!b) {
      this.target = 0;
      return;
    }
    if (this.mat.map !== b.tex) this.mat.opacity = 0;
    this.mat.map = b.tex;
    this.mat.needsUpdate = true;
    this.mesh.position.set((b.cx / this.mapW - 0.5) * this.paperW, (0.5 - b.cy / this.mapH) * this.paperH, 0.001);
    this.mesh.scale.set((b.w / this.mapW) * this.paperW, (b.h / this.mapH) * this.paperH, 1);
    this.target = 1;
  }

  /** mỗi khung: `open` = giấy đã trải xong */
  update(dt: number, open: boolean): void {
    const k = Math.min(1, dt / FADE_S);
    const o = this.mat.opacity;
    this.mat.opacity = this.target > o ? Math.min(1, o + k) : Math.max(0, o - k);
    this.mesh.visible = open && this.mat.map !== null && this.mat.opacity > 0;
  }

  /** ảnh viền của nơi (một lần, nhớ lại); không có đường bao → `null` */
  private build(p: HoverOutlinePlace): Built | null {
    if (this.built.has(p.id)) return this.built.get(p.id)!;
    let out: Built | null = null;
    if (p.vung && p.vung.length >= 3) {
      const poly = smooth(p.vung);
      const pad = Math.max(...this.band.map((s) => s.w)) / 2 + 3;
      const xs = poly.map((q) => q[0]);
      const ys = poly.map((q) => q[1]);
      const x0 = Math.min(...xs) - pad;
      const y0 = Math.min(...ys) - pad;
      const w = Math.ceil(Math.max(...xs) + pad - x0);
      const h = Math.ceil(Math.max(...ys) + pad - y0);
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const g = c.getContext('2d')!;
      g.translate(-x0, -y0);
      const path = new Path2D();
      poly.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
      path.closePath();
      const outside = new Path2D();
      outside.rect(x0, y0, w, h);
      outside.addPath(path);
      g.lineJoin = 'round';
      for (const inside of [false, true]) {
        g.save();
        if (inside) g.clip(path);
        else g.clip(outside, 'evenodd');
        for (const s of this.band) {
          if (s.inside !== inside) continue;
          g.lineWidth = s.w;
          g.strokeStyle = s.color;
          g.stroke(path);
        }
        g.restore();
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      out = { tex, cx: x0 + w / 2, cy: y0 + h / 2, w, h };
    }
    this.built.set(p.id, out);
    return out;
  }
}
