import type { Speaker } from '../chat/chatMessage';

/** Một đoạn chữ Hán liền nhau. */
const HAN_RUN = /\p{Script=Han}+/gu;

/** Tạo phần tử kèm class (DOM bằng createElement — không innerHTML). */
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

/** Ghi câu vào `el`; chữ Hán trong câu bọc `<span lang="zh" class="han">` (Noto Serif SC 700 — thiết kế 2026-11-14.9). */
export function fillChatText(el: HTMLElement, text: string): void {
  el.replaceChildren();
  let last = 0;
  for (const m of text.matchAll(HAN_RUN)) {
    const i = m.index ?? 0;
    if (i > last) el.append(text.slice(last, i));
    const han = h('span', 'han', m[0]);
    han.lang = 'zh';
    el.append(han);
    last = i + m[0].length;
  }
  if (last < text.length) el.append(text.slice(last));
}

/**
 * Khung co theo chữ (V-328): chữ trong [chu] xuống dòng → đặt bề rộng [box] = dòng dài nhất + đệm + viền (CSS chỉ cho khung rộng
 * hết `max-width` khi xuống dòng). Một dòng → để rộng tự nhiên. Tính theo tỉ lệ thật để không lệch khi khung đang phóng (nảy).
 */
export function coTheoChu(box: HTMLElement, chu: HTMLElement): void {
  box.style.width = '';
  const r = document.createRange();
  r.selectNodeContents(chu);
  const rects = [...r.getClientRects()];
  const tops = new Set(rects.map((q) => Math.round(q.top)));
  if (tops.size < 2 || !box.offsetWidth) return;
  const ti = box.getBoundingClientRect().width / box.offsetWidth || 1;
  let l = Infinity;
  let p = -Infinity;
  for (const q of rects) {
    l = Math.min(l, q.left);
    p = Math.max(p, q.right);
  }
  const bs = getComputedStyle(box);
  let them = parseFloat(bs.paddingLeft) + parseFloat(bs.paddingRight) + parseFloat(bs.borderLeftWidth) + parseFloat(bs.borderRightWidth);
  if (chu !== box) {
    const cs = getComputedStyle(chu);
    them += parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
  }
  box.style.width = `${Math.ceil((p - l) / ti + them + 1)}px`;
}

/** Tên người nói: mình → "Ta" (chuỗi `chatSelf`); NPC → tên tiếng Việt (tên nhân vật không kèm chữ Hán — người dùng 2026-11-14). */
export function speakerName(s: Speaker): HTMLElement {
  const b = h('b', s.kind === 'other' ? '' : 'jade', s.kind === 'player' ? 'Ta' : s.name);
  if (s.han) {
    const han = h('span', 'han', s.han);
    han.lang = 'zh';
    b.append(' ', han);
  }
  return b;
}
