/**
 * Hệ thông báo chung "vật phẩm bay" (thiết kế 2026-11-22.21 — `design/docs/screen_specs.md` mục "Thông báo", V-201): phần thuần —
 * nhịp (ms), hàng đợi món nhận được (gộp cùng món "x{n}", xếp hàng khác món, rút giữ khi hàng dài, gộp đuôi "{n} món vào túi"),
 * gợi ý thao tác theo chế độ (máy tính: ô phím + nhãn; cảm ứng: một câu, chỉ 3 lần đầu mỗi chế độ). Không DOM — dựng ở `ui/thongBao.ts`.
 */
import { nhanNut, nhanPhim } from './phimNut';

/** Nhịp thường (ms). */
export const NHIP = {
  vao: 280,
  giu: 1200,
  bay: 520,
  /** mỗi lần gộp thêm cùng món khi chưa bay */
  gopThem: 600,
  /** tổng giữ tối đa khi gộp */
  giuMax: 2400,
  /** hàng chờ ≥ 3 → giữ rút còn */
  giuHangDai: 600,
  /** hàng chờ từ món thứ này trở đi gộp một báo "{n} món vào túi" */
  hangGop: 6,
  /** màn Flutter che: giữ tối đa bấy nhiêu món mới nhất */
  giuKhiChe: 3,
} as const;

/** Nhịp khi giảm chuyển động: mờ vào 150 → giữ 1 600 → mờ ra 200, không bay. */
export const NHIP_GIAM = { vao: 150, giu: 1600, bay: 200 } as const;

/** Dòng báo (lỗi / thông tin): vào · giữ · mờ ra (ms); rung lỗi ±6 px × 3 trong 240 ms. */
export const NHIP_DONG = {
  loi: { vao: 120, giu: 1400, ra: 220 },
  tin: { vao: 160, giu: 1800, ra: 240 },
  loiGiam: { vao: 150, giu: 1500, ra: 200 },
  rung: 240,
} as const;

/** Mã món gộp đuôi hàng ("{n} món vào túi"). */
export const MA_NHIEU_MON = '__nhieu-mon';

/** Một món trong hàng báo: [id] cùng mã → gộp; [n] số; [lyDo] dòng phụ (Văn tiền: khoản mới nhất). */
export interface MonBao {
  id: string;
  n: number;
  lyDo?: string | null;
}

export type PhaBao = 'vao' | 'giu' | 'bay';

export interface DangHien<T extends MonBao> {
  mon: T;
  pha: PhaBao;
  /** ms đã qua trong pha hiện tại */
  t: number;
  /** ms giữ của món này (tính lại khi gộp) */
  giu: number;
  /** số lần đã gộp thêm khi đang hiện */
  gop: number;
}

/** Sự kiện đổi pha để UI dựng / bay / gỡ. */
export type BienBao<T extends MonBao> =
  | { loai: 'vao'; hien: DangHien<T> }
  | { loai: 'bay'; hien: DangHien<T> }
  | { loai: 'xong'; hien: DangHien<T> };

/** Kết quả thêm món: gộp vào món đang hiện (UI nảy số) · gộp vào món đang chờ · xếp hàng mới. */
export type KieuThem = 'gopHien' | 'gopCho' | 'cho';

/** Giữ của một món: hàng chờ ≥ 3 → 600; không thì 1 200 + 600 mỗi lần gộp, tối đa 2 400. Giảm chuyển động: 1 600. */
export function giuMs(hangCho: number, gop: number, giam = false): number {
  if (giam) return NHIP_GIAM.giu;
  if (hangCho >= 3) return NHIP.giuHangDai;
  return Math.min(NHIP.giuMax, NHIP.giu + gop * NHIP.gopThem);
}

/**
 * Hàng món nhận được. Món kế bắt đầu vào khi món trước bắt đầu bay (≤ 2 món cùng lúc: một bay, một vào / giữ). [gopVao] ghép
 * hai bản cùng mã (mặc định cộng `n`, lấy `lyDo` mới nhất); [taoNhieu] dựng báo gộp đuôi "{n} món vào túi".
 */
export class HangThongBao<T extends MonBao> {
  readonly hien: DangHien<T>[] = [];
  cho: T[] = [];

  constructor(
    private readonly taoNhieu: (n: number) => T,
    private readonly giam = false,
  ) {}

  /** Món đang vào / giữ (chưa bay) — chỉ món này còn gộp được. */
  get dangGiu(): DangHien<T> | null {
    return this.hien.find((h) => h.pha !== 'bay') ?? null;
  }

  /** Thêm một món; [che] = màn Flutter đang che → hàng chỉ giữ [NHIP.giuKhiChe] món mới nhất. */
  them(m: T, che = false): KieuThem {
    const g = this.dangGiu;
    if (g && g.mon.id === m.id) {
      g.mon = ghep(g.mon, m);
      g.gop++;
      g.giu = giuMs(this.cho.length, g.gop, this.giam);
      if (g.pha === 'giu') g.t = Math.min(g.t, NHIP.giu / 2); // còn đủ thời gian nhìn số mới
      return 'gopHien';
    }
    const i = this.cho.findIndex((c) => c.id === m.id);
    if (i >= 0) {
      this.cho[i] = ghep(this.cho[i], m);
      return 'gopCho';
    }
    this.cho.push(m);
    if (che && this.cho.length > NHIP.giuKhiChe) this.cho = this.cho.slice(-NHIP.giuKhiChe);
    this.gonDuoi();
    return 'cho';
  }

  /** Hàng chờ ≥ 6 → từ món thứ 6 trở đi gộp một báo (số = tổng món). */
  private gonDuoi(): void {
    const k = NHIP.hangGop - 1;
    if (this.cho.length <= k) return;
    const duoi = this.cho.slice(k);
    const n = duoi.reduce((s, c) => s + c.n, 0);
    this.cho = [...this.cho.slice(0, k), this.taoNhieu(n)];
  }

  /** Màn che: bỏ món cũ trong hàng chờ, giữ tối đa 3 mới nhất. */
  catKhiChe(): void {
    if (this.cho.length > NHIP.giuKhiChe) this.cho = this.cho.slice(-NHIP.giuKhiChe);
  }

  get rong(): boolean {
    return !this.hien.length && !this.cho.length;
  }

  /** Tiến [ms]; trả các lần đổi pha theo thứ tự. */
  tick(ms: number): BienBao<T>[] {
    const out: BienBao<T>[] = [];
    const nhip = this.giam ? NHIP_GIAM : NHIP;
    for (const h of [...this.hien]) {
      h.t += ms;
      if (h.pha === 'vao' && h.t >= nhip.vao) {
        h.t -= nhip.vao;
        h.pha = 'giu';
      }
      if (h.pha === 'giu' && h.t >= h.giu) {
        h.t -= h.giu;
        h.pha = 'bay';
        out.push({ loai: 'bay', hien: h });
      }
      if (h.pha === 'bay' && h.t >= nhip.bay) {
        this.hien.splice(this.hien.indexOf(h), 1);
        out.push({ loai: 'xong', hien: h });
      }
    }
    if (!this.dangGiu && this.cho.length) {
      const mon = this.cho.shift() as T;
      const h: DangHien<T> = { mon, pha: 'vao', t: 0, giu: giuMs(this.cho.length, 0, this.giam), gop: 0 };
      this.hien.push(h);
      out.push({ loai: 'vao', hien: h });
    }
    return out;
  }
}

function ghep<T extends MonBao>(a: T, b: T): T {
  return { ...a, ...b, n: a.n + b.n, lyDo: b.lyDo ?? a.lyDo };
}

/* ---------- gợi ý thao tác (d) ---------- */

/** Chế độ có gợi ý (bảng "Nội dung theo chế độ"). */
export type CheDoGoiY = 'benCau' | 'cau' | 'vuon' | 'vuonVong' | 'ruongVong' | 'trangTri' | 'trangTriCam' | 'mang';

/** Một cặp ô phím + nhãn ([phim] nhiều ô cùng việc, vd. Q E); [mo] = việc đang không làm được (ô mờ). */
export interface CapGoiY {
  phim: readonly string[];
  nhan: string;
  mo?: boolean;
}

export interface NoiDungGoiY {
  may: readonly CapGoiY[];
  /** câu cho cảm ứng (chip biểu tượng chạm); `null` = cảm ứng không hiện */
  cham: string | null;
}

const P = nhanPhim;

/** Nội dung theo chế độ — chữ phím lấy từ `phimNut.ts` (không gõ tay). Chuỗi `hintKey*` / `hintTap*` (`l10n/vi.arb`). */
export const GOI_Y: Readonly<Record<CheDoGoiY, NoiDungGoiY>> = {
  benCau: { may: [{ phim: [nhanNut('hanhDong')], nhan: 'Câu cá' }, { phim: [nhanNut('nhay')], nhan: 'Nhảy' }], cham: null },
  // phím thật lúc ngồi câu (đối chiếu nongTrai.ts): E giật cần; đi (WASD / cần điều khiển) = đứng dậy thu cần — không có Esc
  cau: { may: [{ phim: [nhanNut('hanhDong')], nhan: 'Giật cần' }, { phim: ['W', 'A', 'S', 'D'], nhan: 'Thôi câu' }], cham: 'Phao chìm → bấm Giật cần' },
  vuon: { may: [{ phim: [nhanNut('hanhDong')], nhan: 'Mở vòng' }, { phim: ['Click'], nhan: 'Chọn luống' }], cham: 'Chạm luống để chăm' },
  vuonVong: { may: [{ phim: ['1–6'], nhan: 'Chọn' }, { phim: [nhanNut('dong')], nhan: 'Đóng' }], cham: null },
  // vòng ruộng (2026-12-06.7): 1 Gặt giữa, 2–4 quanh
  ruongVong: { may: [{ phim: ['1–4'], nhan: 'Chọn' }, { phim: [nhanNut('dong')], nhan: 'Đóng' }], cham: null },
  trangTri: { may: [{ phim: ['Click'], nhan: 'Chọn đồ' }, { phim: [], nhan: 'Kéo nền: xoay camera' }], cham: 'Chọn đồ trong túi để đặt' },
  trangTriCam: {
    may: [
      { phim: [P('q'), P('e')], nhan: 'Xoay 45°' },
      { phim: [P('r')], nhan: '90°' },
      { phim: ['Click'], nhan: 'Đặt' },
      { phim: [P('delete')], nhan: 'Cất' },
      { phim: [P('escape')], nhan: 'Huỷ' },
    ],
    cham: 'Kéo món để dời · Xoay · Đặt · Cất · Huỷ',
  },
  mang: { may: [{ phim: [nhanNut('hanhDong')], nhan: 'Hái măng gần nhất' }, { phim: [nhanNut('nhay')], nhan: 'Nhảy' }], cham: null },
};

/** Cảm ứng: gợi ý chỉ 3 lần đầu vào mỗi chế độ (người dùng 2026-11-22). */
export const GOI_Y_CHAM_LAN = 3;
export const goiYKhoa = (c: string): string => `hocxa.goiY.${c}`;
/** Đã vào chế độ [dem] lần (đọc từ máy) → lần này còn hiện gợi ý cảm ứng không. */
export const conGoiYCham = (dem: number): boolean => dem < GOI_Y_CHAM_LAN;
/** Đọc số lần đếm đã lưu (hỏng / lạ → 0). */
export const docDem = (v: string | null): number => {
  const n = Number(v ?? 0);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
};
