/**
 * HUD trò chơi Kỳ Văn Uyển (R-GIAO-1, R-CO-3) — thiết kế 2026-11-13.27 (`Co-doc-*`, `Co-ngang`, `Co-ket-qua`).
 * Ngồi chơi: "Rời bàn", tỉ số, viên lượt, thẻ kết quả ván. Vẽ lại khi `GameView` đổi. DOM gốc #game trong index.html; phần trong dựng bằng createElement.
 */
import { portraitOf } from './dialogBox';
import { el } from './dom';
import { hinhImg } from './hinh';
import type { GameNpc, GameResult, GameView, GomokuView } from './gameView';

const SVG = 'http://www.w3.org/2000/svg';

function node<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

/** Biểu tượng nét (24 × 24) từ các path. */
function icon(size: number, paths: string[], stroke = 2.2): SVGSVGElement {
  const s = document.createElementNS(SVG, 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('width', String(size));
  s.setAttribute('height', String(size));
  s.setAttribute('fill', 'none');
  s.setAttribute('stroke', 'currentColor');
  s.setAttribute('stroke-width', String(stroke));
  s.setAttribute('stroke-linecap', 'round');
  s.setAttribute('stroke-linejoin', 'round');
  s.setAttribute('aria-hidden', 'true');
  for (const d of paths) {
    const p = document.createElementNS(SVG, 'path');
    p.setAttribute('d', d);
    s.append(p);
  }
  return s;
}
const AGAIN = ['M4 12a8 8 0 1 0 2.4-5.7', 'M4 4v4h4'];

/** Chân dung tròn; không có ảnh (người chơi) → ô tròn trơn. */
function avatar(npc: string | null, size: number, cls = 'gh-ava'): HTMLElement {
  const url = npc ? portraitOf(npc) : undefined;
  if (!url) {
    const ph = node('span', `${cls} ph`);
    ph.style.width = ph.style.height = `${size}px`;
    return ph;
  }
  const img = node('img', cls);
  img.src = url;
  img.alt = '';
  img.width = img.height = size;
  return img;
}

/** Quân cờ nhỏ (đen / trắng) trong viên tỉ số, viên lượt. */
function stone(white: boolean): HTMLElement {
  const s = node('span', white ? 'gh-stone white' : 'gh-stone');
  s.setAttribute('aria-hidden', 'true');
  return s;
}

/** Ba chấm nhấp nháy "đang nghĩ". */
function dots(): HTMLElement {
  const d = node('span', 'gh-dots');
  d.setAttribute('aria-hidden', 'true');
  d.append(node('span'), node('span'), node('span'));
  return d;
}

/** "Mặc Ông đang nghĩ…" + chân dung. */
function thinking(npc: GameNpc): HTMLElement {
  const w = node('span', 'gh-think');
  w.append(avatar(npc.id, 32), node('span', '', `${npc.name} đang nghĩ`), dots());
  return w;
}

export class GameHud {
  private readonly root = el('game');
  private key = '';

  constructor(private readonly on: { leave(): void; newRound(): void }) {}

  /** Vẽ theo [v]; `null` = ẩn (không ngồi chơi). */
  render(v: GameView | null): void {
    document.body.classList.toggle('at-table', v !== null);
    const key = v ? JSON.stringify(v) : '';
    if (key === this.key) return;
    this.key = key;
    this.root.hidden = !v;
    if (!v) {
      this.root.replaceChildren();
      return;
    }
    this.root.className = 'gh-co';
    const parts: HTMLElement[] = [this.leaveButton(), ...this.gomoku(v)];
    if (v.result) parts.push(this.resultCard(v.npc, v.result));
    this.root.replaceChildren(...parts);
  }

  private leaveButton(): HTMLElement {
    const b = node('button', 'gh-pill gh-leave');
    b.type = 'button';
    b.append(hinhImg('ra-san', 28), 'Rời bàn'); // hình minh hoạ (2026-11-16.3)
    b.addEventListener('click', () => this.on.leave());
    return b;
  }

  private gomoku(v: GomokuView): HTMLElement[] {
    const score = node('div', 'gh-pill gh-score');
    score.setAttribute('aria-label', `Tỉ số phiên: đạo hữu ${v.you}, ${v.npc.name} ${v.npcWins}`);
    const colon = node('span', 'colon', ':');
    score.append(stone(false), node('span', '', 'Đạo hữu'), node('span', 'num', String(v.you)), colon, node('span', 'num', String(v.npcWins)), node('span', '', v.npc.name), stone(true));

    const parts: HTMLElement[] = [score];
    if (v.turn !== 'het') {
      const turn = node('div', 'gh-pill gh-turn');
      turn.setAttribute('role', 'status');
      if (v.turn === 'you') {
        const hint = node('span', 'hint');
        hint.append('· ', stone(false), node('span', 'hint-text', ' chạm giao điểm để đặt'));
        turn.append(node('span', 'gh-dot'), node('span', '', 'Lượt đạo hữu'), hint);
      } else {
        turn.classList.add('npc');
        turn.append(thinking(v.npc));
      }
      parts.push(turn);
    }
    return parts;
  }

  private resultCard(npc: GameNpc, r: GameResult): HTMLElement {
    const c = node('section', 'gh-result');
    c.setAttribute('aria-label', 'Kết quả ván');
    const tag = node('div', 'tag', npc.han ? `${npc.name} ${npc.han}` : npc.name);
    const head = node('div', 'head');
    const word = r.outcome === 'thang' ? 'Thắng' : r.outcome === 'thua' ? 'Thua' : 'Hoà';
    head.append(node('span', `out ${r.outcome}`, word), node('span', 'sc', `Tỉ số ${r.you} : ${r.npc}`));
    const line = node('div', 'line', `"${r.line}"`);
    const row = node('div', 'row');
    const again = node('button', 'again');
    again.type = 'button';
    again.append(icon(18, AGAIN, 2.4), 'Ván mới');
    again.addEventListener('click', () => this.on.newRound());
    const leave = node('button', 'leave');
    leave.type = 'button';
    leave.append(hinhImg('ra-san', 28), 'Rời bàn');
    leave.addEventListener('click', () => this.on.leave());
    row.append(again, leave);
    c.append(avatar(npc.id, 56, 'big'), tag, head);
    if (r.reward) {
      // dòng nhỏ "+3 Quân cờ" — điểm của trò đã ghi (R-DIEM-7); biểu tượng đơn vị chờ thiết kế (phiếu 2026-11-24-doi-qua-diem-tro)
      const coins = node('div', r.reward.off ? 'coins off' : 'coins');
      coins.append(r.reward.text);
      c.append(coins);
    }
    c.append(line, row);
    return c;
  }
}
