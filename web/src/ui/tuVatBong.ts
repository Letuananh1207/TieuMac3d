/**
 * Bong bóng loa + pinyin to trên vật gần và chấm loa mờ cho vật xa (R-VAT-2 — thiết kế 2026-11-21.3 `huong-a.png`). Lớp DOM phủ
 * cảnh, không chặn chạm (trừ chính bong bóng); mỗi khung đặt theo camera. Chọn vật nào hiện do `zones/tuVatView.ts`.
 * DOM dựng bằng createElement / textContent.
 */
import './tuVat.css';
import * as THREE from 'three';
import type { VatPick } from '../zones/tuVatView';
import { tuTheoMa } from '../zones/tuVung/tu';
import { h } from './chatText';
import { STROKE, svgIcon } from './decorIcons';
import { ICON_LOA } from './tuVatIcons';

const MAX_BONG = 3;
const MAX_CHAM = 4;
/**
 * Mũi bong bóng không cao hơn bấy nhiêu từ mép trên — vật cao vượt màn (L-?1): bong bóng (~62 px) còn trọn trong màn; màn
 * dọc thì dưới dải bản đồ nhỏ / ví (~170 px) — phần chiều cao màn.
 */
const TOP_MIN = 72;
const TOP_MIN_FRAC = 0.3;
const LOA = { ...STROKE, 'stroke-width': '2' };

export class TuVatBong {
  private readonly layer = h('div');
  private readonly bongs: { el: HTMLButtonElement; py: HTMLElement; han: HTMLElement; pick: VatPick | null }[] = [];
  private readonly chams: HTMLElement[] = [];
  private readonly v = new THREE.Vector3();
  private cam: THREE.Camera | null = null;

  constructor(onPick: (p: VatPick) => void) {
    this.layer.id = 'tuVatLayer';
    for (let i = 0; i < MAX_BONG; i++) {
      const el = h('button', 'tv-bong');
      el.type = 'button';
      el.hidden = true;
      const py = h('b');
      const han = h('span', 'han');
      han.lang = 'zh';
      const chu = h('span', 'tv-chu');
      chu.append(py, han);
      el.append(svgIcon(ICON_LOA, 24, undefined, LOA), chu);
      const slot = { el, py, han, pick: null as VatPick | null };
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (slot.pick) onPick(slot.pick);
      });
      el.addEventListener('pointerdown', (e) => e.stopPropagation()); // không thành chạm cảnh / joystick
      this.bongs.push(slot);
      this.layer.append(el);
    }
    for (let i = 0; i < MAX_CHAM; i++) {
      const c = h('span', 'tv-cham');
      c.hidden = true;
      c.append(svgIcon(ICON_LOA, 15, undefined, LOA));
      this.chams.push(c);
      this.layer.append(c);
    }
    document.body.append(this.layer);
  }

  /** Mỗi khung: [show] = false (bận) → ẩn hết; còn lại đặt bong bóng / chấm theo camera. [tim] = từ còn trong lượt nghe rồi tìm. */
  update(show: boolean, bubbles: readonly VatPick[], dots: readonly VatPick[], camera: THREE.Camera, tim: ReadonlySet<string>): void {
    this.layer.hidden = !show;
    if (!show) return;
    this.cam = camera;
    this.bongs.forEach((b, i) => {
      const p = bubbles[i];
      b.pick = p ?? null;
      if (!p || !this.place(b.el, p)) {
        b.el.hidden = true;
        return;
      }
      b.el.hidden = false;
      const t = tuTheoMa(p.word);
      if (b.py.textContent !== t?.pinyin) {
        b.py.textContent = t?.pinyin ?? '';
        b.han.textContent = t?.han ?? '';
        b.el.setAttribute('aria-label', `Nghe ${t?.pinyin ?? ''}`);
      }
      b.el.classList.toggle('tim', tim.has(p.word));
    });
    this.chams.forEach((c, i) => {
      const p = dots[i];
      c.hidden = !p || !this.place(c, p);
    });
  }

  /**
   * Đặt phần tử vào chỗ chiếu đỉnh vật (neo `spot`, L-?1); ra sau camera → `false`. Vật cao (lầu, nhà) đỉnh vượt mép trên màn →
   * mũi bong bóng ghim ở `TOP_MIN` / `TOP_MIN_FRAC`, vẫn trên cột thẳng của vật (thân vật kéo lên khỏi màn) — không bay mất.
   */
  private place(el: HTMLElement, p: VatPick): boolean {
    this.v.set(p.spot.x, p.spot.y, p.spot.z).project(this.cam as THREE.Camera);
    if (this.v.z > 1) return false;
    el.style.left = `${((this.v.x + 1) / 2) * window.innerWidth}px`;
    const minTop = window.innerHeight > window.innerWidth ? TOP_MIN_FRAC * window.innerHeight : TOP_MIN;
    el.style.top = `${Math.max(minTop, ((1 - this.v.y) / 2) * window.innerHeight)}px`;
    return true;
  }
}
