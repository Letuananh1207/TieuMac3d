import * as THREE from 'three';
import type { Dialog } from '../zones/dialogs';
import { el } from './dom';

// chân dung NPC: design/models/anh/<mã>-chan-dung.png (Vite chép vào bản build, chạy offline)
const portraits = import.meta.glob('../../../design/models/anh/*-chan-dung.png', { eager: true, query: '?url', import: 'default' });
export function portraitOf(npc: string): string | undefined {
  const hit = Object.entries(portraits).find(([p]) => p.endsWith(`/${npc}-chan-dung.png`));
  return hit?.[1] as string | undefined;
}

/** Nút "Nói chuyện" bám trên đầu NPC (R-NPC-2) — kiểu nút học nổi, kèm bảng tên. */
export class TalkButton {
  private readonly root = el('talk');
  private readonly name = el('talkName');
  private readonly han = el('talkHan');
  private readonly v = new THREE.Vector3();
  private dialog: Dialog | null = null;

  constructor(onTalk: (d: Dialog) => void) {
    el('talkBtn').addEventListener('click', () => {
      if (this.dialog) onTalk(this.dialog);
    });
  }

  /** NPC trong tầm nói chuyện (null = không có / đang bận → ẩn). */
  set(d: Dialog | null): void {
    if (d && d !== this.dialog) {
      this.name.textContent = d.name;
      this.han.textContent = d.han ?? '';
    }
    this.dialog = d;
    this.root.hidden = !d;
  }

  /** Mỗi khung: đặt nút trên đầu NPC (`anchor`, toạ độ cảnh) theo camera; điểm ra sau camera thì giấu. */
  follow(anchor: THREE.Vector3 | undefined, camera: THREE.Camera): void {
    if (this.root.hidden || !anchor) return;
    this.v.copy(anchor).project(camera);
    this.root.style.visibility = this.v.z > 1 ? 'hidden' : 'visible';
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.root.style.left = `${Math.min(w - 90, Math.max(90, ((this.v.x + 1) / 2) * w))}px`;
    this.root.style.top = `${Math.min(h - 120, Math.max(130, ((1 - this.v.y) / 2) * h))}px`;
  }
}
