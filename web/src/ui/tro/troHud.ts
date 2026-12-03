/**
 * HUD + Tiểu Mặc của 4 màn chơi v2 (thiết kế 2026-11-24.9, V-268): mỗi trò khung đề / ô điểm / nút đóng / biểu tượng mạng **riêng**
 * (ván thuyền · biểu ngữ đèn lồng · xà cừ viền vàng · vỏ sò hồng; lưỡi câu · đèn lồng · vỏ trai ngọc · vỏ sò), cắt từ ảnh mẫu v2 — cùng
 * bố cục chung (mạng trên trái, đề giữa trên, điểm + nút đóng trên phải). Chữ / số do code viết vào lòng khung (toạ độ đo trên ảnh mẫu).
 * Tiểu Mặc: sprite tư thế (R-TRO-17) đặt theo điểm neo của hình.
 */
import { TU_THE_HINH, VI_TRI, type Anh, type HinhTro, type MaTroV2, type TroArt, type TuTheMa, type ViTri } from './troArt';
import { FONT_VIET, veHinh, vietChu } from './troCanvas';
import type { PhanHoi } from './troHieuUng';

export const MAU_CHU_HUD = '#6B3F22';

export interface BoHud {
  ma: MaTroV2;
  khung: HinhTro;
  /** lòng ô đề (x, y, rộng, cao) — chỗ viết đề, viền đúng / sai */
  long: ViTri;
  diem: HinhTro;
  /** tâm chữ điểm + bề rộng tối đa */
  oDiem: readonly [number, number, number];
  /** chữ điểm viết viền trắng (ô điểm không có lòng phẳng — ốc xoắn) */
  diemVien?: boolean;
  dong: HinhTro;
  mang: HinhTro;
  /** hình mạng đã mất (thiếu → bản xám của `mang`); y riêng nếu hình khác cao */
  mangTat?: { hinh: HinhTro; y: number };
  mangBuoc: number;
}

export const HUD: Readonly<Record<MaTroV2, BoHud>> = {
  cc: {
    ma: 'cc',
    khung: 'cc-khung',
    long: [343, 17, 158, 37],
    diem: 'cc-diem',
    oDiem: [764.5, 32.5, 34],
    dong: 'cc-dong',
    mang: 'cc-mang',
    mangTat: { hinh: 'cc-mang-tat', y: 15 },
    mangBuoc: 26.75,
  },
  dc: {
    ma: 'dc',
    khung: 'dc-khung',
    long: [354, 26, 140, 44],
    diem: 'dc-diem',
    oDiem: [748, 40.5, 46],
    dong: 'dc-dong',
    mang: 'dc-mang',
    mangTat: { hinh: 'dc-mang-tat', y: 16.5 },
    mangBuoc: 36.25,
  },
  xn: {
    ma: 'xn',
    khung: 'xn-khung',
    long: [314, 33, 214, 59],
    diem: 'xn-diem',
    oDiem: [748, 37, 38],
    dong: 'xn-dong',
    mang: 'xn-mang',
    mangBuoc: 47,
  },
  mn: {
    ma: 'mn',
    khung: 'mn-khung',
    long: [329, 60, 186, 42],
    diem: 'mn-diem',
    oDiem: [743, 46, 40],
    diemVien: true,
    dong: 'mn-dong',
    mang: 'mn-mang',
    mangTat: { hinh: 'mn-mang-tat', y: 24 },
    mangBuoc: 47.5,
  },
};

const tam = (v: ViTri): [number, number] => [v[0] + v[2] / 2, v[1] + v[3] / 2];

/** Chạm trúng nút son × của trò. */
export function trungDong(h: BoHud, x: number, y: number): boolean {
  const [cx, cy] = tam(VI_TRI[h.dong as keyof typeof VI_TRI]);
  return Math.hypot(x - cx, y - cy) < 26;
}

/** Khung đề + đề một dòng (hoặc [de] = `null`: chỉ khung — trò tự viết) + ô điểm + nút đóng + mạng; phản hồi đúng / sai (R-TRO-13). */
export function veHud(
  g: CanvasRenderingContext2D,
  art: TroArt,
  h: BoHud,
  o: { de: string | null; diem: string; mang: number | null; font?: string; size?: number; ph?: PhanHoi; t?: number },
): void {
  const t = o.t ?? 0;
  const dx = o.ph?.deDx(t) ?? 0;
  const kv = VI_TRI[h.khung as keyof typeof VI_TRI];
  veHinh(g, art[h.khung], [kv[0] + dx, kv[1], kv[2], kv[3]]);
  if (o.de !== null) {
    const [lx, ly, lw, lh] = h.long;
    g.save();
    g.globalAlpha = o.ph?.deAlpha(t) ?? 1;
    vietChu(g, o.de, lx + lw / 2 + dx, ly + lh / 2 + 1, { size: o.size ?? 22, font: o.font ?? FONT_VIET, color: MAU_CHU_HUD, maxW: lw - 12 });
    g.restore();
  }
  o.ph?.ve(g, t, FONT_VIET, h.long);
  const k = o.ph?.diemK(t) ?? 1;
  veHinh(g, art[h.diem], VI_TRI[h.diem as keyof typeof VI_TRI], { k });
  const [ox, oy, ow] = h.oDiem;
  if (h.diemVien) {
    g.save();
    g.font = `700 ${Math.round(13 * k)}px ${FONT_VIET}`;
    g.lineWidth = 3.5;
    g.strokeStyle = 'rgba(255,250,240,.95)';
    g.lineJoin = 'round';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.strokeText(o.diem, ox, oy, ow);
    g.restore();
  }
  vietChu(g, o.diem, ox, oy, { size: 13 * k, font: FONT_VIET, color: MAU_CHU_HUD, maxW: ow * k });
  o.ph?.veDiem(g, t, ox, oy, FONT_VIET);
  veHinh(g, art[h.dong], VI_TRI[h.dong as keyof typeof VI_TRI]);
  // trò không mạng (V-324 — R-TRO-4): không vẽ biểu tượng mạng
  if (o.mang === null) return;
  const mv = VI_TRI[h.mang as keyof typeof VI_TRI];
  for (let i = 0; i < 3; i++) {
    const x = mv[0] + i * h.mangBuoc;
    const kk = o.ph?.mangK(t, i) ?? 1;
    if (i < o.mang) veHinh(g, art[h.mang], [x, mv[1], mv[2], mv[3]], { k: kk });
    else if (h.mangTat) {
      const tv = VI_TRI[h.mangTat.hinh as keyof typeof VI_TRI];
      veHinh(g, art[h.mangTat.hinh], [x, h.mangTat.y, tv[2], tv[3]], { k: kk });
    } else veHinh(g, art[h.mang], [x, mv[1], mv[2], mv[3]], { xam: true, k: kk });
  }
}

/**
 * Tiểu Mặc tư thế [ma] của trò [tro]: điểm neo của hình đặt tại (x, y) (khung); [o.k] = phóng quanh neo, [o.lat] = lật ngang.
 * Trả hình đã vẽ + góc trên trái (để tính đầu cần câu).
 */
export function veTieuMac(
  g: CanvasRenderingContext2D,
  art: TroArt,
  tro: MaTroV2,
  ma: TuTheMa,
  x: number,
  y: number,
  o: { k?: number; xoay?: number } = {},
): { x0: number; y0: number; anh: Anh; can?: readonly [number, number] } {
  const ten = `tm-${tro}-${ma}` as const;
  const hinh = TU_THE_HINH[ten];
  const [, , w, h] = VI_TRI[ten];
  const k = o.k ?? 1;
  const x0 = x - hinh.neo[0] * k;
  const y0 = y - hinh.neo[1] * k;
  g.save();
  if (o.xoay) {
    g.translate(x, y);
    g.rotate(o.xoay);
    g.translate(-x, -y);
  }
  g.drawImage(art[ten].img, x0, y0, w * k, h * k);
  g.restore();
  return { x0, y0, anh: art[ten], can: hinh.can && [x0 + hinh.can[0] * k, y0 + hinh.can[1] * k] };
}
