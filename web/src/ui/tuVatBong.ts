/**
 * Bong bóng từ trên vật gần (R-VAT-2 — thiết kế 2026-11-21.3 `huong-a.png`, sửa theo người dùng 2026-11-21 L-?1): **chữ Hán to
 * chủ đạo + pinyin nhỏ dưới**, không icon loa ("người dùng khó hiểu") — bong bóng mới hiện thì nảy nhẹ + viền sáng một nhịp để
 * gợi chạm; chạm vẫn phát âm + mở thẻ từ. Vật xa: dấu tròn sách mở (thiết kế 2026-11-21.38; từ đã nhặt nhỏ + mờ). Lớp DOM phủ cảnh, không chặn chạm (trừ chính
 * bong bóng); mỗi khung đặt theo camera. Bản máy tính (R-DIEU-9): bong bóng đang chọn (gần nhất / Tab) viền sáng + ô phím "F". Chọn vật nào hiện do `zones/tuVatView.ts`. DOM dựng bằng createElement / textContent.
 */
import './tuVat.css';
import * as THREE from 'three';
import { DAU_XA_PX, type VatPick } from '../zones/tuVatView';
import { tuTheoMa } from '../zones/tuVung/tu';
import { h } from './chatText';
import { hinhImg } from './hinh';
import { phimNho } from './phimNho';

const MAX_BONG = 3;
const MAX_CHAM = 4;
/**
 * Mũi bong bóng không cao hơn bấy nhiêu từ mép trên — vật cao vượt màn (L-?1): bong bóng (~62 px) còn trọn trong màn; màn
 * dọc thì dưới dải bản đồ nhỏ / ví (~170 px) — phần chiều cao màn.
 */
const TOP_MIN = 72;
const TOP_MIN_FRAC = 0.3;
/** khe ngang giữa hai bong bóng bị đẩy cạnh nhau (px) */
const GAP_X = 6;

interface Bong {
  el: HTMLButtonElement;
  py: HTMLElement;
  han: HTMLElement;
  pick: VatPick | null;
  /** từ đang hiện (đổi → nảy + đo lại cỡ) */
  word: string | null;
  /** cỡ bong bóng (px) — tránh chồng nhau */
  w: number;
  h: number;
}

export class TuVatBong {
  private readonly layer = h('div');
  private readonly bongs: Bong[] = [];
  private readonly chams: HTMLElement[] = [];
  private readonly v = new THREE.Vector3();
  private cam: THREE.Camera | null = null;

  constructor(onPick: (p: VatPick) => void) {
    this.layer.id = 'tuVatLayer';
    for (let i = 0; i < MAX_BONG; i++) {
      const el = h('button', 'tv-bong');
      el.type = 'button';
      el.hidden = true;
      const han = h('b', 'han');
      han.lang = 'zh';
      const py = h('span', 'tv-py');
      const so = phimNho(String(i + 1)); // ô phím số (bản máy tính — R-DIEU-9, V-215): số = thứ tự gần → xa
      el.append(han, py, so);
      const slot = { el, py, han, pick: null as VatPick | null, word: null as string | null, w: 0, h: 0 };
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
      c.append(hinhImg('dau-tu', DAU_XA_PX.moi));
      c.hidden = true;
      this.chams.push(c);
      this.layer.append(c);
    }
    document.body.append(this.layer);
  }

  /**
   * Mỗi khung: [show] = false (bận) → ẩn hết; còn lại đặt bong bóng / chấm theo camera. [tim] = từ còn trong lượt nghe rồi tìm;
   * [so] = hiện ô phím số 1, 2, 3… theo thứ tự [bubbles] (bản máy tính — V-215).
   */
  update(show: boolean, bubbles: readonly VatPick[], dots: readonly { pick: VatPick; da: boolean }[], camera: THREE.Camera, tim: ReadonlySet<string>, so = false): void {
    this.layer.hidden = !show;
    if (!show) return;
    this.cam = camera;
    const taken: { x: number; y: number; w: number; h: number }[] = [];
    const shown: { b: Bong; r: number }[] = [];
    this.bongs.forEach((b, i) => {
      const p = bubbles[i];
      b.pick = p ?? null;
      if (!p || !this.place(b.el, p)) {
        b.el.hidden = true;
        b.word = null;
        return;
      }
      b.el.hidden = false;
      const t = tuTheoMa(p.word);
      if (b.word !== p.word) {
        b.word = p.word;
        b.han.textContent = t?.han ?? '';
        b.py.textContent = t?.pinyin ?? '';
        b.el.setAttribute('aria-label', `Nghe ${t?.han ?? ''} ${t?.pinyin ?? ''}`);
        // mới hiện / đổi từ → nảy nhẹ + viền sáng một nhịp (gợi chạm, thay icon loa)
        b.el.classList.remove('moi');
        void b.el.offsetWidth;
        b.el.classList.add('moi');
        b.w = b.el.offsetWidth;
        b.h = b.el.offsetHeight;
      }
      b.el.classList.toggle('tim', tim.has(p.word));
      b.el.classList.toggle('so', so);
      shown.push({ b, r: p.spot.r });
    });
    // hai vật chiếu trùng chỗ (家 trên mái, 门 trên cửa cùng ghim mép trên) → vật nhỏ giữ chỗ, vật to (nhà) dịch ngang cho khỏi che
    shown.sort((a, c) => a.r - c.r);
    for (const { b } of shown) {
      const x = parseFloat(b.el.style.left);
      const y = parseFloat(b.el.style.top);
      let nx = x;
      for (const r of taken) {
        if (Math.abs(nx - r.x) < (r.w + b.w) / 2 + GAP_X && Math.abs(y - r.y) < (r.h + b.h) / 2) nx = nx >= r.x ? r.x + (r.w + b.w) / 2 + GAP_X : r.x - (r.w + b.w) / 2 - GAP_X;
      }
      if (nx !== x) b.el.style.left = `${nx}px`;
      taken.push({ x: nx, y, w: b.w, h: b.h });
    }
    this.chams.forEach((c, i) => {
      const d = dots[i];
      c.hidden = !d || !this.place(c, d.pick);
      if (d) c.classList.toggle('da', d.da);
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
