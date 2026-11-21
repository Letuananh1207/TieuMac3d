/**
 * Bảng cách chơi (R-GIAO-2) — lớp phủ HUD web, thiết kế 2026-11-13.35 (`CachChoi-doc-co`, `-ngang`). Một khung cho mọi trò,
 * nội dung từ `zones/gameGuides.ts`. DOM có sẵn trong index.html (#guidePanel); phần thân dựng bằng createElement / textContent.
 */
import { trucLamFace } from './trucLamFaces';
import { boldParts, type GameGuide } from '../zones/gameGuides';
import { portraitOf } from './dialogBox';
import { el } from './dom';
import { ganPhim } from './phimNho';

const SVG = 'http://www.w3.org/2000/svg';
/** Chữ Hán trong một đoạn (mẹo "木 là cái cây") — tô font Hán màu ngọc. */
const HAN = /(\p{Script=Han}+)/u;

function node<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function svg(tag: string, attrs: Record<string, string | number>): SVGElement {
  const e = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e;
}

/** Đoạn chữ có `**đậm**` và chữ Hán → các nút DOM. */
function rich(text: string): Node[] {
  const out: Node[] = [];
  for (const part of boldParts(text)) {
    const pieces = part.text.split(HAN).filter(Boolean);
    const nodes = pieces.map((t): Node => {
      if (!HAN.test(t)) return document.createTextNode(t);
      const s = node('span', 'gp-han-inline', t);
      s.lang = 'zh';
      return s;
    });
    if (part.bold) {
      const b = node('b');
      b.append(...nodes);
      out.push(b);
    } else out.push(...nodes);
  }
  return out;
}

/** Lưới 7 × 7 trên nền gỗ, 5 quân đen liền chéo viền vàng + vạch nối, 4 quân trắng xen. */
function gomokuFigure(): SVGElement {
  const s = svg('svg', { viewBox: '0 0 168 168', role: 'img', 'aria-label': 'Hình minh hoạ: 5 quân đen liền chéo sáng lên, đen thắng' });
  s.append(svg('rect', { x: 0, y: 0, width: 168, height: 168, rx: 6, fill: '#E7D6B4' }));
  let d = '';
  for (let i = 12; i <= 156; i += 24) d += `M${i} 12V156M12 ${i}H156`;
  s.append(svg('path', { d, stroke: 'rgba(36,50,58,.45)', 'stroke-width': 1.2 }));
  s.append(svg('path', { d: 'M36 132L132 36', stroke: '#D4A64A', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0.7 }));
  for (const [x, y] of [[36, 108], [108, 84], [132, 60], [60, 132]]) {
    s.append(svg('circle', { cx: x, cy: y, r: 9.5, fill: '#FFFFFF', stroke: 'rgba(36,50,58,.45)' }));
  }
  for (let k = 0; k < 5; k++) {
    const x = 36 + k * 24;
    const y = 132 - k * 24;
    s.append(svg('circle', { cx: x, cy: y, r: 12.5, fill: 'none', stroke: '#D4A64A', 'stroke-width': 3 }));
    s.append(svg('circle', { cx: x, cy: y, r: 9.5, fill: '#1E2226' }));
  }
  return s;
}

export class GuidePanel {
  private readonly root = el('guidePanel');
  private readonly scroll = el('gpScroll');
  private readonly side = el('gpSide');
  private readonly main = el('gpMain');

  constructor(private readonly onClose: () => void) {
    ganPhim(el('gpClose'), 'dong');
    ganPhim(el('gpCloseTop'), 'dong', 'tp');
    el('gpClose').addEventListener('click', () => this.close());
    el('gpCloseTop').addEventListener('click', () => this.close());
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  /** Mở bảng [g]; [tipName] = tên NPC cho "Mẹo của …". */
  open(g: GameGuide, tipName: string): void {
    el('gpEyebrow').textContent = g.eyebrow;
    el('gpName').textContent = g.name;
    el('gpIntro').textContent = g.intro;
    el('gpIntroRow').textContent = `· ${g.intro}`;
    el('guidePanel').querySelector('.gp-card')?.setAttribute('aria-label', `${g.label} ${g.name}`);

    const side: HTMLElement[] = [];
    const main: HTMLElement[] = [];
    const fig = node('figure', 'gp-fig');
    const cap = node('figcaption');
    cap.append(...rich(g.caption));
    // trò Trúc Lâm (V-66 B4): hình minh hoạ chờ thiết kế (phiếu 2026-11-15-truc-lam-mini-game) — chỉ dòng chú thích
    if (g.figure === 'none') fig.append(cap);
    else fig.append(gomokuFigure(), cap);
    side.push(fig);

    g.sections.forEach((sec, i) => {
      const row = node('div', 'gp-sec');
      const n = node('span', 'n', String(i + 1));
      n.setAttribute('aria-hidden', 'true');
      const c = node('div', 'c');
      const p = node('p');
      p.append(...rich(sec.body));
      c.append(node('h3', '', sec.title), p);
      row.append(n, c);
      main.push(row);
    });

    const tip = node('div', 'gp-tip');
    const portrait = portraitOf(g.tipBy);
    if (portrait) {
      const img = node('img');
      img.src = portrait;
      img.alt = g.tipTitle ? '' : tipName; // có đầu ô mẹo ghi tên rồi → ảnh chỉ trang trí
      tip.append(img);
    } else tip.append(g.tipBy ? trucLamFace(g.tipBy, 44, 'ph') : node('span', 'ph')); // NPC Trúc Lâm chưa có ảnh → chân dung giữ chỗ
    const bub = node('div', 'bub');
    const say = node('div', 'say');
    say.append('"', ...rich(g.tip), '"');
    const by = node('div', 'by');
    by.append(...rich(g.tipTitle ?? `Mẹo của ${tipName}`));
    bub.append(by, say);
    tip.append(bub);
    side.push(tip);

    this.side.replaceChildren(...side);
    this.main.replaceChildren(...main);
    this.root.hidden = false;
    this.scroll.scrollTop = 0;
    this.main.scrollTop = 0;
  }

  /** Đóng (nút "Đóng" / nút quay lại của máy). Không mở thì trả `false`. */
  close(): boolean {
    if (this.root.hidden) return false;
    this.root.hidden = true;
    this.onClose();
    return true;
  }
}
