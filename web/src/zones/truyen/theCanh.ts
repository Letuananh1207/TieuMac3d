/**
 * Thẻ cảnh chuyển Hồi 1 (R-TRUYEN-3, thiết kế 2026-12-12.2 — `design/source/TheCanh-*.dc.html`): nhịp lời Việt có `the` (mã tranh) trong
 * phần thoại → **thẻ** tranh 2D toàn màn + lời; các nhịp `the` liền nhau → một chuỗi thẻ (chấm trang). Tách lúc mở cảnh: phần thoại cắt
 * thành thoại / thẻ xen kẽ, dữ liệu kịch bản giữ nguyên một khối. Lời chỉ tiếng Việt (R-HUD-4). Thuần — `ui/theCanh.ts` dựng DOM.
 */
import type { Nhip } from './canh';
import type { CanhTruyen, Phan } from './hoi1';

/** Một thẻ: mã tranh (`tranh-<mã>` trong bảng hình — chưa có thì thẻ "không tranh"), lời, tên người nói (lời NPC), dòng chỉ dẫn, chữ nút Tiếp. */
export interface TheCanh {
  tranh: string;
  loi: string;
  ten?: string;
  chiDan?: string;
  /** chữ nút "Tiếp" của thẻ này (nút của nhịp — "Lên cổng"; L-?1); không có → "Tiếp" */
  nut?: string;
}

/** Lời dài nhất một thẻ (≈ 3 dòng ngang — đặc tả "Thẻ cảnh chuyển"); dài hơn thì tách hai thẻ trong dữ liệu. */
export const LOI_TOI_DA = 200;

const NGOAC_DAU = /^\(([^()]*)\)\s*(.*)$/su;

/** Nhịp lời Việt [n] có `the` → thẻ. Lời dẫn (`ai: ''`) bỏ ngoặc ngoài; lời NPC (tên [tenNpc] khi không có `ai`) → ngoặc đầu = chỉ dẫn. */
export function theTuNhip(n: Extract<Nhip, { k: 'noi' }>, tenNpc: string): TheCanh {
  const tranh = n.the ?? '';
  const s = n.viet.trim();
  const nut = n.nut ? { nut: n.nut } : {};
  if (n.ai === '') {
    const bo = s.startsWith('(') && s.endsWith(')') ? s.slice(1, -1).trim() : s;
    return { tranh, loi: bo, ...nut };
  }
  const ten = n.ai ?? tenNpc;
  const m = NGOAC_DAU.exec(s);
  return m && m[2] ? { tranh, loi: m[2], ten, chiDan: m[1].trim(), ...nut } : { tranh, loi: s, ten, ...nut };
}

const coThe = (n: Nhip): n is Extract<Nhip, { k: 'noi' }> & { the: string } => n.k === 'noi' && !!n.the;

/** Cắt một phần thoại thành thoại / thẻ xen kẽ (giữ thứ tự nhịp); không có nhịp `the` → giữ nguyên. */
export function chiaPhan(p: Phan, tenNpc: string): Phan[] {
  if (p.k !== 'thoai' || !p.nhip.some(coThe)) return [p];
  const out: Phan[] = [];
  for (const n of p.nhip) {
    const cuoi = out[out.length - 1];
    if (coThe(n)) {
      const the = theTuNhip(n, tenNpc);
      if (cuoi?.k === 'the') out[out.length - 1] = { k: 'the', the: [...cuoi.the, the] };
      else out.push({ k: 'the', the: [the] });
    } else if (cuoi?.k === 'thoai') out[out.length - 1] = { k: 'thoai', nhip: [...cuoi.nhip, n] };
    else out.push({ k: 'thoai', nhip: [n] });
  }
  return out;
}

/** Cảnh [c] với phần thoại đã tách thẻ (NPC mở cảnh tên [tenNpc]). */
export function moRongCanh(c: CanhTruyen, tenNpc: string): CanhTruyen {
  return { ...c, phan: c.phan.flatMap((p) => chiaPhan(p, tenNpc)) };
}

/** Chữ thẻ chương kết: "NĂM 1" · "Chương 1" · "Chép Ruộng" · dòng phụ (từ `THE_CHUONG` — "Chương 1 — Chép Ruộng"). */
export interface ChuongKet {
  nam: string;
  chuong: string;
  ten: string;
  phu: string;
}

export function chuongKet(v: { chuong: string; ten: string; cach: string }): ChuongKet {
  const [chuong, ...ten] = v.ten.split(' — ');
  return ten.length ? { nam: v.chuong, chuong, ten: ten.join(' — '), phu: v.cach } : { nam: v.chuong, chuong: '', ten: v.ten, phu: v.cach };
}
