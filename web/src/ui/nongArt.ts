/**
 * Hình phẳng sản phẩm nông trại (R-NONG-7/8): trứng gà, 3 loại cá (+ cá lớn), sữa bò, bầu, dưa leo, cỏ khô, thức ăn cá — cùng khung và cách vẽ với
 * hình cây vườn (`cropArt.ts`, khung `-24 -44 48 48`), dùng ở bảng kho, túi đồ, tấm báo, nút nổi. Vẽ cùng kiểu (elip + chữ
 * nhật) vì chưa có artboard riêng — dựng bằng `createElementNS` qua `svgIcon`. Cá: hình cắt từ ảnh mẫu bảng ao (`aoArt.ts`, V-136),
 * nhúng `<image>` trong cùng khung để mọi nơi (bảng ao, kho, túi, cửa hàng) cùng một hình.
 */
import type { FishKind, NongItem } from '../zones/nong';
import { cropOf, type CropId } from '../zones/vuon';
import { cropPicture, shapeNode, type CropShape } from './cropArt';
import { FISH_IMG } from './aoArt';
import { svgIcon } from './decorIcons';

/** Cá → [loài, cỡ trong khung 48]: cá lớn (R-NONG-10) cùng hình, to hơn. */
const FISH_PIC: Partial<Record<NongItem, readonly [FishKind, number]>> = {
  'ca-diec': ['ca-diec', 40],
  'ca-chep': ['ca-chep', 40],
  'ca-vang': ['ca-vang', 40],
  'ca-diec-lon': ['ca-diec', 48],
  'ca-chep-lon': ['ca-chep', 48],
  'ca-vang-lon': ['ca-vang', 48],
};

export const NONG_ART: Readonly<Record<NongItem, readonly CropShape[]>> = {
  trung: [
    { e: [-6, -12, 8, 10.5, -8], fill: '#F6EBD6', stroke: '#D9C9A8' },
    { e: [7, -11, 7.5, 9.5, 10], fill: '#E9C9A0', stroke: '#C9A47A' },
    { e: [0, -4, 14, 3, 0], fill: '#D8B860' },
  ],
  // cá: ảnh (FISH_PIC)
  'ca-diec': [],
  'ca-chep': [],
  'ca-vang': [],
  'ca-diec-lon': [],
  'ca-chep-lon': [],
  'ca-vang-lon': [],
  sua: [
    { r: [-8, -30, 16, 26], fill: '#F7F4EC' },
    { r: [-5, -36, 10, 7], fill: '#E6E0D2' },
    { r: [-9, -18, 18, 6], fill: '#7FA0C8' },
    { r: [-6, -38, 12, 3], fill: '#B07A52' },
  ],
  // V-196 (R-NONG-17): trứng vịt xanh ngọc nhạt · trứng ngỗng to trắng · lông thỏ bông
  'trung-vit': [
    { e: [-6, -12, 8, 10.5, -8], fill: '#DCEDE4', stroke: '#A9C4B6' },
    { e: [7, -11, 7.5, 9.5, 10], fill: '#E6F1EA', stroke: '#A9C4B6' },
    { e: [0, -4, 14, 3, 0], fill: '#D8B860' },
  ],
  'trung-ngong': [
    { e: [0, -16, 11, 14, -6], fill: '#FBF8F0', stroke: '#D9C9A8' },
    { e: [0, -4, 15, 3, 0], fill: '#D8B860' },
  ],
  'long-tho': [
    { e: [-7, -14, 8, 8, 0], fill: '#F2ECE4', stroke: '#CBB9A6' },
    { e: [6, -16, 9, 9, 0], fill: '#EDE4D8', stroke: '#CBB9A6' },
    { e: [0, -8, 8, 8, 0], fill: '#F7F2EA', stroke: '#CBB9A6' },
  ],
  bau: [
    { e: [0, -11, 11, 10, 0], fill: '#A9C46A', stroke: '#7E9A48' },
    { e: [0, -27, 6.5, 7.5, 0], fill: '#A9C46A', stroke: '#7E9A48' },
    { r: [-1, -38, 2, 5], fill: '#6F8A3E' },
  ],
  'dua-leo': [
    { e: [0, -18, 5.5, 17, 25], fill: '#5F8F3E', stroke: '#456E2C' },
    { e: [2, -18, 1.6, 12, 25], fill: '#7FB069' },
    { c: [-7, -33, 2.2], fill: '#F2C53D' },
  ],
  'co-kho': [
    { e: [0, -8, 15, 7, 0], fill: '#E0BF6A', stroke: '#B8964E' },
    { l: [-10, -10, -4, -26], stroke: '#C9A44E', w: 2 },
    { l: [-2, -10, 2, -28], stroke: '#C9A44E', w: 2 },
    { l: [6, -10, 10, -24], stroke: '#C9A44E', w: 2 },
    { r: [-12, -10, 24, 3], fill: '#9A7A3E' },
  ],
  // thức ăn cá (R-NONG-10): túi giấy buộc dây + vài viên mồi
  'thuc-an-ca': [
    { r: [-10, -30, 20, 26], fill: '#E8D3A8', stroke: '#B8964E' },
    { r: [-10, -33, 20, 4], fill: '#C8955B' },
    { e: [0, -18, 5, 3.5, 0], fill: '#D9A05A', stroke: '#B0703A' },
    { c: [-11, -3, 2], fill: '#B07A52' },
    { c: [-6, -2, 1.8], fill: '#B07A52' },
    { c: [12, -3, 2], fill: '#B07A52' },
  ],
};

export const isNongItem = (id: string): id is NongItem => id in NONG_ART;

/** Hình một vật trong kho: nông sản vườn hoặc sản phẩm nông trại. */
export function itemPicture(id: CropId | NongItem, size: number): SVGElement {
  const fish = FISH_PIC[id as NongItem];
  if (fish) {
    const [kind, d] = fish;
    const at = { href: FISH_IMG[kind], x: String(-d / 2), y: String(-20 - d / 2), width: String(d), height: String(d), preserveAspectRatio: 'xMidYMid meet' };
    return svgIcon([['image', at]], size, '-24 -44 48 48');
  }
  if (isNongItem(id)) return svgIcon(NONG_ART[id].map(shapeNode), size, '-24 -44 48 48');
  return cropOf(id) ? cropPicture(id, size) : svgIcon([], size);
}
