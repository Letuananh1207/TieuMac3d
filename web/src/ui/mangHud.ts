/**
 * HUD Hái măng sau mưa (R-MANG-1…5) — thiết kế 2026-11-16.13 (`HaiMang-*`, `BanMang-*`, `TrucLam-nut-trang-thai`):
 * nút nổi "Hái" neo trên măng gần nhất (măng to viền vàng + nhãn "Măng to"; máy tính phím E), nhãn bay "+1 Măng", chip lứa
 * măng dưới bản đồ nhỏ, bảng bán cho Măng bà bà
 * (dòng Măng / Măng to + "Bán", "Bán hết · +n", bán xong giữ bảng mở với "Đã bán"). Không biết tới luật — nơi ghép
 * (`web/src/haiMang.ts`) đưa dữ liệu. DOM dựng bằng createElement.
 */
import * as THREE from 'three';
import './mangHud.css';
import { keyCap, trucLamFace } from './trucLamFaces';
import { datGoiY } from './goiY';
import { datNutNoi } from './nutNoi';
import { ganPhim } from './phimNho';
import { ICON_CROSS, shootIcon, strokeIcon } from './trucLamIcons';
import { coinIcon } from './wallet';

export interface MangPickView {
  x: number;
  y: number;
  z: number;
  big: boolean;
}

export interface MangSellRow {
  kind: 'mang' | 'mang-to';
  name: string;
  n: number;
  price: number;
  sold: boolean;
}

export interface MangSellView {
  rows: MangSellRow[];
  /** tổng nếu bán hết phần còn lại; 0 = đã bán hết */
  all: number;
}

const T = {
  pick: 'Hái',
  big: 'Măng to',
  sellTitle: 'Bán măng cho Măng bà bà',
  sellSub: 'Không giới hạn · măng không hỏng trong túi',
  sell: 'Bán',
  sold: 'Đã bán',
  soldAll: 'Đã bán hết',
  sellAll: (n: number) => `Bán hết · +${n}`,
  price: (n: number) => `${n} / cái`,
  close: 'Đóng',
} as const;

/** Nhãn bay lên 40 px trong 0,9 s rồi mờ. */
const FLY_MS = 900;

function node<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

export class MangHud {
  private readonly btn = node('div');
  private readonly btnTag = node('span', 'mh-tag', T.big);
  /** huy hiệu đĩa giấy của nút nổi chung (`nutNoi.ts`) — hình búp măng màu */
  private readonly btnDisc = node('span', 'nn-huy mau');
  private readonly chip = node('div');
  private readonly sellRoot = node('div');
  private readonly v = new THREE.Vector3();
  private target: MangPickView | null = null;
  private bigShown: boolean | null = null;
  private sellKey = '';

  constructor(
    private readonly on: { pick(): void; sell(kind: 'mang' | 'mang-to' | null): void; closeSell(): void },
  ) {
    this.btn.id = 'mangPick';
    this.btn.className = 'nn';
    this.btn.hidden = true;
    const b = node('button', 'nn-btn');
    b.type = 'button';
    b.setAttribute('aria-label', 'Hái măng');
    this.btnDisc.setAttribute('aria-hidden', 'true');
    b.append(this.btnDisc, T.pick);
    ganPhim(b, 'hanhDong'); // ô phím E trong thân nút (R-DIEU-9/10, 2026-12-06.5)
    b.addEventListener('click', () => this.on.pick());
    this.btn.append(this.btnTag, b, node('span', 'nn-tip'));
    this.chip.id = 'mangChip';
    this.chip.hidden = true;
    this.chip.setAttribute('role', 'status');
    this.sellRoot.id = 'mangSell';
    this.sellRoot.hidden = true;
    document.body.append(this.chip, this.btn, this.sellRoot);
  }

  /** Măng gần nhất trong tầm (`null` = ẩn nút "Hái"). */
  setPick(p: MangPickView | null): void {
    this.target = p;
    this.btn.hidden = !p;
    datGoiY('mang', p ? 'mang' : null); // máy tính: hàng ô phím đáy "E Hái măng gần nhất" (V-201)
    if (p && p.big !== this.bigShown) {
      this.bigShown = p.big;
      this.btn.classList.toggle('big', p.big);
      this.btnDisc.replaceChildren(shootIcon(28, p.big));
    }
  }

  /** Mỗi khung: đặt nút trên măng theo camera; điểm ra sau camera thì giấu. */
  follow(camera: THREE.Camera): void {
    const p = this.target;
    if (!p || this.btn.hidden) return;
    const pt = this.screen(p, camera);
    this.btn.style.visibility = pt ? 'visible' : 'hidden';
    if (!pt) return;
    datNutNoi(this.btn, pt.x, Math.min(window.innerHeight - 110, Math.max(120, pt.y)));
  }

  /** Chip lứa măng (`null` = ẩn). */
  setChip(text: string | null): void {
    this.chip.hidden = text === null;
    if (text === null || this.chip.textContent === text) return;
    this.chip.replaceChildren(shootIcon(20), text);
  }

  /** Nhãn bay "+1 Măng" từ chỗ măng. */
  fly(text: string, big: boolean, at: { x: number; y: number; z: number }, camera: THREE.Camera): void {
    const pt = this.screen(at, camera) ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const f = node('div', big ? 'mh-fly big' : 'mh-fly');
    f.setAttribute('role', 'status');
    f.append(shootIcon(22, big), text);
    f.style.left = `${pt.x}px`;
    f.style.top = `${pt.y}px`;
    document.body.append(f);
    window.setTimeout(() => f.remove(), FLY_MS + 50);
  }

  /** Bảng bán cho Măng bà bà (`null` = đóng). */
  sell(v: MangSellView | null): void {
    const key = v ? JSON.stringify(v) : '';
    if (key === this.sellKey) return;
    this.sellKey = key;
    this.sellRoot.hidden = !v;
    if (!v) {
      this.sellRoot.replaceChildren();
      return;
    }
    const sec = node('section', 'mh-sell');
    sec.setAttribute('aria-label', T.sellTitle);
    const head = node('div', 'mh-s-head');
    const name = node('div', 'mh-s-name');
    name.append(node('span', 'mh-s-title', T.sellTitle), node('span', 'mh-s-sub', T.sellSub));
    const shut = node('button', 'mh-s-close');
    shut.type = 'button';
    shut.setAttribute('aria-label', T.close);
    shut.append(strokeIcon(18, ICON_CROSS, 2.4), keyCap('Esc'));
    shut.addEventListener('click', () => this.on.closeSell());
    head.append(trucLamFace('truc-ong', 40, 'tl-face'), name, shut);
    const ul = node('ul', 'mh-rows');
    for (const r of v.rows) {
      const li = node('li', r.sold ? 'sold' : '');
      const pic = node('span', 'mh-pic');
      pic.append(shootIcon(34, r.kind === 'mang-to'));
      const mid = node('span', 'mh-mid');
      const price = node('span', 'mh-price');
      price.append(coinIcon(14), T.price(r.price));
      mid.append(node('span', 'mh-row-n', `${r.name} × ${r.n}`), price);
      li.append(pic, mid);
      if (r.sold) li.append(node('span', 'mh-sold', T.sold));
      else {
        const b = node('button', 'mh-one', T.sell);
        b.type = 'button';
        b.addEventListener('click', () => this.on.sell(r.kind));
        li.append(b);
      }
      ul.append(li);
    }
    const all = node('button', v.all > 0 ? 'mh-all' : 'mh-all done');
    all.type = 'button';
    if (v.all > 0) {
      all.append(T.sellAll(v.all), coinIcon(18), keyCap('Enter'));
      all.addEventListener('click', () => this.on.sell(null));
    } else {
      all.disabled = true;
      all.textContent = T.soldAll;
    }
    sec.append(node('span', 'mh-grip'), head, ul, node('div', 'mh-gap'), all);
    this.sellRoot.replaceChildren(node('div', 'mh-dim'), sec);
  }

  private screen(p: { x: number; y: number; z: number }, camera: THREE.Camera): { x: number; y: number } | null {
    this.v.set(p.x, p.y, p.z).project(camera);
    if (this.v.z > 1) return null;
    return { x: ((this.v.x + 1) / 2) * window.innerWidth, y: ((1 - this.v.y) / 2) * window.innerHeight };
  }
}
