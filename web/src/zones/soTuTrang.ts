/**
 * Trang từ của Sổ từ (R-VAT-6, người dùng 2026-11-21: "khi nhấn vào từ thay vì phát âm thì nên mở 1 trang sách nội dung cụ thể
 * của từ đó"): chạm ô đã nhặt → sổ lật sang mặt "trang từ" (trái: hình + chữ + pinyin + nghĩa; phải: câu ví dụ, Nói theo, nơi tìm
 * thấy / bài học); "‹ Quay lại" về đúng mặt lưới trước. Phần tính thuần (không DOM) — test `soTuTrang.test.ts`.
 */
import type { NguonNhat, TuVatState } from './tuVat';
import { noiCua, type NoiTu, type OTu } from './tuVatView';
import { BAI_HOC } from './tuVung/bai';
import { tuTheoMa } from './tuVung/tu';

/** Chỗ đang xem trong Sổ từ: tab + mặt lưới; `tu` = trang từ đang mở (`null` = lưới); `chon` = ô chưa nhặt đang chọn. */
export interface SoTuNav {
  tab: number;
  page: number;
  tu: string | null;
  chon: string | null;
}

/** Chạm một ô: đã nhặt → mở trang từ (không phát âm); chưa nhặt → chọn ô (dòng gợi ý). Tab + mặt giữ nguyên. */
export function chamO(n: SoTuNav, c: OTu): SoTuNav {
  return c.got && tuTheoMa(c.word) ? { ...n, tu: c.word, chon: null } : { ...n, tu: null, chon: c.word };
}

/** "‹ Quay lại" / Esc trên trang từ: về đúng mặt lưới trước. */
export const quayLai = (n: SoTuNav): SoTuNav => ({ ...n, tu: null });

/** Lời cho nguồn nhặt đầu tiên (R-VAT-8) — tiếng Việt, không chữ Hán. */
const NGUON_LOI: Readonly<Record<NguonNhat, string>> = {
  vat: 'chạm vật trong cảnh',
  bai: 'học bài',
  sach: 'đọc sổ từ Tàng Thư Các',
  on: 'ôn tập',
  noi: 'nói theo',
  cu: 'học trước đây',
};

export interface TrangTu {
  word: string;
  han: string;
  pinyin: string;
  meaning: string;
  cap: number;
  example: { han: string; pinyin: string; meaning: string };
  /** đã nói được (sao) */
  star: boolean;
  /** "Vật ở <nơi>" (từ gắn vật) — không có → '' */
  noi: string;
  /** "Bài <tên bài>" (bài giáo trình có từ này) — không có → '' */
  bai: string;
  /** "Nhặt khi <nguồn>" — chưa rõ nguồn → '' */
  nhat: string;
}

/** Dữ liệu trang từ [w] (từ sổ HSK; câu ví dụ từ `zones/sach/hsk1.ts` / `hsk2.ts`); mã lạ → `null`. */
export function trangTu(s: TuVatState, w: string, places: readonly NoiTu[], here: string): TrangTu | null {
  const t = tuTheoMa(w);
  if (!t) return null;
  const noi = noiCua(w, places, here);
  const bai = BAI_HOC.find((b) => b.id === t.bai);
  const nguon = s.nguon[w];
  return {
    word: t.id,
    han: t.han,
    pinyin: t.pinyin,
    meaning: t.meaning,
    cap: t.cap,
    example: t.example,
    star: s.noi.includes(w),
    noi: noi ? `Vật ở ${noi}` : '',
    bai: bai ? `Bài ${bai.ten}` : '',
    nhat: nguon ? `Nhặt khi ${NGUON_LOI[nguon]}` : '',
  };
}
