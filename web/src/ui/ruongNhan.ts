/**
 * Nhãn thửa ruộng khi vòng đóng, đứng < 1,6 m (thiết kế 2026-12-06.7, artboard `Ruong-nhan-*`, `Ruong-chin-dau-ngang`): kính .9, bo
 * 12, đệm 6 12 — dòng 1 "Thửa ruộng · Lúa" 13/800, dòng 2 thời gian / "giữ nước được (n/2)" / "Chín rồi — chạm thửa để gặt" 12/600
 * `slate-muted`. Neo trên mặt thửa, bám camera mỗi khung. Chữ ở `zones/ruongVong.ts` `riceLabel`. DOM bằng createElement.
 */
import * as THREE from 'three';
import { h } from './chatText';

export class RuongNhan {
  private readonly el = h('div');
  private readonly title = h('b');
  private readonly line = h('span');
  private readonly at = new THREE.Vector3();
  private readonly v = new THREE.Vector3();

  constructor() {
    this.el.id = 'riceLabel';
    this.el.hidden = true;
    this.el.setAttribute('role', 'status');
    this.el.append(this.title, this.line);
    document.body.append(this.el);
  }

  /** Nhãn [text] neo ở [anchor] (toạ độ cảnh); `null` = ẩn. */
  set(text: { title: string; line: string } | null, anchor: THREE.Vector3 | null): void {
    this.el.hidden = !text || !anchor;
    if (!text || !anchor) return;
    this.at.copy(anchor);
    if (this.title.textContent !== text.title) this.title.textContent = text.title;
    if (this.line.textContent !== text.line) this.line.textContent = text.line;
  }

  /** Mỗi khung: bám điểm neo; ra sau camera → giấu. */
  follow(camera: THREE.Camera): void {
    if (this.el.hidden) return;
    const p = this.v.copy(this.at).project(camera);
    this.el.style.visibility = p.z > 1 ? 'hidden' : 'visible';
    const w = window.innerWidth;
    const hh = window.innerHeight;
    this.el.style.left = `${Math.min(w - 110, Math.max(110, ((p.x + 1) / 2) * w))}px`;
    this.el.style.top = `${Math.min(hh - 140, Math.max(110, ((1 - p.y) / 2) * hh))}px`;
  }
}
