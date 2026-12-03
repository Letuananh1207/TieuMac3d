/**
 * Nhạc công bục đàn gảy như người thật (R-NPC-9, V-289): từ bản nhạc (`danTranh.ts`, nốt theo đồng hồ thật) suy ra tay
 * phải đang ở dây nào, sắp gảy / vừa gảy bao lâu, tay trái nhấn / rung sau tiếng gảy, thân lắc theo câu, mắt nhìn dây —
 * thỉnh thoảng ngước nhìn khán giả / người chơi đứng gần, chớp lệch nhịp, khép hờ khi câu chậm. Thuần (không three, không
 * DOM) — `player/gayDanNhac.ts` dựng dáng từ kết quả (`GayDan` của `player/character.ts`), `danTranh.ts` (gốc) ghép.
 */
import { DAN_BEAT, DAN_LOOP, DAN_NOTES, type DanNote } from './danTranh';

/** Cao độ thấp / cao nhất của bản (MIDI) → dây sát người (0) … dây xa người (1). */
const MIDI_THAP = 50;
const MIDI_CAO = 81;
/** Câu nhạc dài chừng này phách — thân lắc một nhịp mỗi câu. */
const CAU_PHACH = 8;
/** Khoảng hai nốt từ chừng này (s) trở lên = câu chậm: mí khép hờ, tay trái rung dài. */
export const CHAM_S = 1.1;
/** Tay trái bắt đầu nhấn sau tiếng gảy (s), rung (Hz). */
const NHAN_TRE = 0.12;
const RUNG_HZ = 5.5;
/** Ngước nhìn: cách nhau (s) khi không ai gần / có người chơi đứng gần trước mặt; giữ (s). */
export const NGUOC = { xa: [6, 12], gan: [2.5, 5], giuXa: [0.9, 1.5], giuGan: [1.6, 2.6] } as const;
/** Mí trên: nhìn xuống dây · câu chậm khép hờ · ngước mở. */
export const MI = { xuong: 0.5, cham: 0.62, nguoc: 0.06 } as const;

/** Vị trí dây (0 sát người … 1 xa người) của nốt MIDI. */
export const viTriDay = (midi: number): number => Math.min(1, Math.max(0, (midi - MIDI_THAP) / (MIDI_CAO - MIDI_THAP)));

const smooth = (x: number): number => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

/** Nốt trước (đã gảy) và nốt kế của giây [sec] (đồng hồ thật, vòng `DAN_LOOP`). Các nốt cùng lúc (hợp âm) → lấy nốt cao. */
export function notQuanh(sec: number): { truoc: DanNote; ke: DanNote; sau: number; toi: number } {
  const t = ((sec % DAN_LOOP) + DAN_LOOP) % DAN_LOOP;
  let i = DAN_NOTES.findIndex((n) => n.t > t);
  if (i < 0) i = DAN_NOTES.length;
  const truoc = DAN_NOTES[(i - 1 + DAN_NOTES.length) % DAN_NOTES.length];
  const ke = DAN_NOTES[i % DAN_NOTES.length];
  const sau = (t - truoc.t + DAN_LOOP) % DAN_LOOP;
  const toi = (ke.t - t + DAN_LOOP) % DAN_LOOP;
  return { truoc, ke, sau, toi };
}

/** Dáng gảy một khung — khớp kiểu `GayDan` của `player/character.ts`. */
export interface GayDanKhung {
  viTri: number;
  viTriTrai: number;
  sau: number;
  toi: number;
  luc: number;
  khoang: number;
  nhan: number;
  rung: number;
  lac: number;
  nhin: number;
  nhinGoc: number;
  mi: number;
  cham: boolean;
  chop: number;
}

/**
 * Tay phải theo nốt: giữ ở dây vừa gảy một chút, rồi lướt (có ease) tới dây của nốt kế, tới trước khi gảy; vuốt dây (nốt sát
 * nhau) thì trượt liền. Thuần.
 */
export function viTriTay(sau: number, toi: number, tu: number, den: number): number {
  const khoang = sau + toi;
  const a = Math.min(0.12, khoang * 0.3);
  const b = khoang - Math.min(0.1, khoang * 0.2);
  return tu + (den - tu) * smooth((sau - a) / Math.max(1e-3, b - a));
}

/** Tay trái sau tiếng gảy: nhấn (0…1) rồi rung (−1…1 × độ) — chỉ nốt ngân dài (không vuốt), mạnh theo lực gảy. Thuần. */
export function tayTrai(sau: number, khoang: number, luc: number): { nhan: number; rung: number } {
  if (khoang < 0.3) return { nhan: 0, rung: 0 };
  const nhan = smooth((sau - NHAN_TRE) / 0.15) * (1 - smooth((sau - khoang + 0.15) / 0.12));
  // rung lên dần rồi tắt dần (không đều đặn), chỉ khi nốt đủ dài
  const env = khoang >= 0.6 ? smooth((sau - 0.25) / 0.3) * Math.exp(-Math.max(0, sau - 0.55) / 0.9) : 0;
  return { nhan: nhan * (0.6 + 0.4 * luc), rung: Math.sin(2 * Math.PI * RUNG_HZ * Math.max(0, sau - 0.25)) * env * luc * nhan };
}

/** Lịch ngước nhìn + mí của một nhạc công (hạt giống riêng — hai nhạc công không cùng nhịp). */
export class NhacCong {
  private rnd: number;
  private cho: number;
  private giu = 0;
  private nhin = 0;
  private mi: number = MI.xuong;
  private trai = 0;
  private chop = 0;

  constructor(seed = 0) {
    this.rnd = (Math.abs(Math.floor(seed * 7919 + 101)) % 2147483646) + 1;
    this.cho = this.khoang(NGUOC.xa) * 0.5;
  }

  private random(): number {
    this.rnd = (this.rnd * 16807) % 2147483647;
    return (this.rnd - 1) / 2147483646;
  }

  private khoang([a, b]: readonly [number, number]): number {
    return a + (b - a) * this.random();
  }

  /**
   * Bước [dt] giây ở đồng hồ [sec]; [gan] = người chơi đứng gần trước mặt (ngước nhiều hơn, lâu hơn, nhìn về phía người
   * chơi [nhinGoc] rad — `null` = nhìn khán giả trước mặt). [ep] ghim độ ngước (Canvas 3D chụp khung).
   */
  update(dt: number, sec: number, gan: boolean, nhinGoc: number | null, ep: number | null = null): GayDanKhung {
    const q = notQuanh(sec);
    const khoang = q.sau + q.toi;
    const tu = viTriDay(q.truoc.midi);
    const den = viTriDay(q.ke.midi);
    const viTri = viTriTay(q.sau, q.toi, tu, den);
    // tay trái theo sau tay phải (chậm, nửa đường) — nhấn dây bên trái nhạn của dây đang ngân
    this.trai += (viTri - this.trai) * (1 - Math.exp(-3 * dt));
    const { nhan, rung } = tayTrai(q.sau, khoang, q.truoc.vel);
    // ngước nhìn: hẹn giờ; đang vuốt dây / nốt sát nhau thì hoãn (mắt theo tay)
    const truocNhin = this.giu > 0;
    if (this.giu > 0) this.giu -= dt;
    else {
      this.cho -= dt;
      if (this.cho <= 0 && khoang >= 0.35) {
        this.giu = this.khoang(gan ? NGUOC.giuGan : NGUOC.giuXa);
        this.cho = this.khoang(gan ? NGUOC.gan : NGUOC.xa);
      }
    }
    const dangNhin = ep !== null ? ep > 0.5 : this.giu > 0;
    // đổi hướng nhìn (ngước lên / nhìn xuống) → thường chớp một cái, như người thật
    if (dangNhin !== truocNhin && ep === null && this.random() < 0.7) this.chop++;
    const muc = ep ?? (dangNhin ? 1 : 0);
    this.nhin += (muc - this.nhin) * (1 - Math.exp(-(muc > this.nhin ? 5 : 3.5) * dt));
    const cham = khoang >= CHAM_S;
    const miMuc = MI.nguoc + ((cham ? MI.cham : MI.xuong) - MI.nguoc) * (1 - this.nhin);
    this.mi += (miMuc - this.mi) * (1 - Math.exp(-6 * dt));
    // thân lắc theo câu nhạc (một nhịp mỗi câu) — pha theo vị trí trong bản
    const t = ((sec % DAN_LOOP) + DAN_LOOP) % DAN_LOOP;
    const lac = Math.sin((2 * Math.PI * t) / (CAU_PHACH * DAN_BEAT));
    return {
      viTri,
      viTriTrai: this.trai,
      sau: q.sau,
      toi: q.toi,
      luc: q.truoc.vel,
      khoang,
      nhan,
      rung,
      lac,
      nhin: this.nhin,
      nhinGoc: nhinGoc ?? 0,
      mi: this.mi,
      cham: cham && this.nhin < 0.5,
      chop: this.chop,
    };
  }
}
