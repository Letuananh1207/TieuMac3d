import * as THREE from 'three';
import { BUBBLE_FADE_S, BUBBLE_KEEP_OLD, bubbleLook, bubbleVisible, type Bubble, type BubbleStyle } from '../chat/bubbleTimer';
import type { Speaker } from '../chat/chatMessage';
import { fillChatText, h } from './chatText';
import './bongKieu.css';

/** Người nói đang có trong cảnh: điểm neo (toạ độ cảnh) + khoảng hở trên điểm neo (px, vd. chừa nhãn tên). */
export interface BubbleAnchor {
  speaker: Speaker;
  at: THREE.Vector3;
  liftPx: number;
}

interface Slot {
  wrap: HTMLDivElement;
  box: HTMLDivElement;
  stem: HTMLDivElement;
  text: string;
  until: number;
  /** kiểu thử (V-328): tin cũ còn hạn, chồng phía trên tin mới */
  olds: { el: HTMLDivElement; until: number }[];
}

/** Khoảng hở giữa hai bong bóng chồng nhau (thiết kế 2026-11-14.9). */
const GAP = 6;

/**
 * Bong bóng thoại trên đầu (R-CHAT-2) — thiết kế 2026-11-14.9 "Trò chuyện kênh chung".
 * Neo theo đầu như nút học nổi; ba kiểu: mình (viền ngọc), người khác (kính), NPC (giấy viền vàng).
 * Hai bong bóng chồng nhau → bong bóng cũ hơn đẩy lên, nối xuống điểm neo bằng vạch + chấm.
 */
export class ChatBubbles {
  private readonly root = h('div');
  private readonly slots = new Map<string, Slot>();
  private readonly v = new THREE.Vector3();
  private readonly camPos = new THREE.Vector3();

  /** `style` ≠ 0: kiểu thử V-328 (`?bong=`) — nảy bằng CSS, giữ tin cũ chồng trên, chừa thêm khoảng trên nhãn tên. */
  constructor(parent: HTMLElement, private readonly style: BubbleStyle = 0) {
    this.root.id = 'chatBubbles';
    parent.append(this.root);
  }

  /** Mỗi khung. `bubbles` = bong bóng còn sống; `anchors` theo mã người nói; `hidden` = đang bận (bài học, thoại…). */
  update(bubbles: readonly Bubble[], anchors: ReadonlyMap<string, BubbleAnchor>, camera: THREE.Camera, now: number, hidden: boolean): void {
    const shown = new Set<string>();
    const placed: { x: number; y: number; w: number; hgt: number; id: string; until: number }[] = [];
    if (!hidden) {
      camera.getWorldPosition(this.camPos);
      for (const b of bubbles) {
        const a = anchors.get(b.speakerId);
        if (!a) continue;
        this.v.copy(a.at).project(camera);
        if (!bubbleVisible(a.at.distanceTo(this.camPos), this.v.z < 1)) continue;
        const slot = this.slot(b, a.speaker, now);
        const look = bubbleLook(b, now);
        slot.wrap.style.opacity = String(look.opacity);
        if (!this.style) slot.box.style.transform = `scale(${look.scale})`;
        const x = ((this.v.x + 1) / 2) * window.innerWidth;
        const y = ((1 - this.v.y) / 2) * window.innerHeight - a.liftPx - (this.style ? 8 : 0);
        // đo hộp chữ + tin cũ chồng trên (không tính vạch nối — vạch dài theo khung trước); +6 = đuôi
        const w = Math.max(slot.box.offsetWidth, ...slot.olds.map((o) => o.el.offsetWidth));
        placed.push({ x, y, w, hgt: slot.box.offsetTop + slot.box.offsetHeight + 6, id: b.speakerId, until: b.until });
        shown.add(b.speakerId);
      }
    }
    // mới trước: bong bóng mới giữ chỗ neo, cũ hơn bị đẩy lên khi chồng
    placed.sort((p, q) => q.until - p.until);
    const done: { l: number; r: number; t: number; b: number }[] = [];
    for (const p of placed) {
      const slot = this.slots.get(p.id)!;
      let bottom = p.y;
      const l = p.x - p.w / 2;
      const r = p.x + p.w / 2;
      for (let moved = true; moved; ) {
        moved = false;
        for (const d of done) {
          if (l < d.r && r > d.l && bottom - p.hgt < d.b && bottom > d.t) {
            bottom = d.t - GAP;
            moved = true;
          }
        }
      }
      done.push({ l, r, t: bottom - p.hgt, b: bottom });
      const lift = p.y - bottom;
      slot.wrap.classList.toggle('lifted', lift > 0);
      slot.stem.style.height = `${lift}px`;
      slot.wrap.style.left = `${p.x}px`;
      slot.wrap.style.top = `${p.y}px`;
    }
    for (const [id, slot] of this.slots) {
      if (shown.has(id)) continue;
      slot.wrap.remove();
      this.slots.delete(id);
    }
  }

  /** Đỉnh bong bóng đang hiện của người nói [id] (px màn); không có → `null` (dấu nhiệm vụ đẩy lên trên — R-NHIEM-9). */
  dinh(id: string): number | null {
    const s = this.slots.get(id);
    return s ? (s.olds[0]?.el ?? s.box).getBoundingClientRect().top : null;
  }

  private slot(b: Bubble, speaker: Speaker, now: number): Slot {
    let s = this.slots.get(b.speakerId);
    if (!s) {
      const wrap = h('div', `cb cb-${speaker.kind}`);
      wrap.setAttribute('role', 'status');
      wrap.setAttribute('aria-label', `${speaker.kind === 'player' ? 'Ta' : speaker.name} nói`);
      const box = h('div', 'cb-box');
      const tail = h('div', 'cb-tail');
      tail.setAttribute('aria-hidden', 'true');
      const stem = h('div', 'cb-stem');
      stem.setAttribute('aria-hidden', 'true');
      wrap.append(box, tail, stem);
      this.root.append(wrap);
      s = { wrap, box, stem, text: '', until: 0, olds: [] };
      this.slots.set(b.speakerId, s);
    }
    if (s.text !== b.text || s.until !== b.until) {
      if (this.style && s.text && s.until > now) this.keepOld(s);
      s.text = b.text;
      s.until = b.until;
      fillChatText(s.box, b.text);
      if (this.style) {
        // nảy lại mỗi tin mới (CSS .nay)
        s.box.classList.remove('nay');
        void s.box.offsetWidth;
        s.box.classList.add('nay');
      }
    }
    for (const o of s.olds) o.el.style.opacity = String(Math.min(1, Math.max(0, (o.until - now) / BUBBLE_FADE_S)));
    s.olds = s.olds.filter((o) => (o.until > now ? true : (o.el.remove(), false)));
    return s;
  }

  /** Kiểu thử: tin đang hiện lùi lên trên thành tin cũ (nhỏ, mờ dần theo hạn của nó). */
  private keepOld(s: Slot): void {
    const el = h('div', 'cb-box cb-cu');
    fillChatText(el, s.text);
    s.wrap.insertBefore(el, s.box);
    s.olds.push({ el, until: s.until });
    while (s.olds.length > BUBBLE_KEEP_OLD) s.olds.shift()!.el.remove();
  }
}
