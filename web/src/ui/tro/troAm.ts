/**
 * Nối tiếng + nhạc nền trò từ vựng 2D vào Web Audio (R-TRO-12, V-263): mẫu tiếng dựng một lần (`troSound.ts`), nhạc nền ngũ cung
 * lên lịch trước 0,4 s, mỗi 120 ms lên lịch tiếp; chuỗi tiếng → nén (DynamicsCompressor) → loa. Bật / tắt nhạc, tiếng nhớ trên máy
 * (localStorage, lỗi → mặc định bật). WebView chặn tiếng khi chưa chạm → mở ở lần chạm / phím kế tiếp. Tab ẩn → `suspend` (nhạc
 * dừng tại chỗ, tiếng lỡ không phát bù). Đọc âm từ (Mò ngọc — R-TRO-16) qua `amTu.ts`, theo nút "Tiếng", hạ nhạc nền lúc đọc.
 */
import type { Tu } from '../../zones/tuVung/tu';
import { dungAm, phatTu } from '../amTu';
import { lichNhac, TRO_TIENG, TRO_TIENG_GAIN, troSamples, type NhacTong, type TroTieng } from './troSound';

const KHOA_NHAC = 'tro.nhac';
const KHOA_TIENG = 'tro.tieng';
/** Âm lượng nhạc nền / tiếng (trước bộ nén). */
const VOL_NHAC = 0.2;
const VOL_TIENG = 0.9;
/** Lên dần / xuống dần (hằng thời gian, s): lên ~1 s, xuống ~0,5 s. */
const TAU_LEN = 0.3;
const TAU_XUONG = 0.15;
/** Hạ nhạc khi đọc âm từ: còn 1/4, giữ ~1,6 s rồi lên lại (R-TRO-12). */
const HA_CON = 0.25;
const HA_GIAY = 1.6;
const TRUOC = 0.4;
const MOI = 120;

const doc = (k: string): boolean => {
  try {
    return localStorage.getItem(k) !== '0';
  } catch {
    return true;
  }
};
const ghi = (k: string, v: boolean): void => {
  try {
    localStorage.setItem(k, v ? '1' : '0');
  } catch {
    /* không lưu được (riêng tư) → chỉ nhớ trong phiên */
  }
};

export class TroAm {
  private ctx: AudioContext | null = null;
  private bufs = new Map<TroTieng, AudioBuffer>();
  private tieng: GainNode | null = null;
  private nhacG: GainNode | null = null;
  /** tông muốn phát (`null` = không nhạc — đóng trò) */
  private tong: NhacTong | null = null;
  /** vòng đang chạy: lúc bắt đầu (giờ ctx), bước kế cần lên lịch */
  private vong: { tong: NhacTong; t0: number; buocKe: number; timer: number } | null = null;
  private tatHen = 0;
  private _nhac = doc(KHOA_NHAC);
  private _tieng = doc(KHOA_TIENG);

  constructor() {
    const unlock = (): void => {
      if (!this.ctx) this.open();
      this.resume();
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock);
    document.addEventListener('visibilitychange', () => (document.hidden ? this.suspend() : this.resume()));
  }

  get nhacBat(): boolean {
    return this._nhac;
  }

  get tiengBat(): boolean {
    return this._tieng;
  }

  /** Nút "Nhạc": bật / tắt, nhớ trên máy. */
  doiNhac(): void {
    this._nhac = !this._nhac;
    ghi(KHOA_NHAC, this._nhac);
    this.capNhatNhac();
  }

  /** Nút "Tiếng": bật / tắt, nhớ trên máy. */
  doiTieng(): void {
    this._tieng = !this._tieng;
    ghi(KHOA_TIENG, this._tieng);
  }

  /** Phát tiếng [id]. Chưa mở tiếng / tắt tiếng / tab ẩn → bỏ. */
  play(id: TroTieng): void {
    const ctx = this.ctx;
    const buf = this.bufs.get(id);
    if (!ctx || !buf || !this.tieng || !this._tieng || ctx.state !== 'running' || document.hidden) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = TRO_TIENG_GAIN[id];
    src.connect(g);
    g.connect(this.tieng);
    src.start();
  }

  /** Nhạc nền theo trò (mở màn trò) / `null` (đóng trò): lên dần / xuống dần. Đóng trò → dừng âm từ đang đọc. */
  nhac(tong: NhacTong | null): void {
    this.tong = tong;
    if (!tong) dungAm();
    this.capNhatNhac();
  }

  /** Đọc âm từ [t] (R-AM-5) nếu bật "Tiếng"; nhạc nền hạ tạm cho nghe rõ. Không đọc được → `false`. */
  docTu(t: Pick<Tu, 'id' | 'am' | 'amCau'>): boolean {
    if (!this._tieng || !phatTu(t)) return false;
    const ctx = this.ctx;
    const g = this.nhacG;
    if (ctx && g && this.vong && this._nhac) {
      const now = ctx.currentTime;
      g.gain.cancelScheduledValues(now);
      g.gain.setTargetAtTime(VOL_NHAC * HA_CON, now, 0.06);
      g.gain.setTargetAtTime(VOL_NHAC, now + HA_GIAY, TAU_LEN);
    }
    return true;
  }

  private capNhatNhac(): void {
    const ctx = this.ctx;
    const g = this.nhacG;
    if (!ctx || !g) return;
    const muon = this._nhac ? this.tong : null;
    const now = ctx.currentTime;
    if (muon && this.vong?.tong === muon) {
      // đang xuống dần (vừa tắt rồi bật lại) → lên lại
      window.clearTimeout(this.tatHen);
      g.gain.cancelScheduledValues(now);
      g.gain.setTargetAtTime(VOL_NHAC, now, TAU_LEN);
      return;
    }
    if (this.vong) {
      // xuống dần rồi ngừng lên lịch
      g.gain.cancelScheduledValues(now);
      g.gain.setTargetAtTime(0, now, TAU_XUONG);
      const cu = this.vong;
      window.clearTimeout(this.tatHen);
      this.tatHen = window.setTimeout(() => {
        window.clearInterval(cu.timer);
        if (this.vong === cu) this.vong = null;
        this.capNhatNhac();
      }, 700);
      return; // tông mới (nếu có) chờ vòng cũ tắt hẳn — hẹn trên gọi lại
    }
    if (!muon) return;
    g.gain.cancelScheduledValues(now);
    g.gain.setValueAtTime(0, now);
    g.gain.setTargetAtTime(VOL_NHAC, now, TAU_LEN);
    const v = { tong: muon, t0: now + 0.05, buocKe: 0, timer: 0 };
    v.timer = window.setInterval(() => this.lenLich(v), MOI);
    this.vong = v;
    this.lenLich(v);
  }

  private lenLich(v: { tong: NhacTong; t0: number; buocKe: number }): void {
    const ctx = this.ctx;
    const g = this.nhacG;
    if (!ctx || !g || ctx.state !== 'running') return;
    const r = lichNhac(v.tong, v.buocKe, ctx.currentTime - v.t0 + TRUOC);
    v.buocKe = r.buocKe;
    for (const n of r.not) {
      const at = v.t0 + n.t;
      if (at < ctx.currentTime - 0.05) continue; // bước lỡ (máy chậm) → bỏ, không dồn
      const o = ctx.createOscillator();
      o.type = n.kieu;
      o.frequency.value = n.f;
      const e = ctx.createGain();
      e.gain.setValueAtTime(0, at);
      e.gain.linearRampToValueAtTime(n.vol, at + 0.02);
      e.gain.exponentialRampToValueAtTime(0.001, at + n.dai);
      o.connect(e);
      e.connect(g);
      o.start(at);
      o.stop(at + n.dai + 0.05);
    }
  }

  private suspend(): void {
    if (this.ctx?.state === 'running') void this.ctx.suspend().catch(() => {});
  }

  private resume(): void {
    if (this.ctx?.state === 'suspended' && !document.hidden) void this.ctx.resume().catch(() => {});
  }

  private open(): void {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    try {
      this.ctx = Ctor ? new Ctor() : null;
    } catch {
      this.ctx = null;
    }
    const ctx = this.ctx;
    if (!ctx) return;
    const nen = ctx.createDynamicsCompressor();
    nen.threshold.value = -8;
    nen.ratio.value = 12;
    nen.attack.value = 0.003;
    nen.connect(ctx.destination);
    this.tieng = ctx.createGain();
    this.tieng.gain.value = VOL_TIENG;
    this.tieng.connect(nen);
    this.nhacG = ctx.createGain();
    this.nhacG.gain.value = 0;
    this.nhacG.connect(nen);
    for (const id of TRO_TIENG) {
      const data = troSamples(id, ctx.sampleRate);
      const b = ctx.createBuffer(1, data.length, ctx.sampleRate);
      b.copyToChannel(data, 0);
      this.bufs.set(id, b);
    }
    this.capNhatNhac();
  }
}
