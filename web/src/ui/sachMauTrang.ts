/**
 * Dựng bìa + trang hàng của Sách mẫu trang phục (R-TP-1, thiết kế 2026-11-22.28) — chỗ đặt tuyệt đối theo artboard
 * `design/source/SachMau-{bia,trang,trang-cuoi}-{doc,ngang}.dc.html`, `SachMau-trang-may` (số đo ở cỡ gốc khung bảng R-HUD-5; cả sổ co bằng
 * `--k`). Chỉ dựng DOM, không giữ trạng thái — `ui/sachMau.ts` gọi lại mỗi lần vẽ. DOM bằng createElement.
 */
import { buyKeys, buyState, coverHint, itemColumns, saleSets, setCount, shortText, SACH_TEXT, type BookMode } from '../zones/sachMau';
import { outfitItem, type OutfitItem, type OutfitSet, type OutfitState } from '../zones/trangPhuc';
import { formatCoins } from '../zones/wallet';
import { h } from './chatText';
import { phimNho } from './phimNho';
import { monHinh, nguoiMau } from './trangPhucArt';
import { coinIcon } from './wallet';

/** Số dư + đồ đã có để tính nút. */
export interface TrangData {
  outfit: OutfitState;
  balance: number;
  /** bộ hiện trong sách theo giới đang chơi (`setsForGender` — R-TP-1); không có → mọi bộ */
  sets?: readonly OutfitSet[];
}

/** Bấm "Mua" món [item]. */
export type MuaFn = (item: OutfitItem) => void;

/** Đặt chỗ tuyệt đối (px ở cỡ gốc). */
function at<T extends HTMLElement>(e: T, x: number, y: number, w?: number, hh?: number): T {
  e.style.left = `${x}px`;
  e.style.top = `${y}px`;
  if (w !== undefined) e.style.width = `${w}px`;
  if (hh !== undefined) e.style.height = `${hh}px`;
  return e;
}

/** Giá: xu + số. */
function gia(n: number, coin: number): HTMLElement {
  const p = h('div', 'sm-pr');
  p.append(coinIcon(coin), String(n));
  return p;
}

/** Nút của món: Mua (jade, phím số máy tính) · Đã có ✓ · Thiếu n Văn. */
function nutMon(item: OutfitItem, d: TrangData, phim: number | undefined, mua: MuaFn): HTMLButtonElement {
  const st = buyState(item, d.outfit, d.balance);
  const b = h('button', `sm-btn ${st.k === 'buy' ? 'sm-mua' : st.k === 'owned' ? 'sm-co' : 'sm-thieu'}`);
  b.type = 'button';
  if (st.k === 'buy') {
    b.textContent = SACH_TEXT.outfitBuy;
    b.setAttribute('aria-label', `${SACH_TEXT.outfitBuy} ${item.ten} — ${item.gia} Văn`);
    if (phim) b.append(phimNho(String(phim)));
    b.addEventListener('click', () => mua(item));
  } else {
    b.disabled = true;
    b.textContent = st.k === 'owned' ? `✓ ${SACH_TEXT.outfitOwned}` : shortText(st.n);
  }
  return b;
}

function oHinh(item: OutfitItem, size: number, d: TrangData): HTMLElement {
  const s = h('div', buyState(item, d.outfit, d.balance).k === 'short' ? 'sm-slot mo' : 'sm-slot');
  s.style.width = s.style.height = `${size}px`;
  s.append(monHinh(item.id, Math.round(size * 0.74)));
  return s;
}

/** Thẻ món dọc (máy tính / màn dọc): ô hình · tên · giá · nút. */
function theDoc(item: OutfitItem, x: number, y: number, w: number, slot: number, d: TrangData, phim: number | undefined, mua: MuaFn, nho: boolean): HTMLElement {
  const c = at(h('div', 'sm-card'), x, y, w);
  const nm = h('div', 'sm-nm', item.ten);
  if (nho) nm.style.fontSize = '13px';
  c.append(oHinh(item, slot, d), nm, gia(item.gia, 18), nutMon(item, d, phim, mua));
  return c;
}

/** Thẻ món nằm ngang (ngang điện thoại). */
function theNgang(item: OutfitItem, x: number, y: number, d: TrangData, phim: number | undefined, mua: MuaFn): HTMLElement {
  const r = at(h('div', 'sm-row'), x, y);
  const tx = h('div', 'sm-tx');
  tx.append(h('div', 'sm-nm', item.ten), gia(item.gia, 24), nutMon(item, d, phim, mua));
  r.append(oHinh(item, 110, d), tx);
  return r;
}

const monCua = (set: OutfitSet): OutfitItem[] => set.mon.map((id) => outfitItem(id)).filter((i): i is OutfitItem => !!i);

/** Băng son tên bộ + dòng "{n} món · mua lẻ…". */
function dauBo(set: OutfitSet, rx: number, ry: number, rw: number, rh: number, fs: number, sx: number, sy: number, sw: number, sfs: number, short: boolean): HTMLElement[] {
  const r = at(h('div', 'sm-ribbon', set.ten), rx, ry, rw, rh);
  r.style.fontSize = `${fs}px`;
  const s = at(h('div', 'sm-sub', setCount(set.mon.length, short)), sx, sy, sw);
  s.style.fontSize = `${sfs}px`;
  return [r, s];
}

function stage(set: OutfitSet, x: number, y: number, w: number, hh: number): HTMLElement {
  const s = at(h('div', 'sm-stage'), x, y, w, hh);
  s.append(nguoiMau(set));
  return s;
}

/** Hai cột thẻ quanh người mẫu: trái 2 món đầu, phải còn lại (1 món → giữa cột). */
function haiCot(set: OutfitSet, ox: number, oy: number, g: { lx: number; rx: number; y1: number; y2: number; w: number; slot: number }, d: TrangData, keys: Map<string, number>, mua: MuaFn, nho: boolean): HTMLElement[] {
  const [trai, phai] = itemColumns(monCua(set));
  const cot = (list: OutfitItem[], x: number): HTMLElement[] =>
    list.length === 1 ? [theDoc(list[0]!, ox + x, oy + (g.y1 + g.y2) / 2, g.w, g.slot, d, keys.get(list[0]!.id), mua, nho)] : list.map((it, i) => theDoc(it, ox + x, oy + (i ? g.y2 : g.y1), g.w, g.slot, d, keys.get(it.id), mua, nho));
  return [...cot(trai, g.lx), ...cot(phai, g.rx)];
}

/** Trang hàng của một trải [spread] theo kiểu [mode] (artboard `SachMau-trang-*`). Trải thiếu bộ → dòng "Kỳ sau có bộ mới…". */
export function trangHang(mode: BookMode, spread: readonly OutfitSet[], d: TrangData, mua: MuaFn): HTMLElement[] {
  const keys = buyKeys(spread, d.outfit, d.balance);
  const out: HTMLElement[] = [];
  if (mode === 'doc') {
    // một trang giấy 448 × 810, mỗi bộ một dải cao 370 (ô 70, thẻ 132)
    spread.forEach((set, i) => {
      const oy = i * 370;
      out.push(...haiCot(set, 0, oy, { lx: 14, rx: 302, y1: 14, y2: 192, w: 132, slot: 70 }, d, keys, mua, true));
      out.push(...dauBo(set, 154, oy + 14, 140, 36, 18, 150, oy + 56, 148, 12, true), stage(set, 150, oy + 100, 148, 266));
    });
    const dash = at(h('div', 'sm-dash'), 18, spread.length > 1 ? 372 : 384);
    dash.style.right = '18px';
    out.push(dash);
    if (spread.length < 2) out.push(at(h('div', 'sm-sub sm-more', SACH_TEXT.outfitBookMore), 0, 540, 448));
  } else if (mode === 'may') {
    // hai trang 388 × 616, mỗi trang một bộ (ô 96, thẻ 112)
    [0, 1].forEach((i) => {
      const set = spread[i];
      const ox = i * 388;
      if (!set) {
        out.push(at(h('div', 'sm-sub sm-more', SACH_TEXT.outfitBookMore), ox + 24, 280, 340));
        return;
      }
      out.push(...dauBo(set, ox + 104, 16, 180, 40, 20, ox, 62, 388, 12, false), stage(set, ox + 120, 200, 148, 300));
      out.push(...haiCot(set, ox, 0, { lx: 12, rx: 264, y1: 92, y2: 314, w: 112, slot: 96 }, d, keys, mua, false));
    });
  } else {
    // ngang điện thoại: trang trái băng son + người mẫu to, trang phải danh sách thẻ nằm ngang (cao 122, cách 8, căn giữa dọc)
    const set = spread[0]!;
    out.push(...dauBo(set, 84, 16, 220, 50, 26, 0, 74, 388, 17, false), stage(set, 94, 104, 200, 440));
    const list = monCua(set);
    const y0 = Math.round((560 - (list.length * 122 + (list.length - 1) * 8)) / 2);
    list.forEach((it, i) => out.push(theNgang(it, 408, y0 + i * 130, d, keys.get(it.id), mua)));
  }
  return out;
}

/** Số dư góc dưới trái + "‹ n/N ›" giữa (chừa mép gấp). */
export function chanTrang(mode: BookMode, balance: number, pager: HTMLElement): HTMLElement[] {
  const coins = h('div', 'sm-coins');
  coins.append(coinIcon(34), h('span', '', formatCoins(balance)));
  coins.setAttribute('aria-label', `Văn tiền: ${balance}`);
  if (mode === 'doc') return [at(coins, 60, 760), at(pager, 210, 758, 170)];
  return [at(coins, 64, mode === 'may' ? 562 : 556), at(pager, 288, mode === 'may' ? 560 : 556, 200)];
}

/** Bìa vải chàm (artboard `SachMau-bia-*`): nhãn tên, ấn "Kỳ Xuân", ô vòm 2 người mẫu, dòng "n bộ mới…", "Mở sách" + viên ngọc, "1/n". */
export function bia(mode: BookMode, total: number, moSach: () => void, sets: readonly OutfitSet[] = saleSets()): HTMLElement {
  const doc = mode === 'doc';
  const cover = h('div', 'sm-cover');
  const cloth = h('div', 'sm-cloth');
  for (const [x, y, br] of [
    ['left', 'top', '10px 0 0 0'],
    ['right', 'top', '0 10px 0 0'],
    ['left', 'bottom', '0 0 0 10px'],
    ['right', 'bottom', '0 0 10px 0'],
  ] as const) {
    const c = h('div', 'sm-corner');
    c.style[x] = '16px';
    c.style[y] = '16px';
    c.style.borderRadius = br;
    c.style[x === 'left' ? 'borderRight' : 'borderLeft'] = '0';
    c.style[y === 'top' ? 'borderBottom' : 'borderTop'] = '0';
    cloth.append(c);
  }
  const label = doc ? at(h('div', 'sm-label'), 72, 58, 290, 150) : at(h('div', 'sm-label'), 56, 150, 300, 190);
  const t1 = h('div', 'sm-t1');
  const [d1, d2] = SACH_TEXT.outfitBookTitle.split(' trang ');
  t1.append(d1!, h('br'), `trang ${d2}`);
  label.append(t1, h('div', 'sm-t2', SACH_TEXT.outfitBookShop));
  const seal = doc ? at(h('div', 'sm-seal'), 330, 36) : at(h('div', 'sm-seal'), 300, 110);
  seal.append(SACH_TEXT.outfitBookIssue[0], h('br'), SACH_TEXT.outfitBookIssue[1]);
  const win = doc ? at(h('div', 'sm-window'), 62, 252, 320, 430) : at(h('div', 'sm-window'), 404, 58, 330, 470);
  const ww = doc ? 320 : 330;
  const wh = doc ? 430 : 470;
  if (sets[0]) win.append(stage(sets[0], 10, 40, ww * 0.55, wh - 70));
  if (sets[1]) win.append(stage(sets[1], ww * 0.42, 56, ww * 0.55, wh - 86));
  const hint = h('div', 'sm-hint', coverHint(sets.length));
  if (doc) at(hint, 0, 700, 432).style.justifyContent = 'center';
  else at(hint, 56, 392, 330).style.fontSize = '15px';
  const open = h('button', 'sm-open');
  open.type = 'button';
  open.setAttribute('aria-label', SACH_TEXT.outfitBookOpen);
  open.append(SACH_TEXT.outfitBookOpen, h('span', 'sm-pearl', '›'));
  if (doc) open.style.right = '40px';
  open.addEventListener('click', moSach);
  cloth.append(label, seal, win, hint, open, h('div', 'sm-pageNo', `1/${total}`));
  cover.append(cloth);
  return cover;
}
