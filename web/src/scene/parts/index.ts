/**
 * Danh sách PHẦN CẢNH duy nhất (thuần — không three). Thêm phần mới: file `parts/<tên>.ts` (`definePart`) + một dòng ở đây
 * + phần dựng `parts/<tên>.dung.ts` + một dòng ở `parts/dung.ts`. Thứ tự = thứ tự kiểm (`scene:check`) và cập nhật mỗi
 * khung — thêm vào CUỐI.
 */
import type { PartSpecsOf } from '../sceneParts';
import { choDemPart } from './choDem';
import { fluteTowerPart } from './thapSao';
import { mushroomForestPart } from './rungNam';
import { sandCityPart } from './thanhCat';
import { seaFloorPart } from './cungNgoc';
import { pillarValleyPart } from './dinhHac';
import { farmPart } from './nong';
import { tuVatPart } from './tuVat';
import { chuTroPart } from './chuTro';
import { signpostsPart } from './cotChiDuong';
import { langQuePart } from './langQue';

export const SCENE_PARTS = [choDemPart, fluteTowerPart, mushroomForestPart, sandCityPart, seaFloorPart, pillarValleyPart, farmPart, tuVatPart, chuTroPart, signpostsPart, langQuePart] as const;

/** mã các phần cảnh */
export type PartKey = (typeof SCENE_PARTS)[number]['key'];

/** trường đặc tả của mọi phần — `SceneSpec extends PartSpecs` */
export type PartSpecs = PartSpecsOf<typeof SCENE_PARTS>;

/** giá trị mặc định (cảnh cũ không đổi) của mọi phần — trải vào `DEFAULT_SCENE` */
export const PART_DEFAULTS = Object.assign({}, ...SCENE_PARTS.map((p) => p.defaults)) as PartSpecs;
