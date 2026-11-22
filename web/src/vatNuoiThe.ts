/**
 * Thẻ con vật trong cảnh nông trại (R-NONG-15, V-145; V-196: cả vịt · ngỗng · thỏ — R-NONG-17): **chạm (điện thoại) / lướt chuột (máy
 * tính) một con** (≤ 48 px quanh con trên màn) → thẻ nhỏ cùng kiểu thẻ cá (`ui/theCon.ts`) đi theo con: tên, tiến độ tới sản phẩm,
 * No / Đói, "Ăn: …"; đứng gần một con trên máy tính → thẻ kèm ô phím E (vuốt ve — R-NONG-19, `vuotVe.ts`). Chạm chỗ khác / rời chuột /
 * HUD ẩn → thẻ ẩn. Máy tính: chuột rời con → thẻ ở lại [LINGER_MS] (và khi chuột trên thẻ) để kịp bấm hàng nút dắt đi dạo (R-NONG-20 —
 * `datDiDao.ts` gắn bằng [addRow]). File ghép nhỏ — `nongTrai.ts` tạo, đưa trạng thái nông trại (đã tính tới lúc xem trong `animalCard`).
 */
import * as THREE from 'three';
import type { AnimalKind, Farm3D } from './scene/nongTrai';
import { phimNho } from './ui/phimNho';
import { TheCon } from './ui/theCon';
import type { NongState } from './zones/nong';
import { settleNong } from './zones/nongNo';
import { nhanNut } from './zones/phimNut';
import { animalCard } from './zones/thungThucAn';

/** Bán kính chạm / lướt quanh con (px). */
const PICK_PX = 48;
/** Neo thẻ trên lưng con (m trên nền). */
const LIFT: Record<AnimalKind, number> = { ga: 0.75, bo: 1.6, vit: 0.65, ngong: 0.85, tho: 0.55 };
const KINDS: readonly AnimalKind[] = ['ga', 'bo', 'vit', 'ngong', 'tho'];
/** Máy tính: thẻ ở lại sau khi chuột rời con (ms — thiết kế 2026-11-22.14). */
const LINGER_MS = 600;

export type AnimalPick = { k: AnimalKind; i: number };

export class VatNuoiThe {
  private readonly card = new TheCon();
  private readonly key = phimNho(nhanNut('hanhDong'), 'tp');
  private at: AnimalPick | null = null;
  private camera: THREE.Camera | null = null;
  private readonly v = new THREE.Vector3();
  private sig = '';
  private linger = 0;

  constructor(
    private readonly farm: Farm3D,
    private readonly state: () => NongState,
  ) {
    this.card.el.id = 'theVatNuoi';
    this.card.el.classList.add('co-phim');
    document.body.append(this.card.el);
    // máy tính: lướt chuột trên cảnh → thẻ con dưới chuột
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      if (e.target instanceof Node && this.card.el.contains(e.target)) return this.stay(); // chuột trên thẻ (nút) → giữ thẻ
      if (!(e.target instanceof HTMLCanvasElement)) return;
      const p = this.pickAt(e.clientX, e.clientY);
      if (p) {
        this.stay();
        this.show(p);
      } else if (this.at && !this.linger) this.linger = window.setTimeout(() => this.hide(), LINGER_MS);
    });
  }

  private stay(): void {
    clearTimeout(this.linger);
    this.linger = 0;
  }

  /** Thêm một hàng vào đáy thẻ (nút dắt đi dạo — R-NONG-20). */
  addRow(el: HTMLElement): void {
    this.card.el.append(el);
  }

  /** Con gần điểm màn (x, y) nhất trong [PICK_PX]; không có → `null`. */
  pickAt(x: number, y: number): AnimalPick | null {
    const cam = this.camera;
    if (!cam) return null;
    const a = this.farm.animals();
    let best: AnimalPick | null = null;
    let bd = PICK_PX;
    for (const k of KINDS)
      a[k].forEach((p, i) => {
        const s = this.screen(p, this.farm.baseY(k, i) + LIFT[k] * 0.5, cam);
        const d = s ? Math.hypot(s.x - x, s.y - y) : Infinity;
        if (d < bd) [best, bd] = [{ k, i }, d];
      });
    return best;
  }

  private screen(p: { x: number; z: number }, y: number, cam: THREE.Camera): { x: number; y: number } | null {
    this.v.set(p.x, y, p.z).project(cam);
    if (this.v.z > 1 || Math.abs(this.v.x) > 1.1 || Math.abs(this.v.y) > 1.1) return null;
    return { x: ((this.v.x + 1) / 2) * innerWidth, y: ((1 - this.v.y) / 2) * innerHeight };
  }

  /** Chạm màn (x, y): trúng một con → hiện thẻ, trả con đó; trượt → ẩn thẻ, `null`. */
  tap(x: number, y: number): AnimalPick | null {
    const p = this.pickAt(x, y);
    this.show(p);
    return p;
  }

  /** Hiện thẻ con [i] loài [k] ([key] = kèm ô phím E — đứng gần, máy tính); thử trên Console — `__hocXaNong.con('vit', 0)`. */
  showAt(k: AnimalKind, i: number, key = false): void {
    if (this.at?.k !== k || this.at.i !== i) this.show({ k, i });
    if (key) this.card.el.append(this.key); // ô phím: gắn / gỡ (CSS ô phím đè thuộc tính hidden)
    else this.key.remove();
  }

  /** Con đang hiện thẻ. */
  get shown(): AnimalPick | null {
    return this.at;
  }

  hide(): void {
    this.show(null);
  }

  private show(p: AnimalPick | null): void {
    if (!p) this.stay();
    this.at = p;
    this.sig = '';
    this.key.remove();
    if (!p) this.card.el.hidden = true;
  }

  /** Mỗi khung: thẻ đi theo con, chữ theo phút. [hidden] = HUD nông trại ẩn. */
  update(camera: THREE.Camera, now: number, hidden: boolean): void {
    this.camera = camera;
    const p = this.at;
    if (!p) return;
    if (hidden) return this.hide();
    const pos = this.farm.animals()[p.k][p.i];
    const c = pos ? animalCard(settleNong(this.state(), now), p.k, p.i, now) : null;
    const s = pos && c ? this.screen(pos, this.farm.baseY(p.k, p.i) + LIFT[p.k], camera) : null;
    if (!c || !s) {
      this.card.el.hidden = true;
      return;
    }
    const k = JSON.stringify(c);
    if (k !== this.sig) {
      this.sig = k;
      this.card.set(c);
    }
    this.card.el.hidden = false;
    this.card.el.style.left = `${s.x}px`;
    this.card.el.style.top = `${s.y}px`;
  }
}
