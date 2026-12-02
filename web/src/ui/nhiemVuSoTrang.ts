/**
 * Các trang của sổ nhiệm vụ (thiết kế 2026-12-02.1 (A) — `NhiemVu-{so-doc,so-trong-doc,so-dai-doc,chi-tiet-doc,so-xong-doc,
 * danh-hieu-doc,dat-muc-tieu-doc,so-ngang}`): Đang làm (đầu sổ, nhiệm vụ chính, việc phụ gom theo nơi), thẻ chi tiết (4 trạng thái
 * bước + Theo dõi / Đi tới), Đã xong, Danh hiệu (lưới 3 × 3 + xem trước + Đeo), Đạt mục tiêu. Thuần dựng DOM (createElement).
 */
import { CHUONG } from '../zones/nhiemVu/chuong';
import type { Chuong } from '../zones/nhiemVu/kieu';
import { tenCapNv } from '../zones/nhiemVu/kieu';
import { buocHienTai, chuDanhHieu, bacDanhHieu, demBuoc, tenChuong, type BuocTd, type TuyenXem, type ViecTd } from '../zones/nhiemVu/xem';
import { h } from './chatText';
import { bienDanhHieu, chuHan, dauTron, net, NV_BAN_DO, NV_CAT, NV_GHIM, NV_KHOA, NV_MAT, NV_PHAI, NV_NGUOI, NV_TRAI, NV_XONG, NV_XUONG } from './nhiemVuNet';
import { npcFace } from './npcFace';

/** Dữ liệu sổ (nơi gọi tính lại mỗi lần vẽ). */
export interface SoData {
  t: TuyenXem;
  /** việc đang theo dõi */
  theoDoi: ViecTd | null;
  /** danh hiệu đã có + đang đeo */
  daCo: readonly Chuong[];
  deo: Chuong | null;
  /** tên nhân vật (xem trước nhãn tên) */
  ten: string;
  tenNpc(npc: string): string;
  /** tên cảnh */
  tenCanh(canh: string): string;
}

const pct = (x: number, y: number): number => Math.round((x / Math.max(1, y)) * 100);

function vach(ti: number, cls: string): HTMLElement {
  const v = h('div', cls);
  const i = h('i');
  i.style.width = `${Math.round(Math.min(1, ti) * 100)}%`;
  v.append(i);
  return v;
}

/** Ảnh NPC tròn viền gỗ ([d] px); NPC chưa có ảnh (NPC khối) → hình người giữ chỗ (không chữ mã). */
export function anhNpc(npc: string, _ten: string, d: number): HTMLElement {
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

/** Tiêu đề mục "NHIỆM VỤ CHÍNH" / "VIỆC PHỤ" + gạch + số việc. */
function tieuDe(chu: string, so?: string): HTMLElement {
  const e = h('div', 'nvs-muc');
  e.append(h('b', '', chu), h('span', 'nvs-gach'));
  if (so) e.append(h('small', '', so));
  return e;
}

/* ---------- Đang làm ---------- */

/** Đầu sổ: mục tiêu + danh hiệu đang đeo + "Chương n · đã xong x / y chương" + vạch ngọc. */
export function dauSo(d: SoData): HTMLElement {
  const e = h('div', 'nvs-dau');
  const r1 = h('div', 'nvs-dau-1');
  if (d.t.mt === null) {
    r1.append(h('span', 'nvs-chip xam', 'Chưa chọn mục tiêu'));
    e.append(r1);
    const g = h('div', 'nvs-dau-goi');
    g.append('Lên ', h('b', '', 'Học Đường'), ' gặp Mặc Ông để chọn');
    e.append(g);
    return e;
  }
  r1.append(h('span', 'nvs-chip', `Mục tiêu: ${tenCapNv(d.t.mt)}`));
  if (d.deo) r1.append(h('span', 'nvs-deo', 'Đang đeo'), bienDanhHieu(d.deo, 0.62));
  const xong = d.t.chuong.filter((c) => c.tt === 'xong').length;
  const tong = d.t.chuong.length;
  const cur = d.t.dang[0]?.chuong;
  const r2 = h('div', 'nvs-dau-2');
  r2.append(h('b', '', cur ? `Chương ${cur.so}` : 'Đã xong'), h('span', '', `· đã xong ${xong} / ${tong} chương`), h('b', 'nvs-pct', `${pct(xong, tong)}%`));
  e.append(r1, r2, vach(xong / Math.max(1, tong), 'nvs-vach-ngoc'));
  return e;
}

/** Dòng chương đang làm (thẻ viền son). */
function dongChuongDang(v: ViecTd, theoDoi: boolean, chon: () => void): HTMLElement {
  const e = h('button', `nvs-chuong dang${v.duTra ? ' tra' : ''}`);
  e.type = 'button';
  const [x, y] = demBuoc(v);
  const r1 = h('div', 'nvs-r');
  r1.append(h('b', 'nvs-ct', v.ten));
  if (theoDoi) {
    const td = h('span', 'nvs-theo');
    td.append(net(NV_MAT, 11, '#2B5446'), 'Theo dõi');
    r1.append(td);
  }
  const buoc = h('span', 'nvs-sobuoc', `${x} / ${y} bước`);
  buoc.append(net(NV_PHAI, 14, '#8A6A52', '2'));
  r1.append(buoc);
  const r2 = h('div', 'nvs-r nvs-vung');
  r2.append(v.phu);
  if (v.chuong) {
    const nhan = h('span', 'nvs-nhan');
    nhan.append('Nhận ', bienDanhHieu(v.chuong, 0.5));
    r2.append(nhan);
  }
  e.append(r1, r2, vach(x / Math.max(1, y), 'nvs-vach-son'));
  const b = buocHienTai(v);
  if (b) {
    const o = h('div', `nvs-hientai${v.duTra ? ' tra' : ''}`);
    o.append(v.duTra ? dauTron('?', 18) : h('i'), chuHan('span', '', b.ten));
    if (b.dem && !v.duTra) o.append(h('b', '', `${b.dem[0]} / ${b.dem[1]}`));
    e.append(o);
  } else if (v.cho) e.append(h('div', 'nvs-cho-goi', 'Chương đang chờ nội dung — làm việc phụ trong lúc chờ'));
  e.addEventListener('click', chon);
  return e;
}

/** Dòng chương khoá / Sắp có / xong. */
function dongChuongKhac(c: Chuong, loai: 'khoa' | 'sap-co' | 'xong'): HTMLElement {
  const e = h('div', `nvs-chuong ${loai}`);
  const tron = h('span', 'nvs-tron');
  tron.append(loai === 'xong' ? net(NV_XONG, 16, '#fff', '3.2') : net(loai === 'khoa' ? NV_KHOA : NV_CAT, 14, '#A8977F', '2'));
  const chu = h('div', 'nvs-chu');
  chu.append(h('b', '', tenChuong(c)), h('span', '', c.vung));
  e.append(tron, chu);
  if (loai === 'khoa') e.append(h('span', 'nvs-phai', `Xong Chương ${c.so - 1} để mở`));
  else if (loai === 'sap-co') e.append(h('span', 'nvs-sap', 'Sắp có'));
  else e.append(bienDanhHieu(c, 0.55));
  return e;
}

/** Dòng việc phụ: ảnh NPC 30 · "NPC · nơi" · việc · số đếm / "?" / ✓. */
function dongPhu(v: ViecTd, noi: string, chon: (() => void) | null, xong = false): HTMLElement {
  const e = h(chon ? 'button' : 'div', `nvs-phu${v.duTra ? ' tra' : ''}${xong ? ' xong' : ''}`);
  if (e instanceof HTMLButtonElement) e.type = 'button';
  const chu = h('div', 'nvs-chu');
  chu.append(h('span', '', `${v.phu} · ${noi}`), chuHan('b', '', v.ten));
  e.append(anhNpc(v.giao, v.phu, 30), chu);
  if (xong) e.append(dauTron('✓', 22));
  else if (v.duTra) e.append(dauTron('?', 22));
  else {
    const b = buocHienTai(v);
    if (b?.dem) e.append(h('b', 'nvs-dem', `${b.dem[0]} / ${b.dem[1]}`));
    else if (b?.tt === 'sap-co') e.append(h('span', 'nvs-sap', 'Sắp có'));
  }
  if (chon) e.addEventListener('click', chon);
  return e;
}

/** Nhóm việc phụ theo nơi (thanh "⌄ {nơi}" thu gọn được). */
function nhomPhu(ds: readonly ViecTd[], d: SoData, chon: (v: ViecTd) => void): HTMLElement[] {
  const nhom = new Map<string, ViecTd[]>();
  for (const v of ds) nhom.set(v.canh, [...(nhom.get(v.canh) ?? []), v]);
  const out: HTMLElement[] = [];
  for (const [canh, vs] of nhom) {
    const noi = d.tenCanh(canh);
    const box = h('div', 'nvs-nhom');
    const thanh = h('button', 'nvs-nhom-thanh');
    thanh.type = 'button';
    thanh.append(net(NV_XUONG, 13, '#8A6A52'), noi);
    thanh.addEventListener('click', () => box.classList.toggle('gon'));
    box.append(thanh, ...vs.map((v) => dongPhu(v, noi, () => chon(v))));
    out.push(box);
  }
  return out;
}

/** Trang Đang làm. */
export function trangDang(d: SoData, chon: (v: ViecTd) => void): HTMLElement {
  const p = h('div', 'nvs-trang');
  p.append(dauSo(d), tieuDe('NHIỆM VỤ CHÍNH'));
  let khoaTruoc = false;
  for (const c of d.t.chuong) {
    if (c.tt === 'xong') continue;
    if (c.tt === 'chua-mo') {
      const sap = c.buoc.every((b) => b.tt === 'sap-co' || b.buoc.loai === 'den' || b.buoc.loai === 'bao');
      p.append(dongChuongKhac(c.chuong, sap && khoaTruoc ? 'sap-co' : 'khoa'));
      khoaTruoc = true;
      continue;
    }
    const v = d.t.dang.find((x) => x.id === c.chuong.id);
    if (!v) continue;
    if (v.cho && !v.duTra) p.append(dongChuongKhac(c.chuong, 'sap-co'));
    else p.append(dongChuongDang(v, d.theoDoi?.id === v.id, () => chon(v)));
  }
  if (d.t.mt === null) {
    const loi = h('div', 'nvs-loi');
    loi.append(anhNpc('su-phu', 'Mặc Ông', 40));
    const bong = h('div', 'nvs-bong');
    bong.append(h('b', '', 'Mặc Ông'), h('span', '', 'Cháu lên Học Đường gặp lão, chọn mục tiêu HSK — lão sẽ chỉ đường từng chương.'));
    loi.append(bong);
    p.append(loi);
  }
  p.append(tieuDe('VIỆC PHỤ', `${d.t.phu.length} việc`));
  if (d.t.phu.length) p.append(...nhomPhu(d.t.phu, d, chon));
  else p.append(h('div', 'nvs-trong', 'Chưa nhận việc phụ — NPC có dấu ! đang có việc cho con.'));
  return p;
}

/* ---------- thẻ chi tiết ---------- */

function dongBuoc(b: BuocTd, i: number, dang: boolean): HTMLElement {
  const e = h('div', `nvs-buoc ${b.tt === 'xong' ? 'xong' : b.tt === 'sap-co' ? 'sap' : dang ? 'dang' : 'chua'}`);
  const tron = h('span', 'nvs-so');
  if (b.tt === 'xong') tron.append(net(NV_XONG, 13, '#fff', '3.4'));
  else if (b.tt === 'sap-co') tron.append(net(NV_CAT, 12, '#A8977F', '2'));
  else tron.textContent = String(i + 1);
  const chu = h('div', 'nvs-chu');
  chu.append(chuHan('b', '', b.ten));
  if (dang && b.dem) {
    const hang = h('div', 'nvs-r');
    hang.append(vach(b.dem[0] / Math.max(1, b.dem[1]), 'nvs-vach-son'), h('b', 'nvs-dem', `${b.dem[0]} / ${b.dem[1]}`));
    chu.append(hang);
  }
  e.append(tron, chu);
  if (b.tt === 'sap-co') e.append(h('span', 'nvs-sap', 'Sắp có'));
  return e;
}

export interface ChiTietHooks {
  quay: (() => void) | null;
  theoDoi(on: boolean): void;
  diToi(): void;
}

/** Thẻ chi tiết một việc. */
export function trangChiTiet(v: ViecTd, d: SoData, k: ChiTietHooks): HTMLElement {
  const p = h('div', 'nvs-trang nvs-ct-trang');
  const dau = h('div', 'nvs-r nvs-ct-dau');
  const [x, y] = demBuoc(v);
  if (k.quay) {
    const q = h('button', 'nvs-quay');
    q.type = 'button';
    q.append(net(NV_TRAI, 14, '#8A6A52'), 'Nhiệm vụ');
    q.addEventListener('click', k.quay);
    dau.append(q);
  }
  dau.append(h('span', 'nvs-sobuoc', `${x} / ${y} bước`));
  p.append(dau, h('h3', 'nvs-ct-ten', v.ten), h('div', 'nvs-ct-noi', v.loai === 'chuong' ? v.phu : `${v.phu} · ${d.tenCanh(v.canh)}`));
  const giao = h('div', 'nvs-giao');
  const ai = h('div', 'nvs-chu');
  const noi = h('span', 'nvs-ghim');
  noi.append(net(NV_GHIM, 11, '#8A6A52', '2'), v.loai === 'chuong' ? `Học Đường · ${d.tenCanh(v.canh)}` : d.tenCanh(v.canh));
  ai.append(h('small', '', 'Giao việc'), h('b', '', v.giaoTen), noi);
  giao.append(anhNpc(v.giao, v.giaoTen, 36), ai);
  if (v.chuong) {
    const th = h('div', 'nvs-thuong');
    th.append(h('small', '', 'Phần thưởng'), bienDanhHieu(v.chuong, 0.5));
    giao.append(th);
  }
  p.append(giao, h('div', 'nvs-muc-nho', 'CÁC BƯỚC'));
  const ds = h('div', 'nvs-buocs');
  const cur = v.duTra ? v.buoc.findIndex((b) => b.buoc.loai === 'bao') : v.hienTai;
  v.buoc.forEach((b, i) => ds.append(dongBuoc(b, i, i === cur)));
  p.append(ds, h('div', 'nvs-gian'));
  const nuts = h('div', 'nvs-nuts');
  const dang = d.theoDoi?.id === v.id;
  const td = h('button', `nvs-nut son${dang ? ' on' : ''}`);
  td.type = 'button';
  td.append(net(NV_MAT, 18, '#fff', '2.4'), dang ? 'Đang theo dõi' : 'Theo dõi');
  td.addEventListener('click', () => k.theoDoi(!dang));
  const di = h('button', 'nvs-nut giay');
  di.type = 'button';
  di.append(net(NV_BAN_DO, 18, '#B7412C', '2.2'), 'Đi tới');
  di.addEventListener('click', k.diToi);
  nuts.append(td, di);
  p.append(nuts);
  return p;
}

/* ---------- Đã xong ---------- */

export function trangXong(d: SoData): HTMLElement {
  const p = h('div', 'nvs-trang');
  const xong = CHUONG.filter((c) => d.daCo.includes(c));
  p.append(tieuDe('NHIỆM VỤ CHÍNH', `${xong.length} chương`));
  if (xong.length) p.append(...xong.map((c) => dongChuongKhac(c, 'xong')));
  else p.append(h('div', 'nvs-trong', 'Chưa xong chương nào.'));
  p.append(tieuDe('VIỆC PHỤ', `${d.t.phuXong.length} việc`));
  for (const v of d.t.phuXong) {
    const td: ViecTd = { loai: 'phu', id: v.viec.id, ten: v.viec.ten, phu: d.tenNpc(v.viec.npc), giao: v.viec.npc, giaoTen: d.tenNpc(v.viec.npc), canh: v.viec.canh, buoc: [], hienTai: -1, duTra: false, cho: false, chuong: null };
    p.append(dongPhu(td, d.tenCanh(v.viec.canh), null, true));
  }
  if (!d.t.phuXong.length) p.append(h('div', 'nvs-trong', 'Chưa xong việc phụ nào.'));
  return p;
}

/* ---------- Danh hiệu ---------- */

/** Dòng danh hiệu dưới tên trong ô xem trước (cùng kiểu trên cảnh). */
function xemTruoc(c: Chuong | null, ten: string): HTMLElement {
  const e = h('div', 'nvs-xem');
  const nhan = h('div', 'nvs-xem-nhan');
  nhan.append(h('span', 'nvs-xem-ten', ten));
  if (c) nhan.append(h('span', `nvs-xem-dh ${bacDanhHieu(c.so)}`, chuDanhHieu(c)));
  e.append(nhan);
  return e;
}

export function trangDanhHieu(d: SoData, chon: Chuong | null, k: { chon(c: Chuong): void; deo(c: Chuong): void }): HTMLElement {
  const p = h('div', 'nvs-trang');
  const dau = h('div', 'nvs-r nvs-dh-dau');
  dau.append(h('b', '', 'Danh hiệu'), h('span', '', `${d.daCo.length} / 9 · thang khoa cử`));
  const luoi = h('div', 'nvs-luoi');
  for (const c of CHUONG) {
    const co = d.daCo.includes(c);
    const o = h(co ? 'button' : 'div', `nvs-o${co ? '' : ' khoa'}${d.deo === c ? ' deo' : ''}${chon === c ? ' chon' : ''}`);
    if (o instanceof HTMLButtonElement) {
      o.type = 'button';
      o.addEventListener('click', () => k.chon(c));
    }
    if (d.deo === c) o.append(h('span', 'nvs-o-deo', 'Đang đeo'));
    const bien = h('span', 'nvs-o-bien');
    if (!co) bien.append(net(NV_KHOA, 12, '#A8977F', '2'));
    bien.append(bienDanhHieu(c, 0.6, !co));
    o.append(bien, h('span', 'nvs-o-ten', tenChuong(c)));
    luoi.append(o);
  }
  p.append(dau, luoi);
  const sel = chon ?? d.deo;
  const xt = h('div', 'nvs-xt');
  xt.append(h('span', '', sel ? `${sel.danhHieu} — chạm để đeo. Mặc định đeo danh hiệu cao nhất.` : 'Trả chương với Mặc Ông để nhận danh hiệu đầu tiên.'), xemTruoc(sel, d.ten));
  p.append(xt);
  if (sel && sel !== d.deo) {
    const b = h('button', 'nvs-nut giay rong');
    b.type = 'button';
    b.textContent = `Đeo ${sel.danhHieu}`;
    b.addEventListener('click', () => k.deo(sel));
    p.append(b);
  }
  return p;
}

/* ---------- Đạt mục tiêu ---------- */

export function trangDat(d: SoData, k: { nang(): void; deSau(): void }): HTMLElement {
  const p = h('div', 'nvs-trang nvs-dat');
  const mt = d.t.mt ?? 1;
  const o = h('div', 'nvs-dat-o');
  const buoc = d.t.chuong.reduce((s, c) => s + c.buoc.length, 0);
  o.append(h('small', '', 'MỤC TIÊU'), h('b', 'nvs-dat-cap', tenCapNv(mt)), h('span', '', `${d.t.chuong.length} / ${d.t.chuong.length} chương · ${buoc} bước · ${d.t.phuXong.length} việc phụ`));
  if (d.deo) o.append(bienDanhHieu(d.deo, 1.2));
  o.append(h('span', 'nvs-dat-an', 'ĐẠT'));
  const ke = mt < 7 ? CHUONG.find((c) => c.cap === mt + 1) : undefined;
  const loi = h('div', 'nvs-loi');
  loi.append(anhNpc('su-phu', 'Mặc Ông', 40));
  const bong = h('div', 'nvs-bong');
  bong.append(
    h('b', '', 'Mặc Ông'),
    h('span', '', `Giỏi lắm! Con đã tới đích ${tenCapNv(mt)}${d.deo ? `, xứng danh ${d.deo.danhHieu} của Học Đường` : ''}.${ke ? ` Muốn đi xa hơn, nâng mục tiêu lên ${tenCapNv(ke.cap)} — đường tới ${ke.vung} đang chờ.` : ''}`),
  );
  loi.append(bong);
  p.append(o, loi);
  if (ke) {
    p.append(tieuDe('TIẾP THEO'));
    const t = h('div', 'nvs-tiep');
    const sub = h('span', '');
    sub.append('Mở khi nâng mục tiêu · nhận ', h('b', '', ke.danhHieu));
    t.append(h('b', '', `${tenChuong(ke)} · ${ke.vung}`), sub);
    p.append(t);
  }
  p.append(h('div', 'nvs-gian'));
  const nuts = h('div', 'nvs-nuts doc');
  if (ke) {
    const n = h('button', 'nvs-nut son');
    n.type = 'button';
    n.textContent = `Nâng mục tiêu: ${tenCapNv(ke.cap)}`;
    n.addEventListener('click', k.nang);
    nuts.append(n);
  }
  const s = h('button', 'nvs-nut giay');
  s.type = 'button';
  s.textContent = 'Để sau';
  s.addEventListener('click', k.deSau);
  nuts.append(s);
  p.append(nuts);
  return p;
}
