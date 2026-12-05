/**
 * Chợ quê Thôn Hạnh Hoa (R-LANG-5, V-335 — người dùng 2026-12-05: cửa hàng nông trại **chuyển hẳn vào chợ**): sạp nào có NPC nào, mở
 * bảng nào, bán / thu mua gì. **Một nguồn giá**: hàng và giá lấy thẳng từ bảng cũ — hạt + phân (`shopView.ts` `SEED_ITEMS`, cửa hàng gia
 * viên R-VUON-9/12), vật nuôi + cá giống + thức ăn cá (`nong.ts` `FARM_GOODS`, Cửa hàng nông trại R-NONG-11/17), giá bán nông sản
 * (`vuon.ts` `CROPS`, `nong.ts` `NONG_PRICES` — R-VUON-7, R-NONG-7). Không số mới. Giai đoạn đầu mỗi sạp mở **bảng đã thiết kế**
 * (`gia-vien` = cửa hàng gia viên, `nong` = Cửa hàng nông trại); màn chợ gộp chờ phiếu `2026-12-05-cho-que`. Chữ chỉ tiếng Việt
 * (R-HUD-4). Thuần — không DOM, không three (ghép ở `web/src/langQue.ts` khi làng có cảnh).
 */
import { FARM_GOODS, NONG_NAMES, NONG_PRICES, type FarmGood, type NongProduct } from './nong';
import { SEED_ITEMS } from './shopView';
import { CROPS, type CropId } from './vuon';

/** Bảng mở khi nói với NPC sạp: cửa hàng gia viên (mua hạt / phân + tab Bán) · Cửa hàng nông trại (vật nuôi, cá giống, thức ăn cá). */
export type BangCho = 'gia-vien' | 'nong';

export interface SapCho {
  id: string;
  /** NPC đứng sạp (mã `npcs[].id` trong đặc tả làng — R-LANG-9) */
  npc: string;
  /** tên sạp (tiếng Việt) */
  ten: string;
  bang: BangCho;
  /** nhãn lựa chọn trong thoại NPC */
  nut: string;
}

/** Sạp có bán / thu mua (thứ tự từ lối vào chợ). Sạp trang trí không có trong bảng này. */
export const SAP_CHO: readonly SapCho[] = [
  { id: 'sap-hat', npc: 'ba-ban-hang', ten: 'Sạp hạt giống', bang: 'gia-vien', nut: 'Xem hạt giống' },
  { id: 'sap-con-giong', npc: 'bac-nong-dan', ten: 'Sạp con giống', bang: 'nong', nut: 'Xem con giống' },
  { id: 'quay-thu-mua', npc: 'nguoi-thu-mua', ten: 'Quầy thu mua', bang: 'gia-vien', nut: 'Bán nông sản' },
];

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
