/**
 * Thẻ kết quả trò Nghe thanh (thiết kế 2026-12-12.4 — `NgheThanh-dat-*`, `NgheThanh-truot-ngang`): thẻ Cung Ngọc 600 × 340 (dùng lại mảnh
 * `tro/troKetQua.ts` + `tro.css`), chip "Nghe thanh", sao (8/8 = 3 · 7/8 = 2 · 6/8 = 1), "x / 8 âm đúng", cột phải "Âm trong ván" (âm có
 * dấu · hình viện · "thanh n", âm sai chữ son + "· bạn chọn thanh m" + viên "sai", loa nghe lại). Đạt: ô đề "Hoàn thành!", nút son
 * "Tiếp ›" + kem "Chơi lại" (Chuông Rùa — không xét qua: chỉ "Tiếp"); trượt: ô đề "Chưa qua — nghe lại nhé", sao xám, dòng son
 * "cần 6 / 8 để qua", son "Chơi lại" + kem "Rời ván". DOM bằng `createElement`.
 */
import { amThoaiPath } from '../zones/truyen/am';
import { coDau, maAmThanh, type Luot, type Thanh } from '../zones/truyen/ngheThanh';
import { phatAm } from './amTu';
import { h } from './chatText';
import { hinhVien } from './ngheThanhO';
import { KET_THUC } from './tro/troHieuUng';
import { nutTro, oDeMay, phaoVaBong, veLoa, veSao, type LopTro } from './tro/troKetQua';
import { ICON_AGAIN, strokeIcon } from './trucLamIcons';

export interface KetQuaNghe {
  luot: readonly Luot[];
  chon: readonly (Thanh | null)[];
  dung: number;
  sao: number;
  qua: boolean;
  /** số đúng cần để qua; 0 = không xét qua (Chuông Rùa) */
  dat: number;
}

export interface KetQuaNgheNut {
  tiep(): void;
  choiLai(): void;
  roi(): void;
  tap(): void;
}

/** Danh sách "Âm trong ván" (cuộn): âm Lora 19 · hình viện 16 · "thanh n" (sai: "· bạn chọn thanh m" + "sai") · loa. */
function dsAm(k: KetQuaNghe): HTMLElement {
  const box = h('div', 'tro-tu nt-ds');
  box.append(h('b', 'tro-nhan', 'Âm trong ván'));
  const ul = h('ul');
  k.luot.forEach((l, i) => {
    const sai = k.chon[i] !== l.thanh;
    const src = amThoaiPath(maAmThanh(l.am, l.thanh));
    const b = h('button', sai ? 'sai' : '');
    b.type = 'button';
    b.disabled = !src;
    const thanh = h('span', 'ng', `thanh ${l.thanh}`);
    const m = k.chon[i];
    if (sai && m) thanh.append(h('span', 'nt-chon', ` · bạn chọn thanh ${m}`));
    b.append(h('span', 'nt-am-ds', coDau(l.am, l.thanh)), hinhVien(l.thanh, 16), thanh);
    if (sai) b.append(h('span', 'dau-sai', 'sai'));
    if (src) {
      b.append(veLoa());
      b.title = `Nghe ${coDau(l.am, l.thanh)}`;
      b.addEventListener('click', () => phatAm(src));
    } else b.append(h('span', 'loa-trong'));
    const li = h('li');
    li.append(b);
    ul.append(li);
  });
  box.append(ul);
  return box;
}

/** Dựng thẻ (nền tối vào [lop.layer], thẻ vào [lop.khung]); trả hàm gỡ. */
export function moKetQuaNghe(lop: LopTro, k: KetQuaNghe, on: KetQuaNgheNut): () => void {
  const dim = h('div', 'tro-dim tro-hien');
  const the = h('section', 'tro-the tro-hien');
  the.setAttribute('aria-label', 'Kết quả ván');
  the.setAttribute('aria-live', 'polite');
  the.append(k.qua ? oDeMay('Hoàn thành!', 'thang') : oDeMay('Chưa qua — nghe lại nhé', 'thua nt-truot'), h('span', 'tro-chip', 'Nghe thanh'));
  const trai = h('div', 'tro-trai');
  const sao = h('div', 'tro-sao');
  sao.setAttribute('aria-label', `${k.sao} sao`);
  for (let i = 0; i < 3; i++) {
    const bat = k.qua && i < k.sao;
    const s = h('span', bat ? 'bat' : 'tat');
    s.append(veSao(i === 1 ? 64 : 50, bat));
    if (bat) s.style.animationDelay = `${KET_THUC.saoMs[i]}ms`;
    sao.append(s);
  }
  const dung = h('div', 'tro-dung', `${k.dung} / ${k.luot.length}`);
  dung.append(h('span', '', 'âm đúng'));
  trai.append(sao, dung);
  if (!k.qua) trai.append(h('div', 'nt-can', `cần ${k.dat} / ${k.luot.length} để qua`));
  const phai = h('div', 'tro-phai');
  phai.append(dsAm(k));
  const btns = h('div', 'tro-nuts');
  const bam = (act: () => void) => () => {
    on.tap();
    act();
  };
  const lai = (cls: 'son' | 'kem'): HTMLButtonElement =>
    nutTro(cls, 'Chơi lại', strokeIcon(cls === 'son' ? 18 : 17, ICON_AGAIN, cls === 'son' ? 2.6 : 2.4), bam(() => on.choiLai()));
  let chinh: HTMLButtonElement;
  if (k.qua) {
    chinh = nutTro('son', 'Tiếp', null, bam(() => on.tiep()));
    chinh.append(strokeIcon(18, ['M9 6l6 6-6 6'], 2.6));
    btns.append(chinh);
    if (k.dat > 0) btns.append(lai('kem'));
  } else {
    chinh = lai('son');
    chinh.classList.add('nt-rong');
    btns.append(chinh, nutTro('kem', 'Rời ván', null, bam(() => on.roi())));
  }
  the.append(trai, phai, btns);
  lop.layer.insertBefore(dim, lop.khung);
  lop.khung.append(the);
  const phao = k.qua ? phaoVaBong(Math.random) : null;
  if (phao) lop.layer.append(phao);
  chinh.focus({ preventScroll: true });
  return () => {
    dim.remove();
    the.remove();
    phao?.remove();
  };
}
