/**
 * Thẻ thông tin khi trỏ vào bản đồ (R-BANDO-6, R-BANDO-7): giấy kem viền gỗ như hộp xác nhận Cửa hàng gia viên
 * (`.ch-confirm`, cuaHang.css) — tiêu đề tên khu / nơi, ≤ 4 dòng NPC / nơi, dòng gợi ý son; đặt bên phải con trỏ, sát mép
 * thì lật trái / đẩy xuống. Kèm **nhãn tên viên** bo tròn (trắng hồng, viền đỏ nâu, chữ đỏ đậm) ngay dưới con trỏ (V-241,
 * như bản đồ 摩尔). Không nhận chạm (không chặn thao tác cũ). Dùng chung cho bản đồ lớn và bản đồ truyền tống.
 */
import type { HoverCard } from '../zones/mapHover';
import { cardPosition, pillPosition } from '../zones/mapHover';
import './mapHover.css';

export class MapHoverCard {
  private readonly root = document.createElement('div');
  private readonly title = document.createElement('div');
  private readonly list = document.createElement('ul');
  private readonly hint = document.createElement('div');
  private readonly pill = document.createElement('div');

  constructor() {
    this.root.className = 'bdh-card';
    this.root.hidden = true;
    this.root.setAttribute('role', 'tooltip');
    this.title.className = 'bdh-title';
    this.list.className = 'bdh-list';
    this.hint.className = 'bdh-hint';
    this.root.append(this.title, this.list, this.hint);
    this.pill.className = 'bdh-pill';
    this.pill.hidden = true;
    this.pill.setAttribute('aria-hidden', 'true');
    document.body.append(this.root, this.pill);
  }

  get shown(): boolean {
    return !this.root.hidden;
  }

  /** Hiện thẻ `c` cạnh điểm (x, y) px màn. */
  show(c: HoverCard, x: number, y: number): void {
    this.title.textContent = c.title;
    this.pill.textContent = c.title;
    this.pill.hidden = false;
    this.list.replaceChildren(
      ...c.lines.map((l) => {
        const li = document.createElement('li');
        li.className = `bdh-${l.kind}`;
        li.textContent = l.text;
        return li;
      }),
    );
    this.list.hidden = !c.lines.length;
    this.hint.textContent = c.hint ?? '';
    this.hint.hidden = !c.hint;
    this.root.hidden = false;
    this.move(x, y);
  }

  /** Dời thẻ theo con trỏ (giữ nội dung). */
  move(x: number, y: number): void {
    if (this.root.hidden) return;
    const r = this.root.getBoundingClientRect();
    const p = cardPosition(x, y, r.width, r.height, window.innerWidth, window.innerHeight);
    this.root.style.transform = `translate(${Math.round(p.x)}px,${Math.round(p.y)}px)`;
    const pr = this.pill.getBoundingClientRect();
    const q = pillPosition(x, y, pr.width, pr.height, window.innerWidth, window.innerHeight, p.x < x);
    this.pill.style.transform = `translate(${Math.round(q.x)}px,${Math.round(q.y)}px)`;
  }

  hide(): void {
    this.root.hidden = true;
    this.pill.hidden = true;
  }
}
