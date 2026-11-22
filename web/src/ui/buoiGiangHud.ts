/**
 * HUD tối thiểu của buổi giảng (R-LOP-8 — thiết kế 2026-11-22.25 `BuoiGiang-*`): chữ trên cảnh "Buổi n · <chủ đề>" + dòng trạng thái
 * (biểu tượng sóng âm), nút tròn **Tạm dừng ↔ Tiếp tục** + **Nghe lại / Nghe đề** (kiểu cụm nút `#actions`, ô phím Space / R), nút đóng
 * tròn son (Esc), "Thầy đang chờ — …" khi tạm dừng, "Chạm để bỏ qua" lúc đi vào lớp. `body.buoi-giang` ẩn thanh công cụ, bản đồ nhỏ,
 * chat, joystick, cụm nút. Mọi chữ khác (bài, câu hỏi, đáp án) ở trên bảng đen 3D. DOM: createElement / textContent.
 */
import './buoiGiang.css';
import { h } from './chatText';
import { STROKE, svgIcon, type SvgNode } from './decorIcons';
import { ganPhim, phimNho } from './phimNho';
import { nhanNut } from '../zones/phimNut';
import { ICON_CLOSE } from './toolbarIcons';

const ICON_DUNG: readonly SvgNode[] = [
  ['rect', { x: '6', y: '5', width: '4', height: '14', rx: '1.5', fill: 'currentColor' }],
  ['rect', { x: '14', y: '5', width: '4', height: '14', rx: '1.5', fill: 'currentColor' }],
];
const ICON_CHAY: readonly SvgNode[] = [['path', { d: 'M8 5.5v13l10.5-6.5z', fill: 'currentColor' }]];
const ICON_LAI: readonly SvgNode[] = [['path', { d: 'M4 12a8 8 0 1 0 2.4-5.7' }], ['path', { d: 'M4 4v5h5' }]];
const ICON_SONG: readonly SvgNode[] = [['path', { d: 'M2 4v4M6 1v10M10 3v6M14 5v2', stroke: '#fff', 'stroke-width': '2', 'stroke-linecap': 'round' }]];

export interface BuoiGiangHudView {
  /** "Buổi n · <chủ đề>" / "Bài kiểm tra HSK n" */
  tieuDe: string;
  /** dòng trạng thái ("Từ 3 / 7 · đang giảng" …) */
  dong: string;
  dangDung: boolean;
  /** "Nghe lại" / "Nghe đề" */
  nghe: string;
  /** có nút Tạm dừng (bài kiểm tra: không) */
  coDung: boolean;
}

export interface BuoiGiangHudHooks {
  tamDung(): void;
  ngheLai(): void;
  dong(): void;
}

export class BuoiGiangHud {
  private readonly tieuDe = h('div', 'lg-chu lg-tieu-de');
  private readonly tenBuoi = h('b');
  private readonly trangThai = h('span');
  private readonly cho = h('div', 'lg-chu lg-cho', 'Thầy đang chờ — chạm Tiếp tục để nghe tiếp');
  private readonly boQua = h('div', 'lg-chu lg-bo-qua', 'Chạm để bỏ qua');
  private readonly nut = h('div', 'lg-nut');
  private readonly dung = h('button');
  private readonly dungNhan = h('span', 'lbl');
  private readonly dungO = h('div', 'act');
  private readonly nghe = h('button');
  private readonly ngheNhan = h('span', 'lbl');
  private readonly dongNut = h('button', 'lg-dong');
  private daDung: boolean | null = null;

  constructor(k: BuoiGiangHudHooks) {
    this.tieuDe.append(this.tenBuoi, this.trangThai);
    for (const [b, f, phim] of [
      [this.dung, k.tamDung, 'tamDung'],
      [this.nghe, k.ngheLai, 'ngheGiang'],
    ] as const) {
      b.type = 'button';
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        f();
      });
      ganPhim(b, phim);
    }
    this.dungO.append(this.dung, this.dungNhan);
    const ngheO = h('div', 'act');
    ngheO.append(this.nghe, this.ngheNhan);
    this.nghe.append(svgIcon(ICON_LAI, 22, undefined, { ...STROKE, 'stroke-width': '2.4' }));
    this.nut.append(this.dungO, ngheO);
    this.dongNut.type = 'button';
    this.dongNut.setAttribute('aria-label', 'Đóng buổi học');
    this.dongNut.append(svgIcon(ICON_CLOSE, 18, undefined, { ...STROKE, 'stroke-width': '3.4' }), phimNho(nhanNut('dong'), 'tp'));
    this.dongNut.addEventListener('click', (e) => {
      e.stopPropagation();
      k.dong();
    });
    for (const e of [this.tieuDe, this.cho, this.boQua, this.nut, this.dongNut]) {
      e.hidden = true;
      document.body.append(e);
    }
  }

  /** Hiện trạng thái buổi; `null` = ẩn hết (ngoài buổi / đang đi vào lớp). */
  show(v: BuoiGiangHudView | null): void {
    const on = !!v;
    this.tieuDe.hidden = this.nut.hidden = this.dongNut.hidden = !on;
    this.cho.hidden = !v?.dangDung;
    if (!v) return;
    this.tenBuoi.textContent = v.tieuDe;
    const song = svgIcon(ICON_SONG, 16, '0 0 16 12');
    song.setAttribute('height', '12');
    this.trangThai.replaceChildren(song, document.createTextNode(` ${v.dong}`));
    this.dungO.hidden = !v.coDung;
    if (this.daDung !== v.dangDung) {
      this.daDung = v.dangDung;
      this.dung.classList.toggle('on', v.dangDung);
      this.dung.setAttribute('aria-label', v.dangDung ? 'Tiếp tục' : 'Tạm dừng');
      this.dungNhan.textContent = v.dangDung ? 'Tiếp tục' : 'Tạm dừng';
      this.dung.querySelector('svg')?.remove();
      this.dung.prepend(svgIcon(v.dangDung ? ICON_CHAY : ICON_DUNG, 22));
    }
    this.ngheNhan.textContent = v.nghe;
    this.nghe.setAttribute('aria-label', v.nghe);
  }

  /** Chữ "Chạm để bỏ qua" lúc thầy trò đi vào lớp. */
  skip(on: boolean): void {
    this.boQua.hidden = !on;
  }

  /** Thân trang đang trong buổi (ẩn HUD khác). */
  set active(on: boolean) {
    document.body.classList.toggle('buoi-giang', on);
  }
}
