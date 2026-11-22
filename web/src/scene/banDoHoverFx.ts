/**
 * Hiệu ứng trỏ chuột vào một nơi trên bản đồ truyền tống (R-BANDO-7; V-241 — thay quầng tròn cũ, phương án chờ người
 * dùng chọn, `?hover=a|b|e|f`; C ruy băng / D ngọc bội đã bị loại):
 * - `a` Nổi hình khu: biểu tượng (cắt từ tranh) phóng 1,12× + nhấc lên, bóng đổ mềm, viền trắng ấm bám hình; nhãn tên
 *   sáng + đậm hơn.
 * - `b` Tô sáng vùng đất: mảng vùng của nơi sáng lên, viền nét đứt vàng nâu quanh ranh giới, phần còn lại hơi tối (vẽ
 *   thẳng lên giấy — `drawPaper`).
 * - `e` A mạnh hơn (như 摩尔): phóng 1,2×, viền vàng ấm dày + quầng cam toả mềm bám hình; nhãn tên to lên nhẹ + đậm.
 * - `f` A + B: vùng đất sáng + viền nét đứt ranh giới (B) và biểu tượng nổi (A).
 * a / e / f vẽ trên một tấm nhỏ (canvas 768 × 512) đặt đè đúng chỗ nơi đó trên giấy — chỉ tấm này cập nhật mỗi khung
 * khi đang động, không vẽ lại cả giấy 2048 × 1152.
 */
import * as THREE from 'three';
import { cutShape, readPixels, regionOutline, type CutShape, type Pixels } from './banDoMask';
import { dayNightTag } from './materials';

export type MapHoverStyle = 'a' | 'b' | 'e' | 'f';

export interface HoverPlace {
  id: string;
  x: number;
  y: number;
  r: number;
  ten?: string;
}

interface Cut {
  icon: CutShape;
  label: CutShape;
  warmIcon: HTMLCanvasElement;
  darkIcon: HTMLCanvasElement;
  warmLabel: HTMLCanvasElement;
  goldIcon: HTMLCanvasElement;
  goldLabel: HTMLCanvasElement;
  region?: Array<[number, number]> | null;
}

const CW = 768;
const CH = 512;
/** tấm đè: rộng 4,8r, cao 3,2r, tâm (x, y + 0,1r) */
const BOX_W = 4.8;
const BOX_H = 3.2;
const BOX_DY = 0.1;

function tint(src: HTMLCanvasElement, color: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = src.width;
  c.height = src.height;
  const g = c.getContext('2d')!;
  g.drawImage(src, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = color;
  g.fillRect(0, 0, c.width, c.height);
  return c;
}

const easeOut = (x: number): number => 1 - (1 - x) ** 3;

export class MapHoverFx {
  readonly mesh: THREE.Mesh;
  private readonly canvas = document.createElement('canvas');
  private readonly g: CanvasRenderingContext2D;
  private readonly tex: THREE.CanvasTexture;
  private pixels: Pixels | null = null;
  private readonly cuts = new Map<string, Cut>();
  private place: HoverPlace | null = null;
  private style: MapHoverStyle = 'a';
  private t = 0;
  private k = 1;

  constructor(
    private readonly paperW: number,
    private readonly paperH: number,
    private readonly mapW: number,
    private readonly mapH: number,
    private readonly image: () => HTMLImageElement | null,
  ) {
    this.canvas.width = CW;
    this.canvas.height = CH;
    this.g = this.canvas.getContext('2d')!;
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false, depthTest: false, depthWrite: false, fog: false, transparent: true });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), dayNightTag(mat, 'bo'));
    this.mesh.renderOrder = 21.5; // trên giấy, dưới hai trục
    this.mesh.visible = false;
  }

  /** đổi nơi đang trỏ; `null` = bỏ */
  set(place: HoverPlace | null, style: MapHoverStyle): void {
    this.place = place;
    this.style = style;
    this.t = 0;
    if (place && style !== 'b') this.drawOverlay();
  }

  /** mỗi khung: `open` = giấy đã trải xong (mới hiện tấm đè); đang động thì vẽ lại tấm đè */
  update(dt: number, open: boolean): void {
    this.mesh.visible = open && this.place !== null && this.style !== 'b' && this.cut(this.place) !== null;
    if (!this.place || this.style === 'b') return;
    this.t += dt;
    if (this.t < 0.25) this.drawOverlay(); // chỉ lúc hiện dần
  }

  /** phương án B / F: vẽ lên giấy (trong `redraw` của banDo, trước lớp trạng thái) */
  drawPaper(g: CanvasRenderingContext2D): void {
    if (!this.place || (this.style !== 'b' && this.style !== 'f')) return;
    const c = this.cut(this.place);
    if (!c) return;
    if (c.region === undefined) c.region = regionOutline(this.pixels!, this.place.x, this.place.y, this.place.r);
    const poly = c.region;
    if (!poly) return;
    const path = new Path2D();
    poly.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
    path.closePath();
    g.save();
    const dimmed = new Path2D();
    dimmed.rect(0, 0, this.mapW, this.mapH);
    dimmed.addPath(path);
    g.fillStyle = 'rgba(38,46,52,.24)';
    g.fill(dimmed, 'evenodd');
    g.save();
    g.clip(path);
    g.globalCompositeOperation = 'screen';
    g.fillStyle = 'rgba(255,228,170,.34)';
    g.fillRect(0, 0, this.mapW, this.mapH);
    g.restore();
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(255,248,228,.92)';
    g.lineWidth = 11;
    g.stroke(path);
    g.setLineDash([22, 14]);
    g.strokeStyle = '#8A5A2E';
    g.lineWidth = 6;
    g.stroke(path);
    g.restore();
  }

  /** cắt biểu tượng + nhãn tên của nơi từ tranh (một lần, nhớ lại); tranh chưa nạp → `null` */
  private cut(p: HoverPlace): Cut | null {
    const hit = this.cuts.get(p.id);
    if (hit) return hit;
    const img = this.image();
    if (!img) return null;
    this.pixels ??= readPixels(img, this.mapW, this.mapH);
    const icon = cutShape(this.pixels, p.x - p.r, p.y - p.r, 2 * p.r, 1.45 * p.r, p);
    const label = cutShape(this.pixels, p.x - 2.3 * p.r, p.y + 0.4 * p.r, 4.6 * p.r, 0.8 * p.r);
    const c: Cut = {
      icon,
      label,
      warmIcon: tint(icon.sil, '#FFF4D8'),
      darkIcon: tint(icon.sil, 'rgba(70,46,24,1)'),
      warmLabel: tint(label.sil, '#FFF8E6'),
      goldIcon: tint(icon.sil, '#FFC23D'),
      goldLabel: tint(label.sil, '#FFE7A8'),
    };
    this.cuts.set(p.id, c);
    return c;
  }

  private drawOverlay(): void {
    const p = this.place;
    const c = p ? this.cut(p) : null;
    const g = this.g;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, CW, CH);
    if (!p || !c) return;
    const left = p.x - (BOX_W / 2) * p.r;
    const top = p.y + BOX_DY * p.r - (BOX_H / 2) * p.r;
    this.k = CW / (BOX_W * p.r);
    g.setTransform(this.k, 0, 0, this.k, -this.k * left, -this.k * top);
    this.mesh.position.set((p.x / this.mapW - 0.5) * this.paperW, (0.5 - (p.y + BOX_DY * p.r) / this.mapH) * this.paperH, 0.001);
    this.mesh.scale.set(((BOX_W * p.r) / this.mapW) * this.paperW, ((BOX_H * p.r) / this.mapH) * this.paperH, 1);
    if (this.style === 'e') this.drawGold(c);
    else this.drawLift(c);
    this.tex.needsUpdate = true;
  }

  /** vẽ ảnh rời `img` (cỡ khung `cut`) phóng `s` quanh tâm hình, nhấc lên `lift`, lệch (dx, dy) */
  private blit(img: HTMLCanvasElement, cut: CutShape, s: number, lift = 0, dx = 0, dy = 0): void {
    const b = cut.box ?? cut;
    const ax = b.x + b.w / 2;
    const ay = b.y + b.h / 2;
    this.g.drawImage(img, ax + (cut.x - ax) * s + dx, ay + (cut.y - ay) * s - lift + dy, cut.w * s, cut.h * s);
  }

  /** bóng mờ của `img` (trắng / tối) — vẽ lệch xa rồi dời bóng về (shadow không theo phép biến đổi) */
  private blurred(img: HTMLCanvasElement, cut: CutShape, s: number, lift: number, color: string, blur: number, dy = 0): void {
    const g = this.g;
    g.save();
    g.shadowColor = color;
    g.shadowBlur = blur * this.k;
    g.shadowOffsetX = 10000 * this.k;
    g.shadowOffsetY = dy * this.k;
    this.blit(img, cut, s, lift, -10000);
    g.restore();
  }

  private drawLift(c: Cut): void {
    const e = easeOut(Math.min(1, this.t / 0.2));
    const s = 1 + 0.12 * e;
    const lift = 16 * e;
    const g = this.g;
    // bóng đổ mềm dưới hình (giữ chỗ cũ), rồi viền trắng ấm bám hình + toả sáng nhẹ, rồi hình nổi
    g.globalAlpha = 0.6 * e;
    this.blurred(c.darkIcon, c.icon, s, 0, 'rgba(70,46,24,.75)', 16, 8);
    g.globalAlpha = e;
    this.blurred(c.warmIcon, c.icon, s, lift, 'rgba(255,210,130,1)', 24);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      this.blit(c.warmIcon, c.icon, s, lift, Math.cos(a) * 6, Math.sin(a) * 6);
    }
    g.globalAlpha = 1;
    this.blit(c.icon.sprite, c.icon, s, lift);
    // nhãn tên: quầng sáng kem + nét đậm hơn
    g.globalAlpha = e;
    this.blurred(c.warmLabel, c.label, 1, 0, 'rgba(255,236,190,1)', 16);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      this.blit(c.warmLabel, c.label, 1, 0, Math.cos(a) * 2.5, Math.sin(a) * 2.5);
    }
    this.blit(c.label.sprite, c.label, 1);
    this.blit(c.label.sprite, c.label, 1, 0, 1);
    this.blit(c.label.sprite, c.label, 1, 0, 0, 0.8);
    g.globalAlpha = 1;
  }

  /** E: phóng 1,2×, quầng cam toả mềm + viền vàng ấm dày bám hình (như bản đồ 摩尔); nhãn to lên nhẹ + đậm */
  private drawGold(c: Cut): void {
    const e = easeOut(Math.min(1, this.t / 0.2));
    const s = 1 + 0.2 * e;
    const lift = 18 * e;
    const g = this.g;
    g.globalAlpha = 0.6 * e;
    this.blurred(c.darkIcon, c.icon, s, 0, 'rgba(70,46,24,.8)', 18, 10);
    g.globalAlpha = e;
    this.blurred(c.goldIcon, c.icon, s * 1.04, lift, 'rgba(255,150,30,1)', 34);
    this.blurred(c.goldIcon, c.icon, s * 1.04, lift, 'rgba(255,190,60,1)', 18);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      this.blit(c.goldIcon, c.icon, s, lift, Math.cos(a) * 10, Math.sin(a) * 10);
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      this.blit(c.warmIcon, c.icon, s, lift, Math.cos(a) * 4, Math.sin(a) * 4);
    }
    g.globalAlpha = 1;
    this.blit(c.icon.sprite, c.icon, s, lift);
    const ls = 1 + 0.08 * e;
    g.globalAlpha = e;
    this.blurred(c.goldLabel, c.label, ls, 0, 'rgba(255,200,90,1)', 18);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      this.blit(c.warmLabel, c.label, ls, 0, Math.cos(a) * 3.5, Math.sin(a) * 3.5);
    }
    g.globalAlpha = 1;
    for (const [dx, dy] of [[0, 0], [1.2, 0], [0, 1], [1.2, 1]]) this.blit(c.label.sprite, c.label, ls, 0, dx, dy);
  }
}
