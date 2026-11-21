/**
 * Thẻ một con (R-NONG-9 cá trong bảng ao, R-NONG-15 gà / bò con trong cảnh — V-145): **một kiểu** kính sương như nhãn luống đang lớn
 * ở vườn — tên, vạch tiến độ ngọc, dòng thời gian, tình trạng (cá), dòng No / Đói (son khi đói), "Ăn: …". Chỉ dựng + điền DOM; chữ
 * do `zones/thungThucAn.ts` (`LifeCard`). CSS `.ao-tip` ở `bangAoCa.css` (dùng chung). DOM dựng bằng createElement / textContent.
 */
import './bangAoCa.css';
import type { LifeCard } from '../zones/thungThucAn';
import { h } from './chatText';

export class TheCon {
  readonly el = h('div', 'ao-tip');
  private readonly name = h('b');
  private readonly fill = h('i');
  private readonly grow = h('span', 'ao-tip-grow');
  private readonly state = h('span', 'ao-tip-state');
  private readonly fed = h('span', 'ao-tip-fed');
  private readonly food = h('span', 'ao-tip-an');

  constructor() {
    const bar = h('div', 'bar');
    bar.append(this.fill);
    this.el.append(this.name, bar, this.grow, this.state, this.fed, this.food);
    this.el.hidden = true;
    this.el.setAttribute('role', 'status');
  }

  /** Điền thẻ; [state] = dòng tình trạng (cá — "Đang lớn" / "Đã lớn — …"), không có / rỗng → ẩn. */
  set(c: LifeCard, state?: string, star = false): void {
    this.name.textContent = star ? `${c.name} ★` : c.name;
    this.fill.style.width = `${Math.round(c.grow * 100)}%`;
    this.grow.textContent = c.growText;
    this.grow.hidden = !c.growText || (c.done && state !== undefined); // đói: dòng No / Đói nói đủ; cá đã lớn: dòng tình trạng nói đủ
    this.state.textContent = state ?? '';
    this.state.hidden = !state;
    this.fed.textContent = c.fed;
    this.fed.classList.toggle('hungry', c.hungry);
    this.food.textContent = c.food;
    this.el.classList.toggle('big', c.done);
  }
}
