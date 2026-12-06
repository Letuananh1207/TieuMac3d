/**
 * Văn tiền 文錢 trên cảnh (R-TIEN-1, R-TIEN-5) — V-201 (thiết kế 2026-11-22.21, người dùng chọn "Văn tiền = một món"): mỗi khoản cộng →
 * **xu to giữa màn** "+n Văn tiền" + dòng lý do, bay vào nút Túi đồ (hệ thông báo chung `ui/thongBao.ts`; khoản liền nhau khi xu chưa bay
 * → cộng dồn); khoản trừ / đủ trần → dòng thông tin (không bay). Khoản xếp hàng, chỉ chạy khi không bận (bàn chơi, thoại, bản đồ, màn
 * Flutter). Bỏ xu nhỏ bay lên đỉnh màn + nhãn viên kính (luồng cũ). Số liệu do Flutter trả (`getProgress`, `earnGame`) — ở đây không tính tiền.
 */
import { lyDoTien } from '../zones/wallet';
import { baoNhan, baoTin, tiengXu } from './thongBao';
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

/** Một khoản tiền cần báo trên cảnh. */
export interface WalletFx {
  /** số cộng (> 0), 0 = đủ trần (chỉ dòng thông tin), < 0 = khoản trừ (dòng thông tin, không bay) */
  amount: number;
  /** nhãn ví ("+8 · Thắng Cờ caro" / "−5 · Cho Tiểu Líu Lo" / "Hôm nay trò chơi đã đủ thưởng") — báo lấy phần lý do */
  label: string;
}

export class WalletHud {
  private busy = false;
  private readonly queue: WalletFx[] = [];

  /** Số dư từ `getProgress` — V-169 / V-201: HUD không còn hiện số dư (xem ở Túi đồ / thẻ nhân vật / cửa hàng). */
  sync(_balance: number | null, _gameToday: number): void {}

  /** Xếp hàng một khoản (trò ở bàn chơi — R-TIEN-3, học bài, bán, cho…); báo khi không bận. */
  push(fx: WalletFx, _balance: number, _gameToday: number): void {
    this.queue.push(fx);
    this.run();
  }

  /** Mỗi khung: bận (bài, thẻ học, bản đồ, thoại, bàn chơi, màn Flutter, màn tải — R-TIEN-1) → giữ khoản, hết bận báo. */
  update(busy: boolean): void {
    if (busy === this.busy) return;
    this.busy = busy;
    this.run();
  }

  private run(): void {
    while (!this.busy && this.queue.length) {
      const fx = this.queue.shift();
      if (fx) baoTien(fx);
    }
  }
}

/** Một khoản: cộng → xu to bay vào Túi đồ; trừ → "−n Văn tiền · {lý do}"; 0 → nhãn (đủ trần / bài đã thưởng). */
export function baoTien(fx: WalletFx): void {
  const lyDo = lyDoTien(fx.label);
  if (fx.amount > 0) baoNhan({ id: 'van-tien', ten: 'Văn tiền', n: fx.amount, tien: true, lyDo, ve: (s) => coinIcon(s) }); // noticeCoin
  else if (fx.amount < 0) {
    tiengXu(); // trừ Văn tiền (mua, cho…) — V-354
    baoTin(`−${-fx.amount} Văn tiền · ${lyDo}`, () => coinIcon(26)); // noticeCoinSpend
  } else baoTin(fx.label);
}
