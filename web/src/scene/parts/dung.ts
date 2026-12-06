/**
 * Phần dựng (three) của mọi phần cảnh — khoá = `key` ở `parts/index.ts`; thiếu phần nào thì tsc báo.
 * Thêm phần mới: `parts/<tên>.dung.ts` (`PartBuilder`) + một dòng ở đây.
 */
import type { PartApis, PartBuilder } from '../partBuild';
import type { PartKey } from './index';
import { choDemBuild } from './choDem.dung';
import { fluteTowerBuild } from './thapSao.dung';
import { mushroomForestBuild } from './rungNam.dung';
import { sandCityBuild } from './thanhCat.dung';
import { seaFloorBuild } from './cungNgoc.dung';
import { pillarValleyBuild } from './dinhHac.dung';
import { farmBuild } from './nong.dung';
import { tuVatBuild } from './tuVat.dung';
import { chuTroBuild } from './chuTro.dung';
import { signpostsBuild } from './cotChiDuong.dung';
import { langQueBuild } from './langQue.dung';

export const PART_BUILDS: Record<PartKey, PartBuilder> = {
  choDem: choDemBuild,
  fluteTower: fluteTowerBuild,
  mushroomForest: mushroomForestBuild,
  sandCity: sandCityBuild,
  seaFloor: seaFloorBuild,
  pillarValley: pillarValleyBuild,
  farm: farmBuild,
  tuVat: tuVatBuild,
  chuTro: chuTroBuild,
  signposts: signpostsBuild,
  langQue: langQueBuild,
};

/** giá trị API khi phần tắt / không dựng */
export const PART_APIS: PartApis = { farm: null, rice: null };
