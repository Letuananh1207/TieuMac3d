/**
 * Hình màn trò từ vựng 2D Cung Ngọc (`ui/tro/*.webp` — Vite đóng gói, không mạng), chỗ đặt trong **khung 844 × 390**:
 * - bộ 2026-11-24.2 (`tool/cat_tro_cung_ngoc.py` → `viTri.json`): màn chọn màn (nền `nen`, vỏ sò, khung đề chung), hình nút vào trò;
 * - bộ v2 2026-11-24.9/.10 (`tool/cat_tro_cung_ngoc_v2.py` → `viTriV2.json`, `tuThe.json`): 4 màn chơi riêng — nền sạch `<trò>-nen`,
 *   khung đề / ô điểm / nút đóng / mạng riêng từng trò (`cc-` câu cá · `dc-` đưa cá · `xn-` xâu ngọc · `mn-` mò ngọc), vật chơi, và
 *   **Tiểu Mặc 4 tư thế** mỗi trò `tm-<trò>-<chờ|đúng|sai|làm>` (R-TRO-17).
 * - bộ Dây ngọc 2026-12-05.1 (khối `dn` của `tool/cat_tro_cung_ngoc_v2.py` → `dnHinh.json`): hạt ngọc, khe, đá, dây, xoáy, vỏ sò,
 *   Long Nữ 4 tư thế (`dn-*`) — chỗ đặt do code, `DN_THAN` = hộp thân vật trong hình (kéo giãn / điểm neo).
 * - bộ Long Cung 2026-12-04.1 (V-325, khối `cg` / `cv` / `lt` của `tool/cat_tro_cung_ngoc_v2.py` → `viTriLongCung.json`): Câu chữ ghép
 *   từ `cg-` (Quy Thừa Tướng, ô ghép, cá cắn câu), Cua về vỏ `cv-` (nền bãi cát, cua con, vỏ, Cua Tướng, đá), Lặn theo tiếng tù và `lt-`
 *   (3 lớp nền cuộn, bong bóng, sứa, Tôm Binh, Tiểu Mặc lặn) — mỗi hình có cỡ khung + điểm neo (`DIEM_HINH`).
 */
import viTriRaw from './viTri.json';
import viTriV2Raw from './viTriV2.json';
import tuTheRaw from './tuThe.json';
import dnHinhRaw from './dnHinh.json';
import longCungRaw from './viTriLongCung.json';

const FILES = import.meta.glob<string>('./*.webp', { eager: true, import: 'default' });

/** Mọi hình (tên tệp bỏ `.webp`) — `nganSach.test.ts` kiểm khớp thư mục. */
export const TEN_HINH = [
  // bộ 2026-11-24.2: chọn màn + nút vào trò
  'nen', 'khung-de', 'o-diem', 'nut-dong', 'sao', 'khoa', 'vo-so', 'vo-so-khoa', 'tieu-mac', 'trang-trai', 'trang-phai',
  'ca-1', 'ca-2', 'ngoc-mang', 'trai-mang-1', 'ban-tay',
  // v2: câu cá
  'cc-nen', 'cc-khung', 'cc-diem', 'cc-dong', 'cc-mang', 'cc-mang-tat', 'cc-ca-1', 'cc-ca-2', 'cc-ca-3', 'cc-phao',
  // v2: đưa cá về hang
  'dc-nen', 'dc-khung', 'dc-diem', 'dc-dong', 'dc-mang', 'dc-mang-tat', 'dc-ca', 'dc-bong',
  // v2: xâu chuỗi ngọc
  'xn-nen', 'xn-khung', 'xn-diem', 'xn-dong', 'xn-mang', 'xn-ngoc', 'xn-nhan',
  // v2: mò ngọc trai
  'mn-nen', 'mn-khung', 'mn-diem', 'mn-dong', 'mn-loa', 'mn-mang', 'mn-mang-tat', 'mn-trai', 'mn-ngoc',
  // Dây ngọc thành câu (2026-12-05.1)
  'dn-hat', 'dn-hat-dai', 'dn-hat-sang', 'dn-khe', 'dn-da', 'dn-sao', 'dn-day', 'dn-xoay', 'dn-xoay-nhanh',
  'dn-vo', 'dn-vo-nap', 'dn-vo-ban', 'dn-ln-vo', 'dn-ln-khen', 'dn-ln-tiec', 'dn-ln-chi',
  // Long Cung (V-325): Câu chữ ghép từ
  'cg-quy-cho', 'cg-quy-dung', 'cg-quy-sai', 'cg-quy-chi', 'cg-o', 'cg-o-ke', 'cg-o-xong', 'cg-ca-can', 'cg-ca-keo', 'cg-ca-roi', 'cg-tom',
  // Long Cung: Cua về vỏ
  'cv-nen', 'cv-da', 'cv-cua-dung', 'cv-cua-go', 'cv-cua-trai', 'cv-cua-phai', 'cv-cua-di-1', 'cv-cua-di-2', 'cv-cua-gian', 'cv-cua-vui',
  'cv-vo-1', 'cv-vo-2', 'cv-vo-3', 'cv-vo-1-cua', 'cv-vo-2-cua', 'cv-vo-3-cua', 'cv-tuong-cho', 'cv-tuong-dung', 'cv-tuong-sai', 'cv-tuong-trong',
  // Long Cung: Lặn theo tiếng tù và
  'lt-xa-nen', 'lt-giua-nen', 'lt-gan-nen', 'lt-bong', 'lt-bong-vang', 'lt-bong-no', 'lt-bong-xam', 'lt-sua', 'lt-sua-co', 'lt-sua-dien',
  'lt-tom-boi', 'lt-tom-thoi', 'lt-tom-dung', 'lt-tom-sai', 'lt-tm-boi', 'lt-tm-luot', 'lt-tm-vui', 'lt-tm-choang',
  // Tiểu Mặc
  ...(['cc', 'dc', 'xn', 'mn'] as const).flatMap((g) => (['cho', 'dung', 'sai', 'lam'] as const).map((m) => `tm-${g}-${m}` as const)),
] as const;

export type HinhTro = (typeof TEN_HINH)[number];

/** Tư thế Tiểu Mặc (cùng tên `games/tuVungTro/tuThe.ts` — ui không import games). */
export type TuTheMa = 'cho' | 'dung' | 'sai' | 'lam';

/** Mã trò v2 (tiền tố tên hình). */
export type MaTroV2 = 'cc' | 'dc' | 'xn' | 'mn';

/** Ảnh cá cho nút vào trò (R-TRO-1). */
export const ANH_NUT_CAU_CA: string = FILES['./ca-1.webp'] ?? '';
/** Ô đề mây của bộ trò (thẻ kết quả, hộp "Rời ván?" — thiết kế 2026-12-02.2). */
export const ANH_KHUNG_DE: string = FILES['./khung-de.webp'] ?? '';
/** Vỏ sò (thẻ "Đang biên soạn" — vẽ xám bằng CSS). */
export const ANH_VO_SO: string = FILES['./vo-so.webp'] ?? '';
/** Đường dẫn một hình của bộ trò theo tên tệp (`nen`, `o-diem`, `nut-dong`, `mn-loa` …) — lớp DOM dùng thẳng (trò Nghe thanh). */
export const anhTro = (ten: string): string => FILES[`./${ten}.webp`] ?? '';
/** Ảnh trên nút vào từng trò (R-TRO-1). */
export const ANH_NUT_TRO: Readonly<Record<'cau-ca' | 'dua-ca' | 'xau-chuoi' | 'mo-ngoc', string>> = {
  'cau-ca': FILES['./ca-1.webp'] ?? '',
  'dua-ca': FILES['./ca-2.webp'] ?? '',
  'xau-chuoi': FILES['./ngoc-mang.webp'] ?? '',
  'mo-ngoc': FILES['./trai-mang-1.webp'] ?? '',
};

/** Chỗ + cỡ một hình trong khung 844 × 390 (như ảnh mẫu): x, y (góc trên trái), rộng, cao. Tiểu Mặc: x, y = 0 (chỗ do code). */
export type ViTri = readonly [number, number, number, number];
/** Hình nền (cả màn) — không có chỗ đặt. */
export type NenTro = 'nen' | 'cc-nen' | 'dc-nen' | 'xn-nen' | 'mn-nen' | 'cv-nen' | LopLan;
export const VI_TRI = { ...viTriRaw, ...viTriV2Raw, ...dnHinhRaw.vi, ...longCungRaw.viTri } as unknown as Readonly<Record<Exclude<HinhTro, NenTro>, ViTri>>;

/** Hình Dây ngọc (`dn-*`): hộp thân vật trong hình (x, y, rộng, cao — đơn vị hiển thị). `dn-day`: x = tâm nút trái, rộng = tới tâm
 * nút phải, y = tâm sợi; `dn-day-giua`: lát giữa được giãn (x, rộng). Long Nữ: x, y = tâm mặt. */
export const DN_THAN = dnHinhRaw.than as unknown as Readonly<Record<'dn-day-giua' | Extract<HinhTro, `dn-${string}`>, ViTri>>;

/** 3 lớp nền cuộn của Lặn theo tiếng tù và (xa đục cao bằng khung; giữa, gần trong suốt — đáy hình = đáy khung). */
export type LopLan = 'lt-xa-nen' | 'lt-giua-nen' | 'lt-gan-nen';
/** Cỡ khung (rộng, cao) một ô lặp của lớp nền cuộn. */
export const CO_LOP = longCungRaw.viTri as unknown as Readonly<Record<LopLan, ViTri>>;

/** Điểm neo trong hình (đơn vị khung, gốc góc trên trái hình) của bộ Long Cung: `day` giữa đáy (chân / đá), `tam` tâm thân / vòng,
 * `toc` tóc Tiểu Mặc, `o` ô kem trên thân cá, `luoi` mắt lưỡi câu (nối dây), `que` đầu que biển của cua (code vẽ bảng chữ). */
export type DiemHinh = Readonly<Record<string, readonly [number, number] | undefined>>;
export const DIEM_HINH = longCungRaw.diem as unknown as Readonly<Partial<Record<HinhTro, DiemHinh>>>;

/** Sprite Tiểu Mặc: điểm neo (giữa đáy thuyền / chân, hoặc giữa tóc khi bơi) + đầu cần câu, trong hình, đơn vị khung. */
export interface TuTheHinh {
  neo: readonly [number, number];
  can?: readonly [number, number];
}
export const TU_THE_HINH = tuTheRaw as unknown as Readonly<Record<`tm-${MaTroV2}-${TuTheMa}`, TuTheHinh>>;

/** Một hình đã nạp + bản xám (mạng mất, sao chưa đạt). */
export interface Anh {
  img: CanvasImageSource;
  w: number;
  h: number;
  xam: CanvasImageSource;
}

export type TroArt = Readonly<Record<HinhTro, Anh>>;

/** Bản xám mờ của ảnh (vẽ sẵn một lần — không dùng `ctx.filter`, WebView iOS cũ không có). */
function xamHoa(img: HTMLImageElement): CanvasImageSource {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext('2d');
  if (!g) return img;
  g.drawImage(img, 0, 0);
  try {
    const d = g.getImageData(0, 0, c.width, c.height);
    const p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const l = p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11;
      p[i] = p[i + 1] = p[i + 2] = l * 0.85 + 30;
      p[i + 3] *= 0.75;
    }
    g.putImageData(d, 0, 0);
  } catch {
    return img; // canvas bẩn (không xảy ra với ảnh cùng nguồn) → dùng ảnh gốc
  }
  return c;
}

function nap(url: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.decoding = 'async';
  img.src = url;
  return img.decode().then(() => img);
}

/** Hình có bản xám (mạng mất, sao chưa đạt, trai khép sai). */
const XAM = new Set<HinhTro>(['sao', 'xn-mang', 'mn-trai']);

let dangNap: Promise<TroArt> | null = null;

/** Nạp mọi hình (một lần; lần sau trả cùng promise). Nạp lười khi mở trò lần đầu — không nạp dưới màn tải. */
export function napTroArt(): Promise<TroArt> {
  dangNap ??= Promise.all(
    TEN_HINH.map(async (k) => {
      const img = await nap(FILES[`./${k}.webp`] ?? '');
      const xam = XAM.has(k) ? xamHoa(img) : img;
      return [k, { img, w: img.naturalWidth, h: img.naturalHeight, xam }] as const;
    }),
  ).then((list) => Object.fromEntries(list) as unknown as TroArt);
  dangNap.catch(() => (dangNap = null));
  return dangNap;
}
