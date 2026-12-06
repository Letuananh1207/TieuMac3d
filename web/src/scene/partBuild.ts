/**
 * Sổ đăng ký PHẦN CẢNH — phía dựng (three). Mỗi phần (`parts/index.ts`) có một `PartBuilder` ở `parts/<tên>.dung.ts`,
 * ghi vào bảng `parts/dung.ts`. `world.ts` gọi `build` theo `stage` (đúng chỗ dựng cũ), gom nền đi được, quầng đèn,
 * cập nhật mỗi khung và API riêng (`World` có các trường của `PartApis`).
 */
import type * as THREE from 'three';
import type { Colliders } from '../collision/colliders';
import type { Pad } from '../collision/ground';
import type { Farm3D } from './nongTrai';
import type { RicePlots3D } from './ruongNha';
import type { SceneSpec } from './spec';
import type { GroundY } from './terrainHeight';

/** Chỗ dựng trong `world.ts`: sau đồ vật (`do-vat`) · sau vườn rau (`vuon`) · cùng cây (`cay`) · sau dây đèn lồng (`den`). */
export type PartStage = 'do-vat' | 'vuon' | 'cay' | 'den';

export interface PartCtx {
  scene: THREE.Scene;
  colliders: Colliders;
  spec: SceneSpec;
  /** độ cao đất (có địa hình); không có = sân phẳng */
  groundY?: GroundY;
  /** như `groundY`, không có thì 0 */
  ground: GroundY;
  /** mật độ chi tiết theo mức đồ hoạ (1 đủ) */
  detail: number;
}

/** API riêng của phần cảnh mà lớp khác dùng — thành trường của `World` (thêm phần có API: thêm trường ở đây + `PART_APIS`). */
export interface PartApis {
  /** nông trại Nhà của ta (`farm.enabled`, R-NONG-1): chuồng gà, ao cá, chuồng bò, giàn — `nongTrai.ts` (gốc) bật / tắt vật theo trạng thái; tắt = `null` */
  farm: Farm3D | null;
  /** 6 thửa ruộng nhà mình ở Thôn Hạnh Hoa (R-LANG-7/8): lúa + nước theo luật — `homeGarden.ts` vẽ + vòng công cụ ruộng; không có = `null` */
  rice: RicePlots3D | null;
}

export interface PartBuilt {
  /** mặt đi được (`LayeredGround`) */
  pads?: Pad[];
  /** tâm các đèn có quầng giả (`quangDen.ts`) */
  glow?: THREE.Vector3[];
  /** gọi mỗi khung hình */
  update?(dt: number, player?: { x: number; y?: number; z: number }, eye?: { x: number; y: number; z: number }): void;
  api?: Partial<PartApis>;
}

export interface PartBuilder {
  stage: PartStage;
  /** nền đứng TRƯỚC nền đài / nhà trong `LayeredGround` (mặt thấp chọn cái đầu tiên chứa điểm) — mặc định sau cùng */
  padsFirst?: boolean;
  build(ctx: PartCtx): PartBuilt;
}
