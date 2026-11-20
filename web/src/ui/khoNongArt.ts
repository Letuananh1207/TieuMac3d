/**
 * Hình vật nuôi / bao cắt từ ảnh mẫu Cửa hàng nông trại (`design/concept/kho-cua-hang-nong-trai/cua-hang.png`, ảnh Gemini người
 * dùng chốt 2026-11-21) bằng `tool/cat_kho_nong_trai.py` → `ui/khoNong/*.webp` (Vite đóng gói — không mạng). Dùng chung cho ô
 * Kho nông trại và thẻ Cửa hàng nông trại.
 */
import type { FarmGood } from '../zones/nong';
import gaTrang from './khoNong/ga-trang.webp';
import gaNau from './khoNong/ga-nau.webp';
import boCon from './khoNong/bo-con.webp';
import caGiong from './khoNong/ca-giong.webp';
import thucAnCa from './khoNong/thuc-an-ca.webp';

const IMG: Readonly<Record<FarmGood, string>> = { 'ga-trang': gaTrang, 'ga-nau': gaNau, 'bo-con': boCon, 'ca-giong': caGiong, 'thuc-an-ca': thucAnCa };

/** Ảnh món [item] (không kéo được, chữ thay = [alt]). */
export function goodImg(item: FarmGood, alt: string): HTMLImageElement {
  const img = document.createElement('img');
  img.src = IMG[item];
  img.alt = alt;
  img.draggable = false;
  img.decoding = 'async';
  return img;
}
