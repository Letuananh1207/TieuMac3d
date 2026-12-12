/**
 * Đặc tả cảnh: mọi thứ phiên thiết kế quyết (vị trí, kích thước, màu, đèn, camera).
 * Nguồn: `design/scene/scene.json` (đọc ở `loadSpec.ts`, kiểm ở `specCheck.ts`); thiếu file / thiếu trường →
 * `DEFAULT_SCENE` = cảnh gốc. File này thuần dữ liệu (không three, không DOM) để `vite.config.ts` import được.
 * Màu "#rrggbb"; góc `rotY` tính bằng độ (vật có va chạm: bội 90); `pitch` camera radian; toạ độ [x, z] mét.
 */

import { DEFAULT_LOOK, type LookSpec } from './look';
import type { TaSpec } from './thuyTaLayout';
import { DEFAULT_DAY_NIGHT, type DayNightSpec } from './ngayDem';
// phần cảnh (Chợ Đêm, Rừng Nấm, nông trại…) khai ở `parts/` — thêm phần mới không sửa file này (`sceneParts.ts`)
import { PART_DEFAULTS, type PartSpecs } from './parts';

export type XZ = [number, number];

export const BUILDING_KINDS = ['giang-duong', 'dien', 'thap', 'nha-nho', 'dinh', 'hi-dai', 'tra-lau', 'lau-sach', 'cua-hang', 'nha-o', 'gian-trong', 'nha-tranh', 'hoc-duong', 'tiem-may', 'thuy-ta'] as const;
/** Hàng bày trong cửa hàng (`cua-hang`): bút mực · vải · bùa giấy · thuốc · thùng gỗ. */
export const GOODS_KINDS = ['but', 'vai', 'bua', 'thuoc', 'thung'] as const;
export const ROOF_KINDS = ['chop', 'cong'] as const;
export const SIDES = ['bac', 'nam', 'dong', 'tay'] as const;
/** NPC có model: `design/models/<mã>.glb` (tạo bằng /tai-nguyen). Thêm NPC mới = thêm mã ở đây + đặt file model. */
export const NPC_IDS = [
  'tieu-mac', 'su-phu', 'thu-thu', 'tieu-nhi', 'quan-su', 'tran-su', 'khat-nhi', 'go-mo', 'cam-nu',
  // Tiệm may (V-240): Tô đại nương — bà thợ may sau quầy; chưa có model → thế bằng khối (R-NPC-1)
  'tho-may',
  // Tạp hoá (V-253): Phúc đại thúc — chưởng quỹ sau quầy; chưa có model (V-252) → thế bằng khối (R-NPC-1)
  'chuong-quy',
  // Chủ trò Long Cung (V-264, concept 2026-11-24.5): rùa thừa tướng, cua tướng, tôm binh (3 thể), Long Nữ — chưa
  // có model → thế bằng khối hình con vật (`player/npcLongCung.ts`); có `design/models/<mã>.glb` thì tự dùng model
  'quy-thua-tuong',
  'cua-tuong',
  'tom-binh',
  'long-nu',
  // Long Vương — thầy chính Long Cung (V-332), đứng giảng trong Thuỷ Tinh Giảng Điện; model Tripo không xương `long-vuong.glb` (cử động khớp code như Long Cung)
  'long-vuong',
  // Thôn Hạnh Hoa (V-335 đợt 1, R-LANG-9): chưa có model → thế bằng khối đệ tử đổi màu áo (R-NPC-1)
  'truong-lang',
  'ba-ban-hang',
  'bac-nong-dan',
  'nguoi-thu-mua',
  'muc-dong',
  // Lão Trúc (V-353, R-VONG-5) — thầy HSK 1–2 ở gian bên Học Đường (V-360); chưa có model → thế bằng khối (R-NPC-1)
  'thanh-truc',
  // Hồi 1 (V-363, R-NPC-16): Mẹ (Nhà của ta), người buôn phương xa (chợ quê), Tô Hũ, Tạ Lăng Ba, Lam Yên, Càng, Phó viện trưởng Ninh,
  // 3 học sinh — chưa có model → thế bằng khối đệ tử đổi màu áo (R-NPC-1); model làm sau (đợt C)
  'me',
  'nguoi-buon',
  'to-hu',
  'lang-ba',
  'lam-yen',
  'cang',
  'ninh',
  'hoc-sinh-1',
  'hoc-sinh-2',
  'hoc-sinh-3',
] as const;
/** NPC trò chơi: thiếu model thì dựng bằng khối đệ tử đổi màu áo, không bỏ (R-NPC-1). */
export const GAME_NPC_IDS: readonly string[] = ['tho-may', 'chuong-quy', 'quy-thua-tuong', 'cua-tuong', 'tom-binh', 'long-nu', 'truong-lang', 'ba-ban-hang', 'bac-nong-dan', 'nguoi-thu-mua', 'muc-dong', 'thanh-truc', 'me', 'nguoi-buon', 'to-hu', 'lang-ba', 'lam-yen', 'cang', 'ninh', 'hoc-sinh-1', 'hoc-sinh-2', 'hoc-sinh-3'];

/** Trò nhỏ trong cảnh (`miniGames` — V-66 B4): Đàn cầm ở Hậu Sơn học viện (V-360; Hái măng tạm cất). */
export const MINI_GAME_KINDS = ['dan-cam'] as const;
/** Dáng NPC (R-NPC-1, R-NPC-6): `dung` đứng (mặc định) · `ngoi` ngồi xếp bằng. */
export const NPC_POSES = ['dung', 'ngoi'] as const;
/** Bàn chơi ở khu giao lưu (R-GIAO-1): `co` = Ngũ Tử Kỳ (R-CO-1). */
export const GAME_KINDS = ['co'] as const;
/** Loại ô trang trí nhà của ta (R-NHA-2): `vuon` vườn · `san` sân · `trong` trong nhà. */
/** Nhóm vật của vùng đặt (`DecorAreaSpec.where`) — cùng chuỗi `DecorWhere` ở `zones/decor.ts`. */
export const DECOR_WHERES = ['ngoai', 'trong'] as const;
export const PROP_KINDS = [
  'luong-thuoc',
  'lo-dan',
  'da-thai-ho',
  'den-da',
  'dinh-dong',
  /** nhật quỹ 日晷: bệ đá tu-di 1,4 × 1,4 m, mặt quỹ nghiêng ngửa về bắc (−z) khắc 12 giờ, kim đồng */
  'nhat-quy',
  /** bồn hoa đá lục giác; `text` chọn cây tứ quân tử: 梅 mai · 蘭 lan · 竹 trúc · 菊 cúc */
  'bon-hoa',
  'sap-o',
  'ban-tra',
  'co',
  'bang',
  /** biển gỗ chỉ đường 1,8 m hai mặt (như biển trò chơi); `text` "<chữ Hán>|<dòng Việt>" (thiếu "|" = một dòng Việt) */
  'bien-go',
  /** hạc đồng đứng trên bệ đá (cung điện) */
  'hac-dong',
  /** rùa đồng trên bệ đá */
  'rua-dong',
  /** lạc đà hai bướu đứng nghỉ, cúi đầu chậm */
  'lac-da',
  /** cửa hang trong vách đá + tấm bích hoạ (hoa văn tự vẽ) — không vào được; mặt nhìn +z */
  'hang',
  /** Rừng trúc (2026-11-14): cổng trúc mái tranh (lòng 3,5 m, mặt +z) */
  'cong-truc',
  /** giá phơi thẻ trúc 2,4 × 1,8 m, 4 hàng thẻ treo */
  'gia-the',
  /** bó trúc chẻ dựng nghiêng */
  'bo-truc',
  /** đèn trúc: khung trúc + giấy tự sáng, cao 1,4 m */
  'den-truc',
  /** đá khắc ngang 2,6 × 1,2 m, `text` chữ khắc (mặt +z) */
  'da-khac',
  /** ngỗng trắng bơi vòng quanh (x, z), bán kính 1,5 × scale; không va chạm */
  'ngong',
  /** chỗ ngồi văn nhân: đá phẳng + bồ đoàn rơm + án nhỏ (mặt nhìn +z) */
  'bo-doan',
  /** Giang Nam: bậc xuống nước 河埠頭 (đặt ở mép kè, mặt +z nhìn ra nước, bậc đi xuống phía +z) — chỉ để nhìn */
  'ben-nuoc',
  /** giàn đèn đố 燈棚: khung gỗ 3 m + 2 hàng đèn giấy trắng */
  'gian-den',
  /** chuông đồng nhỏ Lễ Bốn Chuông (V-363, R-VIEN-2): `vien` = dải lụa màu viện; `treo` = treo dưới xà cổng ở độ cao này (m trên mặt
   *  đất, không khung); thiếu `treo` = đứng trong giá gỗ 2 trụ cao 3 m (xà dọc x cục bộ, đi qua giữa được) */
  'chuong-dong',
  /** chồng vò rượu */
  'vo-ruou',
  /** chậu sen 荷花缸 */
  'chau-sen',
  /** sào tre phơi áo (dài 3 m dọc x cục bộ) */
  'sao-ao',
  /** mèo nằm */
  'meo',
  /** chó ngồi */
  'cho',
  /** Bồng Lai: pháp bảo Bát Tiên trên bệ, `text` một trong `PHAP_BAO` */
  'phap-bao',
  /** lâu thuyền Từ Phúc dài 12 m (dọc z) — thường đặt ngoài mép đảo với `y` */
  'lau-thuyen',
  /** đầu cự ngao đá nhô dưới mép đảo (dùng `y`); không va chạm */
  'cu-ngao',
  /** hạc trắng đứng */
  'hac',
  /** hươu trắng cúi gặm */
  'huou',
  /** Trường Thành: địch lâu vuông 9 × 9, cao 13 m */
  'dich-lau',
  /** cổng quan thành: đài gạch 14 × 10 cao 8 m, cửa vòm xuyên dọc z, lầu cổng; `text` biển */
  'quan-thanh',
  /** phong hoả đài: tháp gạch cao 8 m có khói */
  'phong-hoa',
  /** lều lính 4 × 4 */
  'leu',
  /** soái trướng 8 × 6 mở mặt trước + bàn sa bàn */
  'soai-truong',
  /** lửa trại + 6 đôn */
  'lua-trai',
  /** ngựa đứng cúi gặm */
  'ngua',
  /** tường đề thơ 7 × 3 m, `text` câu thơ */
  'tho-bich',
  /** Tử Cấm Thành: tấm đá ngự lộ chạm rồng (dốc 11 m, đầu −z cao 2,7 — khớp Tam Đài); không đi được */
  'ngu-lo',
  /** Ngọ Môn chữ 凹: hai cánh tường son nhô về +z 16 m ở x ±15 + lầu mái vàng — đặt giữa mép tường nam */
  'ngo-mon',
  /** sư tử đồng trên bệ */
  'su-tu-dong',
  /** khảo án thi Đình */
  'khao-an',
  /** giá sách Tứ Khố bìa bốn màu */
  'gia-sach',
  /** Con đường tơ lụa: đoạn vách Mạc Cao 20 × 16 m, 3 tầng cửa hang + sạn đạo (mặt +z) */
  'vach-hang',
  /** Cửu Tầng Lâu áp vách: rộng 11, sâu 3, cao 21 m */
  'lau-vach',
  /** nhà đất nện mái bằng 8 × 6 */
  'nha-dat',
  /** lều vải chợ 3 × 3 + hàng */
  'leu-vai',
  /** cụm lau sậy */
  'lau-say',
  /** cổng quan đất nện (Dương Quan), như `quan-thanh` — `text` biển */
  'cong-quan',
  /** phong hoả đài đất nện */
  'phong-hoa-dat',
  /** Vườn Bia: bia đứng (mẫu Catalog `bia` S × 1,6, cao 4 m); `text` "<Hán câu/câu>|<pinyin câu/câu>|<nghĩa Việt>|<Hán Việt>|<nguồn>" — `vat_bia.ts` */
  'bia',
  /** rùa đội bia (mẫu Catalog `bia` M × 1,25, cao 5 m); `text` như `bia` */
  'bia-rua',
  /** bục đàn 3,4 × 2,6 m cao 0,4 (sân diễn nhỏ, viền son) + đàn cổ tranh 21 dây; nhạc công `cam-nu` ngồi sau đàn khi có
   *  model (R-NPC-9, tiếng đàn R-AM-2); mặt trước (khán giả) +z — `bucDan.ts`, `vat_dan_tranh.ts`, ghép `danTranh.ts` */
  'buc-dan',
  /** Đàn cầm (V-66 B3; V-360 ở Hậu Sơn học viện): tảng đá phẳng lớn 2,4 × 1,6 m + cây cổ cầm nằm trên, bồ đoàn rơm phía sau (−z) — "thất hiền" ngồi đàn */
  'dan-cam',
  /** xích đu gỗ (V-236, sân Nhà của ta): khung chữ A hai bên + xà ngang cao 2,6 m, mái rơm nhỏ, hai dây thừng, ván ngồi cao
   *  0,5 m; người ngồi nhìn +z (cục bộ) — ngồi được (R-NHA-8, nút "Ngồi"), ngồi thì ván + dây đung đưa — `xichDu.ts` */
  'xich-du',
] as const;
/** tám pháp bảo Bát Tiên (ám Bát Tiên): hồ lô · quạt · ngọc bản · sáo · sen · giỏ hoa · kiếm · ống phách */
export const PHAP_BAO: readonly string[] = ['葫', '扇', '板', '笛', '荷', '籃', '劍', '鼓'];
/** kiểu cầu: `vom` cầu vòm đá lưng gù · `da` cầu đá phẳng lan can cẩm thạch · `treo` cầu treo ván gỗ dây võng */
/** `tau` = cầu tàu ra mây: đầu −z (cục bộ) trên đất, đầu kia hẫng trên trụ — chỉ đầu −z cần đất phẳng */
/** `go` = bến ván gỗ ra biển mây (V-223, chân bậc cổng nam trấn): cột gỗ chìm vào mây, lan can dây thừng, cuối bến hai cột đèn lồng giấy */
export const BRIDGE_KINDS = ['vom', 'da', 'treo', 'tau', 'go'] as const;
/** cây trong bồn hoa (`bon-hoa`, prop `text`): tứ quân tử — mai (đông) · lan (xuân) · trúc (hạ) · cúc (thu) */
export const FLOWER_POTS: readonly string[] = ['梅', '蘭', '竹', '菊'];
export const TREE_KINDS = ['tan', 'truc', 'tung', 'lieu', 'mai', 'truc-mao', 'dao', 'bui', 'hoa-dao'] as const;
export const WALL_STYLES = ['gach', 'voi', 'dat'] as const;
/** Kiểu cổng trên tường vôi: `trang` = cổng trăng (月洞門, mặc định) · `lau` = cổng mái ngói (門樓): cửa chữ nhật,
 *  khung gỗ, mái ngói nhỏ nhô ra hai mặt tường, biển gỗ dưới mái. */
export const GATE_KINDS = ['trang', 'lau', 'thanh', 'tre'] as const;
/** Kiểu gạch lát sân: `gach` = gạch chữ nhật nâu như cũ, `vuong` = gạch vuông xanh xám 0,6 m (方磚, 2026-11-13). */
export const PAVE_PATTERNS = ['gach', 'vuong'] as const;

export interface BuildingSpec {
  /** mã nhà, duy nhất */
  id: string;
  x: number;
  z: number;
  /** rộng (trục x trước khi xoay) */
  w: number;
  /** sâu (trục z trước khi xoay); mặt trước (cửa, biển) nhìn về +z */
  d: number;
  /** 0 · 90 · 180 · 270 độ — va chạm là hộp thẳng trục nên chỉ quay được bội 90 */
  rotY?: number;
  title: string;
  /** bảng giấy nhỏ cạnh cửa: [dòng 1, dòng 2] */
  notice?: [string, string];
  roofColor: string;
  /** vùng sự kiện trước cửa: tâm cách tâm nhà `front` đơn vị theo hướng mặt trước, bán kính `r` */
  zone?: { id: string; front: number; r: number };
  /** kiểu nhà: giảng đường (mặc định) · điện lớn mái hai tầng · tháp nhiều tầng · nhà nhỏ đệ tử */
  kind?: (typeof BUILDING_KINDS)[number];
  /** mái chóp (mặc định) · mái cong đầu đao */
  roof?: (typeof ROOF_KINDS)[number];
  /** số tầng của tháp (2–9, mặc định 5) */
  floors?: number;
  /** đình: số cột / cạnh mái chóp (4 hoặc 6, mặc định 4) */
  sides?: number;
  /** màu bờ nóc + viền mép mái (thiếu = `buildingStyle.ridge`); Tàng Thư Các: lục */
  trim?: string;
  /** màu cột (thiếu = `buildingStyle.pillar` son); Tàng Thư Các: lục */
  pillarColor?: string;
  /** cửa hàng: một chữ Hán trên cờ dọc treo cần (vd. "筆") */
  sign?: string;
  /** cửa hàng: hàng bày trên quầy, kệ */
  goods?: (typeof GOODS_KINDS)[number];
  /**
   * Nhà kín (`nha-o`, V-68): cửa gian giữa đóng (cửa bức bàn), không đi vào được, mái không mờ — vào trong bằng cổng sang
   * cảnh gian trong (`portals`, R-HANH-4). Thiếu / `false` = nhà vào được như cũ.
   */
  closed?: boolean;
  /** đình: số tầng mái (1 mặc định · 2 = mái chồng 重檐 — tầng trên nhỏ hơn trên cổ gỗ, làm mốc cao — V-66 B3) */
  eaves?: number;
  /** đình: cao cột (m; thiếu = 2,6 × `buildingStyle.heightScale` như cũ) */
  pillarH?: number;
  /** đình: bán kính chân cột (m; thiếu = 0,16 như cũ) — đình to thì cột dày theo (V-297) */
  pillarR?: number;
  /**
   * đình: cao bệ đá (m; thiếu = 0,3 nền thấp như cũ). Cao hơn 0,35 → bệ thành bậc: một bậc đá giữa mỗi lối vào, đình 4 cột
   * thì mặt đi được vừa khít mặt bệ vuông (V-297)
   */
  plinthH?: number;
  /** đình: ghế tựa giữa các cột (chừa hai cạnh lối vào), mỗi ghế một chỗ ngồi nhìn ra ngoài (R-NGOI-1); thiếu = lan can như cũ */
  benches?: boolean;
  /**
   * Nhà kín `nha-o` (V-88): model AI `design/models/<model>.glb` (Tripo, `/tai-nguyen`) thay hình bên ngoài — co ba trục
   * khớp khung bản khối (`scene/nhaModel.ts`); va chạm, nền, biển, đèn lồng, cổng vào nhà vẫn của code. Thiếu trường /
   * thiếu file / nạp lỗi → bản khối như cũ. `khoi-gop` = model thế dựng từ chính bản khối (chỉ để thử Canvas 3D).
   * Học Đường `hoc-duong` (V-206 B2): model thay mái + mặt ngoài (`scene/hocDuongModel.ts`), co đều vừa nền nhà; đứng trong
   * lớp thì model ẩn, thấy nội thất khối. Chưa có file → khối tạm.
   */
  model?: string;
  /** nhà nhỏ (`nha-nho`): `false` = không treo biển tên trên cửa (phố chợ không chữ — V-108); thiếu = có biển như cũ */
  plaque?: boolean;
  /**
   * loại vật gắn từ (R-VAT-1, mã `VAT_KINDS` ở `vatTu.ts`) thay loại mặc định theo `kind` — tiệm có hàng riêng (V-202: tiệm trà
   * Chợ Đêm `tra`, quán mì `mi`, tiệm vải `vai`); thiếu = theo `kind` như cũ
   */
  vat?: string;
  /**
   * Thuỷ tạ (`thuy-ta`, V-317 — Mặc Trì): sàn `w` (ngang mặt trước) × `d` (sâu) cao `plinthH`, mặt trước (+z cục bộ) chìa `over` m ra
   * mặt nước trên cọc đá; thân 3 gian `bodyW` × `bodyD` (8 cột `pillarH` / `pillarR`), mái yết sơn cao `roofH` (thấp hơn thân);
   * `benches` = ghế mỹ nhân kháo ba mặt nước + khe bậc cho cá ăn. Thiếu = `DEFAULT_TA`.
   */
  ta?: TaSpec;
}

/**
 * Góc nhìn từ mắt khi ngồi (R-DIEU-7). Góc độ (°), thời gian giây, độ dài mét, màu "#rrggbb".
 * `eyeY` / `eyeFwd`: mắt người ngồi cao hơn chân / trước tâm thân · `pitch`: góc cúi theo chỗ ngồi (âm = cúi) — `study`
 * Ngồi ôn + bồ đoàn khu tự học, `seat` án thư / bàn trà…, `game` bàn chơi (cúi nhìn bàn) · `yawLimit`, `pitchUp`,
 * `pitchDown`: giới hạn nhìn quanh · `minHFov`: bề ngang tối thiểu thấy được (màn dọc nới FOV dọc cho đủ) · `blend`:
 * chuyển ngôi · `returnDelay` / `returnTime`: thả tay bao lâu thì nhìn lại, nhìn lại trong bao lâu · `sleeve`, `cuff`,
 * `skin`: màu tay áo, viền cổ tay, da — dùng khi nhân vật không tự khai `palette` (model .glb).
 */
export interface FirstPersonSpec {
  eyeY: number;
  eyeFwd: number;
  pitch: { study: number; seat: number; game: number };
  yawLimit: number;
  pitchUp: number;
  pitchDown: number;
  minHFov: number;
  blend: number;
  returnDelay: number;
  returnTime: number;
  sleeve: string;
  cuff: string;
  skin: string;
}

/**
 * Góc toàn cảnh khi ngồi (R-DIEU-7, V-181 — thiết kế 2026-11-21.40 `design/concept/goc-ngoi/toan-canh.png`; thay góc nhìn từ mắt):
 * camera sau lưng cách điểm ngắm `dist` m, nhìn cùng hướng mặt nhân vật (V-192 — `side` = lệch khỏi thẳng sau lưng, độ, dương =
 * sang phải người ngồi; 0 = đúng hướng mặt), nhìn xuống `pitch` độ, điểm ngắm cao `lookY` m trên chỗ ngồi; sau lưng có tường → kéo gần
 * + nâng cao tới `pitchMax`. Bàn chơi: `game` — camera sau lưng người ngồi lệch `side` độ, ngắm tâm bàn. Kéo màn xoay quanh
 * điểm ngắm ±`yawLimit` độ, góc nhìn xuống trong [`pitchMin`, `pitchMax`] độ, thả tay đứng yên.
 */
export interface SeatViewSpec {
  dist: number;
  side: number;
  pitch: number;
  lookY: number;
  game: { dist: number; side: number; pitch: number };
  yawLimit: number;
  pitchMin: number;
  pitchMax: number;
}

export interface CameraView {
  dist: number;
  /** góc ngẩng, radian */
  pitch: number;
}

/**
 * Camera thường không bị vật cản che (R-DIEU-4, V-203 — người dùng 2026-11-22: "khi xoay camera … tường hay chướng ngại không được
 * cản"). Vật đặc (tường, nhà, mái, đá, cổng — vật cản có độ cao che, `Colliders.sightBlock`) chắn giữa đầu nhân vật và camera →
 * camera trượt lại gần, dừng cách vật chắn `margin` m (gần nhất `minDist` m), càng gần càng nâng cao tới `liftPitch` độ (như ngồi —
 * V-192); vào nhanh `inRate`, ra chậm `outRate` (1/s, hàm mũ). Vật mỏng (cây, tre, tán lá, tán đào) chắn → mờ xuống độ đục
 * `fadeOpacity`, chuyển `fadeRate` (1/s); tia nhìn cách thân / tán < `fadePad` m coi là chắn.
 */
export interface CameraOcclusionSpec {
  margin: number;
  minDist: number;
  liftPitch: number;
  inRate: number;
  outRate: number;
  fadeOpacity: number;
  fadeRate: number;
  fadePad: number;
}

/**
 * Khung phòng (gian trong không trần — V-71, kiểu nhà 摩尔庄园): camera cao nhìn chếch xuống cả phòng thay cho camera sau
 * lưng. `enabled: false` = như cũ. `center` / `half`: tâm + nửa bề ngang, nửa bề sâu sàn phòng (m, thẳng trục) · `height`:
 * đỉnh tường phía xa (m) phải lọt khung · `yaw` (độ, 0 = camera ở phía +z nhìn về −z) ± `yawLimit` (độ): kéo xoay trong
 * khoảng này, **không tự về sau lưng** · `pitchMin` / `pitchMax`: góc ngẩng kéo được (radian; góc mặc định = `near.pitch`) ·
 * `follow` (0…1): phòng lọt trọn khung thì tâm ngắm theo nhân vật chừng này phần; màn hẹp (điện thoại dọc) / zoom gần
 * thì theo nhiều hơn để nhân vật luôn trong màn · `lookY`: độ cao điểm ngắm (m). Khoảng cách = `near.dist` (zoom trong
 * `minDist` … `maxDist`) nhưng không xa hơn mức vừa lọt cả phòng. Lúc ngồi dùng `seated` / `study` như thường.
 */
export interface CameraFrameSpec {
  enabled: boolean;
  center: XZ;
  half: XZ;
  height: number;
  yaw: number;
  yawLimit: number;
  pitchMin: number;
  pitchMax: number;
  follow: number;
  lookY: number;
  /** Khoá cố định (V-134, kiểu 摩尔 web): camera đứng yên nhìn thẳng vào phòng, lùi đủ xa để lọt TRỌN phòng ở mọi tỉ lệ màn, không xoay / zoom / bám nhân vật. Mặc định false. */
  lock: boolean;
}

/**
 * Camera bao quát (V-182): Trang trí (R-NHA-6) / Kho nông trại (R-NONG-12) nhìn trọn vùng cố định theo khu, không bám nhân vật.
 * `half` [0, 0] = tự tính hộp bao (vùng đặt `decorArea` · khu chăn nuôi + ao `farm`), `center` khi đó bỏ qua; `autoYaw` = hướng từ
 * chỗ xuất phát (`player.start`) nhìn vào tâm vùng, tròn về bội 90°, không thì dùng `yaw` (độ). Góc radian; zoom = hệ số nhân
 * khoảng cách vừa khung. `enabled` false = như cũ (nâng camera quanh nhân vật — V-147).
 */
export interface CameraOverviewSpec {
  enabled: boolean;
  center: XZ;
  half: XZ;
  height: number;
  autoYaw: boolean;
  yaw: number;
  pitch: number;
  yawLimit: number;
  pitchMin: number;
  pitchMax: number;
  zoomIn: number;
  zoomOut: number;
  maxDist: number;
  /** phần khung (0–1) vùng được chiếm trong dải màn còn trống (trừ dải kho đáy / gợi ý trên — V-191) */
  margin: number;
  /** màn hẹp (điện thoại dọc): vừa bề sâu, bề ngang lọt không hết thì lùi xa hơn mức vừa bề sâu tối đa bấy nhiêu lần (V-191) */
  wideSlack: number;
  /** ẩn cây (tre, tùng, tán đào…) trong / quanh vùng khi bao quát — khỏi che tầm nhìn (V-191) */
  hideTrees: boolean;
  /** cây cách hộp vùng trong khoảng này (m) thì ẩn */
  hideMargin: number;
}

/**
 * Chữ biển trên cổng, theo hướng **mặt cổng nhìn ra** (vd. cổng nam: `nam` = mặt nhìn về phía Sơn Môn). Thường ghi tên
 * khu người đi qua sẽ bước vào. Thiếu / rỗng = mặt đó không có biển.
 */
export type GateSigns = Partial<Record<(typeof SIDES)[number], string>>;

/** Kiểu + biển của một cổng tường (tường vôi `voi`; tường gạch `gach` chỉ chừa khe trơn). */
export interface WallGateLook {
  /** mặc định `trang` */
  kind?: (typeof GATE_KINDS)[number];
  signs?: GateSigns;
  /**
   * Chỉ cổng `lau`: lối cao (m, mặt đất → dưới xà ngang khung cửa). Thiếu / 0 = 3,2, không quá tường − 1 (cảnh cũ). Cao hơn
   * tường − 1 thì trụ + mái cổng tự nâng (đỉnh trụ ≥ lối + 1,6 m) cho đủ chỗ xà + biển.
   */
  clearHeight?: number;
  /**
   * Chỉ cổng `lau`: `false` = bỏ mái ngói lớn trên cổng — đỉnh trụ chỉ chụp mái tường nhỏ như thân tường, giữ khung gỗ +
   * biển (cổng nam Quảng Trường, V-39). Thiếu / `true` = có mái (cảnh cũ).
   */
  roof?: boolean;
  /**
   * Chỉ tường vôi (`walls.style: "voi"`): `true` = chặn lối — thêm một hộp va chạm thấp ngang lòng cổng (không che camera),
   * cổng / cánh vẫn dựng như mở, nhìn xuyên ra ngoài nhưng không bước qua được (cổng tre Nhà của ta — V-200). Thiếu = lối
   * thông (cảnh cũ).
   */
  blocked?: boolean;
  /**
   * Chỉ khi `blocked`: dời hộp chặn ra khỏi mặt tường bấy nhiêu mét theo pháp tuyến (có dấu: + = phía +x với tường chạy theo
   * z, phía +z với tường chạy theo x), kèm hai hộp mỏng hai bên lòng cổng nối từ tường ra — thành ô chữ U: nhân vật bước vào
   * được lòng cổng (đứng trong vòng sáng dưới khung cửa — V-208) nhưng không ra ngoài. Thiếu / 0 = hộp ngay mặt tường (V-200).
   */
  blockShift?: number;
}

/** Khe cổng trên vòng tường: cạnh, tâm khe dọc theo cạnh (x với bắc/nam, z với đông/tây), rộng. */
export interface WallGate extends WallGateLook {
  side: (typeof SIDES)[number];
  at: number;
  width: number;
}

/** Cổng trên một đoạn tường thêm: tâm khe theo trục của đoạn (x nếu đoạn chạy theo x, z nếu theo z), rộng. */
export interface SegmentGate extends WallGateLook {
  at: number;
  width: number;
}

/** Dây đèn lồng đỏ giăng giữa hai cột gỗ ở `from` / `to` (góc tự do), võng xuống ở giữa — kiểu dáng chung ở `lanternStyle`. */
export interface LanternString {
  from: XZ;
  to: XZ;
}

/** Vật treo dọc dây đèn: đèn lồng · dải tua rua. */
export const HANG_KINDS = ['den', 'tua'] as const;

/** Kiểu lan can `fences`: `go` gỗ sơn son (cũ) · `da` đá trắng đầu sen (Quảng Trường, V-42). */
export const FENCE_KINDS = ['go', 'da', 'truc'] as const;

/** Đoạn lan can gỗ thấp: thẳng trục, hoặc chéo (V-183 — rào men mép đảo; va chạm thành chuỗi hộp nhỏ). */
export interface FenceSpec {
  from: XZ;
  to: XZ;
}

/** Luống chè (V-46, `scene/luongChe.ts`; V-341 chuỗi bụi chè): trục thẳng (dựng võng nhẹ `teaStyle.bush.bow`), chặn người như hàng rào thấp. Thiếu số → `teaStyle`. */
export interface TeaRowSpec {
  from: XZ;
  to: XZ;
  width?: number;
  height?: number;
}

/** Kiểu luống chè + hiệu ứng quanh luống (bướm, sương sớm) — chỉ dùng khi có `teaRows`. */
export interface TeaStyle {
  /** bề ngang, cao mặt hái (m) */
  width: number;
  height: number;
  /** màu chân (bóng nướng) · sườn · mặt hái (búp non) — tô theo độ cao */
  colors: [string, string, string];
  /** đoạn mẫu dài tối đa (m): luống dài hơn chia nhiều đoạn chồng mép */
  segment: number;
  /** gió lay mặt hái = `look.wind` × số này (chè cứng, lay ít) */
  wind: number;
  /** số bướm lượn quanh luống ban ngày (0 = không; mức đồ hoạ Thấp: không) */
  butterflies: number;
  butterflyColors: [string, string, string];
  /** sương sớm trôi trên các bậc chè: giờ VN từ … đến …, độ đặc nhất, màu (mức Thấp: không) */
  mist: { from: number; to: number; opacity: number; color: string };
  /**
   * Bụi chè (V-341 — `design/models/thuc-vat/bui-che.glb`): tâm bụi cách nhau `spacing` (m), mỗi bụi dài `length` dọc luống
   * (> spacing → tán chạm thành hàng liền); `shoots` (0…1) độ dày đọt non màu `shoot` lốm đốm mặt trên; `bow` (m) luống võng
   * nhẹ theo đường đồng mức (0 = thẳng).
   */
  bush: { spacing: number; length: number; shoots: number; shoot: string; bow: number };
}

/**
 * Vườn rau ở Nhà của ta (R-VUON-1 — `scene/vuonLuong.ts`, cây `scene/cayTrong.ts`, kiểm `scene/vuonLayout.ts`): 8 luống đất
 * (thứ tự mở `o-1` … `o-11` theo luật `zones/vuon.ts`), rào tre thấp có khe cổng ở cạnh tây. Luống không chặn người; rào
 * chặn. `enabled: false` = không có vườn (như cũ). Không còn thùng thu mua (V-121 — bán ở cửa hàng gia viên, R-VUON-14).
 */
export interface GardenSpec {
  enabled: boolean;
  /** tâm 8 luống, mã `o-1 o-2 o-4 o-5 o-7 o-8 o-10 o-11` (V-219) */
  plots: { id: string; x: number; z: number }[];
  /** cạnh luống vuông, cao mặt luống (m) */
  size: number;
  height: number;
  /** rào tre: khung chữ nhật from … to (thẳng trục), khe cổng ở cạnh tây (x = min) tâm z `gate`, rộng `gateWidth`; cao `height` */
  fence: { from: XZ; to: XZ; gate: number; gateWidth: number; height: number };
  /**
   * Kiểu vườn (V-82): `rao` = rào tre `fence` có cổng, vòng công cụ chỉ mở khi đứng trong rào (như cũ) · `mo` = không rào: mỗi khung
   * `border` là một nền đất nện viền đá cuội thấp (không va chạm); chạm luống cách ≤ `reach` m → nhân vật tự đi tới rồi mở vòng; đi
   * ra ngoài vùng các luống nới `leave` m → đóng vòng (R-VUON-2). `fence` bị bỏ qua khi `mo`.
   */
  layout: 'rao' | 'mo';
  border: { from: XZ; to: XZ }[];
  reach: number;
  leave: number;
  /** màu đất luống, rãnh, đất hoang, cọc gỗ, tre rào, nền đất nện trong rào / trong viền, đá cuội viền (`mo`) */
  colors: { soil: string; furrow: string; wild: string; stake: string; fence: string; ground: string; stone: string };
  /** cỡ cây (nhân) — hình Kenney gốc ~0,4 m */
  cropScale: number;
  /** hiệu ứng làm vườn (R-VUON-5/10…13 — `vuonLuong.setSoil`, `vuonSauCo.ts`, `vuonHat.ts`) */
  fx: GardenFxSpec;
}

/** Màu / cỡ hiệu ứng vườn: đất khô / ẩm (màu luống — 0 draw call), sâu, cỏ, bể hạt (1 draw call). */
export interface GardenFxSpec {
  /** màu đất luống khi khô (nhạt, chờ tưới) / ẩm (sẫm, vừa tưới) — đất thường giữ `colors.soil` */
  dry: string;
  wet: string;
  /** sâu xanh bò trên lá, bụi cỏ dại giữa luống */
  bug: string;
  weed: string;
  /** màu hạt: hạt giống rơi, nước tưới, bụi đất, phân bón, lấp lánh xanh (bón / lớn), lấp lánh vàng (chín) */
  seed: string;
  water: string;
  dust: string;
  fert: string;
  sparkle: string;
  gold: string;
  /** cỡ một hạt (m — điểm co theo khoảng cách) */
  size: number;
  /** số hạt tối đa đang bay cùng lúc (một bể, một draw call) */
  pool: number;
}

/** Đoạn tường thêm, thẳng trục (from / to cùng x hoặc cùng z), màu như tường bao; dày / cao mặc định như tường bao. */
export interface WallSegment {
  from: XZ;
  to: XZ;
  height?: number;
  thickness?: number;
  /** tường gạch bám địa hình (Trường Thành): chia khúc ~2 m, mỗi khúc đặt theo mặt đất, đỉnh răng cưa. Cần `terrain`. */
  follow?: boolean;
  /** một cổng trên đoạn (cần nhiều cổng → chia thành nhiều đoạn) */
  gate?: SegmentGate;
}

/** Lối lát đá: dải nền từ `from` tới `to`, góc tự do, không va chạm. */
export interface PathSpec {
  from: XZ;
  to: XZ;
  width: number;
  color?: string;
  /** `false` = không bó vỉa lối này (khi `buildingStyle.pathEdge.width` > 0) */
  edge?: boolean;
  /** `true` = sân / lối đất nện (V-66 B3 — sân Trúc Lư): màu `color` trơn, không lát đá, không vẽ trên bản đồ; cỏ không mọc */
  dirt?: boolean;
}

/** Cổng sơn môn: mái, hai cột, bảng hiệu; mặt trước nhìn +z trước khi quay. Va chạm chỉ ở hai cột. */
export interface GateSpec {
  id: string;
  x: number;
  z: number;
  rotY?: number;
  /** khoảng trống giữa hai cột */
  width: number;
  title: string;
  /** biển chữ Hán giữa cổng (vd. "起源鎮"); thiếu thì biển ghi `title` */
  hanTitle?: string;
  /** màu ba mái nhỏ (ngói lưu ly lục); thiếu thì `buildingStyle.eave` */
  roofColor?: string;
  /**
   * model AI `design/models/<model>.glb` (vd. "cong-son-mon", `/tai-nguyen`) thay cổng khối: co cho bề ngang bằng cổng
   * khối cùng `width`, biển chữ dán lên biển trống của model. Thiếu trường / thiếu file / nạp lỗi → cổng khối như cũ.
   */
  model?: string;
  /** hệ số cỡ model so với bề ngang cổng khối (mặc định 1) — L-5: 0,75 */
  modelScale?: number;
  /**
   * cổng khối cỡ người: chiều cao tổng tới nóc mái giữa (m, 6–12), không nhân `buildingStyle.heightScale`; gian bên hẹp
   * 2,2 m, biển giữ cỡ, lòng cổng = phần dưới xà thấp nhất (6 m → ~3 m, 6,8 m → ~3,6 m). Thiếu → cổng sơn môn cao như cũ
   * (xà thấp 6,2 m × hệ số chiều cao).
   */
  height?: number;
  /** chữ biển mặt sau (−z trước khi quay); thiếu → mặt sau không biển (như cũ) */
  backTitle?: string;
  /** `true` = biển trống (tấm biển viền kim, không chữ — cổng Long Cung, V-275; R-HUD-4); thiếu = biển ghi chữ như cũ */
  blank?: boolean;
  /** `true` = ngọc trai trắng sáng trên nóc mái giữa (cổng Long Cung, V-275); thiếu = không */
  pearl?: boolean;
  /** `cong` = ba mái cong vểnh có lớp ngói, góc cuộn không gai (`kien_truc/mai_cong.ts` — cổng Long Cung, V-275); thiếu = mái chái cũ */
  roof?: 'cong';
}

/** Một khu có tên (hình chữ nhật từ góc `from` tới góc `to`) (dữ liệu; thẻ tên khu khi bước vào đã bỏ — R-HUD-3). */
export interface AreaSpec {
  name: string;
  /** chữ Hán của khu, vd. "外門" (dữ liệu — thẻ tên khu đã bỏ, R-HUD-3) */
  han?: string;
  from: XZ;
  to: XZ;
}

/**
 * Đài đá thấp (Khúc Thuỷ Đài — V-66 B3): khối đá đặc thẳng trục `w` × `d`, mặt trên cao `h` (≤ 0,6 — bước lên được, R-VA-3)
 * đi được; mương (`channels`), vật (`props`), chỗ ngồi (`seats`) đặt trong chân đài nằm trên mặt đài.
 */
export interface TerraceSpec {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  /** 0 · 90 · 180 · 270 */
  rotY?: number;
}

/**
 * Hốc núi (V-244 — Truyền Tống Đài lùi vào chân vách dưới sân Học Đường): sàn trong `from`–`to` ở `floorY` (khai thêm một bục
 * phẳng cùng chữ nhật, nới tới ô lưới, **trước** bục trên núi để thắng chỗ chồng), miệng mở về +z (nam). Dựng vách đá hai bên
 * dày `wall`, vách sau dày `back`, cao tới `topY`; mái đá từ vách sau ra tới `roofTo` (z mép trước mái), đáy mái `ceilY` —
 * mặt mái là sân phía trên (tấm tầng trên y `topY`, đứng dưới hốc vẫn ở sàn). Vách chặn người ở sàn (dưới `ceilY`); lan can
 * bục phía trên chạy qua mép mái không chặn người dưới hốc. 1 màu đá → gộp 1 draw call.
 */
export interface AlcoveSpec {
  from: XZ;
  to: XZ;
  floorY: number;
  ceilY: number;
  topY: number;
  roofTo: number;
  /** dày vách hai bên (m), thiếu = 2,4 */
  wall?: number;
  /** dày vách sau (m), thiếu = 3 */
  back?: number;
  /** màu đá, thiếu = `#7a7d74` */
  color?: string;
  /** đá tự nhiên (V-246): có → vách / trần / mép phủ mặt đá nhiều mặt lệch, cửa vòm đá chạm mây ở mép mái, thạch nhũ, rêu + dây
   *  leo ở miệng hốc, đèn đá treo vách tự sáng; thiếu = khối phẳng như V-244. Chỉ đổi hình — vật cản / tấm đi y như cũ. */
  rocky?: AlcoveRockySpec;
}

/** Đá tự nhiên của hốc núi (V-246). Thiếu trường nào lấy theo `DEFAULT_ALCOVE_ROCKY`. */
export interface AlcoveRockySpec {
  /** 4 tông đá xám ấm (mảng ~2,5 m) */
  tones: [string, string, string, string];
  /** 2 màu rêu / dây leo */
  moss: [string, string];
  /** đá cổng (trụ, xà) */
  gate: string;
  /** đường chạm mây trên xà */
  carve: string;
  /** lòng đèn đá trong hốc (tự sáng, không đèn thật) */
  lamp: string;
  /** ánh ấm pha vào đá trong lòng hốc */
  warm: string;
  /** độ gồ của mặt đá (m) — ≤ 0,45 để vách không lấn vào người (bán kính 0,5) */
  amp: number;
  seed: number;
}

export const DEFAULT_ALCOVE_ROCKY: AlcoveRockySpec = {
  tones: ['#6e6f66', '#7b776b', '#65675f', '#857f72'],
  moss: ['#7d9658', '#64804a'],
  gate: '#9a9384',
  carve: '#b3ab9a',
  lamp: '#f5b062',
  warm: '#a08466',
  amp: 0.4,
  seed: 7,
};

/** Khe lan can bục (`terrain.plateaus[].rail`, V-245): đoạn lan can có trung điểm trong chữ nhật này không dựng (lối đi). */
export interface RailGapSpec {
  from: XZ;
  to: XZ;
}

/** Kiểu chỗ ngồi ngoài trời (`seats`): `dem` đệm cỏ (bồ đoàn rơm) · `da` đá phẳng thấp · `don` đôn của bàn trà đặt sẵn (vật
 *  `ban-tra` — không dựng thêm hình, mặt ngồi = mặt đôn, tay cầm chén trà; V-177 sân Nhà của ta). */
export const SEAT_KINDS = ['dem', 'da', 'don'] as const;

/** Chỗ ngồi ngoài trời (V-66 B3): ngồi được bằng nút "Ngồi" (R-NGOI-1); không chặn người đi. `rotY` độ, tuỳ ý (hướng nhìn). */
export interface OutdoorSeatSpec {
  x: number;
  z: number;
  rotY?: number;
  kind?: (typeof SEAT_KINDS)[number];
}

/** Ao / hồ: tròn (`r`) hoặc chữ nhật (`w` × `d`); không đi xuống được. */
/** Màu trang trí ao cảnh (V-298) — `buildingStyle.pond`. `top` / `side` rỗng = lấy theo `buildingStyle.stone`. */
export interface PondLook {
  top: string;
  side: string;
  pad: string;
  lotus: string;
  reed: string;
  reedTip: string;
}

export const DEFAULT_POND_LOOK: PondLook = {
  top: '#a39b8d',
  side: '#787064',
  pad: '#5e9a52',
  lotus: '#f2a7b8',
  reed: '#6f9a4a',
  reedTip: '#d8c48a',
};

export interface WaterSpec {
  x: number;
  z: number;
  r?: number;
  w?: number;
  d?: number;
  rotY?: number;
  /** mặt nước thấp hơn mặt đất bao nhiêu m (kênh có kè đá — Giang Nam); 0 = sát mặt sân như cũ */
  sunk?: number;
  /** `trang` = hồ lưỡi liềm (Nguyệt Nha Tuyền) bán kính ngoài `r`, bụng phình về +z (cục bộ), hai mũi nhọn; quay `rotY` */
  shape?: 'trang';
  /** ao chữ nhật: cạnh không xây bờ (nối liền ao khác — ngã ba kênh): bac (−z) · nam (+z) · dong (+x) · tay (−x) */
  open?: (typeof SIDES)[number][];
  /** ao cảnh chữ nhật (V-326): tâm các cụm sen thêm (toạ độ cảnh) — lá súng to + sen hồng nở cao + lá sen đứng; thiếu = như cũ */
  sen?: [number, number][];
}

/**
 * Cầu (R-VA-1): mặt cầu thẳng trục dọc z cục bộ, dài `length`, rộng `width`, tâm (x, z); `rotY` 0 · 90 · 180 · 270.
 * Đi được trên mặt cầu (vòm: lên dốc tới giữa cầu cao `rise` rồi xuống); lan can hai bên chặn. Nước dưới cầu: đặt
 * hai ao hai bên chừa khe đúng chỗ cầu — cầu tự vẽ mặt nước trong khe (`water: true`).
 */
export interface BridgeSpec {
  kind: (typeof BRIDGE_KINDS)[number];
  x: number;
  z: number;
  rotY?: number;
  length: number;
  width: number;
  /** vòm: độ cao giữa cầu so với hai đầu (mặc định 18 % dài) · đá: 0,3 · treo: 0 */
  rise?: number;
  /** vẽ mặt nước dưới cầu (khe giữa hai ao) */
  water?: boolean;
  /** mặt nước thấp hơn hai đầu cầu bao nhiêu m (khớp `water[].sunk`) */
  sunk?: number;
  /** cầu đá phẳng (`da`): `vuong` = lòng cầu rỗng lỗ vuông (cầu Vĩnh An), không thì thân đặc */
  arch?: 'vuong';
  /**
   * Cao độ đáy cầu / mặt ván (m, tuyệt đối — V-223): bến nổi trên biển mây ở chân bậc, nối liền bậc cuối. Thiếu = như cũ
   * (theo mặt đất ở hai đầu — `bridgeBase`).
   */
  y?: number;
}

/** Hiên lang bồng 廊棚: mái một dốc trên cột gỗ dọc mép nước, ghế tựa 美人靠 phía nước, đèn lồng. Thẳng trục. */
export interface GallerySpec {
  from: XZ;
  to: XZ;
  /** bề rộng (m), mặc định 3 */
  width?: number;
  /** phía nước so với đường from→to: +1 = phía + trục còn lại (vd. +z khi chạy theo x), −1 = phía − */
  waterSide: number;
}

/** Đàn hạc bay vòng quanh (x, z) ở độ cao `y`, bán kính `radius`; không va chạm. */
export interface FlockSpec {
  x: number;
  z: number;
  y: number;
  radius: number;
  count: number;
  /** m/s dọc vòng bay */
  speed?: number;
}

/** Độ cao giữa cầu so với hai đầu khi không ghi `rise`. */
export function bridgeRise(kind: BridgeSpec['kind'], length: number): number {
  return kind === 'vom' ? 0.18 * length : kind === 'da' ? 0.3 : 0;
}

/** Mương khúc thuỷ (曲水): đường cong mềm qua các điểm, thành đá hai bên, nước chảy; `cups` chén sơn trôi dọc mương. */
export interface ChannelSpec {
  points: XZ[];
  /** lòng mương (m), mặc định 0,6 */
  width?: number;
  /** số chén trôi (0 = không) */
  cups?: number;
  /** m/s */
  speed?: number;
}

/**
 * Đoạn tường đi được (Trường Thành, R-VA-1): thẳng trục, cao `height`, mặt rộng `width` (mặc định 5); đoạ khẩu phía
 * `outSide` (+1 = phía + trục còn lại), vũ tường phía kia. `ramps`: mã đạo men mặt trong — đầu trên chạm mặt tường tại
 * toạ độ dọc `at`, đi xuống theo `dir` (+1 / −1 dọc trục) dài `length` (mặc định 12), rộng `width` (mặc định 3).
 */
export interface RampartSpec {
  from: XZ;
  to: XZ;
  height: number;
  width?: number;
  outSide: number;
  ramps?: { at: number; dir: number; length?: number; width?: number }[];
}

/** Đoàn lạc đà đi qua lại dọc `path` (ping-pong): `count` con nối nhau cách `spacing` m; không va chạm. */
export interface CaravanSpec {
  path: XZ[];
  count?: number;
  spacing?: number;
  speed?: number;
}

/** Thành ảo 海市蜃樓: cụm lầu thành nhạt màu nổi trên mây, mờ hiện rồi tan theo chu kỳ (giây). */
export interface MirageSpec {
  x: number;
  y: number;
  z: number;
  width: number;
  rotY?: number;
  period?: number;
}

/** Thuyền ô bồng trôi qua lại dọc `path` (các điểm trên mặt nước); không va chạm. */
export interface BoatSpec {
  path: XZ[];
  /** m/s */
  speed?: number;
  /** màu mui (mui đen tre đan) */
  canopy?: string;
  /** mặt nước thấp hơn mặt đất (khớp `water[].sunk`) */
  sunk?: number;
  /** neo yên ở điểm đầu, mũi nhìn về điểm thứ hai (chỉ dập dềnh) */
  moored?: boolean;
  /** thuyền hàng: chở rổ rau quả, vò, bao trà */
  cargo?: boolean;
}

export interface PropSpec {
  kind: (typeof PROP_KINDS)[number];
  x: number;
  z: number;
  rotY?: number;
  scale?: number;
  /** cờ dọc (`co`): một chữ Hán; bảng vinh danh (`bang`): dòng tiêu đề; bồn hoa (`bon-hoa`): 梅 · 蘭 · 竹 · 菊;
   *  biển gỗ (`bien-go`): "<Hán>|<Việt>" */
  text?: string;
  /** độ cao gốc tuyệt đối (m) — vật ngoài mép đảo / trên mây; thiếu = mặt đất tại (x, z) */
  y?: number;
  /** loại vật gắn từ (R-VAT-1, mã `VAT_KINDS` ở `vatTu.ts`) thay loại mặc định của kiểu vật — vd. bàn trà sân Nhà của ta `tra`
   *  (茶, V-177); thiếu = theo kiểu vật như cũ (bàn trà → 桌子) */
  vat?: string;
  /** chuông đồng (`chuong-dong`): viện của chuông — màu dải lụa (R-VIEN-1) */
  vien?: (typeof CHUONG_VIEN)[number];
  /** chuông đồng (`chuong-dong`): treo dưới xà cổng, độ cao móc (m trên mặt đất); thiếu = giá gỗ đứng */
  treo?: number;
}

/** Bốn viện của chuông đồng Quảng Trường (V-363 — cùng mã `zones/truyen/vien.ts`). */
export const CHUONG_VIEN = ['rua', 'song', 'chep', 'thac'] as const;

/** NPC đứng tại chỗ (R-NPC-1): mặt trước nhìn về +z khi `rotY` = 0; `rotY` độ, tuỳ ý (không cần bội 90 — không có
 *  hộp va chạm vuông, chỉ vòng tròn). */
export interface NpcSpec {
  id: (typeof NPC_IDS)[number];
  x: number;
  z: number;
  rotY?: number;
  /** dáng: thiếu = `dung` (như cũ); `ngoi` = ngồi xếp bằng tại chỗ (R-NPC-6) */
  pose?: (typeof NPC_POSES)[number];
  /** cỡ so với chiều cao model chuẩn; thiếu = 1 */
  scale?: number;
  /**
   * Đường đi vòng khép kín [x, z] (≥ 3 điểm, điểm cuối tự nối về điểm đầu) — NPC đi theo đồng hồ GMT+7 (R-NPC-7);
   * thiếu = đứng tại (x, z). Có `route` thì `x`, `z`, `rotY` chỉ dùng khi không dựng được đường.
   */
  route?: XZ[];
  /** tốc độ đi trên `route` (m/s); thiếu = `NPC_WALK_SPEED` */
  speed?: number;
  /** thể dáng của thế khối (V-264 — `tom-binh`: `vot` cầm vợt · `chao` giơ tay chào · `oc` áp ốc loa); thiếu = thể mặc định */
  the?: string;
  /** NPC trang trí: không có nút "Nói chuyện" (V-264 — hai Tôm Binh lùa cá); thiếu = nói chuyện được */
  trangTri?: boolean;
}

/** Tốc độ đi mặc định của NPC có đường đi (R-NPC-7). */
export const NPC_WALK_SPEED = 1.1;

/**
 * Trò nhỏ trong cảnh (V-66 B4; V-360: Đàn cầm dời về Hậu Sơn học viện, Hái măng tạm cất — cách khôi phục ở kế hoạch
 * `docs/tasks/2026-12-12-bo-vung-nen-song-thac.md`) — chỉ chỗ đặt; luật (bài, điểm) ở `web/src/games/`. `guide` = chỗ nút
 * "Cách chơi" (R-GIAO-2), thiếu = không nút.
 * - `dan-cam` (R-CAM-1…4): tảng đá `prop` (chỉ số `props`, loại `dan-cam`), chỗ ngồi `seat` lệch so với tâm đá (hệ đá).
 */
export type MiniGameSpec = { kind: 'dan-cam'; prop: number; seat: { dx: number; dz: number; rotY?: number }; guide?: XZ };

/** Trò từ vựng 2D có chỗ vào trong cảnh (R-TRO-1, V-262) — mã như `TRO_MA` của `zones/troLuu.ts`. */
export const TRO_GAMES = ['cau-ca', 'dua-ca', 'xau-chuoi', 'mo-ngoc'] as const;

/**
 * Chỗ vào trò từ vựng 2D (R-TRO-1, V-262): biển gỗ đứng ghi `name` (chữ Việt — R-HUD-4) tại (x, z), mặt chữ nhìn về +z khi
 * `rotY` = 0 (độ, bội 90); đứng gần biển → nút "Cách chơi" + nút mở trò `game` với từ của cấp `cap` (HSK). Trò là màn 2D phủ
 * cảnh — cảnh chỉ có biển.
 */
export interface TroTuVungSpec {
  game: (typeof TRO_GAMES)[number];
  cap: number;
  x: number;
  z: number;
  rotY?: number;
  name: string;
  /** NPC chủ trò (V-264, R-TRO-1): có → không dựng biển gỗ, không nút "Cách chơi" trên biển (cách chơi thành lời NPC);
   *  (x, z) là chỗ NPC đứng — cụm vật ở `chuTro` của đặc tả. Thiếu = biển gỗ như cũ */
  npc?: (typeof NPC_IDS)[number];
}

/** Mục trò nhỏ loại [kind] của cảnh (đầu tiên); không có → `undefined`. */
export function miniGame<K extends MiniGameSpec['kind']>(list: readonly MiniGameSpec[], kind: K): Extract<MiniGameSpec, { kind: K }> | undefined {
  return list.find((m): m is Extract<MiniGameSpec, { kind: K }> => m.kind === kind);
}

/**
 * Bàn chơi (R-GIAO-1): bàn đá thấp tâm (x, z); ghế người chơi phía +z (ngồi nhìn về −z khi `rotY` = 0), NPC `npc` đứng
 * phía −z nhìn về người chơi. NPC bàn là bản riêng (không nói chuyện — R-NPC-2 chỉ cho `npcs`). `rotY` độ, bội 90.
 */
export interface GameTableSpec {
  id: string;
  kind: (typeof GAME_KINDS)[number];
  x: number;
  z: number;
  /** độ, bội 90 (mặc định 0): 0 = bàn dài dọc trục x (đông – tây), ghế 0 phía +z (nam); 270 = dọc trục z (bắc – nam),
   *  chỗ 0 ở bắc, ghế 0 phía tây — Kỳ Văn Uyển V-29 */
  rotY?: number;
  npc: (typeof NPC_IDS)[number];
  /** bàn dài: số chỗ chơi dọc trục x cục bộ (1–4, mặc định 1 = bàn vuông như cũ), mỗi chỗ cách nhau `GAME_SLOT` m;
   *  bàn dài có hai ghế đối diện mỗi chỗ */
  boards?: number;
  /** NPC đứng sau bàn (mặc định `true`); `false` = NPC chỉ nói qua khung thoại (R-GIAO-1) */
  npcStand?: boolean;
  /** biển gỗ đứng ghi tên trò (R-GIAO-2); không có → không biển */
  sign?: GameSignSpec;
}

/**
 * Cổng sang cảnh khác (R-HANH-4): tâm nhân vật đứng trong `area` (chữ nhật thẳng trục, `from` → `to`) thì hiện nút nổi,
 * bấm mới sang cảnh `scene` (cổng không nhãn / `via: "di"`: bước vào là sang) ("tong-mon" = Học Viện Vũ Môn, còn lại = mã file `design/scene/<mã>.json`). `arrive` = chỗ
 * đứng + hướng (độ, 0 = nhìn +z, 90 = nhìn +x) **trong cảnh này** khi từ `scene` đi sang qua cổng của bên đó — ngoài
 * `area`. Mỗi cảnh tối đa một cổng cho một cảnh đích; hai cảnh ghép cặp theo cảnh đích (`scripts/check-scene.mjs`).
 */
export interface PortalSpec {
  scene: string;
  area: { from: XZ; to: XZ };
  arrive: { at: XZ; rotY: number };
  /**
   * Nhãn cổng (tiếng Việt — R-HUD-4): có → dựng **vòng sáng nhỏ** trên mặt đất ở tâm `area` + chữ nổi lơ lửng phía
   * trên, luôn quay về camera (`vongCong.ts`, V-39). Thiếu / rỗng = không vẽ gì (cảnh cũ — cổng chỉ là vùng chạm).
   */
  label?: string;
  /**
   * `false` = không dựng vòng sáng + chữ nổi dù có `label` (cửa nhà chính ↔ gian trong — V-68: bước qua ô cửa là sang;
   * `label` chỉ ghi trên bản đồ lớn). Thiếu = có vòng khi có `label`.
   */
  marker?: boolean;
  /**
   * Cách sang: `nut` = đứng trong vùng thì hiện **nút nổi** "Đi <label>" / "Về …" (cùng kiểu nút "Ngồi" / "Nói chuyện"), bấm
   * (phím E) mới sang (V-71, V-81) · `di` = bước vào vùng là sang ngay. **Thiếu** → `nut` nếu có `label`, `di` nếu không
   * (V-81, người dùng 2026-11-17 — trước đó mặc định là `di`; `portalVia` ở `portals.ts`). Cặp cổng vẫn đủ hai chiều.
   */
  via?: (typeof PORTAL_VIAS)[number];
  /**
   * Bán kính (m) **vòng sáng nhỏ không chữ** trên mặt đất ở tâm `area` (cửa nhà chính — V-96, R-NHA-1): có → vùng tính là
   * hình tròn này ("đứng trong vòng"), `area` chỉ còn là ô bao (vùng cấm đặt đồ, dấu bản đồ); phải ≤ nửa cạnh ngắn của
   * `area`. Thiếu = như cũ (vùng là ô `area`; vòng có chữ theo `label` / `marker`).
   */
  ring?: number;
  /**
   * Chữ nổi cao hơn mặt vòng bấy nhiêu mét. Thiếu = 2,5 (cảnh cũ). Vòng nằm dưới khung cổng có biển (cổng tre "Nông trại" —
   * V-208) thì nâng lên trên mái cổng, khỏi bị biển che lấp ló.
   */
  labelY?: number;
}

/**
 * Bán kính chung (m) mọi **vòng sáng cổng sang cảnh** có chữ (`label`, không `marker: false`, không `ring`) ở mọi cảnh —
 * V-208, người dùng 2026-11-22: "thống nhất chung kích cỡ của các vòng sáng". Vùng chạm của các cổng đó là **hình tròn** này
 * quanh tâm `area` (`area` chỉ còn là ô bao: vùng cấm đặt đồ, dấu bản đồ; cạnh ngắn ≥ 2 × bán kính). 1,0 m: đường kính 2 m —
 * một người đứng thoải mái + nửa bước, lọt giữa hai trụ cổng tre (lòng 2,08 m); trước đây mọi vòng 1,2 m bị chê "quá lớn".
 */
export const PORTAL_RING = 1;

/** Cách sang của cổng (`PortalSpec.via`). */
export const PORTAL_VIAS = ['di', 'nut'] as const;

/**
 * Vùng đặt đồ trang trí tự do (R-NHA-2, R-NHA-7 — V-69): cảnh có trường này là một nơi ở nhà người chơi trang trí được. `where` =
 * nhóm vật nhận (`ngoai` sân / vườn · `trong` gian trong); `bounds` = đa giác cho phép (chân món phải nằm trọn trong); `keepOut` =
 * hộp cấm vẽ tay (lối lát, Bến mây…) kèm lý do hiện khi đỏ; thêm vùng cấm **tự sinh** từ cổng, chỗ tới, chỗ xuất phát, vườn rau, vật
 * cản (`decorArea.ts`). `maxItems` = trần món trong cảnh; `maxSlope` = chênh cao tối đa trong chân món (m).
 */
export interface DecorAreaSpec {
  where: (typeof DECOR_WHERES)[number];
  bounds: XZ[];
  keepOut: { from: XZ; to: XZ; label: string }[];
  maxItems: number;
  maxSlope: number;
}

/** Biển tên trò chơi (R-GIAO-2): toạ độ cảnh, mặt chữ nhìn về +z khi `rotY` = 0 (độ, bội 90). */
export interface GameSignSpec {
  x: number;
  z: number;
  rotY?: number;
  /** tên chữ Hán (dòng trên biển, vd. "五子棋"); rỗng = biển chỉ ghi `name` (tông môn 2026-11-13: biển chữ Việt) */
  han: string;
  /** tên tiếng Việt, vd. "Cờ caro" — cũng là nhãn nút "Cách chơi" */
  name: string;
}

/** Khoảng cách tâm hai chỗ chơi liền nhau trên bàn dài (m). L-8: 2,2 → 2,5 — bàn ghế ×1,3 nhưng dọc bàn chỉ ×1,14
 *  vì biển tên đứng sát đầu bàn (scene.json) sẽ chạm. */
export const GAME_SLOT = 2.5;

/** Cụm cây rải ngẫu nhiên (theo `trees.seed`) trong hình chữ nhật tâm (x, z). */
export interface GroveSpec {
  kind: (typeof TREE_KINDS)[number];
  x: number;
  z: number;
  w: number;
  d: number;
  count: number;
  /** có va chạm không (mặc định có) */
  collide?: boolean;
  /** mỗi cây một bồn cây (`trees.planter`) — cây cố ý trên sân lát (R-VA-6) */
  planter?: boolean;
  /** hệ số cỡ mọi cây trong cụm (cả va chạm), vd. 1,8 = tường trúc cao (V-66); thiếu = 1 như cũ */
  scale?: number;
}

export interface TreePlace {
  x: number;
  z: number;
  scale: number;
  kind?: (typeof TREE_KINDS)[number];
  /** bồn cây quanh gốc (`trees.planter`) — cây cố ý trên sân lát (R-VA-6) */
  planter?: boolean;
}

/** Bục phẳng (khu): đất trong hình chữ nhật `from`–`to` ép phẳng ở độ cao `y`; `pave` = lát gạch như sân. */
export interface PlateauSpec {
  from: XZ;
  to: XZ;
  y: number;
  pave?: boolean;
  /** khoảng chuyển (m) từ mép bục ra đất tự nhiên; thiếu thì `terrain.blend`. Nhỏ (≤ 1) = kè đá dựng đứng */
  blend?: number;
  /** lan can đá trắng quanh mép bục (Tam Đài), tự chừa chỗ bậc đá */
  rail?: boolean;
  /** bục lát (`pave`): bó vỉa đá `buildingStyle.pathEdge` quanh mép, chừa chỗ lối vào (V-44) */
  edge?: boolean;
  /**
   * kè đá khối (V-66): dọc mép bục chỗ chênh cao > 1 m xếp hai hàng đá khối lệch nhiều mặt, màu đậm nhạt (một
   * InstancedMesh cả cảnh, `keDa.ts`), chừa chỗ bậc đá / lối lát. Thiếu = như cũ.
   */
  rocky?: boolean;
}

/**
 * Chất nền một khu (V-42 — "mỗi khu một chất nền", Kevin Lynch: khu nhận ra bằng mặt đất): hình chữ nhật `from`–`to`
 * lát phẳng ở độ cao `y` (đặt trên bục phẳng cùng độ cao), gạch kiểu `pattern` màu `color` —
 * cùng kiểu gạch với sân lát `ground`, chỉ khác màu. Nằm trên sân lát của bục, dưới lối lát (`paths`), không va chạm.
 * Mọi nền cùng kiểu gạch vẽ chung một draw call (`terrain.ts`). Các nền **không được chồng nhau** (chồng → chớp).
 */
export interface FloorSpec {
  from: XZ;
  to: XZ;
  /** thiếu = 0 */
  y?: number;
  color: string;
  /** thiếu = `vuong` (`gach`: tông gạch theo `ground.brickHue`, nhuộm theo `color`) */
  pattern?: (typeof PAVE_PATTERNS)[number];
}

/** Đỉnh núi / đồi cộng vào địa hình: cao `h` ở tâm, thoải dần tới bán kính `r`. */
/** Cồn cát lưỡi liềm (`terrain.dunes`, Con đường tơ lụa): sống lưng sắc dài `len`, cao `h`, bề ngang `width`. */
export interface DuneSpec {
  x: number;
  z: number;
  len: number;
  h: number;
  rotY?: number;
  width?: number;
}

/**
 * Một đảo đất (V-128): tròn tâm (x, z) bán kính `r`; có `to` = dải bo tròn hai đầu (capsule) từ (x, z) tới `to`, nửa bề
 * ngang `r` (doi đất — Bến mây). Ngoài mọi đảo đất đổ xuống vực theo `edge.width` / `edge.y`.
 */
export interface IslandSpec {
  x: number;
  z: number;
  r: number;
  to?: XZ;
}

export interface PeakSpec {
  x: number;
  z: number;
  r: number;
  h: number;
}

/**
 * Bậc đá thẳng từ `from` lên `to`, rộng `width`: đất dọc bậc ép thành dốc đều giữa độ cao tự nhiên hai đầu (bục ở
 * đầu nào thì lấy độ cao bục), mỗi bậc cao ≈ 0,18 m. Dốc trung bình phải ≤ 35° (R-VA-2) — `scene:check` báo nếu quá.
 */
export interface StairSpec {
  from: XZ;
  to: XZ;
  width: number;
  /**
   * `true` = bậc cắt qua bục (V-66, gò nhiều tầng có kè): trên dải bậc thì bậc thắng bục, nên bậc có thể chạy từ bục thấp
   * lên bục cao lồng trong nó. Thiếu = như cũ (bục thắng bậc chỗ chồng nhau).
   */
  cut?: boolean;
  /** độ cao đầu `to` (m, V-223 — bậc dừng ở mặt bến ván giữa biển mây); thiếu = như cũ (bục / đất tự nhiên tại đó) */
  toY?: number;
  /**
   * `true` = nhân vật đi trên **tấm dốc đúng mặt bậc** (`Pad`, chỉ bậc thẳng trục) thay vì lưới địa hình — lưới ô 2 m cắt hụt
   * chỗ bậc dừng giữa vực (V-223: chân bậc nối bến ván). Thiếu = như cũ.
   */
  pad?: boolean;
}

/** Thác: dải nước dựng đứng rộng `width` tại (x, z), đỉnh ở độ cao `top`, chân ở `bottom`; mặt nước quay `rotY` độ (0 = nhìn +z). */
export interface WaterfallSpec {
  x: number;
  z: number;
  top: number;
  bottom: number;
  width: number;
  rotY?: number;
}

/** Suối: dải nước uốn theo mặt đất qua các điểm `points`, rộng `width`; không va chạm (cạn, lội qua được). */
export interface StreamSpec {
  points: XZ[];
  width: number;
  /**
   * lòng suối trũng (m, V-66): đất tự nhiên dọc suối hạ `depth` ở giữa, thoải ra tới `width / 2 + 1,5` m — suối / sông
   * có bờ. Bục, lối lát, bậc đá vẫn ép phẳng đè lên (chỗ lối cắt qua = chỗ chừa cầu). Thiếu = 0, như cũ.
   */
  depth?: number;
}

/** Một lớp núi xa (chỉ ngắm, không sương): vòng răng cưa bán kính `radius` quanh tâm địa hình. */
export interface MountainLayer {
  radius: number;
  /** đỉnh cao nhất của lớp (so với y = 0) */
  height: number;
  color: string;
  /** số đỉnh nhô quanh vòng */
  peaks: number;
  /** hệ số bề ngang đỉnh (1 = như cũ; 2 = đỉnh rộng chân gấp đôi, sườn thoải hơn) */
  width?: number;
  /** số đỉnh phụ mỗi bên đỉnh chính (thấp hơn, nằm trên sườn); 0 = không */
  spurs?: number;
}

/**
 * Vòng trận truyền tống (R-HANH-2): một vòng bán kính `ringRadius` tâm `center`. Tông môn: nằm giữa sân đá tròn bán
 * kính `radius` (Truyền Tống Đài); cảnh vùng: `radius` 0 = chỉ có vòng (bệ đá nhỏ).
 */
/**
 * Hạc truyền tống (R-HANH-5): `padOffset` bãi đáp lệch bao nhiêu mét sang phải hướng nhìn lúc xuất hiện (chỗ nhân vật
 * nhảy xuống = chỗ xuất hiện); `scale` cỡ hạc (1 = dài ~3 m, sải cánh ~5,6 m); màu thân, mép cánh / cổ / đuôi, đỉnh đầu,
 * mỏ, chân.
 */
export interface CraneSpec {
  padOffset: number;
  scale: number;
  body: string;
  tip: string;
  crest: string;
  beak: string;
  leg: string;
}

export interface TeleportSpec {
  enabled: boolean;
  center: XZ;
  radius: number;
  ringRadius: number;
  /** sân đá, viền + phù hiệu, vòng khi tắt, vòng sáng (ngọc lục), chấm vàng / hạt sáng */
  colors: { floor: string; rim: string; dim: string; lit: string; spark: string };
  /** chữ Hán khắc giữa vòng, 1–3 chữ (mặc định 起源 — Học Viện Vũ Môn; Nhà của ta: 我家 — design 2026-11-14.16) */
  text: string;
  /** đài tròn nhiều tầng dưới vòng (`tiers` 0 = sân / bệ phẳng như cũ) — xem `DaisSpec` */
  dais: DaisSpec;
  /**
   * về trấn bằng vòng trận đứng ở phía nào của đài (V-244): `tay` (mặc định, như cũ) · `dong` · `nam` · `bac` — có đài thì
   * dưới chân lối bậc hướng đó, cách chân bậc 1 m, nhìn vào tâm.
   */
  arrive: DaisStair;
}

/**
 * Sân đá trống (V-65): đĩa đá phẳng + viền, tâm `center`, bán kính `radius` — chỗ vòng trận cũ ở cảnh vùng, làm bãi hạc
 * đáp (R-HANH-2, R-HANH-5). Không vòng, không chữ, không vật cản, đi qua được. `enabled` false = không có (cảnh cũ).
 */
export interface StoneYardSpec {
  enabled: boolean;
  center: XZ;
  radius: number;
  /** mặt sân, viền */
  colors: { floor: string; rim: string };
}

/** Hướng lối bậc của đài truyền tống (`DaisSpec.stairs`). */
export const DAIS_STAIRS = ['dong', 'tay', 'nam', 'bac'] as const;
export type DaisStair = (typeof DAIS_STAIRS)[number];

/**
 * Đài tròn kiểu đàn tế: `tiers` tầng trụ tròn, mỗi tầng cao `tierHeight`, rộng ra `tierWidth` so với tầng trên (tầng
 * trên cùng ôm vòng trận: bán kính `ringRadius + 0,9`); lan can đá quanh mép mỗi tầng, chừa 4 lối bậc rộng `stairWidth`
 * theo 4 hướng chính; `pillars` trụ đá khắc phù văn trên tầng dưới cùng, xen giữa các lối bậc, phù văn sáng theo độ nạp.
 */
export interface DaisSpec {
  tiers: number;
  tierHeight: number;
  tierWidth: number;
  stairWidth: number;
  /**
   * hướng có lối bậc (V-237): `dong` +x · `tay` −x · `nam` +z · `bac` −z; hướng không có thì lan can liền kín, chân đài gọn
   * — chừa lối đi vòng quanh đài. Mặc định đủ 4 hướng (như cũ). Phải có ít nhất một hướng.
   */
  stairs: DaisStair[];
  pillars: number;
  /** đá tầng + bậc, lan can (đá trắng), thân trụ */
  colors: { stone: string; rail: string; pillar: string };
}

/** Đặc tả cảnh. Trường của các phần cảnh (`lanternTrees`, `mushroomForest`, `farm`…) đến từ `parts/index.ts` (`PartSpecs`). */
export interface SceneSpec extends PartSpecs {
  /** tên nơi + các khu (màn tải; thẻ tên khu đã bỏ — R-HUD-3); khu khai báo trước thắng khi chồng nhau */
  /** `han`: chữ Hán tên nơi trên màn tải (R-MAN-2), rỗng = chỉ tên Việt */
  /** `loadName`: tên trên màn tải khi khác tên nơi (gian trong Nhà của ta: "Trong nhà" — V-68), rỗng = `name` */
  site: { name: string; han: string; areas: AreaSpec[]; loadName: string };
  /** trời: dải màu từ đỉnh xuống chân trời (điểm giữa ở 55%) */
  sky: { top: string; middle: string; horizon: string };
  fog: { color: string; near: number; far: number };
  light: {
    skyColor: string;
    groundColor: string;
    hemiIntensity: number;
    sunColor: string;
    sunIntensity: number;
    sunPosition: [number, number, number];
    /**
     * Độ phát sáng của đèn (đèn lồng, ô sáng đèn đá, đèn giấy) 0…1, nhân cả quầng giả `look.lanternGlow`: 0 = ban ngày,
     * đèn chỉ là vật, không quầng (V-20261114-27 — mặc định cho mọi cảnh) · 1 = đèn sáng hết cỡ (đêm, ngày đêm sau này).
     */
    lampGlow: number;
    /**
     * Đĩa sáng ấm trên sàn quanh đèn trong gian nhà vào được (V-307, `quangDen.ts` `addRoomPools`): màu, độ đậm 0…1 lúc
     * đèn sáng hẳn (0 = không đĩa sáng); `tint` / `tintOpacity` = màu nhuộm ấm vách + trần gian ban đêm (0 = không nhuộm).
     * Thiếu trong đặc tả = mặc định.
     */
    roomPool: { color: string; opacity: number; tint: string; tintOpacity: number };
  };
  /**
   * `pattern`: kiểu gạch lát (`PAVE_PATTERNS`); `vuong` lấy `color` làm màu viên gạch, bỏ qua `brickHue`.
   * `variation`: độ chênh sáng tối ngẫu nhiên giữa các viên (0 = đồng màu; 0,18 = cũ, lốm đốm). Viên sẫm / vết mòn nhạt theo.
   */
  ground: { size: number; color: string; brickHue: number; pattern: (typeof PAVE_PATTERNS)[number]; variation: number };
  /**
   * Địa hình cao thấp (`enabled: false` = mặt sân phẳng `ground` như cũ). Đất tự nhiên = nhiễu nhẹ + các đỉnh;
   * bục khu và lối lát đá được ép phẳng; ngoài bán kính `edge.radius` (tính từ `center`) đất đổ xuống vực.
   * Màu theo độ dốc từng tam giác: < `slopeDirt`° cỏ · < `slopeRock`° đất · còn lại đá (đá sáng khi cao hơn `highFrom`).
   */
  terrain: {
    enabled: boolean;
    center: XZ;
    /** cạnh vùng lưới (m) và cạnh một ô (m) */
    size: number;
    cell: number;
    plateaus: PlateauSpec[];
    peaks: PeakSpec[];
    /** cồn cát sống lưng sắc (không có = như cũ) */
    dunes: DuneSpec[];
    noise: { seed: number; amp: number; scale: number };
    /**
     * mép cao nguyên: `wobble` = độ lượn của mép (m) cho đỡ tròn đều. `islands` (V-128, Nhà của ta hai đảo): có phần tử thì
     * đất là **hợp** các đảo đó (thay vòng `radius` quanh `center`) — rỗng (mặc định) = một vòng như cũ.
     */
    edge: { radius: number; width: number; y: number; wobble: number; islands: IslandSpec[] };
    /** khoảng chuyển mặc định từ mép bục / lối lát ra đất tự nhiên (m) */
    blend: number;
    /** `rockJitter` 0…0,3 (V-66): mặt đá lệch sáng tối từng tam giác ±; 0 = một màu như cũ */
    colors: { grass: [string, string, string]; dirt: string; rock: string; highRock: string; highFrom: number; rockJitter: number };
    slopeDirt: number;
    slopeRock: number;
    /** bậc đá lên núi (Thiên Bậc…) */
    stairs: StairSpec[];
    /**
     * cỏ búi trên đất cỏ (dốc < 25°, ngoài bục lát / lối / bậc): `density` búi trên 100 m², 0 = tắt; 2 màu xen kẽ.
     * `clump` 0…1 (V-66): gom thành cụm theo nhiễu — 0 = rải đều như cũ, 0,5 = khoảng một nửa đất có cỏ, chỗ có thì dày.
     */
    grass: { density: number; colors: [string, string]; clump: number };
    /** đá rải: `density` tảng trên 1000 m², 0 = tắt; nhiều hơn trên sườn dốc; `clump` như cỏ (0 = đều, như cũ) */
    rocks: { density: number; color: string; clump: number };
    /** thác nước (Hậu Sơn…) */
    waterfalls: WaterfallSpec[];
    /** suối chảy theo mặt đất */
    streams: StreamSpec[];
    /** chất nền riêng từng khu (gạch đỏ, đá cũ…) lát đè lên sân lát của bục — xem `FloorSpec`; rỗng = như cũ */
    floors: FloorSpec[];
  };
  /** núi xa nhiều lớp quanh tâm địa hình, chân ở `base`; rỗng = không có */
  farMountains: { layers: MountainLayer[]; base: number };
  /** biển mây phẳng dưới mép cao nguyên; `radius` 0 = tắt */
  cloudSea: { radius: number; y: number; color: string };
  /** cảnh trong nhà: `backdrop` (màu) = nền màn một màu trơn — không trời, không mặt đất ngoài phòng; null = như cảnh ngoài trời */
  interior: { backdrop: string | null };
  /** tường bao: nằm ở ±half; `gates` = khe chừa lối đi; `enabled: false` = không có tường bao (cảnh vùng) */
  walls: {
    enabled: boolean;
    half: number;
    height: number;
    /** dày (m) — tường bao và mặc định cho đoạn tường thêm */
    thickness: number;
    color: string;
    brickHue: number;
    capColor: string;
    gates: WallGate[];
    /** `gach` = vân gạch (cũ) · `voi` = tường vôi trơn, chân đá, mái ngói, khe cổng thành cổng trăng */
    style: (typeof WALL_STYLES)[number];
    /** tường vôi: cửa sổ hoa cách nhau bao nhiêu mét (0 = không có) */
    windows: number;
    /** tường gạch: độ bão hoà màu gạch (%) — 40 như cũ; thấp = gạch xám (Trường Thành) */
    brickSat: number;
  };
  wallSegments: WallSegment[];
  paths: PathSpec[];
  /** màu chung (từng nhà chỉ đổi màu mái); `water` mặt ao, `stone` bờ đá / chân cổng / đài, `path` lối lát,
   *  `bronze` lò đan / chóp tháp, `herb` cây thuốc, `smoke` khói lò */
  buildingStyle: {
    base: string;
    floor: string;
    wall: string;
    pillar: string;
    ridge: string;
    eave: string;
    lantern: string;
    stone: string;
    water: string;
    path: string;
    /** mặt lối lát: `phien` phiến đá màu `path` (cảnh gốc) · `san` cùng gạch với sân lát (`ground`), mạch gạch liền */
    pathLook: 'phien' | 'san';
    /**
     * Bó vỉa đá (V-44): gờ thấp `width` × `height` (m) màu `color` dọc hai mép mỗi lối lát (`paths`, trừ `edge: false`) và
     * quanh bục lát có `edge: true`. Tự chừa chỗ lối khác cắt vào, chỗ lối chạy trên sân lát cùng gạch (không thấy ranh).
     * `width` 0 = không có (như cũ). Không va chạm.
     */
    pathEdge: { width: number; height: number; color: string };
    bronze: string;
    herb: string;
    smoke: string;
    /** xà lam, vàng kim (biển, chấm xà), gỗ sẫm (khung, chân cửa) */
    beamBlue: string;
    gold: string;
    timber: string;
    /** vải / giấy dầu: ô sạp chợ (2026-11-13.13) */
    cloth: string;
    /**
     * Biển tên công trình = hoành phi sơn son tai mây (thiết kế 2026-11-22.3, `kien_truc/hoanh_phi.ts`): `size` nhân bề ngang
     * biển cũ (2,8 m × hệ số cỡ chỗ đặt — đã gần bề ngang cửa chính), cao = `aspect` × rộng, dày `depth` (m), chữ màu `ink`.
     */
    plaque: { size: number; aspect: number; depth: number; ink: string };
    /** hệ số chiều cao kiến trúc (nền, cột, tường thân, cửa, mái, tầng tháp, cổng sơn môn), 0,5–3; 1 = cỡ gốc.
     *  Thứ cỡ người (bậc, lan can, biển, đèn lồng, đồ đạc) giữ nguyên. */
    heightScale: number;
    /**
     * Ao cảnh sát mặt sân (V-298, `aoBo.ts`): màu đỉnh đá mài / thân bờ (thiếu = `stone` pha sáng / tối), lá súng, búp sen,
     * cỏ lau (gốc, ngọn). Thiếu cả mục = `DEFAULT_POND_LOOK`.
     */
    pond?: Partial<PondLook>;
  };
  buildings: BuildingSpec[];
  gates: GateSpec[];
  water: WaterSpec[];
  /** cầu đi qua nước / vực (cảnh vùng) */
  bridges: BridgeSpec[];
  /** đàn hạc bay, thuyền trôi — chỉ để nhìn */
  flocks: FlockSpec[];
  boats: BoatSpec[];
  /** mương khúc thuỷ — V-360: không còn dựng (vùng Rừng trúc đã bỏ); trường giữ vì đặc tả còn ghi `[]`, bỏ hẳn khi dọn đặc tả */
  channels: ChannelSpec[];
  /** hiên lang bồng — V-360: không còn dựng (Giang Nam đã bỏ); trường giữ vì đặc tả còn ghi `[]` */
  galleries: GallerySpec[];
  /** thành ảo trên biển mây (Bồng Lai) */
  mirages: MirageSpec[];
  /** đoạn tường đi được — V-360: không còn dựng (Trường Thành đã bỏ); trường giữ vì đặc tả còn ghi `[]` */
  ramparts: RampartSpec[];
  /** đoàn lạc đà (Con đường tơ lụa) */
  caravans: CaravanSpec[];
  props: PropSpec[];
  trees: {
    trunk: string;
    leaves: [string, string, string];
    /** thân và lá trúc */
    bamboo: [string, string];
    /** trúc mao (Rừng trúc): thân xanh, thân già vàng, lá */
    mao: [string, string, string];
    /** liễu: tán, dải rủ */
    willow: [string, string];
    /** mai: cành, hoa đậm, hoa nhạt */
    plum: [string, string, string];
    /** đào tiên (Bồng Lai, `dao`): thân, hoa, quả */
    peach: [string, string, string];
    /** bụi lá thu (`bui`, Trường Thành): hai màu lá xen */
    autumn: [string, string];
    /**
     * Hoa đào sân nhà (`hoa-dao`, V-187 — ảnh concept `design/concept/gia-vien-moi/san-nha.png`): thân cổ thụ cong nhiều cành,
     * tán hoa hồng nhiều cụm (`flower`: đáy → giữa → mép sáng), vài nụ đậm (`bud`); cánh rơi lả tả (`petal` hai sắc), cánh
     * đọng trên cỏ dưới gốc, ánh hồng mờ dưới tán (`glow`) — `hoaDao.ts`. Tán lay bằng gió chung của `softMaterial`.
     * `petals`: cánh đang rơi / cây (≤ 60; mức Thấp thưa một nửa, không lấp lánh) · `ground`: cánh đọng / cây (≤ 80) ·
     * `fadeDist`: camera xa cây hơn số này (m) thì tắt cánh rơi + lấp lánh · `drift`: gió đẩy cánh [x, z] (m/s).
     */
    blossom: {
      trunk: string;
      flower: [string, string, string];
      bud: string;
      petal: [string, string];
      glow: string;
      petals: number;
      ground: number;
      fadeDist: number;
      drift: XZ;
    };
    /** lan (bồn hoa 蘭): lá, hoa */
    orchid: [string, string];
    /** cúc (bồn hoa 菊): lá, hoa */
    mum: [string, string];
    /** cây lẻ, có va chạm */
    yard: TreePlace[];
    groves: GroveSpec[];
    /** vòng cây ngoài tường, chỉ trang trí */
    ring: { count: number; radius: number; spread: number; scaleMin: number; scaleMax: number };
    /** hạt giống ngẫu nhiên: cùng số → cây giống hệt nhau trên Canvas 3D và trong app */
    seed: number;
    /**
     * Dáng cây: `cau` = mỗi đám lá một khối cầu / khối 20 mặt (cũ) · `chum` = "tán chùm nổi" nhiều múi, thân + tán một hình,
     * LOD 2 bậc (V-58, V-60 — hồ sơ `docs/tham_khao/thuc-vat-dep-nhe.md`): tùng, bụi, cây tán, mai, đào, liễu (gió trong
     * shader), trúc (ngọn dải lá); cảnh mềm thêm hoa chén nghiêng + gốc cỏ theo màu đất (`coHoa.ts`); vườn rau dựng cây bằng
     * code thay mẫu Kenney (`cayTrongHinh.ts`). Dùng được cả cảnh cũ lẫn mềm. Trúc mao (`truc-mao`) không đổi.
     */
    crown: 'cau' | 'chum';
    /** tán `chum`: cây cách nhân vật quá bao nhiêu m (hoặc camera cao hơn nhân vật quá số này — nhìn từ trên) thì dùng bậc xa */
    lodDistance: number;
    /**
     * Bồn cây 樹池 (R-VA-6) quanh gốc cây `planter: true` trên sân lát: bồn đá bát giác thấp, mặt đất trong bồn.
     * `size`: bán kính bồn = `size` × cạnh thân va chạm của cây; `height`: cao thành bồn (m).
     */
    planter: { stone: string; soil: string; size: number; height: number };
  };
  /** `enabled: false` = không có giếng (cảnh vùng) */
  well: { enabled: boolean; x: number; z: number; stone: string; water: string };
  /**
   * Bài học của vùng (R-HANH-3): `radicals` = vùng có thầy dạy **bài từ vựng** (Trúc Lâm — V-80; tên khoá cũ giữ vì đặc tả
   * `design/scene/*.json` chưa đổi — đổi tên / thêm `topics` khi thế giới mới chốt, /canh). Bài học là lớp riêng của
   * người học — cảnh không đặt vật học theo tiến độ (R-VUNG-1). Mặc định tắt.
   */
  lessons: { radicals: boolean };
  /** vòng trận truyền tống (R-HANH-2): chỉ tông môn (Truyền Tống Đài) bật; vùng (V-65) + nhà (V-47) tắt; `player.start` ngoài vòng */
  teleport: TeleportSpec;
  /** sân đá trống chỗ vòng trận cũ ở vùng (V-65) — bãi hạc đáp; tắt = không có */
  stoneYard: StoneYardSpec;
  /**
   * Ranh đi được của vùng (V-66): nhân vật không ra ngoài hình chữ nhật `from`–`to` — vật cản vô hình dày 2 m ngay ngoài
   * mỗi cạnh, đặt ở chân dải mép (tường trúc, đồi, sông) để mép trông là thế đất thật. Cổng đi bộ phải nằm trong.
   * `enabled: false` = không có (như cũ).
   */
  bounds: { enabled: boolean; from: XZ; to: XZ };
  /** đảo đá lơ lửng (chỉ ngắm) + mây trôi quanh tâm cảnh ở độ cao `height` */
  floating: {
    islands: { x: number; y: number; z: number; scale: number }[];
    clouds: { count: number; height: number; radius: number; speed: number; color: string };
  };
  /**
   * `start`: chỗ xuất phát (mở app / tải lại). `arriveAtStart`: true = về cảnh này bằng vòng trận (`?tu=`) cũng đứng ở
   * `start`, nhìn hướng mặc định, thay vì cạnh vòng trận (Học Viện Vũ Môn: luôn bắt đầu ở cổng trấn — V-39). Mặc định
   * false = như cũ (đứng phía tây vòng, R-HANH-2).
   */
  player: { start: XZ; arriveAtStart: boolean };
  /** hạc truyền tống khi tới cảnh này bằng vòng trận (R-HANH-5) — `scene/hac.ts`, `scene/hacDuong.ts` */
  crane: CraneSpec;
  /** nhân vật không điều khiển (R-NPC-1) */
  npcs: NpcSpec[];
  /** bàn chơi khu giao lưu (R-GIAO-1) */
  gameTables: GameTableSpec[];
  /** vùng đặt đồ trang trí tự do (R-NHA-2, R-NHA-7); `null` = cảnh không trang trí được */
  decorArea: DecorAreaSpec | null;
  /** cổng đi bộ sang cảnh khác (R-HANH-4); rỗng = chỉ đi bằng vòng trận */
  portals: PortalSpec[];
  /** bán kính chung vòng sáng cổng sang cảnh (`PORTAL_RING`, V-208) — mọi cảnh như nhau, `scene:check` báo nếu lệch */
  portalRing: number;
  /** kiểu nhìn: `cu` (mặc định, như trước) · `mem` hoạt hình mềm màu ấm — `scene/look.ts` */
  look: LookSpec;
  /** ngày đêm theo giờ Việt Nam (`enabled: false` = luôn ban ngày như cũ) — `scene/ngayDem.ts`, R-NGAY-1…4 */
  dayNight: DayNightSpec;
  /** hình con giáp lơ lửng trên đỉnh nhật quỹ (`nhat-quy`, R-HUD-6, V-256) — `scene/conGiap.ts`, `scene/props.ts` */
  sundialZodiac: SundialZodiacSpec;
  /** dây đèn lồng giăng trên sân (vd. khu giao lưu) — chỉ ngắm, cột hai đầu có va chạm */
  lanternStrings: LanternString[];
  /** dây đèn lồng: `height` đỉnh cột / chỗ buộc dây, `sag` độ võng giữa dây, `spacing` khoảng hai đèn (m);
   *  màu dây, thân đèn, chóp + tua (`trim`), cột gỗ */
  lanternStyle: {
    height: number;
    sag: number;
    spacing: number;
    rope: string;
    lantern: string;
    trim: string;
    pole: string;
    /** vật treo dọc dây: `den` = đèn lồng (như cũ) · `tua` = dải tua rua dài `drop` m, cứ `lanternEvery` dải xen 1 đèn (0 = không đèn) */
    hang: (typeof HANG_KINDS)[number];
    drop: number;
    lanternEvery: number;
  };
  /** lan can gỗ thấp quây sân (thẳng trục như `wallSegments`), có va chạm — kiểu dáng ở `fenceStyle` */
  fences: FenceSpec[];
  /** đài đá thấp đi được (V-66 B3) — rỗng = không có (như cũ) */
  terraces: TerraceSpec[];
  /** hốc núi có vách + mái đá (V-244) — rỗng = không có (như cũ) */
  alcoves: AlcoveSpec[];
  /** khe lan can bục (V-245) — rỗng = lan can chỉ chừa bậc đá (như cũ) */
  railGaps: RailGapSpec[];
  /** chỗ ngồi ngoài trời (đệm cỏ / đá — V-66 B3) — rỗng = không có (như cũ) */
  seats: OutdoorSeatSpec[];
  /** lan can: cao, khoảng hai trụ (m), màu thân (sơn son), màu chóp trụ. `kind`: `go` lan can gỗ sơn (mặc định, như cũ) ·
   *  `da` lan can đá (V-42): trụ vuông đầu sen, tay vịn + tấm chắn đá giữa hai trụ — `color` thân đá, `cap` đầu sen / tay vịn ·
   *  `truc` rào trúc (Trúc Lư — V-66 B3): cọc trúc + hai thanh ngang buộc dây — `color` thân trúc, `cap` dây buộc / đầu cọc */
  fenceStyle: { kind: (typeof FENCE_KINDS)[number]; height: number; postEvery: number; color: string; cap: string };
  /** luống chè (Đồi Chè, V-46) — rỗng = không có (như cũ); kiểu + bướm + sương ở `teaStyle` */
  teaRows: TeaRowSpec[];
  teaStyle: TeaStyle;
  /** vườn rau (Nhà của ta, R-VUON-1) — tắt = không có (như cũ) */
  garden: GardenSpec;
  /** trò nhỏ Trúc Lâm (Lưu Thương, hái măng, đàn cầm — V-66 B4) — rỗng = không có (như cũ) */
  miniGames: MiniGameSpec[];
  /** chỗ vào trò từ vựng 2D (R-TRO-1, V-262) — rỗng = không có (như cũ) */
  troTuVung: TroTuVungSpec[];
  /** `seated`: khi ngồi vào án thư / bàn trà (R-NGOI-1) — camera lùi ra, chúc xuống thấy cả bàn ·
   *  `study`: khi Ngồi ôn (R-DIEU-7) — lùi ra, nâng cao, lệch `side` rad ra sau vai phải để thấy cuộn sách trên tay */
  camera: {
    fov: number;
    minDist: number;
    maxDist: number;
    near: CameraView;
    far: CameraView;
    seated: CameraView;
    study: CameraView & { side: number };
    /** Lúc ngồi (cũ): nhìn từ mắt — còn dùng thời gian trượt `blend`, fov; góc nhìn nay là `seatView` (V-181) */
    firstPerson: FirstPersonSpec;
    /** Lúc ngồi: góc toàn cảnh nghiêng (R-DIEU-7, V-181) */
    seatView: SeatViewSpec;
    /** khung phòng — camera nhà búp bê (gian trong, V-71); tắt = camera sau lưng như cũ */
    frame: CameraFrameSpec;
    /** camera bao quát khi Trang trí / Kho nông trại (V-182) */
    overview: CameraOverviewSpec;
    /** vật cản giữa camera thường và nhân vật: vật đặc → kéo gần, cây → mờ (R-DIEU-4, V-203) */
    occlusion: CameraOcclusionSpec;
    /** nghe giảng ở Học Đường (R-LOP-8/9, V-243): bảng đen + camera cố định nhìn bảng */
    lecture: LectureSpec;
  };
}

/**
 * Buổi giảng ở Học Đường (`hoc-duong`, R-LOP-8/9 — thiết kế 2026-11-22.25): bảng đen chữ động + camera ngồi án nhìn bảng.
 * Số đo theo mét (không nhân `heightScale` — người dùng duyệt bảng 4,6 × 3,1 m).
 */
export interface LectureSpec {
  /** bảng đen: rộng, cao (m), mép dưới cao hơn mặt bục `bottom` m */
  board: { w: number; h: number; bottom: number };
  /** mắt camera so với chỗ ngồi án (m, hệ nhà: +x phải, +y lên, +z ra cửa) */
  eye: [number, number, number];
  /** màn dọc: bảng chiếm `fit` bề ngang, tâm bảng ở `centerY` (−1 đáy … 1 đỉnh màn) */
  portrait: { fit: number; centerY: number };
  /** màn ngang / máy tính: bảng chiếm `fit` chiều cao, tâm bảng ở `centerY` */
  landscape: { fit: number; centerY: number };
}

/**
 * Hình con giáp trên đỉnh nhật quỹ (R-HUD-6, thiết kế 2026-11-23.1): sprite quay về camera, hoà trộn cộng. Số đo theo mét
 * trong hệ của nhật quỹ (trước `scale` của prop — đĩa ở 1,75, đầu kim ≈ 2,2).
 */
export interface SundialZodiacSpec {
  /** `false` = nhật quỹ không có hình con giáp */
  enabled: boolean;
  /** tâm hình cao hơn gốc nhật quỹ (m) */
  height: number;
  /** cạnh hình vuông (m) */
  size: number;
  /** biên độ nhấp nhô lên xuống (m) · chu kỳ một nhịp (giây, ≤ 0 = đứng yên) */
  bob: number;
  bobPeriod: number;
  /** độ sáng 0…1 (nhân alpha của ảnh) */
  opacity: number;
  /** cỡ ảnh nạp (px, cỡ có trong `hinh.json` nhóm `con-giap`) */
  imageSize: number;
  /** quầng tròn sẫm mờ sau hình, chỉ ban ngày (nét sáng nổi trên trời / núi sáng; đêm mờ dần rồi ẩn): đường kính (m),
   *  độ đậm ở tâm 0…1 (0 = không quầng), màu — sinh bằng canvas, không ảnh */
  haloSize: number;
  haloOpacity: number;
  haloColor: string;
}

export const DEFAULT_SUNDIAL_ZODIAC: SundialZodiacSpec = { enabled: true, height: 2.7, size: 1.1, bob: 0.08, bobPeriod: 3.2, opacity: 1, imageSize: 256, haloSize: 1.7, haloOpacity: 0.5, haloColor: '#24160c' };

export const DEFAULT_SCENE: SceneSpec = {
  ...PART_DEFAULTS, // phần cảnh (`parts/`): tắt / rỗng — cảnh cũ không đổi
  // chưa đặt khu nào
  site: { name: 'Học xá · Sân chính', han: '', areas: [], loadName: '' },
  sky: { top: '#0f1730', middle: '#33476e', horizon: '#8a7a86' },
  fog: { color: '#2c3a58', near: 28, far: 70 },
  light: {
    skyColor: '#bcc8ff',
    groundColor: '#4a3326',
    hemiIntensity: 0.75,
    sunColor: '#ffd8a8',
    sunIntensity: 0.85,
    sunPosition: [-12, 20, 8],
    lampGlow: 0,
    roomPool: { color: '#ff9e48', opacity: 0.6, tint: '#ff9a45', tintOpacity: 1 },
  },
  ground: { size: 90, color: '#5b3f37', brickHue: 10, pattern: 'gach', variation: 0.18 },
  // tắt: cảnh gốc phẳng. Giá trị dưới là gợi ý cho hướng "cao nguyên giữa biển mây" (docs/tham_khao/dia-hinh-tong-mon.md)
  terrain: {
    enabled: false,
    center: [0, 0],
    size: 300,
    cell: 2.5,
    plateaus: [],
    peaks: [],
    dunes: [],
    noise: { seed: 3, amp: 1.2, scale: 30 },
    edge: { radius: 110, width: 18, y: -30, wobble: 8, islands: [] },
    blend: 6,
    colors: { grass: ['#7d9a5a', '#8aa864', '#6f8c50'], dirt: '#9c8466', rock: '#8d8a84', highRock: '#b9b6ae', highFrom: 20, rockJitter: 0 },
    slopeDirt: 20,
    slopeRock: 35,
    stairs: [],
    grass: { density: 0, colors: ['#6f8c50', '#93ad66'], clump: 0 },
    rocks: { density: 0, color: '#8d8a84', clump: 0 },
    waterfalls: [],
    streams: [],
    floors: [], // không có = sân lát một kiểu `ground` như cũ
  },
  farMountains: { layers: [], base: -40 },
  cloudSea: { radius: 0, y: -10, color: '#f4f1ea' },
  interior: { backdrop: null },
  walls: { enabled: true, half: 21, height: 2.6, thickness: 1, color: '#4a2b24', brickHue: 8, capColor: '#6e2f26', gates: [], style: 'gach', windows: 0, brickSat: 40 },
  wallSegments: [],
  paths: [],
  buildingStyle: {
    base: '#77706a',
    floor: '#8a5a3c',
    wall: '#e9dcc0',
    pillar: '#3a2418',
    ridge: '#4a2a20',
    eave: '#3a2418',
    lantern: '#ff6a3d',
    stone: '#8d877f',
    water: '#2b4a6a',
    path: '#7d726a',
    pathLook: 'phien',
    pathEdge: { width: 0, height: 0.08, color: '#c9c3b6' },
    bronze: '#8a6a3a',
    herb: '#5f9a48',
    smoke: '#d8d4cc',
    beamBlue: '#3f5fa0',
    gold: '#d4a64a',
    timber: '#3a2418',
    cloth: '#c9803a',
    plaque: { size: 1, aspect: 0.4, depth: 0.06, ink: '#4a2416' },
    heightScale: 1,
  },
  buildings: [
    {
      id: 'giang-duong',
      x: 0,
      z: -11,
      w: 13,
      d: 7,
      title: 'Lớp HSK 3',
      notice: ['Buổi tối', 'chữ 快'],
      roofColor: '#8a3b2c',
      zone: { id: 'lop-hsk3', front: 4.6, r: 2.6 },
    },
    {
      id: 'thu-vien',
      x: -12.5,
      z: 4,
      w: 7,
      d: 6,
      rotY: 90,
      title: 'Thư viện',
      roofColor: '#5f3a2a',
      zone: { id: 'thu-vien', front: 3.9, r: 2.4 },
    },
  ],
  gates: [],
  water: [],
  bridges: [],
  flocks: [],
  boats: [],
  channels: [],
  galleries: [],
  mirages: [],
  ramparts: [],
  caravans: [],
  props: [],
  trees: {
    trunk: '#4a3222',
    leaves: ['#2f4a2c', '#37552f', '#26402a'],
    bamboo: ['#7d9a4a', '#4f7a35'],
    mao: ['#6f8f3c', '#a99f5a', '#4f7a35'],
    willow: ['#8fb35e', '#a6c470'],
    plum: ['#3a2418', '#e88aa4', '#f2b8c6'],
    peach: ['#4a3428', '#f2b8c6', '#f49a7a'],
    autumn: ['#b8462a', '#d8a03a'],
    blossom: {
      trunk: '#523427',
      flower: ['#d9728f', '#f3a6bd', '#ffe6ee'],
      bud: '#d0507a',
      petal: ['#f28fae', '#f9c3d3'],
      glow: '#f7b8ca',
      petals: 44,
      ground: 28,
      fadeDist: 32,
      drift: [0.22, 0.06],
    },
    orchid: ['#3f6a34', '#efe6c4'],
    mum: ['#4f7a35', '#e8b23a'],
    yard: [
      { x: 14, z: -14, scale: 1.2 },
      { x: 15, z: 12, scale: 1.1 },
      { x: -15, z: 15, scale: 1.3 },
      { x: 8, z: 8, scale: 0.9 },
      { x: -6, z: 12, scale: 1 },
    ],
    groves: [],
    ring: { count: 26, radius: 25, spread: 6, scaleMin: 1.6, scaleMax: 2.4 },
    seed: 7,
    crown: 'cau',
    lodDistance: 35,
    planter: { stone: '#c9c3b6', soil: '#6b5440', size: 1.8, height: 0.3 },
  },
  well: { enabled: true, x: 6, z: 2, stone: '#6c6660', water: '#2b4a6a' },
  lessons: { radicals: false },
  // tắt: đặc tả tông môn / vùng bật (mục 2026-11-13.6, đổi kiểu một vòng 2026-11-13); giá trị dưới = Truyền Tống Đài khu 3
  teleport: {
    enabled: false,
    center: [44, 0],
    radius: 13,
    ringRadius: 4,
    colors: { floor: '#b9b4a8', rim: '#8d877f', dim: '#7f8a84', lit: '#4fd1a5', spark: '#f2c45a' },
    text: '',
    // 0 tầng = sân / bệ phẳng (cảnh cũ không đổi)
    dais: {
      tiers: 0,
      tierHeight: 0.5,
      tierWidth: 1.4,
      stairWidth: 2.4,
      stairs: ['dong', 'tay', 'nam', 'bac'],
      pillars: 4,
      colors: { stone: '#c9c3b6', rail: '#ece8de', pillar: '#8d877f' },
    },
    arrive: 'tay', // như cũ: phía tây vòng
  },
  // tắt: cảnh cũ không đổi; vùng bật ở tâm vòng trận cũ (V-65) — màu đá xám đậm hơn sân trấn (vẽ ngoài khối mềm nên trông sáng hơn)
  stoneYard: { enabled: false, center: [0, 0], radius: 4.7, colors: { floor: '#9a9488', rim: '#6f6a62' } },
  bounds: { enabled: false, from: [0, 0], to: [0, 0] },
  floating: {
    islands: [],
    clouds: { count: 0, height: 26, radius: 60, speed: 0.6, color: '#d9dce8' },
  },
  player: { start: [0, 6], arriveAtStart: false },
  crane: { padOffset: 2.5, scale: 1.25, body: '#f6f4ee', tip: '#25242b', crest: '#c8343a', beak: '#c2b17c', leg: '#3b3a3a' },
  npcs: [], // cảnh mặc định chưa có NPC
  gameTables: [],
  decorArea: null, // cảnh cũ không trang trí được
  portals: [], // cảnh cũ không có cổng đi bộ
  portalRing: PORTAL_RING,
  look: DEFAULT_LOOK, // kiểu cũ — cảnh không đổi
  dayNight: DEFAULT_DAY_NIGHT, // tắt — cảnh luôn ban ngày như cũ
  sundialZodiac: DEFAULT_SUNDIAL_ZODIAC, // chỉ hiện ở cảnh có nhật quỹ
  lanternStrings: [],
  lanternStyle: {
    height: 4.6,
    sag: 0.8,
    spacing: 1.5,
    rope: '#9e2a20',
    lantern: '#d8382a',
    trim: '#e0ae4c',
    pole: '#5a3a28',
    hang: 'den',
    drop: 1.4,
    lanternEvery: 0,
  },
  fences: [],
  terraces: [], // cảnh cũ không có đài đá
  alcoves: [], // cảnh cũ không có hốc núi (V-244)
  railGaps: [], // lan can bục chỉ chừa bậc đá như cũ (V-245)
  seats: [], // cảnh cũ không có chỗ ngồi ngoài trời
  miniGames: [], // cảnh cũ không có trò nhỏ (V-66 B4)
  troTuVung: [], // cảnh cũ không có chỗ vào trò từ vựng (V-262)
  fenceStyle: { kind: 'go', height: 1.0, postEvery: 1.6, color: '#9e2a20', cap: '#e0ae4c' },
  teaRows: [], // cảnh cũ không có luống chè
  garden: {
    enabled: false, // cảnh cũ không có vườn rau
    plots: [],
    size: 1.6,
    height: 0.2,
    fence: { from: [0, 0], to: [0, 0], gate: 0, gateWidth: 1.6, height: 0.6 },
    layout: 'rao', // cảnh cũ: vườn có rào (V-68)
    border: [],
    reach: 25,
    leave: 3,
    colors: { soil: '#8a6648', furrow: '#6a4c36', wild: '#8c8a52', stake: '#6b4a30', fence: '#c2a86a', ground: '#b48d68', stone: '#c4b8a4' },
    cropScale: 1.6,
    fx: {
      dry: '#cbb08a',
      wet: '#5a3f2c',
      bug: '#7cc04a',
      weed: '#4a7a26',
      seed: '#f1cf5a',
      water: '#8fd0ff',
      dust: '#b8946a',
      fert: '#6b4a2e',
      sparkle: '#b8ff8a',
      gold: '#ffe27a',
      size: 0.12,
      pool: 160,
    },
  },
  teaStyle: {
    width: 0.85,
    height: 1.05,
    colors: ['#3e6a2e', '#5d8a3a', '#8bbf4a'],
    segment: 6.5,
    wind: 0.4,
    butterflies: 24,
    butterflyColors: ['#fff6e5', '#f6cf5e', '#f4a7b9'],
    mist: { from: 5, to: 9, opacity: 0.5, color: '#f4f1ea' },
    bush: { spacing: 1.35, length: 1.5, shoots: 0.4, shoot: '#d2e65a', bow: 0.1 },
  },
  camera: {
    fov: 55,
    minDist: 5,
    maxDist: 22,
    near: { dist: 9, pitch: 0.42 },
    far: { dist: 17, pitch: 0.75 },
    seated: { dist: 5.5, pitch: 0.44 },
    study: { dist: 5.5, pitch: 0.7, side: 0.8 },
    firstPerson: {
      eyeY: 1.35,
      eyeFwd: 0.08,
      pitch: { study: -35, seat: -25, game: -70 },
      yawLimit: 60,
      pitchUp: 20,
      pitchDown: 70,
      minHFov: 40,
      blend: 0.4,
      returnDelay: 1,
      returnTime: 0.6,
      // màu áo đệ tử chibi DE_TU (player/chibiCharacter.ts)
      sleeve: '#bfcfe0',
      cuff: '#4d6db2',
      skin: '#f6d3bd',
    },
    // ngồi: lùi xa chếch 3/4 trước phải, nhìn xuống (V-181, ảnh toan-canh.png); bàn chơi gần hơn để đi quân
    seatView: { dist: 6.5, side: 0, pitch: 24, lookY: 1.1, game: { dist: 3.2, side: 20, pitch: 64 }, yawLimit: 90, pitchMin: 12, pitchMax: 60 },
    // tắt: camera sau lưng như cũ (gian trong bật — V-71)
    frame: { enabled: false, center: [0, 0], half: [7, 5], height: 0, yaw: 0, yawLimit: 35, pitchMin: 0.75, pitchMax: 1.15, follow: 0.2, lookY: 1, lock: false },
    // bật: chỉ dùng khi cảnh có vùng đặt / nông trại; cảnh khác không đổi (V-182)
    overview: { enabled: true, center: [0, 0], half: [0, 0], height: 1.5, autoYaw: true, yaw: 0, pitch: 0.92, yawLimit: 25, pitchMin: 0.75, pitchMax: 1.25, zoomIn: 0.6, zoomOut: 1.3, maxDist: 60, margin: 0.96, wideSlack: 1.5, hideTrees: true, hideMargin: 8 },
    // vật đặc chắn: kéo gần (lề 0,4 m, gần nhất 1,2 m — như R-DIEU-4 cũ), nâng tới 50°; cây chắn: mờ còn 0,3 (V-203)
    occlusion: { margin: 0.4, minDist: 1.2, liftPitch: 50, inRate: 30, outRate: 2.5, fadeOpacity: 0.3, fadeRate: 8, fadePad: 0.3 },
    // buổi giảng (V-243): bảng 4,6 × 3,1 m (người dùng duyệt); camera sau – trên đầu chỗ ngồi, khung theo BuoiGiang-*
    lecture: { board: { w: 4.6, h: 3.1, bottom: 0.9 }, eye: [-2.2, 2.0, 2.4], portrait: { fit: 0.95, centerY: 0.45 }, landscape: { fit: 0.76, centerY: 0.12 } },
  },
};

/* ---------------- suy ra từ đặc tả ---------------- */

/** Vị trí một vùng sự kiện, tính từ nhà nó neo vào. Trùng hình với `zones/ZoneAnchor`. */
export interface ZoneAnchor {
  id: string;
  x: number;
  z: number;
  r: number;
}

const round6 = (v: number): number => Math.round(v * 1e6) / 1e6;

/** Điểm (dx, dz) trong hệ của vật, quay `rotDeg` độ quanh trục đứng (như three: +z của vật → +x khi quay 90). */
export function rotateXZ(dx: number, dz: number, rotDeg: number): XZ {
  const a = (rotDeg * Math.PI) / 180;
  const s = Math.sin(a);
  const c = Math.cos(a);
  return [round6(dx * c + dz * s), round6(-dx * s + dz * c)];
}

/* ---------------- nhà vào được (nội thất) ---------------- */

/** Kiểu nội thất: lớp học (bảng đen, bục, thầy, án thư) · thư viện (kệ sách, án đọc). Nội dung bài quyết kiểu. */
export const INTERIOR_KINDS = ['lop-hoc', 'thu-vien'] as const;
export type InteriorKind = (typeof INTERIOR_KINDS)[number];

/** Điểm học trong nhà (hệ toạ độ nhà, mặt trước +z) + bán kính — theo mặt bằng canvas `NoiThat-mat-bang`. */
export function interiorSpot(b: Pick<BuildingSpec, 'd'>, kind: InteriorKind): { dx: number; dz: number; r: number } {
  // lớp học: cách bảng đen (sát tường sau, mặt trong ở −(d − 0,8)/2) 2 m về phía cửa; thư viện: án đọc giữa phòng
  return kind === 'lop-hoc' ? { dx: 0, dz: round6(-(b.d - 0.8) / 2 + 1.9), r: 1.8 } : { dx: 0, dz: 0, r: 1.6 };
}

/**
 * Nhà nào thành nhà vào được: kiểu giảng đường (thân rỗng được) có `zone` mà nội dung bài cho một kiểu nội thất.
 * Trả về mã vùng → kiểu nội thất. Dùng chung cho dựng cảnh và `scene:check`.
 */
export function roomKinds(buildings: BuildingSpec[], interiors: Record<string, { kind: InteriorKind }>): Record<string, InteriorKind> {
  const out: Record<string, InteriorKind> = {};
  for (const b of buildings) {
    const use = b.zone ? interiors[b.zone.id] : undefined;
    if (use && (b.kind ?? 'giang-duong') === 'giang-duong' && b.zone) out[b.zone.id] = use.kind;
  }
  return out;
}

/**
 * Tâm vùng = tâm nhà + `front` theo hướng mặt trước (+z của nhà, quay `rotY`). Nhà có nội thất (`interiors[zone.id]`)
 * → vùng là điểm học trong nhà (R-VUNG-1), bỏ qua `front` / `r` của đặc tả.
 */
export function zoneAnchors(buildings: BuildingSpec[], interiors: Record<string, InteriorKind> = {}): ZoneAnchor[] {
  return buildings.flatMap((b) => {
    if (!b.zone) return [];
    const kind = interiors[b.zone.id];
    const spot = kind ? interiorSpot(b, kind) : { dx: 0, dz: b.zone.front, r: b.zone.r };
    const [dx, dz] = rotateXZ(spot.dx, spot.dz, b.rotY ?? 0);
    return [{ id: b.zone.id, x: round6(b.x + dx), z: round6(b.z + dz), r: spot.r }];
  });
}
