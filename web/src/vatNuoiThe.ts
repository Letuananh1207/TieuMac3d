/**
 * Thẻ con gà / bò con trong cảnh nông trại (R-NONG-15, V-145): **chạm (điện thoại) / lướt chuột (máy tính) một con** (≤ 48 px quanh con
 * trên màn) → thẻ nhỏ cùng kiểu thẻ cá (`ui/theCon.ts`) đi theo con: tên, tiến độ tới trứng / sữa, No / Đói, "Ăn: …". Chạm chỗ khác /
 * rời chuột / HUD ẩn → thẻ ẩn. File ghép nhỏ — `nongTrai.ts` tạo, đưa trạng thái nông trại (đã tính tới lúc xem trong `animalCard`).
 */
import * as THREE from 'three';
import type { Farm3D } from './scene/nongTrai';
import { TheCon } from './ui/theCon';
import type { NongState } from './zones/nong';
import { settleNong } from './zones/nongNo';
import { animalCard } from './zones/thungThucAn';

/** Bán kính chạm / lướt quanh con (px). */
const PICK_PX = 48;
/** Neo thẻ trên lưng con (m trên nền). */
const LIFT = { ga: 0.75, bo: 1.6 } as const;

type Pick = { pen: 'ga' | 'bo'; i: number };

export class VatNuoiThe {
  private readonly card = new TheCon();
  private at: Pick | null = null;
  private camera: THREE.Camera | null = null;
  private readonly v = new THREE.Vector3();
  private key = '';

  constructor(
    private readonly farm: Farm3D,
    private readonly state: () => NongState,
  ) {
    this.card.el.id = 'theVatNuoi';
    document.body.append(this.card.el);
    // máy tính: lướt chuột trên cảnh → thẻ con dưới chuột
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse' && e.target instanceof HTMLCanvasElement) this.show(this.pickAt(e.clientX, e.clientY));
    });
  }

  /** Con gần điểm màn (x, y) nhất trong [PICK_PX]; không có → `null`. */
  private pickAt(x: number, y: number): Pick | null {
    const cam = this.camera;
    if (!cam) return null;
    const a = this.farm.animals();
    let best: Pick | null = null;
    let bd = PICK_PX;
    for (const pen of ['ga', 'bo'] as const)
      a[pen].forEach((p, i) => {
        const s = this.screen(p, a.y + LIFT[pen] * 0.5, cam);
        const d = s ? Math.hypot(s.x - x, s.y - y) : Infinity;
        if (d < bd) [best, bd] = [{ pen, i }, d];
      });
    return best;
  }

  private screen(p: { x: number; z: number }, y: number, cam: THREE.Camera): { x: number; y: number } | null {
    this.v.set(p.x, y, p.z).project(cam);
    if (this.v.z > 1 || Math.abs(this.v.x) > 1.1 || Math.abs(this.v.y) > 1.1) return null;
    return { x: ((this.v.x + 1) / 2) * innerWidth, y: ((1 - this.v.y) / 2) * innerHeight };
  }

  /** Chạm màn (x, y): trúng một con → hiện thẻ, `true`; trượt → ẩn thẻ, `false`. */
  tap(x: number, y: number): boolean {
    const p = this.pickAt(x, y);
    this.show(p);
    return !!p;
  }

  /** Hiện thẻ con [i] của chuồng [pen] (thử trên Console — `__hocXaNong.con('ga', 0)`). */
  showAt(pen: 'ga' | 'bo', i: number): void {
    this.show({ pen, i });
  }

  hide(): void {
    this.show(null);
  }

  private show(p: Pick | null): void {
    this.at = p;
    this.key = '';
    if (!p) this.card.el.hidden = true;
  }

  /** Mỗi khung: thẻ đi theo con, chữ theo phút. [hidden] = HUD nông trại ẩn. */
  update(camera: THREE.Camera, now: number, hidden: boolean): void {
    this.camera = camera;
    const p = this.at;
    if (!p) return;
    if (hidden) return this.hide();
    const a = this.farm.animals();
    const pos = a[p.pen][p.i];
    const c = pos ? animalCard(settleNong(this.state(), now), p.pen, p.i, now) : null;
    const s = pos && c ? this.screen(pos, a.y + LIFT[p.pen], camera) : null;
    if (!c || !s) {
      this.card.el.hidden = true;
      return;
    }
    const k = JSON.stringify(c);
    if (k !== this.key) {
      this.key = k;
      this.card.set(c);
    }
    this.card.el.hidden = false;
    this.card.el.style.left = `${s.x}px`;
    this.card.el.style.top = `${s.y}px`;
  }
}
