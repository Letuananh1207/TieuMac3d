/**
 * Cuộn bảng chọn treo dọc mép trái khi Tĩnh toạ (R-ON-8, V-181 — thiết kế 2026-11-21.40 `design/concept/goc-ngoi/toan-canh.png`):
 * dây + núm treo (ẩn khi màn thấp), trục gỗ son trên và dưới cắt từ chính ảnh mẫu (`tool/cat_cuon_treo.py` → `ui/cuonTreo/*.webp`), giấy ở
 * giữa là canvas `ngoiMat.ts` vẽ bằng `paintCuon` (bố cục `cuonLayoutTreo`). Cỡ tự nhiên = px bố cục; chỗ thấp (màn ngang)
 * thu cả cuộn theo tỉ lệ cho vừa khoảng từ mép trên tới trên thanh công cụ. Chạm giấy → (u, v) cho `onTap`. DOM bằng
 * createElement (quy tắc 6), bám mép trái bằng `env(safe-area-inset-left)`.
 */
import './cuonTreo.css';
import type { CuonLayout } from '../zones/cuonMuc';
import dayTreo from './cuonTreo/day-treo.webp';
import trucTren from './cuonTreo/truc-tren.webp';
import trucDuoi from './cuonTreo/truc-duoi.webp';

/** Ảnh trục / dây rộng 336 px trên giấy mẫu 265 px; giấy bắt đầu cách mép trái ảnh 35 px (`tool/cat_cuon_treo.py`). */
const TRUC_W = 336 / 265;
const GIAY_LEFT = 35 / 265;
/** Chừa dưới cho thanh công cụ đáy (px) và lề trên. */
const BOTTOM = 84;
const TOP = 10;

function img(src: string, cls: string): HTMLImageElement {
  const el = document.createElement('img');
  el.src = src;
  el.className = cls;
  el.alt = '';
  el.draggable = false;
  el.setAttribute('aria-hidden', 'true');
  return el;
}

export class CuonTreo {
  private readonly root = document.createElement('div');

  constructor(paper: HTMLCanvasElement, onTap: (u: number, v: number) => void) {
    const r = this.root;
    r.id = 'cuonTreo';
    r.hidden = true;
    paper.className = 'ct-giay';
    paper.setAttribute('aria-hidden', 'true'); // trợ năng: nút ẩn của CuonA11y
    const parts = [img(dayTreo, 'ct-truc ct-day'), img(trucTren, 'ct-truc ct-tren'), img(trucDuoi, 'ct-truc ct-duoi')];
    for (const p of parts) p.addEventListener('load', () => this.fit()); // đo lại khi ảnh tải xong (cao thật)
    r.append(parts[0], parts[1], paper, parts[2]);
    const stop = (e: Event): void => e.stopPropagation();
    for (const t of ['pointerdown', 'pointerup', 'touchstart', 'wheel']) r.addEventListener(t, stop); // không thành chạm / kéo cảnh
    paper.addEventListener('click', (e) => {
      e.stopPropagation();
      const b = paper.getBoundingClientRect();
      if (b.width > 0 && b.height > 0) onTap((e.clientX - b.left) / b.width, 1 - (e.clientY - b.top) / b.height);
    });
    window.addEventListener('resize', () => this.fit());
    document.body.append(r);
  }

  /** Cỡ giấy theo bố cục (px thiết kế = px CSS khi không thu). */
  setLayout(l: CuonLayout): void {
    const r = this.root.style;
    r.setProperty('--giay-w', `${l.w}px`);
    r.setProperty('--giay-h', `${l.h}px`);
    r.setProperty('--truc-w', `${l.w * TRUC_W}px`);
    r.setProperty('--giay-left', `${l.w * GIAY_LEFT}px`);
    this.fit();
  }

  show(on: boolean): void {
    this.root.hidden = !on;
    if (on) this.fit();
  }

  /** Thu cả cuộn cho vừa chiều cao còn lại (cỡ tự nhiên ≤ 1). */
  private fit(): void {
    if (this.root.hidden) return;
    this.root.style.setProperty('--k', '1');
    const natural = this.root.offsetHeight;
    const room = window.innerHeight - TOP - BOTTOM;
    this.root.style.setProperty('--k', String(natural > 0 ? Math.min(1, room / natural) : 1));
  }
}
