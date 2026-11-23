/**
 * Thẻ kết quả ván trò từ vựng (R-TRO-4/7) — **tạm**: dựng bằng thẻ kết quả bài Đàn cầm có sẵn (`.dc-result` — danCamHud.css),
 * không vẽ mới; chờ phiếu P1 `docs/phieu_thiet_ke/2026-11-24-tro-cung-ngoc-ket-qua.md`. DOM bằng `createElement`.
 */
import '../danCamHud.css';
import { ICON_AGAIN, ICON_LIST, strokeIcon } from '../trucLamIcons';
import { coinIcon } from '../wallet';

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
  /** từ sai: chữ · pinyin · nghĩa ngắn */
  sai: readonly { han: string; pinyin: string; nghia: string }[];
  /** dòng thưởng: số Văn tiền (0 = không có sao mới), `du` = đủ trần, `null` = không lưu (bản cũ) */
  thuong: { amount: number; du: boolean } | null;
  coManSau: boolean;
}

export interface KetQuaNut {
  manSau(): void;
  choiLai(): void;
  chonMan(): void;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};

/** Dựng thẻ (gắn vào [layer]); trả hàm gỡ. */
export function moTheKetQua(layer: HTMLElement, k: KetQuaThe, on: KetQuaNut): () => void {
  const dim = el('div', 'dc-dim');
  const sec = el('section', 'dc-result');
  sec.setAttribute('aria-label', 'Kết quả ván');
  const badge = el('span', 'dc-badge');
  const img = el('img');
  img.src = k.anh;
  img.alt = '';
  badge.append(img);
  const name = el('span', 'dc-badge-name', `${k.ten} · Màn ${k.man}`);
  const head = el('div', 'dc-res-head');
  const sao = el('span', 'tro-sao');
  for (let i = 0; i < 3; i++) sao.append(el('span', i < k.sao ? '' : 'tat', '★'));
  head.append(k.thua ? el('span', 'dc-rank', k.thuaChu) : sao, el('span', 'dc-pct', `${k.dung} / ${k.tong}`));
  const reward = el('div', 'dc-reward');
  if (k.thuong && k.thuong.amount > 0) reward.append(coinIcon(20), `+${k.thuong.amount} Văn tiền`);
  else if (k.thuong?.du) {
    reward.classList.add('off');
    reward.append('Hôm nay trò chơi đã đủ thưởng');
  }
  const sai = el('div', 'tro-sai');
  if (k.sai.length) {
    sai.append('Từ sai: ');
    k.sai.forEach((s, i) => {
      if (i) sai.append(' · ');
      sai.append(el('span', 'han', s.han), ` ${s.pinyin} — ${s.nghia}`);
    });
  }
  const btns = el('div', 'dc-btns');
  const nut = (icon: Element | null, text: string, act: () => void, cls: string): HTMLButtonElement => {
    const b = el('button', cls);
    b.type = 'button';
    if (icon) b.append(icon);
    b.append(text);
    b.addEventListener('click', act);
    return b;
  };
  if (!k.thua && k.coManSau) btns.append(nut(null, 'Màn sau', () => on.manSau(), 'dc-again'), nut(strokeIcon(18, ICON_AGAIN, 2.2), 'Chơi lại', () => on.choiLai(), 'dc-other'));
  else btns.append(nut(strokeIcon(18, ICON_AGAIN, 2.2), 'Chơi lại', () => on.choiLai(), 'dc-again'));
  btns.append(nut(strokeIcon(16, ICON_LIST, 2.2), 'Chọn màn', () => on.chonMan(), 'dc-other'));
  sec.append(badge, name, head, reward, ...(k.sai.length ? [sai] : []), btns);
  layer.append(dim, sec);
  return () => {
    dim.remove();
    sec.remove();
  };
}
