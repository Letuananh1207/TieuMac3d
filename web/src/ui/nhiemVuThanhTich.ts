/**
 * Trang **Thành tích** của sổ nhiệm vụ (R-NHIEM-8; thiết kế 2026-12-03.3 — `SoNhiemVu-thanh-tich-{doc,ngang}`): "‹ Nhiệm vụ", Danh hiệu
 * (lưới 3 × 3 + ô xem trước nhãn tên + "Đeo {tên}"), dòng "Tên đệ tử" + "Đổi tên" (2026-12-12.9), Đã xong (chương mới trước + việc phụ đã trả, 3 dòng + "Xem thêm"). Thuần dựng DOM.
 */
import { CHUONG } from '../zones/nhiemVu/chuong';
import type { Chuong } from '../zones/nhiemVu/kieu';
import { bacDanhHieu, chuDanhHieu, tenChuong } from '../zones/nhiemVu/xem';
import { h } from './chatText';
import { BUT, svg } from './chonDeTuDom';
import './datTen.css';
import { bienDanhHieu, chuHan, net, NV_KHOA, NV_TRAI, NV_XONG, NV_XUONG } from './nhiemVuNet';
import type { SoData } from './nhiemVuSoTrang';

const nut = (cls: string): HTMLButtonElement => {
  const b = h('button', cls);
  b.type = 'button';
  return b;
};

/** "‹ Nhiệm vụ" quay lại. */
export function nutQuay(quay: () => void): HTMLElement {
  const q = nut('nvs-quay');
  q.append(net(NV_TRAI, 15, '#B7412C', '2.6'), 'Nhiệm vụ');
  q.addEventListener('click', quay);
  return q;
}

/** "‹ Nhiệm vụ" + dòng "Tên đệ tử {tên}" + viên "✎ Đổi tên" (thiết kế 2026-12-12.9 `DatTen-so-ngang`, R-NV-8). */
export function hangQuay(quay: () => void, ten: string, doiTen: () => void): HTMLElement {
  const hang = h('div', 'nvs-quay-hang');
  const t = h('span', 'nvs-ten');
  const b = nut('nvs-doi-ten');
  b.append(svg(15, '0 0 24 24', BUT), 'Đổi tên');
  b.addEventListener('click', doiTen);
  t.append('Tên đệ tử', h('b', '', ten), b);
  hang.append(nutQuay(quay), t);
  return hang;
}

/** Nhãn tên + dòng danh hiệu trong ô xem trước (cùng kiểu trên cảnh). */
function xemTruoc(c: Chuong | null, ten: string): HTMLElement {
  const e = h('div', 'nvs-xem');
  const nhan = h('div', 'nvs-xem-nhan');
  nhan.append(h('span', 'nvs-xem-ten', ten));
  if (c) nhan.append(h('span', `nvs-xem-dh ${bacDanhHieu(c.so)}`, chuDanhHieu(c)));
  e.append(nhan);
  return e;
}

export function mucDanhHieu(d: SoData, chon: Chuong | null, k: { chon(c: Chuong): void; deo(c: Chuong): void }): HTMLElement[] {
  const dau = h('div', 'nvs-tt-dau');
  dau.append(h('b', '', 'Danh hiệu'), h('span', '', `${d.daCo.length} / 9 · chạm danh hiệu đã có để đeo`));
  const luoi = h('div', 'nvs-luoi');
  for (const c of CHUONG) {
    const co = d.daCo.includes(c);
    const o = h(co ? 'button' : 'div', `nvs-o${co ? '' : ' khoa'}${d.deo === c ? ' deo' : ''}${chon === c && d.deo !== c ? ' chon' : ''}`);
    if (o instanceof HTMLButtonElement) {
      o.type = 'button';
      o.setAttribute('aria-label', c.danhHieu);
      o.addEventListener('click', () => k.chon(c));
    }
    if (d.deo === c) o.append(h('span', 'nvs-o-deo', 'Đang đeo'));
    const bien = h('span', 'nvs-o-bien');
    if (!co) bien.append(net(NV_KHOA, 11, '#A8977F', '2'));
    bien.append(bienDanhHieu(c, 0.6, !co));
    o.append(bien);
    luoi.append(o);
  }
  const sel = chon ?? d.deo;
  const xt = h('div', 'nvs-xt');
  const ben = h('div', 'nvs-chu');
  if (sel) {
    const s = h('span', 'nvs-xt-chu');
    s.append('Đang xem: ', h('b', '', sel.danhHieu));
    ben.append(s);
    if (sel !== d.deo) {
      const b = nut('nvs-nut-giay nho');
      b.textContent = `Đeo ${sel.danhHieu}`;
      b.addEventListener('click', () => k.deo(sel));
      ben.append(b);
    } else ben.append(h('span', 'nvs-xt-phu', 'Đang đeo — hiện dưới tên nhân vật.'));
  } else ben.append(h('span', 'nvs-xt-phu', 'Trả chương với Mặc Ông để nhận danh hiệu đầu tiên.'));
  xt.append(xemTruoc(sel, d.ten), ben);
  return [dau, luoi, xt];
}

/** Đã xong: chương (mới trước) + việc phụ đã trả; 3 dòng đầu + "Xem thêm n việc đã xong". */
export function mucDaXong(d: SoData, them: boolean, moThem: () => void): HTMLElement[] {
  const chuong = CHUONG.filter((c) => d.daCo.includes(c)).reverse();
  const dau = h('div', 'nvs-tt-dau');
  dau.append(h('b', '', 'Đã xong'), h('span', '', `${chuong.length} chương · ${d.t.phuXong.length} việc phụ`));
  const dong: HTMLElement[] = [];
  for (const c of chuong) {
    const e = h('div', 'nvs-xong');
    const tron = h('span', 'nvs-xong-tron');
    tron.append(net(NV_XONG, 14, '#fff', '3'));
    const chu = h('div', 'nvs-chu');
    chu.append(h('b', '', tenChuong(c)), h('span', '', c.vung));
    e.append(tron, chu, bienDanhHieu(c, 0.5));
    dong.push(e);
  }
  for (const v of d.t.phuXong) {
    const e = h('div', 'nvs-xong');
    const tron = h('span', 'nvs-xong-tron');
    tron.append(net(NV_XONG, 14, '#fff', '3'));
    const chu = h('div', 'nvs-chu');
    chu.append(chuHan('b', '', v.viec.ten), h('span', '', `${d.tenNpc(v.viec.npc)} · ${d.tenCanh(v.viec.canh)}`));
    e.append(tron, chu);
    dong.push(e);
  }
  const out: HTMLElement[] = [dau];
  if (!dong.length) out.push(h('div', 'nvs-trong', 'Chưa xong chương hay việc phụ nào.'));
  out.push(...(them ? dong : dong.slice(0, 3)));
  if (!them && dong.length > 3) {
    const b = nut('nvs-them');
    b.append(`Xem thêm ${dong.length - 3} việc đã xong`, net(NV_XUONG, 14, '#B7412C', '2.6'));
    b.addEventListener('click', moThem);
    out.push(b);
  }
  return out;
}
