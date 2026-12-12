/**
 * Màn trò **Nghe thanh** (R-TRO-21, V-363 — thiết kế 2026-12-12.4 `NgheThanh-*`, đặc tả "Trò Nghe thanh"): màn 2D phủ lên cảnh, bộ trò Cung Ngọc
 * (nền đáy biển, ô điểm = lượt n / 8, ×, nút tròn kem, ô đề mây, thẻ kết quả, "Rời ván?") trong khung 844 × 390 co vừa vùng an toàn (dọc:
 * khung co giữa màn, nền kéo dài — R-TRO-9). Mỗi lượt âm tiết **tự phát**; "Nghe lại" phát lại không giới hạn; khi âm đang phát bốn ô mờ,
 * không nhận chạm. Đúng → ✓ + viên xanh 1,3 s; sai → × + hiện ô đúng + viên son "Chưa đúng — đây là …", âm phát lại một lần, 1,6 s rồi đi
 * tiếp (không hỏi lại, không lưu sai — V-206). Hết lượt → thẻ kết quả (`ngheThanhKetQua.ts`). Phím 1–4 chọn thanh, R nghe lại, Esc
 * "Rời ván?". Không nhạc nền (đè tiếng âm cần nghe — như đàn cầm R-TRO-18): chỉ nút "Tiếng" (tiếng bấm / đúng / sai). Luật ván thuần
 * `zones/truyen/ngheThanh.ts` (`VanNghe`); `truyen.ts` mở. DOM bằng `createElement`.
 */
import { amThoaiPath } from '../zones/truyen/am';
import { coDau, maAmThanh, THANH, VanNghe, type Luot, type Thanh } from '../zones/truyen/ngheThanh';
import { amDangPhat, phatAm } from './amTu';
import { h } from './chatText';
import { moKetQuaNghe } from './ngheThanhKetQua';
import { dauO, oThanh } from './ngheThanhO';
import { phimNho } from './phimNho';
import { napPinyinFont } from './tro/pinyinFont';
import { troAm } from './tro/troAm';
import { anhTro, ANH_KHUNG_DE } from './tro/troArt';
import { giamChuyenDong } from './tro/troHieuUng';
import { moHopRoiVan, veLoa } from './tro/troKetQua';
import './tro/tro.css';
import './ngheThanh.css';

export interface NgheThanhMo {
  /** sinh lượt cho một ván mới (mỗi lần "Chơi lại" gọi lại) */
  luot(): Luot[];
  /** số đúng cần để qua; 0 = không xét qua (Chuông Rùa — chỉ chấm) */
  dat: number;
}

export interface NgheThanhOn {
  /** ván qua → "Tiếp": [chon] = thanh đã chọn từng lượt của ván đó */
  xong(chon: readonly (Thanh | null)[]): void;
  /** rời giữa chừng ("Rời ván") — cảnh chưa xong */
  roi(): void;
}

const KHUNG_W = 844;
const KHUNG_H = 390;
/** Phản hồi đúng / sai giữ (ms) rồi sang lượt sau. */
const DUNG_MS = 1300;
const SAI_MS = 1600;
/** Âm chưa thấy phát sau chừng này (bị chặn / lỗi) → mở khoá ô; âm dài nhất chừng này. */
const CHO_PHAT_MS = 1200;
const PHAT_TOI_DA_MS = 4000;

let dangMo: ManNghe | null = null;

/** Màn Nghe thanh đang mở (đứng yên, chưa tự mở cảnh khác). */
export const ngheThanhMo = (): boolean => dangMo !== null;

/** Mở màn Nghe thanh (một ván; trượt → "Chơi lại" ván mới ngay trong màn). */
export function moNgheThanh(o: NgheThanhMo, on: NgheThanhOn): void {
  dangMo?.dong();
  dangMo = new ManNghe(o, on);
}

const saPx = (name: string): number => {
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  return Number.isFinite(v) ? v : 0;
};

function anh(src: string, cls = ''): HTMLImageElement {
  const i = h('img', cls);
  i.src = src;
  i.alt = '';
  i.draggable = false;
  return i;
}

/** Loa + gạch chéo khi tắt (nút tròn kem "Tiếng"). */
function nutTron(cls: string, nhan: string, hinh: Element): HTMLButtonElement {
  const b = h('button', `nt-tron ${cls}`);
  b.type = 'button';
  b.setAttribute('aria-label', nhan);
  b.append(hinh);
  return b;
}

class ManNghe {
  private readonly root = h('div');
  /** màn chơi (dưới lớp tối) và lớp thẻ / hộp (trên lớp tối) — cùng khung 844 × 390 */
  private readonly man = h('div', 'tro-khung');
  private readonly khung = h('div', 'tro-khung');
  private readonly chamEl = h('div', 'nt-cham');
  private readonly diemEl = h('div', 'nt-diem');
  private readonly diemSo = h('b');
  private readonly cuoiEl = h('span', 'nt-cuoi', 'Lượt cuối');
  private readonly deEl = h('div', 'tro-de-may nt-de');
  private readonly ngheBtn = h('button', 'nt-nghe');
  private readonly ngheChu = h('span', 'nt-nghe-chu', 'Nghe lại');
  private readonly vienEl = h('div', 'nt-vien');
  private readonly oHang = h('div', 'nt-hang');
  private readonly o: { t: Thanh; nut: HTMLButtonElement; am: HTMLElement }[] = [];
  private readonly tiengBtn: HTMLButtonElement;
  private van: VanNghe;
  private hen = 0;
  private poll = 0;
  private phat_ = false;
  private goHop: (() => void) | null = null;
  private goThe: (() => void) | null = null;
  private readonly giam = giamChuyenDong();
  private readonly lop = { layer: this.root, khung: this.khung };

  constructor(
    private readonly opt: NgheThanhMo,
    private readonly on: NgheThanhOn,
  ) {
    napPinyinFont();
    this.root.id = 'nghe-thanh';
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-label', 'Trò Nghe thanh');
    // góc phải: ô điểm (lượt), ×, Tiếng
    this.diemEl.append(anh(anhTro('o-diem')), this.diemSo);
    const dongBtn = h('button', 'nt-dong');
    dongBtn.type = 'button';
    dongBtn.setAttribute('aria-label', 'Rời ván');
    dongBtn.append(anh(anhTro('nut-dong')), phimNho('Esc', 'tp'));
    dongBtn.addEventListener('click', () => this.hoiRoi());
    this.tiengBtn = nutTron('nt-tieng', 'Tiếng', veLoa(17));
    this.tiengBtn.addEventListener('click', () => {
      troAm().doiTieng();
      troAm().play('tap');
      this.veTieng();
    });
    this.veTieng();
    // ô đề + Nghe lại
    this.deEl.append(anh(ANH_KHUNG_DE), h('b', '', 'Nghe — thanh mấy?'));
    const loa = h('span', 'nt-loa');
    loa.append(h('i', 'song s1'), h('i', 'song s2'), anh(anhTro('mn-loa')));
    this.ngheBtn.type = 'button';
    this.ngheBtn.append(loa, this.ngheChu, phimNho('R'));
    this.ngheBtn.addEventListener('click', () => this.phat());
    // bốn ô thanh
    for (const t of THANH) {
      const { nut, am } = oThanh(t);
      nut.append(phimNho(String(t)));
      nut.addEventListener('click', () => this.chon(t));
      this.o.push({ t, nut, am });
      this.oHang.append(nut);
    }
    this.man.append(this.chamEl, this.cuoiEl, this.diemEl, dongBtn, this.tiengBtn, this.deEl, this.ngheBtn, this.vienEl, this.oHang);
    this.root.append(anh(anhTro('nen'), 'nt-nen'), this.man, this.khung);
    document.body.append(this.root);
    window.addEventListener('resize', this.doKhung);
    window.addEventListener('keydown', this.phim, true);
    this.doKhung();
    this.van = new VanNghe(opt.luot());
    this.batDau();
  }

  private readonly doKhung = (): void => {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const [t, r, b, l] = ['--sa-top', '--sa-right', '--sa-bottom', '--sa-left'].map(saPx);
    const w = Math.max(1, W - l - r);
    const hh = Math.max(1, H - t - b);
    const k = Math.min(w / KHUNG_W, hh / KHUNG_H);
    const tf = `translate(${l + (w - KHUNG_W * k) / 2}px, ${t + (hh - KHUNG_H * k) / 2}px) scale(${k})`;
    this.man.style.transform = tf;
    this.khung.style.transform = tf;
  };

  private readonly phim = (e: KeyboardEvent): void => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    e.stopPropagation();
    if (e.key === 'Escape') {
      e.preventDefault();
      if (this.goHop) this.oLai();
      else if (!this.goThe) this.hoiRoi();
      return;
    }
    if (this.goHop || this.goThe || e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === 'r') this.phat();
    else if (/^[1-4]$/.test(k)) this.chon(Number(k) as Thanh);
    else return;
    e.preventDefault();
  };

  private veTieng(): void {
    this.tiengBtn.classList.toggle('tat', !troAm().tiengBat);
  }

  /** Ván mới: chấm tiến độ, lượt đầu. */
  private batDau(): void {
    this.chamEl.replaceChildren(...this.van.luot.map(() => h('i')));
    this.moLuot();
  }

  private moLuot(): void {
    const l = this.van.hien;
    if (!l) return;
    const n = this.van.luot.length;
    this.diemSo.textContent = `${this.van.i + 1} / ${n}`;
    this.cuoiEl.hidden = !this.van.cuoi;
    this.chamEl.children[this.van.i]?.classList.add('hien');
    this.root.classList.remove('da-tra');
    this.deEl.classList.remove('dung', 'sai');
    this.vienEl.replaceChildren();
    for (const o of this.o) {
      o.nut.className = 'nt-o';
      o.nut.querySelector('.nt-o-dau-tron')?.remove();
      o.am.textContent = coDau(l.am, o.t);
    }
    this.phat();
  }

  /** Phát âm tiết của lượt: bốn ô mờ, không nhận chạm tới khi âm xong (đặc tả "Đang phát"). Âm chưa có → hiện âm tiết có dấu (R-TRO-21). */
  private phat(): void {
    const l = this.van.hien;
    if (!l || this.goHop || this.goThe) return;
    const src = amThoaiPath(maAmThanh(l.am, l.thanh));
    if (!src) {
      if (!this.van.daTra) this.vien('kem', `Âm: ${coDau(l.am, l.thanh)}`);
      return;
    }
    phatAm(src);
    this.datPhat(true);
    window.clearInterval(this.poll);
    const t0 = performance.now();
    let thay = false;
    this.poll = window.setInterval(() => {
      const dt = performance.now() - t0;
      if (amDangPhat() === src) thay = true;
      else if (thay || dt > CHO_PHAT_MS) this.datPhat(false);
      if (dt > PHAT_TOI_DA_MS) this.datPhat(false);
    }, 80);
  }

  private datPhat(on: boolean): void {
    this.phat_ = on;
    if (!on) window.clearInterval(this.poll);
    this.root.classList.toggle('phat', on);
    this.ngheChu.textContent = on ? 'Đang phát…' : 'Nghe lại';
  }

  private vien(loai: 'dung' | 'sai' | 'kem', chu: string): void {
    const v = h('span', loai, chu);
    this.vienEl.replaceChildren(v);
  }

  private chon(t: Thanh): void {
    const l = this.van.hien;
    if (!l || this.phat_ || this.van.daTra || this.goHop || this.goThe) return;
    const dung = this.van.tra(t);
    this.root.classList.add('da-tra');
    const cham = this.chamEl.children[this.van.i];
    cham?.classList.remove('hien');
    cham?.classList.add(dung ? 'dung' : 'sai');
    for (const o of this.o) {
      if (o.t === l.thanh) {
        o.nut.classList.add('dung');
        o.nut.append(dauO(true));
      } else if (o.t === t) {
        o.nut.classList.add('sai');
        o.nut.append(dauO(false));
      } else o.nut.classList.add('mo');
    }
    const am = coDau(l.am, l.thanh);
    this.deEl.classList.add(dung ? 'dung' : 'sai');
    if (dung) {
      this.vien('dung', `Chính xác! ${am} · thanh ${l.thanh}`);
      troAm().play('dung');
      this.nay();
    } else {
      this.vien('sai', `Chưa đúng — đây là ${am} · thanh ${l.thanh}`);
      troAm().play('sai');
      const src = amThoaiPath(maAmThanh(l.am, l.thanh));
      if (src) window.setTimeout(() => this.dangMo() && phatAm(src), 350);
    }
    this.henTiep(dung ? DUNG_MS : SAI_MS);
  }

  /** Ô điểm nảy + "+1" xanh (đúng) — giảm chuyển động: không nảy. */
  private nay(): void {
    if (this.giam) return;
    const c = h('span', 'nt-cong', '+1');
    this.diemEl.classList.remove('nay');
    void this.diemEl.offsetWidth;
    this.diemEl.classList.add('nay');
    this.diemEl.append(c);
    window.setTimeout(() => c.remove(), 900);
  }

  private henTiep(ms: number): void {
    window.clearTimeout(this.hen);
    this.hen = window.setTimeout(() => this.tiep(), ms);
  }

  private dangMo(): boolean {
    return dangMo === this;
  }

  private tiep(): void {
    if (!this.dangMo() || this.goHop) return;
    this.van.tiep();
    if (this.van.het) this.ketQua();
    else this.moLuot();
  }

  private ketQua(): void {
    const kq = this.van.ketQua(this.opt.dat);
    this.datPhat(false);
    this.goThe = moKetQuaNghe(
      this.lop,
      { luot: this.van.luot, chon: this.van.chon, dung: kq.dung, sao: kq.sao, qua: kq.qua, dat: this.opt.dat },
      {
        tap: () => troAm().play('tap'),
        tiep: () => {
          const chon = [...this.van.chon];
          this.dong();
          this.on.xong(chon);
        },
        choiLai: () => {
          this.goThe?.();
          this.goThe = null;
          this.van = new VanNghe(this.opt.luot());
          this.batDau();
        },
        roi: () => {
          this.dong();
          this.on.roi();
        },
      },
    );
  }

  /** × / Esc giữa ván → hộp "Rời ván?" (tạm dừng: lượt đang chờ đi tiếp khi "Ở lại"). */
  private hoiRoi(): void {
    if (this.goHop || this.goThe) return;
    window.clearTimeout(this.hen);
    troAm().play('tap');
    this.goHop = moHopRoiVan(this.lop, `Đang ở lượt ${this.van.i + 1} / ${this.van.luot.length} — điểm ván sẽ mất.`, {
      oLai: () => this.oLai(),
      roi: () => {
        this.dong();
        this.on.roi();
      },
    });
  }

  private oLai(): void {
    this.goHop?.();
    this.goHop = null;
    if (this.van.daTra) this.henTiep(400);
  }

  dong(): void {
    window.clearTimeout(this.hen);
    window.clearInterval(this.poll);
    window.removeEventListener('resize', this.doKhung);
    window.removeEventListener('keydown', this.phim, true);
    this.goHop?.();
    this.goThe?.();
    this.root.remove();
    if (dangMo === this) dangMo = null;
  }
}
