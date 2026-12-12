/**
 * Mạch truyện Hồi 1 (R-TRUYEN-1/5/7, V-363): cảnh nào đang chờ ở NPC (dấu "!", "Nói chuyện" mở thẳng cảnh), cảnh nào tự mở khi vào cảnh 3D,
 * người cũ, việc truyện (Mũ của Trưởng làng, Trăm Lời Chào). Điều kiện chỉ đọc bản lưu nhiệm vụ + dấu ấn bài — không import luật chương
 * (`nhiemVu/trangThai.ts` import file này). Thuần.
 */
import type { ViecPhu } from '../nhiemVu/kieu';
import type { NhiemVuLuu } from '../nhiemVu/luu';
import { su, TUAN_1, type CanhTruyen } from './hoi1';
import { SAU_LE } from './hoi1Sau';
import { CHAO_CAN } from './vien';

/** Mọi cảnh Hồi 1 theo thứ tự mở. */
export const CANH_HOI_1: readonly CanhTruyen[] = [...TUAN_1, ...SAU_LE];
export const canhTheoMa = (id: string): CanhTruyen | undefined => CANH_HOI_1.find((c) => c.id === id);

/** Mã chương cũ "Nhập môn" (bản lưu trước V-363). */
export const NHAP_MON_CU = 'nhap-mon';

/** Người chơi cũ (R-TRUYEN-1, R-LANG-10): đã gặp Mặc Ông / đã chọn mục tiêu / đã trả Chương 0 cũ. */
export const laNguoiCu = (luu: Pick<NhiemVuLuu, 'mt' | 'gap' | 'chuong'>): boolean =>
  luu.mt !== null || luu.gap.includes('su-phu@tong-mon') || luu.chuong[NHAP_MON_CU] !== undefined;

/** Số sự kiện có tiền tố [tien] (bước `dem` — R-NHIEM-3). */
export const demSu = (dsSu: readonly string[], tien: string): number => dsSu.reduce((n, s) => n + (s.startsWith(tien) ? 1 : 0), 0);

/** Việc truyện (R-TRUYEN-7). */
export const VIEC_MU = 'mu-truong-lang';
export const VIEC_CHAO = 'tram-loi-chao';
export const HOI_CAN = 3;
export const TIEN_HOI = 'hoi:';
export const TIEN_CHAO = 'chao:';

export const VIEC_TRUYEN: readonly ViecPhu[] = [
  {
    id: VIEC_MU,
    npc: 'truong-lang',
    canh: 'lang-que',
    cap: 1,
    moKhi: su('ca-chep'),
    ten: 'Mũ của Trưởng làng',
    loiNho: 'Con cá đồng ngoạm mũ của lão rồi! Lên học viện hỏi han xem nó trốn đâu, đòi mũ về cho lão.',
    loiTra: '(đội mũ, vẫn ướt) Mũ của lão! Cháu giỏi lắm. Lần sau con cá đó mà lên làng, lão… mời nó ăn cơm.',
    buoc: [
      { loai: 'dem', tien: TIEN_HOI, so: HOI_CAN, ten: 'Hỏi 3 người ở học viện: 请问……' },
      { loai: 'su', su: su('goi-ca'), npc: 'cam-nu', canh: 'tong-mon', ten: 'Ra Hậu Sơn nhờ Cầm Nương gọi cá chép đồng' },
      { loai: 'bao', npc: 'truong-lang' },
    ],
  },
  {
    id: VIEC_CHAO,
    npc: 'ninh',
    canh: 'tong-mon',
    cap: 1,
    moKhi: su('le-chuong'),
    ten: 'Trăm Lời Chào',
    loiNho: 'Mỗi lời chào là một gáo nước đổ vào thác. Con chào 你好 với mười người trong trường nhé — mỗi người một lần.',
    loiTra: 'Mười lời chào! Thác Vũ Môn nghe thấy rồi đấy. Ta già rồi — ta chỉ đếm thôi.',
    buoc: [
      { loai: 'dem', tien: TIEN_CHAO, so: CHAO_CAN, ten: 'Chào 你好 với 10 người ở học viện' },
      { loai: 'bao', npc: 'ninh' },
    ],
  },
];

/** Trạng thái mạch đọc từ bản lưu + dấu ấn bài. */
export interface TrangTruyen {
  luu: NhiemVuLuu;
  /** bài có dấu ấn (`h1-04`…) */
  bai: ReadonlySet<string>;
}

const co = (t: TrangTruyen, id: string): boolean => t.luu.su.includes(su(id));

/** Điều kiện mở từng cảnh (theo thứ tự kịch bản; người cũ bỏ cảnh làng / đò / cổng — R-TRUYEN-5). */
const MO: Readonly<Record<string, (t: TrangTruyen, cu: boolean) => boolean>> = {
  'nguoi-buon': (_t, cu) => !cu,
  'ca-chep': (t, cu) => !cu && co(t, 'nguoi-buon'),
  do: (t, cu) => !cu && co(t, 'ca-chep'),
  cong: (t, cu) => !cu && co(t, 'do'),
  'tieu-mac': (t) => co(t, 'cong') && !co(t, 'an-bon-thanh'),
  'an-bon-thanh': (t, cu) => cu || co(t, 'cong'),
  'to-hu': (t) => co(t, 'an-bon-thanh'),
  'le-chuong': (t) => co(t, 'to-hu') && t.luu.vien === null,
  'dem-dau': (t) => t.luu.vien !== null,
  'lop-dau': (t) => co(t, 'dem-dau'),
  'lam-yen': (t) => co(t, 'lop-dau'),
  'goi-ca': (t) => t.luu.phu[VIEC_MU] === 'nhan' && demSu(t.luu.su, TIEN_HOI) >= HOI_CAN,
  'chao-co': (t) => t.luu.vien !== null && t.bai.has('h1-04'),
  'sua-thanh': (t) => co(t, 'chao-co'),
  'cam-1': (t) => t.luu.vien !== null && t.bai.has('h1-07'),
  'cam-2': (t) => t.luu.vien !== null && t.bai.has('h1-07'),
  'cam-3': (t) => t.luu.vien !== null && t.bai.has('h1-07'),
  'lam-chung': (t) => demSu(t.luu.su, su('cam-')) >= 3,
};

const cho = (c: CanhTruyen, t: TrangTruyen, cu: boolean): boolean => !co(t, c.id) && (MO[c.id]?.(t, cu) ?? false);

/** Cảnh đang chờ ở NPC [npc] trong cảnh [canh] (R-TRUYEN-5); `null` = không có. */
export function canhTai(npc: string, canh: string, t: TrangTruyen): CanhTruyen | null {
  const cu = laNguoiCu(t.luu);
  return CANH_HOI_1.find((c) => !c.tuDong && c.npc === npc && c.canh === canh && cho(c, t, cu)) ?? null;
}

/** Cảnh tự mở khi vào cảnh 3D [canh] (đò ở học viện, đêm đầu ở Nhà của ta — gian trong cũng tính). */
export function canhTuDong(canh: string, t: TrangTruyen): CanhTruyen | null {
  const cu = laNguoiCu(t.luu);
  const cung = (a: string): boolean => a === canh || (a === 'nha-ta' && canh === 'nha-ta-trong');
  return CANH_HOI_1.find((c) => c.tuDong && cung(c.canh) && cho(c, t, cu)) ?? null;
}

/**
 * Nút Về nhà khi đang chờ cảnh tự mở ở Nhà của ta (bước "Đêm đầu" — R-HANH-7, L-?1): vào thẳng sân nhà (`nha-ta`) thay vì Thôn Hạnh Hoa;
 * `null` = như thường.
 */
export const noiVeNha = (t: TrangTruyen): string | null => (canhTuDong('nha-ta', t) ? 'nha-ta' : null);

/** Quy Thừa Tướng đứng ở Cổng Học Viện (R-NPC-16): máy mới, chưa qua cảnh cổng. */
export const quyOCong = (luu: NhiemVuLuu): boolean => !laNguoiCu(luu) && !luu.su.includes(su('cong'));
