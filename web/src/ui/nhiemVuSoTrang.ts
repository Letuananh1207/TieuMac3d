/**
 * Các khối của sổ nhiệm vụ làm lại (thiết kế 2026-12-03.3 — `design/source/SoNhiemVu-*.dc.html`, R-NHIEM-3/8/9/11): dòng trên (mục
 * tiêu + danh hiệu đang đeo + nút Thành tích), thẻ **Việc bây giờ** (6 dòng, các bước mở trong thẻ), dòng chỉ đường, việc phụ "Bạn đang
 * ở đây" / "Nơi khác" (chạm dòng mở tại chỗ), "Chương khác", Đạt mục tiêu (trang Thành tích: `nhiemVuThanhTich.ts`). Thuần dựng DOM
 * (createElement); trạng thái mở / đóng do `nhiemVuSo.ts` giữ.
 */
import { CHUONG } from '../zones/nhiemVu/chuong';
import type { Chuong } from '../zones/nhiemVu/kieu';
import { tenCapNv } from '../zones/nhiemVu/kieu';
import {
  buocHienTai,
  chiaPhu,
  chuongKhac,
  demBuoc,
  donVi,
  tenChuong,
  type BuocTd,
  type TuyenXem,
  type ViecTd,
} from '../zones/nhiemVu/xem';
import type { VienMa } from '../zones/truyen/vien';
import type { SvgNode } from './decorIcons';
import { h } from './chatText';
import { bienDanhHieu, chuHan, dauTron, net, NV_CAT, NV_GHIM, NV_KHOA, NV_NGUOI, NV_XONG, NV_XUONG } from './nhiemVuNet';
import { huyHieu } from './leBonChuong';
import { npcFace } from './npcFace';

/** Dữ liệu sổ (nơi gọi tính lại mỗi lần vẽ). */
export interface SoData {
  t: TuyenXem;
  /** việc đang chỉ đường (mũi tên) */
  theoDoi: ViecTd | null;
  /** danh hiệu đã có + đang đeo */
  daCo: readonly Chuong[];
  deo: Chuong | null;
  /** có danh hiệu mới chưa xem ở trang Thành tích (chấm son) */
  dhMoi: boolean;
  /** tên nhân vật (xem trước nhãn tên) */
  ten: string;
  /** viện đã chọn (Lễ Bốn Chuông — R-VIEN-2); có → nút "Điểm viện" ở dòng trên */
  vien: VienMa | null;
  /** cảnh đang đứng ("Bạn đang ở đây") */
  canh: string;
  tenNpc(npc: string): string;
  tenCanh(canh: string): string;
  /** nơi để chỉ đường tới của bước hiện tại; `null` = bước không gắn nơi (không dòng chỉ đường) */
  noiChi(v: ViecTd): string | null;
  /** nơi của NPC giao việc (dòng "NPC · nơi") */
  noiNpc(v: ViecTd): string;
  /** câu cách làm của bước hiện tại (R-NHIEM-3) */
  cach(v: ViecTd): string | null;
}

/** Thao tác chỉ đường: bật cho việc [v] / tắt (`null`). */
export type ChiDuong = (v: ViecTd | null) => void;

/* ---------- biểu tượng (nét theo artboard) ---------- */

const p = (d: string): SvgNode => ['path', { d }];
const C = (r: string): SvgNode => ['circle', { cx: '12', cy: '12', r }];
/** mũi tên chỉ đường */
const NV_CHI: readonly SvgNode[] = [p('M3 11l18-8-8 18-2-8z')];
/** cúp — nút Thành tích */
const NV_CUP: readonly SvgNode[] = [p('M8 4h8v5a4 4 0 0 1-8 0z'), p('M16 5h3a2 2 0 0 1-2 4h-1M8 5H5a2 2 0 0 0 2 4h1M12 13v4M9 21h6M10 17h4v4h-4z')];
/** định vị — "Bạn đang ở đây" */
const NV_DINH_VI: readonly SvgNode[] = [C('3'), C('8')];
const NV_LEN: readonly SvgNode[] = [p('M6 15l6-6 6 6')];
const NV_PHAI_NHO: readonly SvgNode[] = [p('M9 6l6 6-6 6')];
/** loại việc: nói · nhặt (tay) · chơi (tay cầm) · học (sách) */
const NV_NOI: readonly SvgNode[] = [p('M4 5h16v11H9l-5 4z')];
const NV_TAY: readonly SvgNode[] = [p('M6 13V7a2 2 0 0 1 4 0v5M10 11V5a2 2 0 0 1 4 0v6M14 11V7a2 2 0 0 1 4 0v7a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-3l-2-4a2 2 0 0 1 3-2l1 2')];
const NV_CHOI: readonly SvgNode[] = [['rect', { x: '3', y: '7', width: '18', height: '11', rx: '4' }], p('M8 11v3M6.5 12.5h3M15 11.5h.01M17 13.5h.01')];
const NV_SACH: readonly SvgNode[] = [p('M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z'), p('M4 19V5')];

function bieuTuongLoai(b: BuocTd | null, tra: boolean): readonly SvgNode[] {
  if (tra || !b) return NV_NOI;
  switch (b.buoc.loai) {
    case 'tro':
    case 'sao':
    case 'diem':
      return NV_CHOI;
    case 'nhat':
    case 'nhat-tu':
    case 'su':
      return NV_TAY;
    case 'dang-ky':
    case 'hoc-buoi':
    case 'thi':
      return NV_SACH;
    case 'den':
      return NV_GHIM;
    default:
      return NV_NOI;
  }
}

/* ---------- mảnh dùng chung ---------- */

function vach(ti: number, cls: string): HTMLElement {
  const v = h('div', cls);
  const i = h('i');
  i.style.width = `${Math.round(Math.max(0, Math.min(1, ti)) * 100)}%`;
  v.append(i);
  return v;
}

const nut = (cls: string): HTMLButtonElement => {
  const b = h('button', cls);
  b.type = 'button';
  return b;
};

/** Ảnh NPC tròn viền gỗ ([d] px); NPC chưa có ảnh (NPC khối) → hình người giữ chỗ (không chữ mã). */
export function anhNpc(npc: string, d: number): HTMLElement {
  const e = h('span', 'nvs-anh');
  e.style.width = e.style.height = `${d}px`;
  const f = npcFace(npc);
  if (f) {
    const img = h('img');
    img.src = f.url;
    img.alt = '';
    if (f.kind === 'chan-dung') img.classList.add('cd');
    e.append(img);
  } else e.append(net(NV_NGUOI, Math.round(d * 0.62), '#A8714A', '2'));
  return e;
}

/** Tiêu đề nhóm (son 12,5/800 + số việc + gạch); [dayO] = viên ngọc "Bạn đang ở đây" trước tên vùng. */
function tieuDe(chu: string, so: string | null, dayO = false): HTMLElement {
  const e = h('div', 'nvs-muc');
  if (dayO) {
    const v = h('span', 'nvs-day');
    v.append(net(NV_DINH_VI, 12, '#2B5446', '2.6'), 'Bạn đang ở đây');
    e.append(v);
  }
  e.append(h('b', '', chu));
  if (so) e.append(h('small', '', so));
  e.append(h('span', 'nvs-gach'));
  return e;
}

/** Số đếm của bước ("12 / 25 buổi"). */
const chuDem = (b: BuocTd): string => (b.dem ? `${b.dem[0]} / ${b.dem[1]}${donVi(b.buoc)}` : '');

/* ---------- dòng trên ---------- */

export function dongTren(d: SoData, thanhTich: () => void, diemVien?: () => void): HTMLElement {
  const e = h('div', 'nvs-tren');
  if (d.t.mt !== null) e.append(h('span', 'nvs-chip', `Mục tiêu ${tenCapNv(d.t.mt)}`));
  if (d.deo) e.append(bienDanhHieu(d.deo, 0.58));
  else e.append(h('span', 'nvs-chua-dh', 'Chưa có danh hiệu'));
  if (d.vien && diemVien) {
    // bảng điểm viện + Trăm Lời Chào (thiết kế 2026-12-12.5 (D) — ui/leBonChuong.ts)
    const dv = nut('nvs-tt nvs-dv');
    dv.append(huyHieu(d.vien, 22), 'Điểm viện');
    dv.addEventListener('click', diemVien);
    e.append(dv);
  }
  const b = nut('nvs-tt');
  b.append(net(NV_CUP, 17, '#B7412C', '2'), 'Thành tích');
  if (d.dhMoi) b.append(h('span', 'nvs-tt-cham'));
  b.addEventListener('click', thanhTich);
  e.append(b);
  return e;
}

/* ---------- dòng chỉ đường (R-NHIEM-9) ---------- */

/** Đang chỉ → dòng ngọc nhạt "Mũi tên đang chỉ tới {nơi}" + "Tắt"; chưa → nút son "Chỉ đường tới {nơi}". [nho] = trong dòng việc phụ. */
export function dongChiDuong(v: ViecTd, d: SoData, chi: ChiDuong, nho = false): HTMLElement | null {
  const noi = d.noiChi(v);
  if (!noi) return null;
  if (d.theoDoi?.id === v.id) {
    const e = h('div', `nvs-chi-on${nho ? ' nho' : ''}`);
    const chu = h('span');
    chu.append('Mũi tên đang chỉ tới ', h('b', '', noi));
    const tat = nut('nvs-tat');
    tat.textContent = 'Tắt';
    tat.addEventListener('click', (ev) => {
      ev.stopPropagation();
      chi(null);
    });
    e.append(net(NV_CHI, nho ? 16 : 16, '#2B5446', '2.4'), chu, tat);
    return e;
  }
  const b = nut(`nvs-chi${nho ? ' nho' : ''}`);
  b.append(net(NV_CHI, 18, '#fff', '2.4'), `Chỉ đường tới ${noi}`);
  b.addEventListener('click', (ev) => {
    ev.stopPropagation();
    chi(v);
  });
  return b;
}

/* ---------- các bước ---------- */

function dongBuoc(b: BuocTd, i: number, dang: boolean): HTMLElement {
  const tt = b.tt === 'xong' ? 'xong' : b.tt === 'sap-co' ? 'sap' : dang ? 'dang' : 'chua';
  const e = h('div', `nvs-buoc ${tt}`);
  const tron = h('span', 'nvs-so');
  if (tt === 'xong') tron.append(net(NV_XONG, 13, '#fff', '3'));
  else if (tt === 'sap') tron.append(net(NV_CAT, 12, '#A8977F', '2'));
  else tron.textContent = String(i + 1);
  e.append(tron, chuHan('span', 'nvs-buoc-ten', b.ten));
  if (tt === 'dang' && b.dem) e.append(h('b', 'nvs-dem', chuDem(b)));
  if (tt === 'sap') e.append(h('span', 'nvs-sap', 'Sắp có'));
  return e;
}

/** Danh sách bước 4 trạng thái. */
export function dsBuoc(v: ViecTd): HTMLElement {
  const ds = h('div', 'nvs-buocs');
  const cur = v.duTra ? v.buoc.findIndex((b) => b.buoc.loai === 'bao') : v.hienTai;
  v.buoc.forEach((b, i) => ds.append(dongBuoc(b, i, i === cur)));
  return ds;
}

/** Trang phải (ngang) khi mở các bước: "CÁC BƯỚC · CHƯƠNG n" + danh sách + ô giao việc. */
export function trangCacBuoc(v: ViecTd, d: SoData): HTMLElement[] {
  const [x, y] = demBuoc(v);
  const dau = h('div', 'nvs-muc');
  dau.append(h('b', '', v.chuong && !v.chuong.truyen ? `CÁC BƯỚC · CHƯƠNG ${v.chuong.so}` : 'CÁC BƯỚC'), h('small', '', `${x} / ${y}`), h('span', 'nvs-gach'));
  const giao = h('div', 'nvs-giao');
  const chu = h('span', 'nvs-giao-chu');
  chu.append('Giao việc: ', h('b', '', v.giaoTen), ` · ${d.noiNpc(v)}`);
  giao.append(anhNpc(v.giao, 32), chu);
  if (v.chuong) giao.append(h('small', '', 'Xong chương'), bienDanhHieu(v.chuong, 0.5));
  return [dau, dsBuoc(v), h('div', 'nvs-gian'), giao];
}

/* ---------- thẻ Việc bây giờ ---------- */

export interface TheHooks {
  chi: ChiDuong;
  /** "Xem các bước" mở / thu */
  buoc(): void;
  /** các bước đang mở (dọc: trong thẻ · ngang: trang phải) */
  moBuoc: boolean;
  /** ngang: không vẽ danh sách bước trong thẻ */
  ngang: boolean;
}

/** Thẻ VIỆC BÂY GIỜ của chương chính [v] (6 dòng, mỗi dòng một ý). */
export function theBayGio(v: ViecTd, d: SoData, k: TheHooks): HTMLElement {
  const e = h('div', `nvs-the${v.duTra ? ' tra' : ''}`);
  const b = buocHienTai(v);
  const nhan = h('div', 'nvs-the-nhan');
  if (v.duTra) nhan.append(dauTron('?', 18), h('b', '', 'XONG CHƯƠNG'));
  else nhan.append(h('b', '', 'VIỆC BÂY GIỜ'));
  nhan.append(h('span', '', `· ${v.ten}`));
  e.append(nhan, chuHan('b', 'nvs-the-buoc', v.cho && !v.duTra ? 'Chương đang chờ nội dung' : (b?.ten ?? v.ten)));
  if (v.duTra && v.chuong) {
    const r = h('div', 'nvs-the-dh');
    r.append('Nhận danh hiệu', bienDanhHieu(v.chuong, 0.7));
    e.append(r);
  } else if (b?.dem) {
    const r = h('div', 'nvs-the-dem');
    r.append(vach(b.dem[0] / Math.max(1, b.dem[1]), 'nvs-vach'), h('b', '', chuDem(b)));
    e.append(r);
  }
  const cach = v.cho && !v.duTra ? 'Làm việc phụ trong lúc chờ — khi có bài, chương này mở lại.' : d.cach(v);
  if (cach) e.append(chuHan('span', 'nvs-cach', cach));
  const chi = dongChiDuong(v, d, k.chi);
  if (chi) e.append(chi);
  if (d.t.mt !== null) {
    const [x, y] = demBuoc(v);
    const chan = nut('nvs-the-chan');
    chan.setAttribute('aria-expanded', String(k.moBuoc));
    chan.append(k.moBuoc && !k.ngang ? 'Thu gọn' : `Xem các bước · ${x} / ${y}`, net(k.moBuoc ? NV_LEN : NV_XUONG, 17, '#B7412C', '2.6'));
    chan.addEventListener('click', k.buoc);
    const box = h('div', 'nvs-the-cac');
    box.append(chan);
    if (k.moBuoc && !k.ngang) {
      box.append(dsBuoc(v));
      if (v.chuong) {
        const r = h('div', 'nvs-the-nhan-dh');
        r.append('Xong chương nhận', bienDanhHieu(v.chuong, 0.6));
        box.append(r);
      }
    }
    e.append(box);
  }
  return e;
}

/* ---------- Đạt mục tiêu ---------- */

export function khoiDat(d: SoData, k: { nang(): void; deSau(): void; gon: boolean }): HTMLElement[] {
  const mt = d.t.mt ?? 1;
  const o = h('div', 'nvs-dat-o');
  const buoc = d.t.chuong.reduce((s, c) => s + c.buoc.length, 0);
  o.append(h('small', '', 'ĐÃ ĐẠT MỤC TIÊU'), h('b', 'nvs-dat-cap', tenCapNv(mt)));
  if (d.deo) o.append(bienDanhHieu(d.deo, 1.15));
  o.append(h('span', 'nvs-dat-so', `${d.t.chuong.length} chương · ${buoc} bước · ${d.t.phuXong.length} việc phụ`), h('span', 'nvs-dat-an', 'ĐẠT'));
  if (k.gon) return [o];
  const ke = mt < 7 ? CHUONG.find((c) => c.cap === mt + 1) : undefined;
  const loi = h('div', 'nvs-loi');
  loi.append(anhNpc('su-phu', 40));
  const bong = h('div', 'nvs-bong');
  bong.append(h('b', '', 'Mặc Ông'), h('span', '', `Giỏi lắm! Con đã tới ${tenCapNv(mt)}.${ke ? ` Muốn đi tiếp tới ${tenCapNv(ke.cap)} thì lên Học Đường nói với ta.` : ''}`));
  loi.append(bong);
  const out: HTMLElement[] = [o, loi];
  if (ke) {
    const n = nut('nvs-chi');
    n.append(net(NV_CHI, 18, '#fff', '2.4'), `Nâng mục tiêu: ${tenCapNv(ke.cap)}`);
    n.addEventListener('click', k.nang);
    out.push(n);
  }
  const s = nut('nvs-nut-giay');
  s.textContent = 'Để sau';
  s.addEventListener('click', k.deSau);
  out.push(s);
  return out;
}

/* ---------- việc phụ ---------- */

/** Một dòng việc phụ; [mo] = mở tại chỗ (vạch + đếm, câu cách làm, dòng chỉ đường). */
function dongPhu(v: ViecTd, d: SoData, mo: boolean, chon: () => void, chi: ChiDuong): HTMLElement {
  const b = buocHienTai(v);
  const e = h('div', `nvs-phu${v.duTra ? ' tra' : ''}${mo ? ' mo' : ''}`);
  const hang = nut('nvs-phu-hang');
  hang.setAttribute('aria-expanded', String(mo));
  const chu = h('div', 'nvs-chu');
  const phu = h('span', 'nvs-phu-noi');
  if (v.duTra && !mo) phu.append(net(NV_NOI, 12, '#8A6A52', '2.2'), `Nói với ${v.giaoTen}`);
  else {
    if (!mo) phu.append(net(bieuTuongLoai(b, v.duTra), 12, '#8A6A52', '2.2'));
    phu.append(`${v.phu} · ${d.noiNpc(v)}`);
  }
  chu.append(chuHan('b', '', v.ten), phu);
  hang.append(anhNpc(v.giao, 34), chu);
  if (v.duTra) {
    const tra = h('span', 'nvs-tra');
    tra.append(dauTron('?', 20), 'Trả việc');
    hang.append(tra);
  } else if (!mo && b?.dem) hang.append(h('b', 'nvs-dem', `${b.dem[0]} / ${b.dem[1]}`));
  else if (!mo && b?.tt === 'sap-co') hang.append(h('span', 'nvs-sap', 'Sắp có'));
  hang.append(net(mo ? NV_LEN : NV_PHAI_NHO, 15, mo ? '#B7412C' : '#C9B49A', mo ? '2.6' : '2.4'));
  hang.addEventListener('click', chon);
  e.append(hang);
  if (mo) {
    if (b?.dem && !v.duTra) {
      const r = h('div', 'nvs-the-dem nho');
      r.append(vach(b.dem[0] / Math.max(1, b.dem[1]), 'nvs-vach'), h('b', '', chuDem(b)));
      e.append(r);
    }
    const cach = d.cach(v);
    if (cach) e.append(chuHan('span', 'nvs-cach nho', cach));
    const cd = dongChiDuong(v, d, chi, true);
    if (cd) e.append(cd);
  }
  return e;
}

export interface PhuHooks {
  mo: string | null;
  chon(v: ViecTd): void;
  chi: ChiDuong;
}

/** Mục việc phụ: "Bạn đang ở đây · {vùng}" trước, "Nơi khác" sau; chưa nhận → ô gợi ý "!". */
export function mucPhu(d: SoData, k: PhuHooks): HTMLElement[] {
  const ds = d.t.phu;
  if (!ds.length) {
    const o = h('div', 'nvs-trong');
    const chu = h('span');
    chu.append('Gặp NPC có dấu ', h('b', '', '!'), ' trên đầu để nhận việc phụ.');
    o.append(dauTron('!', 26), chu);
    return [tieuDe('VIỆC PHỤ', null), o];
  }
  const { day, khac } = chiaPhu(ds, d.canh);
  const out: HTMLElement[] = [];
  const dong = (v: ViecTd): HTMLElement => dongPhu(v, d, k.mo === v.id, () => k.chon(v), k.chi);
  if (day.length) out.push(tieuDe(d.tenCanh(d.canh).toLocaleUpperCase('vi'), `${day.length} việc`, true), ...day.map(dong));
  if (khac.length) out.push(tieuDe('NƠI KHÁC', `${khac.length} việc`), ...khac.map(dong));
  return out;
}

/* ---------- Chương khác ---------- */

export function mucChuongKhac(t: TuyenXem, chinh: ViecTd | null, mo: boolean, bat: () => void): HTMLElement | null {
  const k = chuongKhac(t, chinh);
  if (!k.ds.length) return null;
  const e = h('div', `nvs-khac${mo ? ' mo' : ''}`);
  const hang = nut('nvs-khac-hang');
  hang.setAttribute('aria-expanded', String(mo));
  const chu = h('span', 'nvs-khac-chu');
  chu.append(net(NV_KHOA, 14, '#8A6A52', '2'), `Chương khác · ${k.soCho} đang chờ nội dung`);
  const xem = h('span', 'nvs-khac-xem');
  xem.append(mo ? 'Thu gọn' : 'Xem', net(mo ? NV_LEN : NV_XUONG, 14, '#B7412C', '2.6'));
  hang.append(chu, xem);
  hang.addEventListener('click', bat);
  e.append(hang);
  if (mo) {
    for (const c of k.ds) {
      const o = h('div', `nvs-khac-o ${c.loai}`);
      const tron = h('span', 'nvs-tron');
      tron.append(net(c.loai === 'cho' ? NV_CAT : c.loai === 'khoa' ? NV_KHOA : NV_GHIM, 14, c.loai === 'cho' ? '#B8862E' : '#A8977F', '2'));
      const chuO = h('div', 'nvs-chu');
      chuO.append(h('b', '', `${tenChuong(c.chuong)} · ${c.chuong.vung}`), chuHan('span', '', c.chu));
      o.append(tron, chuO);
      e.append(o);
    }
  }
  return e;
}
