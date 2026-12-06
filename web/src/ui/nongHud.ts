/**
 * Nút nổi nông trại (R-NONG-1…6) — nút nổi giấy kem chung (`nutNoi.ts`, thiết kế 2026-12-06.5; hình vật phẩm trên đĩa giấy): một viên neo trên
 * công trình gần nhất ("Rắc thóc", "Nhặt trứng", "Câu cá · còn 3 / 5", "Giật cần!", "Cho cỏ", "Lấy sữa", "Gieo bầu", "Hái
 * dưa leo"); trạng thái chờ ("Gà đã no · mai có trứng", "Bầu · còn 1 giờ") là trạng thái vô hiệu, không bấm. Máy tính: phím E (nơi
 * ghép gọi `press`). Không biết luật — `nongTrai.ts` đưa dữ liệu. DOM dựng bằng createElement.
 */
import * as THREE from 'three';
import './nong.css';
import type { NongItem } from '../zones/nong';
import type { CropId } from '../zones/vuon';
import { h } from './chatText';
import { itemPicture } from './nongArt';
import { datNutNoi, huyHieu } from './nutNoi';
import { ganPhim } from './phimNho';

export interface FarmButtonView {
  /** chữ chính (đậm) */
  label: string;
  /** chữ phụ trong viên nhỏ (vd. "còn 3 / 5") hoặc sau dấu · ở trạng thái chờ */
  sub?: string;
  /** hình vật phẩm 28 */
  item?: CropId | NongItem;
  /** trạng thái chờ: viên kính, không bấm */
  off?: boolean;
  /** "Giật cần!" — viền vàng */
  hot?: boolean;
  /** nút nhỏ riêng bên phải nút chính (biển "Ao cá": "Cấm câu" / "Mở câu" — R-NONG-16) */
  side?: string;
  /** điểm neo trong cảnh */
  at: THREE.Vector3;
}

export class NongHud {
  private readonly wrap = h('div');
  private readonly btn = h('button', 'nn-btn');
  private readonly side = h('button', 'side');
  private readonly at = new THREE.Vector3();
  private readonly v = new THREE.Vector3();
  private key = '';
  /** ô phím E trên nút chính (dựng lại nội dung nút thì gắn lại) */
  private readonly phim: HTMLElement;

  constructor(onPress: () => void, onSide: () => void = () => {}) {
    this.wrap.id = 'farmBtn';
    this.wrap.className = 'nn';
    this.wrap.hidden = true;
    this.btn.type = 'button';
    this.phim = ganPhim(this.btn, 'hanhDong');
    // pointerdown: "Giật cần!" cần nhạy (như nút Nhảy)
    this.btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!this.wrap.classList.contains('off')) onPress();
    });
    this.side.type = 'button';
    this.side.hidden = true;
    this.side.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      onSide();
    });
    const row = h('div', 'row');
    row.append(this.btn, this.side);
    const tip = h('div', 'nn-tip');
    tip.setAttribute('aria-hidden', 'true');
    this.wrap.append(row, tip);
    document.body.append(this.wrap);
  }

  set(v: FarmButtonView | null): void {
    this.wrap.hidden = !v;
    if (!v) return;
    this.at.copy(v.at);
    const k = `${v.label}|${v.sub}|${v.item}|${v.off}|${v.hot}|${v.side}`;
    if (k === this.key) return;
    this.key = k;
    this.wrap.classList.toggle('off', !!v.off);
    this.wrap.classList.toggle('hot', !!v.hot);
    this.btn.classList.toggle('chi-chu', !v.item);
    const kids: (Node | string)[] = [];
    if (v.item) kids.push(huyHieu(itemPicture(v.item, 28)));
    if (v.off) {
      kids.push(h('b', '', v.label));
      if (v.sub) kids.push(` · ${v.sub}`);
    } else {
      kids.push(v.label);
      if (v.sub) kids.push(h('span', 'sub', v.sub));
    }
    this.btn.replaceChildren(...kids, this.phim);
    this.side.hidden = !v.side;
    this.side.textContent = v.side ?? '';
    this.btn.setAttribute('aria-label', v.sub ? `${v.label}, ${v.sub}` : v.label);
  }

  /** Mỗi khung: viên bám điểm neo; ra sau camera thì giấu. */
  follow(camera: THREE.Camera): void {
    if (this.wrap.hidden) return;
    const p = this.v.copy(this.at).project(camera);
    this.wrap.style.visibility = p.z > 1 ? 'hidden' : 'visible';
    const w = window.innerWidth;
    const hh = window.innerHeight;
    datNutNoi(this.wrap, ((p.x + 1) / 2) * w, Math.min(hh - 140, Math.max(120, ((1 - p.y) / 2) * hh)));
  }
}
