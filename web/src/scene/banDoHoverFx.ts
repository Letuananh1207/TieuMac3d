/**
 * Hiệu ứng trỏ chuột vào một nơi trên bản đồ truyền tống (R-BANDO-7; V-241 — thay quầng tròn cũ, 4 phương án chờ người
 * dùng chọn, `?hover=a|b|c|d`):
 * - `a` Nổi hình khu: biểu tượng (cắt từ tranh) phóng 1,12× + nhấc lên, bóng đổ mềm, viền trắng ấm bám hình; nhãn tên
 *   sáng + đậm hơn.
 * - `b` Tô sáng vùng đất: mảng vùng của nơi sáng lên, viền nét đứt vàng nâu quanh ranh giới, phần còn lại hơi tối (vẽ
 *   thẳng lên giấy — `drawPaper`).
 * - `c` Ruy băng tên kiểu 摩尔: nhãn tên thành ruy băng giấy son bật ra, biểu tượng nảy một nhịp.
 * - `d` Ngọc bội: miếng ngọc bội dây son lơ lửng nhấp nhô trên đầu nơi, biểu tượng sáng nhẹ.
 * a / c / d vẽ trên một tấm nhỏ (canvas 640 × 512) đặt đè đúng chỗ nơi đó trên giấy — chỉ tấm này cập nhật mỗi khung
 * khi đang động, không vẽ lại cả giấy 2048 × 1152.
 */
import * as THREE from 'three';
import { cutShape, readPixels, regionOutline, type CutShape, type Pixels } from './banDoMask';
import { dayNightTag } from './materials';

export type MapHoverStyle = 'a' | 'b' | 'c' | 'd';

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
  region?: Array<[number, number]> | null;
}

const CW = 640;
const CH = 512;
/** tấm đè: rộng 4r, cao 3,2r, tâm (x, y + 0,1r) */
const BOX_W = 4;
const BOX_H = 3.2;
const BOX_DY = 0.1;
const UI_FONT = 'Lora, Georgia, serif';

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
const easeBack = (x: number): number => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;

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
    const busy = this.style === 'd' || (this.style === 'a' && this.t < 0.25) || (this.style === 'c' && this.t < 0.5);
    if (busy) this.drawOverlay();
  }

  /** phương án B: vẽ lên giấy (trong `redraw` của banDo, trước lớp trạng thái) */
  drawPaper(g: CanvasRenderingContext2D): void {
    if (!this.place || this.style !== 'b') return;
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
    const label = cutShape(this.pixels, p.x - 1.7 * p.r, p.y + 0.4 * p.r, 3.4 * p.r, 0.8 * p.r);
    const c: Cut = {
      icon,
      label,
      warmIcon: tint(icon.sil, '#FFF4D8'),
      darkIcon: tint(icon.sil, 'rgba(70,46,24,1)'),
      warmLabel: tint(label.sil, '#FFF8E6'),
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
    if (this.style === 'a') this.drawLift(c);
    else if (this.style === 'c') this.drawRibbon(p, c);
    else if (this.style === 'd') this.drawPendant(p, c);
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

  private drawRibbon(p: HoverPlace, c: Cut): void {
    const g = this.g;
    // biểu tượng nảy một nhịp
    const b = Math.sin(Math.PI * Math.min(1, this.t / 0.45));
    if (b > 0.001) this.blit(c.icon.sprite, c.icon, 1 + 0.1 * b, 14 * b);
    // ruy băng son đè lên nhãn tên in sẵn
    const lb = c.label.box;
    const cx = lb ? lb.x + lb.w / 2 : p.x;
    const cy = lb ? lb.y + lb.h / 2 : p.y + 0.7 * p.r;
    const fs = Math.max(34, Math.min(46, (lb?.h ?? 44) * 0.82));
    g.font = `700 ${fs}px ${UI_FONT}`;
    const text = p.ten ?? '';
    const w = Math.max(g.measureText(text).width + fs * 1.3, (lb?.w ?? 0) + 28);
    const h = fs * 1.6;
    const pop = easeBack(Math.min(1, this.t / 0.28));
    g.save();
    g.translate(cx, cy);
    g.scale(pop, pop);
    const x0 = -w / 2;
    const y0 = -h / 2;
    const tail = h * 0.9;
    // đuôi hai bên (khuyết chữ V), lùi xuống sau thân
    g.fillStyle = '#7E2219';
    for (const side of [-1, 1]) {
      const ex = side * (w / 2 + tail * 0.55);
      const ix = side * (w / 2 - tail * 0.35);
      g.beginPath();
      g.moveTo(ix, y0 + h * 0.28);
      g.lineTo(ex, y0 + h * 0.28);
      g.lineTo(ex - side * tail * 0.3, y0 + h * 0.78);
      g.lineTo(ex, y0 + h * 1.28);
      g.lineTo(ix, y0 + h * 1.28);
      g.closePath();
      g.fill();
    }
    g.fillStyle = '#5E1810';
    for (const side of [-1, 1]) {
      g.beginPath();
      g.moveTo(side * (w / 2), y0 + h);
      g.lineTo(side * (w / 2 - tail * 0.35), y0 + h * 1.28);
      g.lineTo(side * (w / 2 - tail * 0.35), y0 + h);
      g.closePath();
      g.fill();
    }
    // thân: cong nhẹ như dải giấy, bóng đổ
    const body = new Path2D();
    body.moveTo(x0, y0);
    body.quadraticCurveTo(0, y0 - h * 0.18, -x0, y0);
    body.lineTo(-x0, y0 + h);
    body.quadraticCurveTo(0, y0 + h - h * 0.18, x0, y0 + h);
    body.closePath();
    g.save();
    g.shadowColor = 'rgba(60,30,20,.4)';
    g.shadowBlur = 10 * this.k;
    g.shadowOffsetY = 5 * this.k;
    const grad = g.createLinearGradient(0, y0, 0, y0 + h);
    grad.addColorStop(0, '#C84E3E');
    grad.addColorStop(1, '#9C2C23');
    g.fillStyle = grad;
    g.fill(body);
    g.restore();
    g.save();
    g.clip(body);
    g.strokeStyle = '#F3DFC0';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(x0, y0 + 6);
    g.quadraticCurveTo(0, y0 - h * 0.18 + 6, -x0, y0 + 6);
    g.moveTo(x0, y0 + h - 6);
    g.quadraticCurveTo(0, y0 + h - h * 0.18 - 6, -x0, y0 + h - 6);
    g.stroke();
    g.restore();
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 5;
    g.strokeStyle = 'rgba(94,24,16,.7)';
    g.strokeText(text, 0, -h * 0.06);
    g.fillStyle = '#FFF6E2';
    g.fillText(text, 0, -h * 0.06);
    g.restore();
  }

  private drawPendant(p: HoverPlace, c: Cut): void {
    const g = this.g;
    const e = easeOut(Math.min(1, this.t / 0.25));
    // biểu tượng sáng nhẹ
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.2 * e;
    this.blit(c.icon.sprite, c.icon, 1);
    g.restore();
    const ib = c.icon.box ?? c.icon;
    const R = 0.19 * p.r;
    const bob = Math.sin((this.t * Math.PI * 2) / 1.6) * 7;
    const cx = ib.x + ib.w / 2;
    const cy = Math.max(ib.y - R * 2.9, p.y - 1.5 * p.r + R * 2.4) + bob - (1 - e) * 20;
    // bóng in xuống đầu biểu tượng
    g.globalAlpha = e;
    g.fillStyle = 'rgba(40,30,20,.2)';
    g.beginPath();
    g.ellipse(cx, ib.y + R * 0.5, R * (1.1 - bob / 40), R * 0.3, 0, 0, Math.PI * 2);
    g.fill();
    // dây son + nút
    g.strokeStyle = '#B23A2C';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(cx, cy - R * 2.2);
    g.lineTo(cx, cy - R);
    g.stroke();
    g.fillStyle = '#D4A64A';
    g.beginPath();
    g.arc(cx, cy - R * 1.15, R * 0.16, 0, Math.PI * 2);
    g.fill();
    // đĩa ngọc có lỗ giữa, viền vàng, vân khắc
    const jade = g.createRadialGradient(cx - R * 0.35, cy - R * 0.35, R * 0.1, cx, cy, R);
    jade.addColorStop(0, '#BFE6D2');
    jade.addColorStop(0.55, '#5E9C83');
    jade.addColorStop(1, '#2B5446');
    const disc = new Path2D();
    disc.arc(cx, cy, R, 0, Math.PI * 2);
    disc.arc(cx, cy, R * 0.32, 0, Math.PI * 2, true);
    g.save();
    g.shadowColor = 'rgba(40,30,20,.35)';
    g.shadowBlur = 6 * this.k;
    g.shadowOffsetY = 3 * this.k;
    g.fillStyle = jade;
    g.fill(disc, 'evenodd');
    g.restore();
    g.strokeStyle = '#D4A64A';
    g.lineWidth = 2.5;
    g.stroke(disc);
    g.strokeStyle = 'rgba(230,250,240,.55)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(cx, cy, R * 0.66, 0, Math.PI * 2);
    g.stroke();
    // tua son đung đưa
    const sway = Math.sin((this.t * Math.PI * 2) / 1.6 + 0.8) * 0.12;
    g.save();
    g.translate(cx, cy + R);
    g.rotate(sway);
    g.fillStyle = '#B23A2C';
    g.beginPath();
    g.arc(0, R * 0.25, R * 0.18, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(-R * 0.12, R * 0.38);
    g.lineTo(R * 0.12, R * 0.38);
    g.lineTo(R * 0.3, R * 1.4);
    g.lineTo(-R * 0.3, R * 1.4);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(120,24,18,.8)';
    g.lineWidth = 1.2;
    for (const x of [-0.15, 0, 0.15]) {
      g.beginPath();
      g.moveTo(x * R * 0.6, R * 0.45);
      g.lineTo(x * R * 1.6, R * 1.38);
      g.stroke();
    }
    g.restore();
    g.globalAlpha = 1;
  }
}
