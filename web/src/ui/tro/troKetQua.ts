/**
 * Thẻ kết quả ván trò từ vựng Cung Ngọc (R-TRO-4/7/14, R-DIEM-7) — thiết kế 2026-12-02.2 (`TroCungNgoc-ket-qua-*-ngang`, đặc tả
 * "Trò Cung Ngọc — thẻ kết quả …"): thẻ kem 600 × 340 trong khung 844 × 390, **ô đề mây** (hình cắt `khung-de.webp` của bộ trò)
 * chồng mép trên, chip "Câu cá · Màn n", cột trái 3 sao + "x / 10 câu đúng" + dòng điểm đơn vị trò, cột phải ô "Đáp án câu vừa rồi"
 * (thua) + "Từ trong ván" cuộn (chạm từ → nghe âm, R-AM-5), nút son / kem; pháo giấy 5 màu đáy biển + bong bóng (thắng). Luồng
 * V-263: lớp tối hiện dần, thẻ phóng 95 → 100 %, sao bật lần lượt. Cũng dựng hộp **"Rời ván?"** (`moHopRoiVan`) và thẻ **"Đang
 * biên soạn"** (`theBienSoan`). Hoạt ảnh CSS (`tro.css`, tắt khi giảm chuyển động). DOM bằng `createElement`.
 */
import { phatTu } from '../amTu';
import { ICON_AGAIN, ICON_LIST, strokeIcon } from '../trucLamIcons';
import type { DiemDong, DiemMa } from '../../zones/diemTro';
import type { Tu } from '../../zones/tuVung/tu';
import { diemDong, diemIcon } from '../diemHinh';
import { ANH_KHUNG_DE, ANH_VO_SO } from './troArt';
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
  /** dòng điểm của trò "+4 Vảy cá" (đủ trần: "Hôm nay đã đủ 30 Vảy cá", `off`) — R-DIEM-7; `null` = không dòng */
  diem: DiemDong | null;
  coManSau: boolean;
}

export interface KetQuaNut {
  manSau(): void;
  choiLai(): void;
  chonMan(): void;
  /** tiếng bấm nút */
  tap(): void;
}

/** Hai lớp của màn trò: [layer] phủ cả màn (nền tối, pháo giấy), [khung] theo khung 844 × 390 (toạ độ artboard). */
export interface LopTro {
  layer: HTMLElement;
  khung: HTMLElement;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};

/** 5 màu pháo giấy đáy biển (đặc tả): san hô · vàng · ngọc biển · hồng · kem. */
const MAU_PHAO = ['#F07A6A', '#FFD84A', '#4FC3B5', '#F5A8C0', '#FFF3D6'];

const NS = 'http://www.w3.org/2000/svg';
const MUI_TEN = ['M6 6l6 6-6 6', 'M13 6l6 6-6 6'];

function svgPath(size: number, d: string, attrs: Record<string, string>): SVGSVGElement {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('width', String(size));
  s.setAttribute('height', String(size));
  s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS(NS, 'path');
  p.setAttribute('d', d);
  for (const [k, v] of Object.entries(attrs)) p.setAttribute(k, v);
  s.append(p);
  return s;
}

function veLoa(size = 15): SVGSVGElement {
  return svgPath(size, 'M4 9h4l5-4v14l-5-4H4z M16 9a4 4 0 0 1 0 6 M18.5 6.5a7.5 7.5 0 0 1 0 11', {
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '2',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
  });
}

/** Sao của thẻ (artboard: vàng `#FFD84A` viền `#C98A1E` + nét sáng; tắt xám `#D5DBDE`). */
function veSao(size: number, bat: boolean): SVGSVGElement {
  const s = svgPath(size, 'M12 2.2l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17l-5.9 3.3 1.3-6.6L2.5 9.1l6.6-.8z', {
    fill: bat ? '#FFD84A' : '#D5DBDE',
    stroke: bat ? '#C98A1E' : '#A6B0B5',
    'stroke-width': '1.4',
    'stroke-linejoin': 'round',
  });
  if (bat) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', 'M9.5 8.6l1.6-3.3');
    p.setAttribute('stroke', '#fff');
    p.setAttribute('stroke-width', '1.6');
    p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('opacity', '0.85');
    s.append(p);
  }
  return s;
}

/** Ô đề mây (hình cắt) + chữ Lora — [cls] chỉnh cỡ theo chỗ dùng. */
function oDeMay(chu: string, cls: string): HTMLElement {
  const o = el('div', `tro-de-may ${cls}`);
  const img = el('img');
  img.src = ANH_KHUNG_DE;
  img.alt = '';
  img.draggable = false;
  o.append(img, el('b', '', chu));
  return o;
}

/** Nút son (chính) / kem (phụ) của bộ trò. */
function nutTro(loai: 'son' | 'kem', text: string, icon: Element | null, act: () => void): HTMLButtonElement {
  const b = el('button', `tro-nut ${loai}`);
  b.type = 'button';
  if (icon) b.append(icon);
  b.append(text);
  b.addEventListener('click', act);
  return b;
}

/** Danh sách từ của ván (cuộn được); từ sai chữ son + viên "sai", có âm → loa, chạm nghe. */
function dsTu(ds: readonly TuDong[]): HTMLElement {
  const box = el('div', 'tro-tu');
  box.append(el('b', 'tro-nhan', 'Từ trong ván'));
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
    } else b.append(el('span', 'loa-trong'));
    li.append(b);
    ul.append(li);
  }
  box.append(ul);
  return box;
}

/** Pháo giấy + 6 bong bóng (thắng) — lớp phủ cả màn. */
function phaoVaBong(rand: () => number): HTMLElement {
  const phao = el('div', 'tro-phao');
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
  for (let k = 0; k < 6; k++) {
    const b = el('i', 'bong');
    const co = 7 + rand() * 6;
    b.style.setProperty('--x', `${8 + rand() * 84}%`);
    b.style.setProperty('--w', `${co}px`);
    b.style.setProperty('--h', `${co}px`);
    b.style.setProperty('--d', `${Math.round(1500 + rand() * 340)}ms`);
    b.style.setProperty('--dl', `${Math.round(rand() * 300)}ms`);
    phao.append(b);
  }
  return phao;
}

/** Dựng thẻ (nền tối vào [lop.layer], thẻ vào [lop.khung]) với hoạt ảnh mở; trả hàm gỡ. */
export function moTheKetQua(lop: LopTro, k: KetQuaThe, on: KetQuaNut, rand: () => number = Math.random): () => void {
  const dim = el('div', 'tro-dim tro-hien');
  const the = el('section', 'tro-the tro-hien');
  the.setAttribute('aria-label', 'Kết quả ván');
  the.setAttribute('aria-live', 'polite');
  the.append(oDeMay(k.thua ? k.thuaChu : 'Hoàn thành!', k.thua ? 'thua' : 'thang'), el('span', 'tro-chip', `${k.ten} · Màn ${k.man}`));
  // cột trái: sao giữa to (64) hai bên 50, số câu đúng, dòng điểm
  const trai = el('div', 'tro-trai');
  const sao = el('div', 'tro-sao');
  sao.setAttribute('aria-label', `${k.sao} sao`);
  for (let i = 0; i < 3; i++) {
    const s = el('span', i < k.sao ? 'bat' : 'tat');
    s.append(veSao(i === 1 ? 64 : 50, i < k.sao));
    if (i < k.sao) s.style.animationDelay = `${KET_THUC.saoMs[i]}ms`;
    sao.append(s);
  }
  const dung = el('div', 'tro-dung', `${k.dung} / ${k.tong}`);
  dung.append(el('span', '', 'câu đúng'));
  trai.append(sao, dung);
  if (k.diem) {
    const o = el('div', 'tro-o-diem');
    o.append(diemDong(k.diem, 22));
    trai.append(o);
  }
  // cột phải: đáp án câu thua + từ trong ván
  const phai = el('div', 'tro-phai');
  const dapAn = k.thua ? k.dapAn : null;
  if (dapAn) {
    const dap = el('div', 'tro-dap');
    const chu = el('div', 'chu');
    chu.append(el('span', 'tro-nhan-son', 'Đáp án câu vừa rồi'));
    const dong = el('div', 'dong');
    dong.append(el('span', 'han', dapAn.han), el('span', 'py', `${dapAn.pinyin} · ${dapAn.nghia}`));
    chu.append(dong);
    dap.append(chu);
    const t = k.tu.find((x) => x.han === dapAn.han)?.tu;
    if (t?.am) {
      const loa = el('button', 'loa');
      loa.type = 'button';
      loa.title = `Nghe ${dapAn.pinyin}`;
      loa.append(veLoa(16));
      loa.addEventListener('click', () => phatTu(t));
      dap.append(loa);
    }
    phai.append(dap);
  }
  if (k.tu.length) phai.append(dsTu(k.tu));
  // nút đáy giữa
  const btns = el('div', 'tro-nuts');
  const bam = (act: () => void) => () => {
    on.tap();
    act();
  };
  const lai = (cls: 'son' | 'kem') => nutTro(cls, 'Chơi lại', strokeIcon(cls === 'son' ? 18 : 17, ICON_AGAIN, cls === 'son' ? 2.6 : 2.4), bam(() => on.choiLai()));
  if (!k.thua && k.coManSau) btns.append(nutTro('son', 'Màn sau', strokeIcon(18, MUI_TEN, 2.6), bam(() => on.manSau())), lai('kem'));
  else btns.append(lai('son'));
  btns.append(nutTro('kem', 'Chọn màn', strokeIcon(17, ICON_LIST, 2.4), bam(() => on.chonMan())));
  the.append(trai, phai, btns);
  lop.layer.insertBefore(dim, lop.khung);
  lop.khung.append(the);
  const phao = k.thua ? null : phaoVaBong(rand);
  if (phao) lop.layer.append(phao);
  return () => {
    dim.remove();
    the.remove();
    phao?.remove();
  };
}

/** Hộp "Rời ván?" (artboard `TroCungNgoc-roi-van-ngang`): thẻ kem 320 + ô đề mây; [phu] = "Đang câu được x / 10 — …". Trả hàm gỡ. */
export function moHopRoiVan(lop: LopTro, phu: string, on: { oLai(): void; roi(): void }): () => void {
  const dim = el('div', 'tro-dim hop tro-hien');
  const hop = el('section', 'tro-hop tro-hien');
  hop.setAttribute('role', 'alertdialog');
  hop.setAttribute('aria-label', 'Rời ván?');
  const chu = el('p', 'tro-hop-chu', 'Ván này không được tính.');
  chu.append(el('br'), el('span', '', phu));
  const nuts = el('div', 'tro-hop-nuts');
  const oLai = nutTro('son', 'Ở lại', null, () => on.oLai());
  nuts.append(oLai, nutTro('kem', 'Rời ván', null, () => on.roi()));
  hop.append(oDeMay('Rời ván?', 'hop'), chu, nuts);
  lop.layer.insertBefore(dim, lop.khung);
  lop.khung.append(hop);
  oLai.focus({ preventScroll: true });
  return () => {
    dim.remove();
    hop.remove();
  };
}

/** Thẻ "Đang biên soạn — sắp có" giữa màn chọn màn rỗng (artboard `TroCungNgoc-bien-soan-ngang`); trả hàm gỡ. */
export function theBienSoan(khung: HTMLElement, loi: string): () => void {
  const the = el('section', 'tro-bien-soan');
  const img = el('img');
  img.src = ANH_VO_SO;
  img.alt = '';
  const chu = el('div', 'chu');
  chu.append(el('b', '', 'Đang biên soạn — sắp có'), el('span', '', loi));
  the.append(img, chu);
  khung.append(the);
  return () => the.remove();
}

/** Viên kem điểm trên trái màn chọn màn (artboard `TroCungNgoc-chon-man-diem-ngang`): hình đơn vị 26 + tổng + đơn vị + "Hôm nay n / 30". */
export function vienDiem(khung: HTMLElement, ma: DiemMa, don: string, tong: number, homNay: number, tran: number): () => void {
  const v = el('div', 'tro-vien-diem');
  v.setAttribute('aria-label', `${tong} ${don}, hôm nay ${homNay} / ${tran}`);
  const so = el('div', 'so');
  const b = el('b', '', `${tong} `);
  b.append(el('span', '', don));
  so.append(b, el('span', 'hom-nay', `Hôm nay ${homNay} / ${tran}`));
  v.append(diemIcon(ma, 26), so);
  khung.append(v);
  return () => v.remove();
}
