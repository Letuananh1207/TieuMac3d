/**
 * Chữ nổi vườn (thiết kế 2026-11-16.4 "Chữ nổi" — artboard `VuonMole-chu-noi-doc`; R-VUON-13): 15/800 trắng viền `slate` 2
 * (dấu "+n {cây}" 18), dòng 2 12/700 kem; bay lên 40 px trong 1 s, mờ 0,3 s cuối; nối nhau cách 0,25 s; giảm chuyển động →
 * đứng yên 1 s. Món thu được bay vào Túi đồ: báo nhận món `ui/thongBao.ts` (V-201). Không chặn chạm.
 */
import type { FloatText } from '../zones/vuonHud';
import { h } from './chatText';

const LIFE_MS = 1000;
const GAP_MS = 250;

const reducedMotion = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export class GardenFloat {
  private readonly layer = h('div');
  private nextAt = 0;

  constructor() {
    this.layer.id = 'gardenFloat';
    this.layer.setAttribute('aria-live', 'polite');
    document.body.append(this.layer);
  }

  /** Chữ nổi tại điểm màn [at] (đỉnh luống / nhân vật); nhiều chữ liền nhau → nối nhau cách 0,25 s. */
  show(t: FloatText, at: { x: number; y: number }): void {
    const now = performance.now();
    const wait = Math.max(0, this.nextAt - now);
    this.nextAt = Math.max(now, this.nextAt) + GAP_MS;
    window.setTimeout(() => this.spawn(t, at), wait);
  }

  private spawn(t: FloatText, at: { x: number; y: number }): void {
    const big = /^\+\d/.test(t.text);
    const el = h('div', `gf${big ? ' big' : ''}${reducedMotion() ? ' still' : ''}`);
    el.append(h('b', '', t.text));
    if (t.sub) el.append(h('span', '', t.sub));
    el.style.left = `${Math.round(at.x)}px`;
    el.style.top = `${Math.round(at.y)}px`;
    this.layer.append(el);
    window.setTimeout(() => el.remove(), LIFE_MS + 50);
  }
}
