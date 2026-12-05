/**
 * Ghép **vuốt ve** con vật nông trại (V-196 — R-NONG-19): chạm một con (thẻ con hiện — `vatNuoiThe.ts`) → con đứng chờ, nhân vật đi
 * tới cạnh (con trong rào → đứng ngoài rào chỗ gần con nhất), cúi người → con nhảy vui + tim bay (`scene/timBay.ts`) + chữ nổi
 * "{Tên} vui quá!" (1 lần / con / giờ; vuốt lại → tim nhỏ, "… đang vui"). Phím E khi đứng ≤ 1,5 m (không nút công trình nào gần);
 * máy tính đứng gần → thẻ con kèm ô phím E. Chỉ hiệu ứng — không lưu. `nongTrai.ts` tạo và gọi.
 */
import * as THREE from 'three';
import type { PlayerController } from './player/controller';
import type { AnimalKind, Farm3D, Rect } from './scene/nongTrai';
import type { AnimalPick, VatNuoiThe } from './vatNuoiThe';
import type { NongState } from './zones/nong';
import { settleNong } from './zones/nongNo';
import { animalName } from './zones/thungThucAn';
import { nearestAnimal, PET_GAP, petBig, petStand, petText } from './zones/vuotVe';

const KINDS: readonly AnimalKind[] = ['ga', 'vit', 'ngong', 'tho', 'bo'];
/** Con đứng chờ tối đa (giây) trong lúc người đi tới. */
const WAIT_S = 6;
/** Kẹt rào giữa đường mà còn trong tầm này (m) → vẫn vuốt (với qua rào). */
const REACH = 2.2;

export interface VuotVeDeps {
  farm: Farm3D;
  the: VatNuoiThe;
  player: PlayerController;
  state(): NongState;
  /** chữ nổi trên đầu con */
  float(text: string, at: THREE.Vector3): void;
}

export class VuotVe {
  /** lần "vui" gần nhất từng con (ms) — chỉ trong phiên (không lưu) */
  private readonly last = new Map<string, number>();
  private auto: AnimalPick | null = null;
  private readonly at = new THREE.Vector3();

  constructor(private readonly d: VuotVeDeps) {}

  /** Chỗ đứng vuốt: con trong sân gà / chuồng bò → ngoài rào, cạnh gần người nhất; ngoài bãi → cách con 0,65 m về phía người. */
  private standFor(a: { x: number; z: number }): { x: number; z: number } {
    const f = this.d.farm;
    const p = this.d.player.position;
    const inRect = (r: Rect): boolean => a.x > r.x0 && a.x < r.x1 && a.z > r.z0 && a.z < r.z1;
    const r = f.coop && inRect(f.coop.rect) ? f.coop.rect : f.pen && inRect(f.pen.rect) ? f.pen.rect : null;
    if (!r) return petStand(a, p);
    const o = 0.45;
    const sides = [
      { x: r.x0 - o, z: a.z },
      { x: r.x1 + o, z: a.z },
      { x: a.x, z: r.z0 - o },
      { x: a.x, z: r.z1 + o },
    ];
    return sides.reduce((b, s) => (Math.hypot(s.x - p.x, s.z - p.z) < Math.hypot(b.x - p.x, b.z - p.z) ? s : b));
  }

  /** Đi tới con [p] rồi vuốt (chạm con / phím E). */
  go(p: AnimalPick): void {
    const a = this.d.farm.animals()[p.k][p.i];
    if (!a) return;
    const pl = this.d.player;
    const st = this.standFor(a);
    this.d.farm.hold(p.k, p.i, WAIT_S, st.x, st.z);
    const pet = (): void => this.pet(p);
    const close = Math.hypot(pl.position.x - a.x, pl.position.z - a.z) <= PET_GAP + 0.4;
    const stuck = (): void => {
      if (Math.hypot(pl.position.x - a.x, pl.position.z - a.z) <= REACH) pet();
    };
    if (close || !pl.walkTo(st.x, st.z, a.x, a.z, pet, stuck)) pet();
  }

  private pet(p: AnimalPick): void {
    const a = this.d.farm.animals()[p.k][p.i];
    if (!a) return;
    this.d.player.bow();
    const now = Date.now();
    const key = `${p.k}:${p.i}`;
    const big = petBig(this.last.get(key), now);
    if (big) this.last.set(key, now);
    this.d.farm.pet(p.k, p.i, big);
    const name = animalName(settleNong(this.d.state(), now), p.k, p.i);
    this.d.float(petText(name, big), this.at.set(a.x, this.d.farm.baseY(p.k, p.i) + 1.1, a.z));
  }

  private nearest(): AnimalPick | null {
    const p = this.d.player.position;
    return nearestAnimal(this.d.farm.animals(), KINDS, { x: p.x, z: p.z });
  }

  /** Phím E (không nút công trình nào gần): vuốt con gần nhất; không có → `false`. */
  use(): boolean {
    const n = this.nearest();
    if (!n) return false;
    this.go(n);
    return true;
  }

  /** Mỗi khung: máy tính đứng gần một con → thẻ con kèm ô phím E (R-NONG-19); [blocked] = HUD ẩn / bảng mở / có nút công trình. */
  update(blocked: boolean): void {
    const desk = document.body.classList.contains('ban-may');
    const n = !blocked && desk ? this.nearest() : null;
    const shown = this.d.the.shown;
    if (n) {
      if (!shown || shown === this.auto || (shown.k === n.k && shown.i === n.i)) {
        this.d.the.showAt(n.k, n.i, true);
        this.auto = this.d.the.shown;
      }
    } else if (this.auto && shown === this.auto) {
      this.d.the.hide();
      this.auto = null;
    }
  }
}
