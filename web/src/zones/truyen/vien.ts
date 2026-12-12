/**
 * Bốn viện = bốn thanh (R-VIEN-1…4, V-363 — kịch bản §4): chấm Lễ Bốn Chuông → hai chuông gợi ý, Vảy (điểm viện) tính lại từ tiến độ,
 * điểm "bạn NPC" giả lập theo ngày VN, bộ đếm Trăm Lời Chào bản máy. Chữ chỉ tiếng Việt + dấu thanh (R-HUD-4). Thuần.
 */

export type VienMa = 'rua' | 'song' | 'chep' | 'thac';

export interface Vien {
  ma: VienMa;
  ten: string;
  chuong: string;
  /** thanh điệu 1…4 */
  thanh: 1 | 2 | 3 | 4;
  /** âm mẫu "ma" có dấu */
  am: string;
  /** dấu thanh làm biểu tượng (không chữ Hán) */
  dau: string;
  /** màu chính + phụ theo R-VIEN-1 (dải lụa chuông 3D); màu giao diện ở `ui/leBonChuong.ts` (thiết kế 2026-12-12.5) */
  mau: readonly [string, string];
  cau: string;
}

/** Thứ tự = thứ tự xếp khi hoà điểm (R-VIEN-2). */
export const VIEN: readonly Vien[] = [
  { ma: 'rua', ten: 'Viện Rùa', chuong: 'Chuông Rùa', thanh: 1, am: 'mā', dau: '¯', mau: ['#2f8a78', '#3a6ea8'], cau: 'Nói ít, nói đúng.' },
  { ma: 'song', ten: 'Viện Sóng', chuong: 'Chuông Sóng', thanh: 2, am: 'má', dau: '´', mau: ['#e08a2e', '#f2c14e'], cau: 'Hỏi một câu, đi được mười dặm.' },
  { ma: 'chep', ten: 'Viện Chép', chuong: 'Chuông Chép', thanh: 3, am: 'mǎ', dau: 'ˇ', mau: ['#b8322a', '#e3b341'], cau: 'Lặn sâu thì nhảy cao.' },
  { ma: 'thac', ten: 'Viện Thác', chuong: 'Chuông Thác', thanh: 4, am: 'mà', dau: '`', mau: ['#3b3558', '#c9ccd4'], cau: 'Nói to, nói rõ, nói một lần.' },
];

export const MA_VIEN: readonly VienMa[] = VIEN.map((v) => v.ma);
export const laVien = (v: unknown): v is VienMa => typeof v === 'string' && (MA_VIEN as readonly string[]).includes(v);
export const vienTheoMa = (ma: VienMa): Vien => VIEN.find((v) => v.ma === ma) as Vien;

/** Điểm Chuông Thác khi đã nói xong (không chấm giọng — R-VIEN-2). */
export const DIEM_THAC = 0.75;

/** Kết quả lễ: số câu đúng ngay lần đầu / số câu của từng chuông; Thác = đã nói xong chưa. */
export interface KetQuaLe {
  rua: readonly [number, number];
  song: readonly [number, number];
  chep: readonly [number, number];
  thac: boolean;
}

const tiLe = ([d, n]: readonly [number, number]): number => (n > 0 ? Math.max(0, Math.min(1, d / n)) : 0);

/** Điểm từng chuông 0…1 (R-VIEN-2). */
export function diemChuong(kq: KetQuaLe): Record<VienMa, number> {
  return { rua: tiLe(kq.rua), song: tiLe(kq.song), chep: tiLe(kq.chep), thac: kq.thac ? DIEM_THAC : 0 };
}

/** Hai chuông gợi ý: điểm cao nhất, hoà → thứ tự Rùa, Sóng, Chép, Thác (R-VIEN-2). */
export function haiGoiY(d: Readonly<Record<VienMa, number>>): [VienMa, VienMa] {
  const xep = [...MA_VIEN].sort((a, b) => d[b] - d[a] || MA_VIEN.indexOf(a) - MA_VIEN.indexOf(b));
  return [xep[0], xep[1]];
}

/** Vảy của mình (R-VIEN-3): +5 mỗi bài có dấu ấn, +10 mỗi chương truyện đã trả, +1 mỗi lời chào. Không trừ. */
export function vayCua(t: { bai: number; chuong: number; chao: number }): number {
  const n = (v: number): number => Math.max(0, Math.floor(v));
  return 5 * n(t.bai) + 10 * n(t.chuong) + n(t.chao);
}

/** Băm số nguyên ổn định (cùng vào → cùng ra). */
function bam(a: number, b: number): number {
  let x = (Math.imul(a | 0, 0x9e3779b1) ^ Math.imul(b + 0x7f4a7c15, 0x85ebca6b)) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 0x2c1b3c6d) >>> 0;
  x = Math.imul(x ^ (x >>> 12), 0x297a2d39) >>> 0;
  return (x ^ (x >>> 15)) >>> 0;
}

/** Điểm "bạn NPC" của viện [ma] trong ngày VN [ngay] (R-VIEN-3): 40…99, cố định theo ngày. */
export const diemBan = (ma: VienMa, ngay: number): number => 40 + (bam(ngay, MA_VIEN.indexOf(ma) + 1) % 60);

/** Bảng điểm viện: viện của mình = bạn NPC + Vảy của mình; viện khác = bạn NPC (R-VIEN-3). */
export function bangDiem(vien: VienMa | null, vayMinh: number, ngay: number): Record<VienMa, number> {
  const out = {} as Record<VienMa, number>;
  for (const ma of MA_VIEN) out[ma] = diemBan(ma, ngay) + (ma === vien ? Math.max(0, vayMinh) : 0);
  return out;
}

/** Trăm Lời Chào (R-VIEN-4): đích + số NPC cần chào của mình. */
export const TRAM_LOI_CHAO = 100;
export const CHAO_CAN = 10;

/** Bộ đếm Trăm Lời Chào bản máy: của mình + của bạn NPC (20…59 theo ngày), tối đa 100. */
export function demLoiChao(cuaMinh: number, ngay: number): number {
  return chiaLoiChao(cuaMinh, ngay).tong;
}

/** Trăm Lời Chào tách phần (bảng điểm viện): tổng = mình góp + các bạn góp, tối đa 100 (R-VIEN-4). */
export function chiaLoiChao(cuaMinh: number, ngay: number): { tong: number; minh: number; ban: number } {
  const minh = Math.min(TRAM_LOI_CHAO, Math.max(0, Math.floor(cuaMinh)));
  const tong = Math.min(TRAM_LOI_CHAO, 20 + (bam(ngay, 97) % 40) + minh);
  return { tong, minh, ban: tong - minh };
}

/* ---------- Lễ Bốn Chuông — giao diện (thiết kế 2026-12-12.5) ---------- */

export type TrangChuong = 'chua' | 'dang' | 'xong';

/** Cụm 4 chuông: chuông đã xong; chuông đầu tiên chưa xong (thứ tự Rùa, Sóng, Chép, Thác) = đang làm; còn lại chưa. */
export function trangBonChuong(xong: Readonly<Record<VienMa, boolean>>): Record<VienMa, TrangChuong> {
  const out = {} as Record<VienMa, TrangChuong>;
  let dang = false;
  for (const ma of MA_VIEN) {
    if (xong[ma]) out[ma] = 'xong';
    else {
      out[ma] = dang ? 'chua' : 'dang';
      dang = true;
    }
  }
  return out;
}

/** Số chấm "Chuông ngân" 0…5 từ điểm chuông 0…1. */
export const chamNgan = (d: number): number => Math.round(Math.max(0, Math.min(1, d)) * 5);

/** Thẻ "Hai chuông gọi con": hai viện gợi ý (ô trái = điểm cao hơn), điểm bốn chuông, hoà điểm? (R-VIEN-2). */
export interface HaiChuong {
  goiY: readonly [VienMa, VienMa];
  diem: Readonly<Record<VienMa, number>>;
  hoa: boolean;
}

export function haiChuong(kq: KetQuaLe): HaiChuong {
  const diem = diemChuong(kq);
  const goiY = haiGoiY(diem);
  return { goiY, diem, hoa: diem[goiY[0]] === diem[goiY[1]] };
}
