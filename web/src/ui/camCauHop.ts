/**
 * Hộp xác nhận cấm câu (R-NONG-16 — V-172, kiểu 摩尔 khoá ao): "Cấm câu để cá lớn?" + dòng phụ, "Huỷ" / "Đồng ý"; Esc / chạm nền = Huỷ.
 * Chữ lấy từ `LOCK_ASK` (`zones/nongHud.ts`). CSS `nong.css`. DOM dựng bằng createElement.
 */
import './nong.css';
import { h } from './chatText';
import { ganPhim } from './phimNho';

export interface LockAskText {
  title: string;
  sub: string;
  yes: string;
  no: string;
}

export class CamCauHop {
  private readonly root = h('div');
  private onYes: (() => void) | null = null;

  constructor(t: LockAskText) {
    this.root.id = 'camCauHop';
    this.root.hidden = true;
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-modal', 'true');
    this.root.setAttribute('aria-label', t.title);
    const card = h('div', 'card');
    const no = h('button', 'no', t.no);
    const yes = h('button', 'yes', t.yes);
    no.type = 'button';
    yes.type = 'button';
    ganPhim(no, 'huy'); // Esc = Huỷ
    no.addEventListener('click', () => this.close());
    yes.addEventListener('click', () => {
      const f = this.onYes;
      this.close();
      f?.();
    });
    const acts = h('div', 'acts');
    acts.append(no, yes);
    card.append(h('b', '', t.title), h('span', '', t.sub), acts);
    this.root.append(card);
    this.root.addEventListener('pointerdown', (e) => {
      if (e.target === this.root) this.close();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) this.close();
    });
    document.body.append(this.root);
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  /** Hỏi; bấm "Đồng ý" → [yes]. */
  open(yes: () => void): void {
    this.onYes = yes;
    this.root.hidden = false;
  }

  close(): void {
    this.root.hidden = true;
    this.onYes = null;
  }
}
