/**
 * Hình màn trò từ vựng 2D Cung Ngọc — cắt từ chính ảnh mẫu thiết kế 2026-11-24.2 (`design/screens/TroCungNgoc-*-ngang.png`)
 * bằng `tool/cat_tro_cung_ngoc.py` → `ui/tro/*.webp` + chỗ đặt `viTri.json` (khung 844 × 390 như ảnh mẫu). Vite đóng gói,
 * không mạng. Nền `nen.webp` **tạm** (ảnh Câu cá đã bỏ vật, vá màu nước) — chờ phiếu ảnh P3 nền sạch.
 */
import nen from './nen.webp';
import nenDuaCa from './nen-dua-ca.webp';
import nenXauNgoc from './nen-xau-ngoc.webp';
import nenMoNgoc from './nen-mo-ngoc.webp';
import trai from './trai.webp';
import ngocTrai from './ngoc-trai.webp';
import hat from './hat.webp';
import loa from './loa.webp';
import traiMang1 from './trai-mang-1.webp';
import traiMang2 from './trai-mang-2.webp';
import traiMang3 from './trai-mang-3.webp';
import ngocMang from './ngoc-mang.webp';
import banTay from './ban-tay.webp';
import ngoc from './ngoc.webp';
import ngocXau from './ngoc-xau.webp';
import mayTrai from './may-trai.webp';
import mayPhai from './may-phai.webp';
import khungDe from './khung-de.webp';
import oDiem from './o-diem.webp';
import nutDong from './nut-dong.webp';
import luoiCau from './luoi-cau.webp';
import canCau from './can-cau.webp';
import phao from './phao.webp';
import ca1 from './ca-1.webp';
import ca2 from './ca-2.webp';
import ca3 from './ca-3.webp';
import caHoang from './ca-hoang.webp';
import voSo from './vo-so.webp';
import voSoKhoa from './vo-so-khoa.webp';
import sao from './sao.webp';
import khoa from './khoa.webp';
import tieuMac from './tieu-mac.webp';
import trangTrai from './trang-trai.webp';
import trangPhai from './trang-phai.webp';
import viTriRaw from './viTri.json';

const URL = {
  nen,
  'nen-dua-ca': nenDuaCa,
  'nen-xau-ngoc': nenXauNgoc,
  'nen-mo-ngoc': nenMoNgoc,
  trai,
  'ngoc-trai': ngocTrai,
  hat,
  loa,
  'trai-mang-1': traiMang1,
  'trai-mang-2': traiMang2,
  'trai-mang-3': traiMang3,
  'ngoc-mang': ngocMang,
  'ban-tay': banTay,
  ngoc,
  'ngoc-xau': ngocXau,
  'may-trai': mayTrai,
  'may-phai': mayPhai,
  'khung-de': khungDe,
  'o-diem': oDiem,
  'nut-dong': nutDong,
  'luoi-cau': luoiCau,
  'can-cau': canCau,
  phao,
  'ca-1': ca1,
  'ca-2': ca2,
  'ca-3': ca3,
  'ca-hoang': caHoang,
  'vo-so': voSo,
  'vo-so-khoa': voSoKhoa,
  sao,
  khoa,
  'tieu-mac': tieuMac,
  'trang-trai': trangTrai,
  'trang-phai': trangPhai,
} as const;

export type HinhTro = keyof typeof URL;

/** Ảnh cá cho nút vào trò (R-TRO-1). */
export const ANH_NUT_CAU_CA: string = ca1;
/** Ảnh trên nút vào từng trò (R-TRO-1). */
export const ANH_NUT_TRO: Readonly<Record<'cau-ca' | 'dua-ca' | 'xau-chuoi' | 'mo-ngoc', string>> = { 'cau-ca': ca1, 'dua-ca': ca2, 'xau-chuoi': ngocMang, 'mo-ngoc': traiMang1 };

/** Chỗ + cỡ một hình trong khung 844 × 390 (như ảnh mẫu): x, y (góc trên trái), rộng, cao. */
export type ViTri = readonly [number, number, number, number];
/** Hình nền (cả màn) — không có chỗ đặt. */
export type NenTro = 'nen' | 'nen-dua-ca' | 'nen-xau-ngoc' | 'nen-mo-ngoc';
export const VI_TRI = viTriRaw as unknown as Readonly<Record<Exclude<HinhTro, NenTro>, ViTri>>;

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
const XAM = new Set<HinhTro>(['luoi-cau', 'sao', 'ngoc-mang', 'trai', 'trai-mang-1', 'trai-mang-2', 'trai-mang-3']);

let dangNap: Promise<TroArt> | null = null;

/** Nạp mọi hình (một lần; lần sau trả cùng promise). Nạp lười khi mở trò lần đầu — không nạp dưới màn tải. */
export function napTroArt(): Promise<TroArt> {
  dangNap ??= Promise.all(
    (Object.keys(URL) as HinhTro[]).map(async (k) => {
      const img = await nap(URL[k]);
      const xam = XAM.has(k) ? xamHoa(img) : img;
      return [k, { img, w: img.naturalWidth, h: img.naturalHeight, xam }] as const;
    }),
  ).then((list) => Object.fromEntries(list) as unknown as TroArt);
  dangNap.catch(() => (dangNap = null));
  return dangNap;
}
