/**
 * Nối tiếng + nhạc nền trò chơi vào Web Audio (R-TRO-12, V-263; V-309 — R-TRO-18): **nhạc nền riêng từng trò** là bản thu CC0 đóng gói
 * (`web/src/nhac/tro/*.mp3`, nạp + giải mã khi mở trò, lặp liền bằng `loop`), lên / xuống dần ~0,5 s; không giải mã được → vòng ngũ cung
 * tự tổng hợp cũ (dự phòng). **Tiếng** = tiếng mẫu CC0 (`nhac/tro/tieng/`) thay dần bản tổng hợp (`troSound.ts`) khi nạp xong, tối đa
 * `TOI_DA_TIENG` tiếng cùng lúc, đúng liên tiếp ≥ 3 thêm tiếng combo cao dần. Chuỗi tiếng → nén (DynamicsCompressor) → loa. Bật / tắt
 * nhạc, tiếng nhớ trên máy (localStorage, lỗi → mặc định bật) — dùng chung mọi trò (`troAm()`). WebView chặn tiếng khi chưa chạm → mở ở
 * lần chạm / phím kế tiếp. Tab ẩn / app xuống nền → `suspend` (nhạc dừng tại chỗ, tiếng lỡ không phát bù). Đọc âm từ (Mò ngọc — R-TRO-16)
 * qua `amTu.ts`, theo nút "Tiếng", hạ nhạc nền lúc đọc.
 */
import type { Tu } from '../../zones/tuVung/tu';
import { dungAm, phatTu } from '../amTu';
import {
  COMBO_TRE,
  DemChuoi,
  NHAC_BAI,
  NHAC_TAT_MS,
  NHAC_TAU,
  SoTieng,
  TIENG_FILE,
  TIENG_FILE_GAIN,
  TIENG_FILE_GAIN_CU,
  VOL,
  vungLap,
  type AmTro,
  type NhacBai,
  type TiengFile,
} from './troBoAm';
import { lichNhac, TRO_TIENG, TRO_TIENG_GAIN, troSamples, type NhacTong, type TroTieng } from './troSound';

/** URL file âm đóng gói (Vite băm tên, chép vào bản build — chạy offline, không tải mạng — R-AM-7). */
const NHAC_URL = import.meta.glob('../../nhac/tro/*.mp3', { query: '?url', import: 'default', eager: true }) as Record<string, string>;
const TIENG_URL = import.meta.glob('../../nhac/tro/tieng/*.mp3', { query: '?url', import: 'default', eager: true }) as Record<string, string>;
const urlNhac = (file: string): string | undefined => NHAC_URL[`../../nhac/tro/${file}.mp3`];
const urlTieng = (id: AmTro): string | undefined => TIENG_URL[`../../nhac/tro/tieng/${id}.mp3`];
const laTongHop = (b: NhacBai): b is NhacTong => b !== 'co';

const KHOA_NHAC = 'tro.nhac';
const KHOA_TIENG = 'tro.tieng';
/** Lên dần / xuống dần (hằng thời gian, s): ~0,5 s (R-TRO-18). */
const TAU_LEN = NHAC_TAU;
const TAU_XUONG = NHAC_TAU;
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

/** Nhạc đang phát: bản thu lặp (file) hoặc vòng tổng hợp dự phòng. */
interface DangNhac {
  bai: NhacBai;
  /** âm lượng đích */
  vol: number;
  src?: AudioBufferSourceNode;
  vong?: { tong: NhacTong; t0: number; buocKe: number; timer: number };
}

export class TroAm {
  private ctx: AudioContext | null = null;
  private bufs = new Map<AmTro, AudioBuffer>();
  /** tiếng đã thay bằng file mẫu */
  private tuFile = new Set<AmTro>();
  private tieng: GainNode | null = null;
  private nhacG: GainNode | null = null;
  /** bài muốn phát (`null` = không nhạc — đóng trò) */
  private bai: NhacBai | null = null;
  private dang: DangNhac | null = null;
  /** bài đã / đang nạp (giữ một bài — đổi trò thì bỏ bài cũ cho nhẹ bộ nhớ) */
  private nap: { bai: NhacBai; buf: AudioBuffer | null; loi: boolean } | null = null;
  private tatHen = 0;
  private readonly so = new SoTieng();
  private readonly chuoiDung = new DemChuoi();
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

  /** Chuỗi đúng liên tiếp hiện tại (combo — R-TRO-18). */
  get chuoi(): number {
    return this.chuoiDung.chuoi;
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

  /** Ván mới: chuỗi đúng về 0. */
  vanMoi(): void {
    this.chuoiDung.sai();
  }

  /**
   * Phát tiếng [id] (độ cao nhân [toc] — 1 = gốc). Chưa mở tiếng / tắt tiếng / tab ẩn / đủ `TOI_DA_TIENG` tiếng đang kêu → bỏ.
   * `dung` đếm chuỗi đúng: từ lần thứ 3 thêm tiếng combo cao dần; `sai` / `thua` cắt chuỗi.
   */
  play(id: AmTro, toc = 1): void {
    if (id === 'sai' || id === 'thua') this.chuoiDung.sai();
    const n = id === 'dung' ? this.chuoiDung.dung() : 0;
    this.phat(id, toc, 0);
    if (n && this.chuoiDung.combo) this.phat('combo', Math.min(1.35, 1 + 0.07 * (n - 3)), COMBO_TRE);
  }

  private phat(id: AmTro, toc: number, tre: number): void {
    const ctx = this.ctx;
    const buf = this.bufs.get(id);
    if (!ctx || !buf || !this.tieng || !this._tieng || ctx.state !== 'running' || document.hidden) return;
    if (!this.so.xin()) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = toc;
    const g = ctx.createGain();
    g.gain.value = this.tuFile.has(id) ? (TIENG_FILE_GAIN_CU[id as TroTieng] ?? TIENG_FILE_GAIN[id as TiengFile] ?? 0.5) : TRO_TIENG_GAIN[id as TroTieng];
    src.connect(g);
    g.connect(this.tieng);
    src.onended = () => {
      this.so.tra();
      g.disconnect();
    };
    src.start(ctx.currentTime + tre);
  }

  /** Nhạc nền của trò (mở màn trò) / `null` (đóng trò): lên dần / xuống dần ~0,5 s. Đóng trò → dừng âm từ đang đọc. */
  nhac(bai: NhacBai | null): void {
    this.bai = bai;
    this.chuoiDung.sai();
    if (!bai) dungAm();
    this.capNhatNhac();
  }

  /** Đọc âm từ [t] (hoặc câu ví dụ khi [cau] và có âm câu — Dây ngọc) (R-AM-5) nếu bật "Tiếng"; nhạc nền hạ tạm cho nghe rõ. Không đọc được → `false`. */
  docTu(t: Pick<Tu, 'id' | 'am' | 'amCau'>, cau = false): boolean {
    if (!this._tieng || !phatTu(t, cau && t.amCau)) return false;
    const ctx = this.ctx;
    const g = this.nhacG;
    const d = this.dang;
    if (ctx && g && d && this._nhac) {
      const now = ctx.currentTime;
      g.gain.cancelScheduledValues(now);
      g.gain.setTargetAtTime(d.vol * HA_CON, now, 0.06);
      g.gain.setTargetAtTime(d.vol, now + HA_GIAY, TAU_LEN);
    }
    return true;
  }

  private capNhatNhac(): void {
    const ctx = this.ctx;
    const g = this.nhacG;
    if (!ctx || !g) return;
    const muon = this._nhac ? this.bai : null;
    const now = ctx.currentTime;
    const d = this.dang;
    if (muon && d?.bai === muon) {
      // đang xuống dần (vừa tắt rồi bật lại) → lên lại
      window.clearTimeout(this.tatHen);
      g.gain.cancelScheduledValues(now);
      g.gain.setTargetAtTime(d.vol, now, TAU_LEN);
      return;
    }
    if (d) {
      // xuống dần rồi dừng nguồn
      g.gain.cancelScheduledValues(now);
      g.gain.setTargetAtTime(0, now, TAU_XUONG);
      window.clearTimeout(this.tatHen);
      this.tatHen = window.setTimeout(() => {
        this.dung(d);
        if (this.dang === d) this.dang = null;
        this.capNhatNhac();
      }, NHAC_TAT_MS);
      return; // bài mới (nếu có) chờ bài cũ tắt hẳn — hẹn trên gọi lại
    }
    if (!muon) return;
    const nap = this.nap?.bai === muon ? this.nap : this.napNhac(muon);
    if (!nap.buf && !nap.loi) return; // đang nạp — nạp xong gọi lại
    g.gain.cancelScheduledValues(now);
    g.gain.setValueAtTime(0, now);
    if (nap.buf) {
      const src = ctx.createBufferSource();
      src.buffer = nap.buf;
      const lap = vungLap(nap.buf.getChannelData(0), nap.buf.sampleRate, NHAC_BAI[muon].giay);
      src.loop = true;
      src.loopStart = lap.dau;
      src.loopEnd = lap.cuoi;
      src.connect(g);
      src.start(now + 0.02, lap.dau);
      this.dang = { bai: muon, vol: VOL.nhac, src };
    } else if (laTongHop(muon)) {
      // không giải mã được bản thu → vòng ngũ cung tự tổng hợp (R-TRO-12) làm dự phòng
      const v = { tong: muon, t0: now + 0.05, buocKe: 0, timer: 0 };
      v.timer = window.setInterval(() => this.lenLich(v), MOI);
      this.dang = { bai: muon, vol: VOL.nhacTongHop, vong: v };
      this.lenLich(v);
    } else return;
    g.gain.setTargetAtTime(this.dang.vol, now, TAU_LEN);
  }

  private dung(d: DangNhac): void {
    if (d.vong) window.clearInterval(d.vong.timer);
    try {
      d.src?.stop();
    } catch {
      /* đã dừng */
    }
    d.src?.disconnect();
  }

  /** Nạp + giải mã bài [bai] (bỏ bài nạp trước); xong → `capNhatNhac`. */
  private napNhac(bai: NhacBai): { bai: NhacBai; buf: AudioBuffer | null; loi: boolean } {
    const n = { bai, buf: null as AudioBuffer | null, loi: false };
    this.nap = n;
    const url = urlNhac(NHAC_BAI[bai].file);
    const ctx = this.ctx;
    if (!url || !ctx) {
      n.loi = true;
      return n;
    }
    void fetch(url)
      .then((r) => r.arrayBuffer())
      .then((a) => ctx.decodeAudioData(a))
      .then((b) => {
        n.buf = b;
      })
      .catch(() => {
        n.loi = true;
      })
      .finally(() => {
        if (this.nap === n) this.capNhatNhac();
      });
    return n;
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
    this.tieng.gain.value = VOL.tieng;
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
    // tiếng mẫu (file CC0 trong bản build) — nạp xong thay bản tổng hợp; lỗi → giữ bản tổng hợp / im
    for (const id of TIENG_FILE) {
      const url = urlTieng(id);
      if (!url) continue;
      void fetch(url)
        .then((r) => r.arrayBuffer())
        .then((a) => ctx.decodeAudioData(a))
        .then((b) => {
          this.bufs.set(id, b);
          this.tuFile.add(id);
        })
        .catch(() => {});
    }
    this.capNhatNhac();
  }
}

let chung: TroAm | null = null;

/** Một bộ tiếng chung cho mọi trò (một AudioContext, cùng nút Nhạc / Tiếng nhớ trên máy — R-TRO-18). */
export function troAm(): TroAm {
  chung ??= new TroAm();
  return chung;
}
