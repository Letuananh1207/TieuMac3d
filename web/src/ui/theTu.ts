/**
 * Thẻ từ (R-VAT-3, R-VAT-4 — thiết kế 2026-11-21.3 `huong-a.png`): giấy kem viền gỗ góc dưới phải (dọc: giữa, trên thanh) — hình
 * vật = hình Gemini của từ (`hinhTu`, 2026-11-21.5) → thiếu thì ảnh chụp nhỏ chính vật (V-153, `anhVat.ts`) → không có thì bỏ, pinyin là chính, **pinyin to**, chữ Hán nhỏ, nghĩa tiếng Việt, nút nghe tròn, thanh **micro Nói theo**
 * (thu 3 giây → nghe mình → nghe mẫu → "Giống rồi" / "Chưa giống"; không thu được → cách cũ R-TU-3), nút "Sổ từ". Đóng: nút ×,
 * chạm cảnh, quay lại (nơi ghép gọi `close`). Bản thu bỏ khi đóng. DOM dựng bằng createElement / textContent.
 */
import './tuVat.css';
import { CHO_NOI_GIAY, noiTheoCach, THU_GIAY } from '../zones/tuVatView';
import type { Tu } from '../zones/tuVung/tu';
import { phatTu } from './amTu';
import { h } from './chatText';
import { STROKE, svgIcon } from './decorIcons';
import { ICON_CLOSE } from './toolbarIcons';
import { ThuAm } from './thuAm';
import { ICON_DAT, ICON_LOA, ICON_MIC } from './tuVatIcons';

const NET = { ...STROKE, 'stroke-width': '2.2' };
/** chờ âm mẫu phát xong (ms) — amTu không báo hết bài; từ ngắn ≈ 1 giây */
const MAU_MS = 1300;

const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** Nút nghe tròn (thẻ từ, cuộn nhiệm vụ, ô Sổ từ dùng chung). */
export function ngheButton(t: Tu, size = 30): HTMLButtonElement {
  const b = h('button', t.am ? 'tv-nghe' : 'tv-nghe im');
  b.type = 'button';
  b.setAttribute('aria-label', `Nghe ${t.pinyin}`);
  b.append(svgIcon(ICON_LOA, size, undefined, NET));
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    phatTu(t);
  });
  return b;
}

/** Nhãn cấp HSK của từ ("HSK 1", "HSK 2", …) — cấp lấy từ `Tu.cap` (nguồn sổ HSK), không gõ tay; chữ không có chữ Hán (R-HUD-4). */
export function nhanCap(t: Tu, cls = 'tv-cap'): HTMLSpanElement {
  const n = h('span', `${cls} cap-${t.cap}`, `HSK ${t.cap}`);
  n.setAttribute('aria-label', `Cấp HSK ${t.cap}`);
  return n;
}

export interface TheTuHooks {
  /** "Giống rồi" → sao ở Sổ từ (R-VAT-4) */
  said(t: Tu): void;
  openSoTu(): void;
  closed(): void;
}

export class TheTu {
  private readonly root = h('section');
  private readonly hinh = h('img', 'tt-hinh');
  private readonly py = h('b');
  private readonly han = h('span', 'han');
  private readonly nghia = h('div', 'tt-nghia');
  private readonly ngheHost = h('span');
  private cap: HTMLElement = h('span');
  private readonly mic = h('button', 'tt-mic');
  private readonly micText = h('span', 'nhan');
  private readonly dat = h('span', 'tt-dat');
  private readonly cham = h('div', 'tt-cham');
  private readonly thuAm = new ThuAm();
  private tu: Tu | null = null;
  private ban: string | null = null;
  /** lần mở — việc của lần mở cũ về muộn thì bỏ */
  private lan = 0;

  constructor(private readonly hooks: TheTuHooks) {
    this.root.id = 'theTu';
    this.root.hidden = true;
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', 'Thẻ từ');
    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    const dong = h('button', 'tt-dong');
    dong.type = 'button';
    dong.setAttribute('aria-label', 'Đóng thẻ từ');
    dong.append(svgIcon(ICON_CLOSE, 16, undefined, { ...STROKE, 'stroke-width': '3.4' }));
    dong.addEventListener('click', () => this.close());
    const tren = h('div', 'tt-tren');
    const tu = h('div', 'tt-tu');
    this.han.lang = 'zh';
    tu.append(this.py, this.han);
    this.hinh.alt = '';
    this.hinh.hidden = true;
    tren.append(this.hinh, tu, this.ngheHost);
    this.mic.type = 'button';
    const song = h('span', 'tt-song');
    for (let i = 0; i < 12; i++) song.append(h('i'));
    this.dat.append(svgIcon(ICON_DAT, 20, undefined, { ...STROKE, 'stroke-width': '3.2' }));
    this.mic.append(svgIcon(ICON_MIC, 22, undefined, NET), this.micText, song, this.dat);
    this.mic.addEventListener('click', () => void this.noiTheo());
    const co = h('button', 'tt-co', 'Giống rồi');
    const chua = h('button', 'tt-chua', 'Chưa giống');
    co.type = chua.type = 'button';
    co.addEventListener('click', () => this.tuCham(true));
    chua.addEventListener('click', () => this.tuCham(false));
    this.cham.append(co, chua);
    const so = h('button', 'tt-so', 'Sổ từ');
    so.type = 'button';
    so.addEventListener('click', () => {
      this.close();
      this.hooks.openSoTu();
    });
    this.root.append(dong, this.cap, tren, this.nghia, this.mic, this.cham, so);
    document.body.append(this.root);
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  /** Từ đang mở. */
  get word(): string | null {
    return this.isOpen ? (this.tu?.id ?? null) : null;
  }

  /** Ảnh vật của từ đang mở (ảnh vừa chụp xong khi thẻ đang mở → hiện luôn); `null` = không hình. */
  setAnh(word: string, url: string | null): void {
    if (this.tu?.id !== word) return;
    this.hinh.hidden = !url;
    if (url) this.hinh.src = url;
    else this.hinh.removeAttribute('src');
  }

  /** Thẻ mở từ Sổ từ (nổi trên Sổ từ, không gắn vật trong cảnh — R-VAT-6). */
  get trenSo(): boolean {
    return this.isOpen && this.root.classList.contains('tren-so');
  }

  /** Mở thẻ từ [t] ([star] = đã nói được, [anh] = ảnh vật) và phát âm (R-VAT-3); [trenSo] = mở từ ô Sổ từ (R-VAT-6). */
  open(t: Tu, star: boolean, anh: string | null = null, trenSo = false): void {
    this.root.classList.toggle('tren-so', trenSo);
    this.dropRecording();
    this.lan++;
    this.tu = t;
    this.py.textContent = t.pinyin;
    this.han.textContent = t.han;
    this.setAnh(t.id, anh);
    this.nghia.textContent = t.meaning;
    this.cap.replaceWith((this.cap = nhanCap(t, 'tv-cap tt-cap')));
    this.ngheHost.replaceChildren(ngheButton(t, 30));
    this.root.hidden = false;
    this.showDat(star);
    this.ready();
    phatTu(t);
  }

  close(): void {
    if (!this.isOpen) return;
    this.lan++;
    this.dropRecording();
    this.root.hidden = true;
    this.hooks.closed();
  }

  /** Nút micro ở trạng thái sẵn sàng theo cách Nói theo hiện có. */
  private ready(): void {
    const t = this.tu;
    const cach = noiTheoCach(this.thuAm.micOk, !!t?.am);
    this.mic.classList.remove('dang');
    this.mic.disabled = cach === 'tat';
    this.micText.textContent = 'Nói theo';
    this.cham.hidden = true;
  }

  private showDat(on: boolean): void {
    this.dat.hidden = !on;
  }

  /** Nói theo (R-VAT-4): thu 3 giây → nghe mình → nghe mẫu → tự chấm; không thu được → cách cũ R-TU-3. */
  private async noiTheo(): Promise<void> {
    const t = this.tu;
    if (!t || this.mic.classList.contains('dang')) return;
    const lan = this.lan;
    this.dropRecording();
    this.cham.hidden = true;
    this.mic.classList.add('dang');
    if (this.thuAm.micOk) {
      this.micText.textContent = 'Đang nghe bé nói…';
      const url = await this.thuAm.thu(THU_GIAY * 1000);
      if (lan !== this.lan) return void (url && URL.revokeObjectURL(url));
      if (url) {
        this.ban = url;
        this.micText.textContent = 'Nghe lại…';
        await this.thuAm.nghe(url);
        if (lan !== this.lan) return;
        if (phatTu(t)) await wait(MAU_MS);
        if (lan !== this.lan) return;
        this.doneRound();
        return;
      }
      // bị từ chối / không thu được → cách cũ ngay lần này
    }
    if (!t.am) {
      this.ready();
      return;
    }
    this.micText.textContent = 'Nghe mẫu…';
    phatTu(t);
    await wait(MAU_MS);
    if (lan !== this.lan) return;
    this.micText.textContent = 'Bé nói theo nào…';
    await wait(CHO_NOI_GIAY * 1000);
    if (lan !== this.lan) return;
    this.micText.textContent = 'Nghe lại mẫu…';
    phatTu(t);
    await wait(MAU_MS);
    if (lan !== this.lan) return;
    this.doneRound();
  }

  private doneRound(): void {
    this.mic.classList.remove('dang');
    this.micText.textContent = 'Nói lại';
    this.cham.hidden = false;
  }

  private tuCham(giong: boolean): void {
    this.cham.hidden = true;
    this.micText.textContent = 'Nói theo';
    const t = this.tu;
    if (!giong || !t) return;
    this.showDat(true);
    this.hooks.said(t);
  }

  private dropRecording(): void {
    this.thuAm.bo(this.ban);
    this.ban = null;
  }
}
