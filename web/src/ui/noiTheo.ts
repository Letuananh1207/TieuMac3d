/**
 * Thanh **Nói theo** dùng lại (R-VAT-4, R-TU-3 — cùng kiểu nút micro son + "Giống rồi" / "Chưa giống" của thẻ từ, lớp `tt-*` ở
 * `tuVat.css`): thu 3 giây (`ThuAm`) → nghe mình → nghe mẫu → tự chấm; không thu được → cách cũ (mẫu → chờ → mẫu). Bản thu không
 * lưu, bỏ khi `dung()`. Một nguồn cho thẻ từ (R-VAT-3) và trang từ của Sổ từ (R-VAT-6). Bản máy tính: ô phím nhỏ R / 1 / 2 trên nút,
 * phím gọi `bam()` / `chamPhim()` (R-DIEU-9). DOM dựng bằng createElement / textContent.
 */
import { nhanNut } from '../zones/phimNut';
import { CHO_NOI_GIAY, noiTheoCach, THU_GIAY } from '../zones/tuVatView';
import type { Tu } from '../zones/tuVung/tu';
import { phatTu } from './amTu';
import { h } from './chatText';
import { STROKE, svgIcon } from './decorIcons';
import { phimNho } from './phimNho';
import { ThuAm } from './thuAm';
import { ICON_DAT, ICON_MIC } from './tuVatIcons';

/** chờ âm mẫu phát xong (ms) — như thẻ từ */
const MAU_MS = 1300;
const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** Ô phím nhỏ: component chung `ui/phimNho.ts` (R-DIEU-9); giữ tên cũ cho thẻ từ / Sổ từ. */
export { phimNho };

export class NoiTheo {
  readonly el = h('div', 'nt');
  private readonly mic = h('button', 'tt-mic');
  private readonly micText = h('span', 'nhan');
  private readonly dat = h('span', 'tt-dat');
  private readonly chuaAm = h('span', 'tt-chua-am', 'Chưa có âm');
  private readonly cham = h('div', 'tt-cham');
  private readonly thuAm = new ThuAm();
  private tu: Tu | null = null;
  private ban: string | null = null;
  /** lần đặt từ — việc của lần cũ về muộn thì bỏ */
  private lan = 0;

  /** [said] = "Giống rồi" (sao ở Sổ từ). */
  constructor(private readonly said: (t: Tu) => void) {
    this.mic.type = 'button';
    const song = h('span', 'tt-song');
    for (let i = 0; i < 12; i++) song.append(h('i'));
    this.dat.append(svgIcon(ICON_DAT, 20, undefined, { ...STROKE, 'stroke-width': '3.2' }));
    this.mic.append(svgIcon(ICON_MIC, 22, undefined, { ...STROKE, 'stroke-width': '2.2' }), this.micText, this.chuaAm, song, this.dat, phimNho(nhanNut('noiTheo')));
    this.mic.addEventListener('click', () => void this.noi());
    const co = h('button', 'tt-co', 'Giống rồi');
    const chua = h('button', 'tt-chua', 'Chưa giống');
    co.type = chua.type = 'button';
    co.append(phimNho(nhanNut('giongRoi')));
    chua.append(phimNho(nhanNut('chuaGiong')));
    co.addEventListener('click', () => this.tuCham(true));
    chua.addEventListener('click', () => this.tuCham(false));
    this.cham.append(co, chua);
    this.el.append(this.mic, this.cham);
  }

  /** Đặt từ [t] ([star] = đã nói được) — về trạng thái sẵn sàng, bỏ bản thu cũ. */
  datTu(t: Tu, star: boolean): void {
    this.dung();
    this.tu = t;
    this.dat.hidden = !star;
    this.ready();
  }

  /** Dừng việc đang làm (rời trang từ / đóng sổ) + bỏ bản thu. */
  dung(): void {
    this.lan++;
    this.thuAm.bo(this.ban);
    this.ban = null;
    if (this.tu) this.ready();
  }

  /** Phím R: sẵn sàng → bắt đầu; đang thu → dừng thu sớm (nghe lại ngay); đang phát → dừng lượt. */
  bam(): void {
    if (!this.tu || this.mic.disabled) return;
    if (!this.mic.classList.contains('dang')) return void this.noi();
    if (this.thuAm.dangThu) this.thuAm.dungThu();
    else this.dung();
  }

  /** Phím 1 / 2: tự chấm khi hai nút đang hiện. `false` = chưa tới lúc chấm. */
  chamPhim(giong: boolean): boolean {
    if (this.cham.hidden) return false;
    this.tuCham(giong);
    return true;
  }

  private ready(): void {
    this.mic.classList.remove('dang');
    this.mic.disabled = noiTheoCach(this.thuAm.micOk, !!this.tu?.am) === 'tat';
    const im = this.mic.disabled && !this.tu?.am; // không có âm mẫu, không thu được (thiết kế 2026-12-02.3)
    this.mic.classList.toggle('im', im);
    this.chuaAm.hidden = !im;
    this.micText.textContent = 'Nói theo';
    this.cham.hidden = true;
  }

  private async noi(): Promise<void> {
    const t = this.tu;
    if (!t || this.mic.classList.contains('dang')) return;
    const lan = ++this.lan;
    this.thuAm.bo(this.ban);
    this.ban = null;
    this.cham.hidden = true;
    this.mic.classList.add('dang');
    const con = (): boolean => lan === this.lan;
    if (this.thuAm.micOk) {
      this.micText.textContent = 'Đang nghe bé nói…';
      const url = await this.thuAm.thu(THU_GIAY * 1000);
      if (!con()) return void (url && URL.revokeObjectURL(url));
      if (url) {
        this.ban = url;
        this.micText.textContent = 'Nghe lại…';
        await this.thuAm.nghe(url);
        if (!con()) return;
        if (phatTu(t)) await wait(MAU_MS);
        if (con()) this.xong();
        return;
      }
    }
    if (!t.am) return this.ready();
    const buoc: readonly (readonly [string, boolean, number])[] = [['Nghe mẫu…', true, MAU_MS], ['Bé nói theo nào…', false, CHO_NOI_GIAY * 1000], ['Nghe lại mẫu…', true, MAU_MS]];
    for (const [text, mau, ms] of buoc) {
      this.micText.textContent = text;
      if (mau) phatTu(t);
      await wait(ms);
      if (!con()) return;
    }
    this.xong();
  }

  private xong(): void {
    this.mic.classList.remove('dang');
    this.micText.textContent = 'Nói lại';
    this.cham.hidden = false;
  }

  private tuCham(giong: boolean): void {
    this.cham.hidden = true;
    this.micText.textContent = 'Nói theo';
    const t = this.tu;
    if (!giong || !t) return;
    this.dat.hidden = false;
    this.said(t);
  }
}
