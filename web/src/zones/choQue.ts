/**
 * Chợ quê Thôn Hạnh Hoa (R-LANG-5, V-335 — người dùng 2026-12-05: cửa hàng nông trại **chuyển hẳn vào chợ**): sạp nào có NPC nào,
 * bán / thu mua gì; bảng **Chợ quê** gộp ba sạp một màn (thiết kế 2026-12-12.6 — `ui/choQuePanel.ts`): tab lớn = sạp, dòng NPC + bán gì,
 * tai hồ sơ theo sạp. **Một nguồn giá**: hàng và giá lấy thẳng từ bảng cũ — hạt + phân (`shopView.ts` `SEED_ITEMS`, R-VUON-9/12),
 * vật nuôi + cá giống + thức ăn cá (`nong.ts` `FARM_GOODS`, R-NONG-11/17), giá bán nông sản (`vuon.ts` `CROPS`, `nong.ts`
 * `NONG_PRICES` — R-VUON-7, R-NONG-7). Không số mới. Chữ chỉ tiếng Việt (R-HUD-4). Thuần — không DOM, không three.
 */
import type { SellCard } from './cuaHang';
import { homeOf } from './khoNong';
import { FARM_GOODS, FISH_FOOD, NONG_NAMES, NONG_PRICES, type FarmGood, type NongProduct, type NongState } from './nong';
import { isFishSeed } from './nongLoai';
import { SEED_ITEMS } from './shopView';
import { CROPS, type CropId } from './vuon';

export const CHO_QUE_TITLE = 'Chợ quê';

export type SapId = 'sap-hat' | 'sap-con-giong' | 'quay-thu-mua';

export interface SapCho {
  id: SapId;
  /** NPC đứng sạp (mã `npcs[].id` trong đặc tả làng — R-LANG-9) */
  npc: string;
  /** tên sạp = nhãn tab lớn (tiếng Việt) */
  ten: string;
  /** tên NPC trên dòng sạp (như tên trong thoại `langThoai.ts`) */
  nguoi: string;
  /** sạp bán / mua gì (dòng sạp) */
  ban: string;
  /** nhãn lựa chọn trong thoại NPC */
  nut: string;
}

/** Sạp có bán / thu mua (thứ tự từ lối vào chợ = thứ tự tab). Sạp trang trí không có trong bảng này. */
export const SAP_CHO: readonly SapCho[] = [
  { id: 'sap-hat', npc: 'ba-ban-hang', ten: 'Sạp hạt giống', nguoi: 'Bà bán hàng', ban: 'hạt giống + phân bón', nut: 'Xem hạt giống' },
  { id: 'sap-con-giong', npc: 'bac-nong-dan', ten: 'Sạp con giống', nguoi: 'Bác nông dân', ban: 'vật nuôi · cá giống · thức ăn cá', nut: 'Xem con giống' },
  { id: 'quay-thu-mua', npc: 'nguoi-thu-mua', ten: 'Quầy thu mua', nguoi: 'Người thu mua', ban: 'mua lại nông sản', nut: 'Bán nông sản' },
];

export const laSapCho = (id: unknown): id is SapId => SAP_CHO.some((s) => s.id === id);

/** Tai hồ sơ mỗi sạp: hạt theo thời gian lớn + Phân bón · vật nuôi / cá / thức ăn (như Cửa hàng nông trại) · thu mua theo nguồn. */
export type TaiCho = 'mau' | 'thuong' | 'lau' | 'phan' | 'vat-nuoi' | 'ca' | 'thuc-an' | 'tat-ca' | 'vuon-ruong' | 'nong-trai';
export const TAI_CHO: Readonly<Record<SapId, readonly { id: TaiCho; label: string }[]>> = {
  'sap-hat': [
    { id: 'mau', label: 'Mau lớn' },
    { id: 'thuong', label: 'Thường' },
    { id: 'lau', label: 'Lâu lớn' },
    { id: 'phan', label: 'Phân bón' },
  ],
  'sap-con-giong': [
    { id: 'vat-nuoi', label: 'Vật nuôi' },
    { id: 'ca', label: 'Cá' },
    { id: 'thuc-an', label: 'Thức ăn' },
  ],
  'quay-thu-mua': [
    { id: 'tat-ca', label: 'Tất cả' },
    { id: 'vuon-ruong', label: 'Vườn ruộng' },
    { id: 'nong-trai', label: 'Nông trại' },
  ],
};

/** Thẻ thu mua theo tai: Vườn ruộng = nông sản vườn + lúa ruộng (theo trần), Nông trại = sản phẩm nông trại (không trần). */
export const theThuMua = (cards: readonly SellCard[], tai: TaiCho): SellCard[] =>
  cards.filter((c) => (tai === 'vuon-ruong' ? !c.farm : tai === 'nong-trai' ? c.farm : true));

/** Dải chân Quầy thu mua: "Hôm nay đã bán n / 60 Văn tiền · vườn ruộng" (trần chỉ tính nông sản vườn ruộng — R-VUON-7). */
export const daBanText = (soldText: string): string => `${soldText} · vườn ruộng`;
export const MAI_BAN = 'mai bán tiếp';
export const coText = (n: number): string => `Có ${n}`;
export const KHO_TRONG_SUB = 'Rau quả ở Vườn rau · lúa ở ruộng · trứng, sữa, cá ở Nông trại';

/**
 * Dòng chỗ ở trên thẻ vật nuôi (R-NONG-13/17): gà → "Sân gà n / 8", bò con → "Chuồng bò n / 2", vịt / ngỗng / thỏ → "Trong kho n";
 * chỗ ở đầy → "Sân gà đầy" (`day`). Cá giống, thức ăn cá → `null` (thẻ giữ dòng thời gian như Cửa hàng nông trại).
 */
export function choOText(s: NongState, item: FarmGood): { text: string; day: boolean } | null {
  if (item === FISH_FOOD || isFishSeed(item)) return null;
  const h = homeOf(s, item);
  const noi = h.place.charAt(0).toUpperCase() + h.place.slice(1);
  if (h.have >= h.max) return { text: `${noi} đầy`, day: true };
  if (item === 'ga-trang' || item === 'ga-nau' || item === 'bo-con') return { text: `${noi} ${h.have} / ${h.max}`, day: false };
  return { text: `Trong kho ${s.nuoi[item] ?? 0}`, day: false };
}

export interface HangCho {
  id: string;
  ten: string;
  gia: number;
}

/** Hàng mua ở sạp hạt: phân bón + hạt mọi cây (giá như cửa hàng gia viên). */
export const HANG_HAT: readonly HangCho[] = SEED_ITEMS.map((i) => ({ id: i.id, ten: i.name, gia: i.price }));

/** Hàng mua ở sạp con giống: vật nuôi, cá giống, thức ăn cá (giá như Cửa hàng nông trại). */
export const HANG_CON_GIONG: readonly (HangCho & { id: FarmGood })[] = FARM_GOODS.map((g) => ({ id: g.item, ten: g.name, gia: g.price }));

/** Giá thu mua một cái ở quầy thu mua: nông sản vườn + lúa ruộng (cùng món Lúa — R-LANG-7) + sản phẩm nông trại. */
export const GIA_THU_MUA: readonly (HangCho & { id: CropId | NongProduct })[] = [
  ...CROPS.map((c) => ({ id: c.id, ten: c.name, gia: c.sell })),
  ...(Object.keys(NONG_PRICES) as NongProduct[]).map((k) => ({ id: k, ten: NONG_NAMES[k], gia: NONG_PRICES[k] })),
];

export const sapCuaNpc = (npc: string): SapCho | undefined => SAP_CHO.find((s) => s.npc === npc);
