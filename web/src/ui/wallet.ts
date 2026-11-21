/**
 * Hiệu ứng nhận / tiêu Văn tiền 文錢 trên HUD (R-TIEN-1, R-TIEN-5) — V-169: **bỏ ô số dư góc trên phải** (số dư xem ở thẻ
 * nhân vật, cửa hàng, thùng thức ăn…). Còn lại: chữ nổi "+n" / "−n" + nhãn lý do **giữa trên màn**, xu bay tới điểm giữa
 * trên màn, xếp hàng, chỉ chạy khi không bận. DOM gốc #wallet trong index.html; phần trong dựng bằng createElement.
 * Số liệu do Flutter trả (`getProgress`, `earnGame`) — ở đây không tính tiền.
 */
import { balanceChange, coinsToFly, deltaText } from '../zones/wallet';
import { el } from './dom';
import './wallet.css';

const SVG = 'http://www.w3.org/2000/svg';

/** Đồng xu lỗ vuông (thiết kế "Đồng xu"): vành + vòng trong + lỗ vuông, không khắc chữ (R-HUD-4). */
export function coinIcon(size: number): SVGSVGElement {
  const s = document.createElementNS(SVG, 'svg');
  s.setAttribute('viewBox', '0 0 100 100');
  s.setAttribute('width', String(size));
  s.setAttribute('height', String(size));
  s.setAttribute('aria-hidden', 'true');
  s.classList.add('coin');
  const add = (tag: string, attrs: Record<string, string>): void => {
    const e = document.createElementNS(SVG, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    s.append(e);
  };
  add('circle', { cx: '50', cy: '50', r: '48', class: 'rim' });
  add('circle', { cx: '50', cy: '50', r: '44', class: 'face' });
  add('circle', { cx: '50', cy: '50', r: '38', fill: 'none', stroke: '#b88f3a', 'stroke-width': '2' });
  add('rect', { x: '38', y: '38', width: '24', height: '24', fill: '#8a6a2a' });
  add('rect', { x: '41', y: '41', width: '18', height: '18', fill: '#f4f0e6' });
  return s;
}

function node<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

/** Một khoản thưởng cần chạy hiệu ứng trên HUD. */
export interface WalletFx {
  /** số cộng (> 0), 0 = đủ trần (chỉ nhãn), < 0 = khoản trừ (không xu bay) */
  amount: number;
  /** nhãn lý do ("+8 · Thắng Đấu chữ" / "Hôm nay trò chơi đã đủ thưởng") */
  label: string;
  /** điểm màn xu bật ra (hỏi lúc chạy — vd. chỗ bàn khi vừa rời bàn); `null` → không bay */
  from?: () => { x: number; y: number } | null;
}

const DELTA_MS = 1500;
const FLIGHT_MS = 600;
const COIN_GAP_MS = 60;
const LABEL_MS = 1500; // giữ 1,2 s + mờ 0,3 s

const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

export class WalletHud {
  private readonly root = el('wallet');
  private readonly delta = node('span', 'wl-delta');
  private readonly label = node('div', 'wl-label');
  /** số đang hiện; `null` = chưa biết (không có Flutter → ví ẩn) */
  private shown: number | null = null;
  /** số dư thật mới nhất */
  private balance: number | null = null;
  private busy = false;
  private readonly queue: WalletFx[] = [];
  private playing = false;
  private readonly reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor() {
    this.delta.hidden = true;
    this.label.hidden = true;
    this.label.setAttribute('role', 'status');
    this.root.append(this.delta, this.label);
    this.root.hidden = true;
  }

  /** Số dư + thưởng trò hôm nay từ `getProgress` (`null` = không có Flutter → ví ẩn). Giảm → "−n" (về từ Tạp hoá). */
  sync(balance: number | null, _gameToday: number): void {
    this.balance = balance;
    if (balance === null || this.playing || this.queue.length) return; // đang chạy hiệu ứng: số cuối chốt sau
    const change = balanceChange(this.shown, balance);
    if (this.shown === null || change.kind === 'same') this.setNumber(balance);
    // tăng: màn Flutter đã chạy "+n" (R-TIEN-5) → chỉ đổi số; giảm: vừa mua ở Tạp hoá → viền son + "−n", đếm xuống
    else if (change.kind === 'up') this.setNumber(balance);
    else this.bump('down', deltaText(change), balance);
    this.render();
  }

  /** Xếp hàng một khoản thưởng (trò ở bàn chơi — R-TIEN-3); [balance] = số dư sau khoản đó. Chạy khi ví hiện lại. */
  push(fx: WalletFx, balance: number, _gameToday: number): void {
    this.balance = balance;
    this.queue.push(fx);
    void this.run();
  }

  /** Mỗi khung: ví ẩn khi bận (bài, thẻ học, màn ôn, bản đồ, thoại, bàn chơi, màn Flutter, màn tải — R-TIEN-1). */
  update(busy: boolean): void {
    if (busy === this.busy) return;
    this.busy = busy;
    this.render();
    void this.run();
  }

  private render(): void {
    this.root.hidden = this.busy || this.shown === null;
  }

  private setNumber(n: number): void {
    this.shown = n;
  }

  /** Viên "+n" / "−n" (jade / son) 1,5 s; số theo dõi chuyển tới [to]. */
  private bump(kind: 'up' | 'down', text: string, to: number): void {
    this.delta.className = `wl-delta ${kind}`;
    this.delta.textContent = text;
    this.delta.hidden = false;
    this.setNumber(to);
    window.setTimeout(() => {
      if (this.delta.textContent === text) this.delta.hidden = true;
    }, DELTA_MS);
  }

  /** Chạy hàng hiệu ứng khi không bận; ẩn giữa chừng → khoản còn lại chờ lần hiện sau. */
  private async run(): Promise<void> {
    if (this.playing || this.busy || this.shown === null) return;
    this.playing = true;
    try {
      while (this.queue.length && !this.busy) {
        const fx = this.queue.shift();
        if (fx) await this.play(fx);
      }
    } finally {
      this.playing = false;
    }
    if (!this.queue.length && this.balance !== null && this.balance !== this.shown) this.setNumber(this.balance);
  }

  /** Một khoản: xu bay lên giữa trên màn → "+n" + nhãn lý do; đủ trần → chỉ nhãn mờ (R-TIEN-5). */
  private async play(fx: WalletFx): Promise<void> {
    const capped = fx.amount === 0;
    // khoản trừ ngoài Tạp hoá ("−5 · Cho Tiểu Líu Lo" — R-TIEN-5, R-TIEN-8): không xu bay, viền son + "−n" + nhãn
    if (fx.amount < 0) this.bump('down', deltaText({ kind: 'down', amount: -fx.amount }), (this.shown ?? 0) + fx.amount);
    else if (!capped) {
      const from = this.reduce ? null : (fx.from?.() ?? null);
      if (from) await this.fly(from, coinsToFly(fx.amount));
      this.bump('up', deltaText({ kind: 'up', amount: fx.amount }), (this.shown ?? 0) + fx.amount);
    }
    this.label.className = capped ? 'wl-label capped' : 'wl-label';
    this.label.replaceChildren(...(capped ? [] : [coinIcon(20)]), fx.label);
    this.label.hidden = false;
    this.label.classList.remove('fade');
    void this.label.offsetWidth; // chạy lại hoạt ảnh mờ
    this.label.classList.add('fade');
    await wait(LABEL_MS);
    this.label.hidden = true;
  }

  /** [n] xu bay cong từ [from] tới giữa trên màn 0,6 s, cách nhau 0,06 s, xoay. */
  private async fly(from: { x: number; y: number }, n: number): Promise<void> {
    if (typeof document.body.animate !== 'function') return;
    const r = this.root.getBoundingClientRect();
    const to = { x: r.left + r.width / 2, y: r.top + 12 }; // chỗ chữ "+n" nổi giữa trên màn (V-169)
    const ctrl = { x: from.x + (to.x - from.x) * 0.2, y: Math.min(from.y, to.y) - 80 };
    const frames: Keyframe[] = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const x = (1 - t) * (1 - t) * from.x + 2 * (1 - t) * t * ctrl.x + t * t * to.x;
      const y = (1 - t) * (1 - t) * from.y + 2 * (1 - t) * t * ctrl.y + t * t * to.y;
      frames.push({ transform: `translate(${x - 15}px, ${y - 15}px) rotate(${t * 360}deg) scale(${1 - t * 0.15})`, opacity: t > 0.9 ? 0.6 : 1 });
    }
    const flights = Array.from({ length: n }, (_, j) => {
      const c = coinIcon(30);
      c.classList.add('wl-fly');
      document.body.append(c);
      const a = c.animate(frames, { duration: FLIGHT_MS, delay: j * COIN_GAP_MS, easing: 'ease-in', fill: 'both' });
      return a.finished
        .catch(() => undefined)
        .then(() => c.remove());
    });
    await Promise.all(flights);
  }
}
