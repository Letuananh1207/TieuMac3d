/**
 * Thẻ kết quả ván trò từ vựng (R-TRO-4/7/14) — **tạm**: dựng bằng thẻ kết quả bài Đàn cầm có sẵn (`.dc-result` — danCamHud.css),
 * không vẽ mới; chờ phiếu P1 `docs/phieu_thiet_ke/2026-11-24-tro-cung-ngoc-ket-qua.md` (mục "Bổ sung V-263"). Luồng kết thúc
 * V-263: lớp tối hiện dần, thẻ phóng 95 → 100 %, "Hoàn thành!", sao bật lần lượt, pháo giấy (thắng); ô "Đáp án câu vừa rồi"
 * (thua); danh sách từ của ván, chạm từ → nghe âm (R-AM-5). Hoạt ảnh bằng CSS (`tro.css`, tắt khi giảm chuyển động).
 * DOM bằng `createElement`.
 */
import '../danCamHud.css';
import { phatTu } from '../amTu';
import { ICON_AGAIN, ICON_LIST, strokeIcon } from '../trucLamIcons';
import { coinIcon } from '../wallet';
import type { Tu } from '../../zones/tuVung/tu';
import { KET_THUC, phaoGiay } from './troHieuUng';

/** Một dòng từ: chữ · pinyin · nghĩa ngắn; [sai] = trả lời sai trong ván; [tu] có âm → loa, chạm nghe. */
export interface TuDong {
  han: string;
  pinyin: string;
  nghia: string;
  sai: boolean;
  tu: Pick<Tu, 'id' | 'am' | 'amCau'> | null;
}

export interface KetQuaThe {
  ten: string;
  man: number;
  anh: string;
  sao: number;
  thua: boolean;
  /** chữ khi thua ("Hết mồi câu", "Hết ngọc hộ mệnh") */
  thuaChu: string;
  dung: number;
  tong: number;
  /** từ của ván (thắng: mọi từ; thua: tới câu thua) */
  tu: readonly TuDong[];
  /** thua: đáp án câu đang hỏi lúc thua */
  dapAn: { han: string; pinyin: string; nghia: string } | null;
  /** dòng thưởng: số Văn tiền (0 = không có sao mới), `du` = đủ trần, `null` = không lưu (bản cũ) */
  thuong: { amount: number; du: boolean } | null;
  coManSau: boolean;
}

export interface KetQuaNut {
  manSau(): void;
  choiLai(): void;
  chonMan(): void;
  /** tiếng bấm nút */
  tap(): void;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};

/** 5 màu pháo giấy — bộ màu có sẵn (style.css). */
const MAU_PHAO = ['var(--gold)', 'var(--jade)', 'var(--lacquer)', 'var(--notice-trail)', 'var(--book-indigo-light)'];

function veLoa(): SVGSVGElement {
  const NS = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('width', '16');
  s.setAttribute('height', '16');
  s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', 'M4 9h4l5-4v14l-5-4H4z M16 9a4 4 0 0 1 0 6 M18.5 6.5a7.5 7.5 0 0 1 0 11');
  p.setAttribute('fill', 'none');
  p.setAttribute('stroke', 'currentColor');
  p.setAttribute('stroke-width', '2');
  p.setAttribute('stroke-linecap', 'round');
  p.setAttribute('stroke-linejoin', 'round');
  s.append(p);
  return s;
}

/** Danh sách từ của ván (cuộn được). */
function dsTu(ds: readonly TuDong[]): HTMLElement {
  const box = el('div', 'tro-tu');
  box.append(el('div', 'tro-nhan', 'Từ trong ván'));
  const ul = el('ul');
  for (const d of ds) {
    const li = el('li');
    const coAm = !!d.tu?.am;
    const b = el('button', d.sai ? 'sai' : '');
    b.type = 'button';
    b.disabled = !coAm;
    b.append(el('span', 'han', d.han), el('span', 'py', d.pinyin), el('span', 'ng', d.nghia));
    if (d.sai) b.append(el('span', 'dau-sai', 'sai'));
    if (coAm) {
      b.append(veLoa());
      b.title = `Nghe ${d.pinyin}`;
      b.addEventListener('click', () => d.tu && phatTu(d.tu));
    }
    li.append(b);
    ul.append(li);
  }
  box.append(ul);
  return box;
}

/** Dựng thẻ (gắn vào [layer]) với hoạt ảnh mở (giảm chuyển động → CSS tắt hoạt ảnh, ẩn pháo giấy); trả hàm gỡ. */
export function moTheKetQua(layer: HTMLElement, k: KetQuaThe, on: KetQuaNut, rand: () => number = Math.random): () => void {
  const dim = el('div', 'dc-dim tro-hien');
  const sec = el('section', 'dc-result tro-the tro-hien');
  sec.setAttribute('aria-label', 'Kết quả ván');
  sec.setAttribute('aria-live', 'polite');
  const badge = el('span', 'dc-badge');
  const img = el('img');
  img.src = k.anh;
  img.alt = '';
  badge.append(img);
  const name = el('span', 'dc-badge-name', `${k.ten} · Màn ${k.man}`);
  const head = el('div', 'dc-res-head');
  const sao = el('span', 'tro-sao');
  sao.setAttribute('aria-label', `${k.sao} sao`);
  for (let i = 0; i < 3; i++) {
    const s = el('span', i < k.sao ? 'bat' : 'tat', '★');
    if (i < k.sao) s.style.animationDelay = `${KET_THUC.saoMs[i]}ms`;
    sao.append(s);
  }
  head.append(k.thua ? el('span', 'dc-rank', k.thuaChu) : sao, el('span', 'dc-pct', `${k.dung} / ${k.tong}`));
  const reward = el('div', 'dc-reward');
  if (k.thuong && k.thuong.amount > 0) reward.append(coinIcon(20), `+${k.thuong.amount} Văn tiền`);
  else if (k.thuong?.du) {
    reward.classList.add('off');
    reward.append('Hôm nay trò chơi đã đủ thưởng');
  }
  const btns = el('div', 'dc-btns');
  const nut = (icon: Element | null, text: string, act: () => void, cls: string): HTMLButtonElement => {
    const b = el('button', cls);
    b.type = 'button';
    if (icon) b.append(icon);
    b.append(text);
    b.addEventListener('click', () => {
      on.tap();
      act();
    });
    return b;
  };
  if (!k.thua && k.coManSau) btns.append(nut(null, 'Màn sau', () => on.manSau(), 'dc-again'), nut(strokeIcon(18, ICON_AGAIN, 2.2), 'Chơi lại', () => on.choiLai(), 'dc-other'));
  else btns.append(nut(strokeIcon(18, ICON_AGAIN, 2.2), 'Chơi lại', () => on.choiLai(), 'dc-again'));
  btns.append(nut(strokeIcon(16, ICON_LIST, 2.2), 'Chọn màn', () => on.chonMan(), 'dc-other'));
  const parts: HTMLElement[] = [badge, name];
  if (!k.thua) parts.push(el('div', 'tro-tieu', 'Hoàn thành!'));
  parts.push(head);
  if (reward.childNodes.length) parts.push(reward);
  if (k.thua && k.dapAn) {
    const dap = el('div', 'tro-dap');
    dap.append(el('div', 'tro-nhan', 'Đáp án câu vừa rồi'), el('div', 'han', k.dapAn.han), el('div', 'py', `${k.dapAn.pinyin} · ${k.dapAn.nghia}`));
    parts.push(dap);
  }
  if (k.tu.length) parts.push(dsTu(k.tu));
  parts.push(btns);
  sec.append(...parts);
  layer.append(dim, sec);
  let phao: HTMLElement | null = null;
  if (!k.thua) {
    phao = el('div', 'tro-phao');
    phao.setAttribute('aria-hidden', 'true');
    for (const m of phaoGiay(26, rand)) {
      const i = el('i');
      i.style.setProperty('--x', `${m.x}%`);
      i.style.setProperty('--w', `${m.w}px`);
      i.style.setProperty('--h', `${m.h}px`);
      i.style.setProperty('--c', MAU_PHAO[m.mau]);
      i.style.setProperty('--d', `${m.dai}ms`);
      i.style.setProperty('--dl', `${m.tre}ms`);
      i.style.setProperty('--r', `${m.xoay}deg`);
      i.style.setProperty('--dx', `${m.dx}px`);
      phao.append(i);
    }
    layer.append(phao);
  }
  return () => {
    dim.remove();
    sec.remove();
    phao?.remove();
  };
}
