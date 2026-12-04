/**
 * Đặc tả Long Cung (V-110, vùng `bong-lai` — concept `design/concept/cung-ngoc-day-bien/`, phiếu
 * `docs/phieu_thiet_ke/2026-11-17-concept-cung-ngoc-day-bien.md`): Cung Vỏ Sò trên nền san hô, bãi cát trắng viền cuội,
 * hang đá, vỏ trai ngọc, cột san hô cửa lặn, san hô, rong, vệt nắng, bong bóng, đàn cá. Thuần dữ liệu (không three) —
 * `spec.ts` gộp vào `SceneSpec`, `vat_cung_ngoc.ts` dựng. Mặc định rỗng / tắt = cảnh cũ không đổi.
 */

import { checkSeaDecor, DEFAULT_SEA_DECOR, type SeaDecorSpec } from './trangTriBienSpec';
import { checkSeaTown, DEFAULT_SEA_TOWN, DEFAULT_SEA_TOWN_COLORS, type SeaTownColors, type SeaTownSpec } from './congTrinhBienSpec';

type XZ = [number, number];

/**
 * Cung Vỏ Sò: nền san hô tròn hai bậc tâm (x, z) bán kính `plinthR`, mặt trên cao `plinthH` (mỗi bậc nửa — R-VA-3, ≤ 0,6 m),
 * đi lên được từ mọi phía. Vỏ ốc xà cừ nằm nghiêng: thân tròn bán kính `shellR` tâm lệch `shellAt` (m, hệ của nền — trước
 * khi quay), chóp xoắn dài `spireLength` chĩa về +x (lên, ra sau một chút). Cửa vòm `doorW` × `doorH` nhìn +z, hai cột san hô
 * cao `columnH` hai bên, mái san hô trên lưng (chóp giữa cao `crownH`), đèn ngọc quanh cửa. Quay `rotY` độ.
 */
export interface SeaPalaceSpec {
  enabled: boolean;
  x: number;
  z: number;
  rotY: number;
  plinthR: number;
  plinthH: number;
  shellR: number;
  shellAt: XZ;
  spireLength: number;
  doorW: number;
  doorH: number;
  columnH: number;
  crownH: number;
}

/** Bãi cát trắng tròn (mặt cát nổi 6 cm), viền cuội ở mép ngoài (chỗ không nằm trong bãi khác). Không chặn. */
export interface SandPatchSpec {
  x: number;
  z: number;
  r: number;
}

/** Hang đá (hang cá): gò đá cục mịch bán kính `r`, miệng hang tối nhìn +z trước khi quay `rotY` độ. Chặn (vòng tròn). */
export interface SeaCaveSpec {
  x: number;
  z: number;
  r: number;
  rotY?: number;
}

/** Vỏ trai mở có viên ngọc, cỡ `s` (1 ≈ ∅ 1,6 m), miệng nhìn +z trước khi quay. Chặn (vòng tròn). */
export interface ClamSpec {
  x: number;
  z: number;
  rotY?: number;
  s?: number;
}

/** Cột đá san hô (cửa lặn): chân vuông, thân sáu cạnh cao `h`, đầu khối đá mài. Chặn (vòng tròn). */
export interface CoralPillarSpec {
  x: number;
  z: number;
  h: number;
}

/** Cụm rải ngẫu nhiên trong vòng tròn (san hô, rong) — chỉ ngắm, không chặn; tránh lối đi, nền cung, bãi hạc. */
export interface ScatterSpec {
  x: number;
  z: number;
  r: number;
  count: number;
  /** nhân chiều cao (rong cao đung đưa — V-278); thiếu = 1 */
  h?: number;
}

/** Vệt nắng xiên: dải sáng cộng màu từ trên xuống, chân ở (x, z), đầu trên nghiêng `tilt` độ về phía −x (nắng từ tây). */
export interface SunBeamSpec {
  x: number;
  z: number;
  /** rộng chân vệt (m) */
  w: number;
  tilt?: number;
}

/** Cột bong bóng bay lên từ (x, z), `count` bóng (động, một draw call chung). */
export interface BubbleSpec {
  x: number;
  z: number;
  count: number;
  /** toả ngang (m) */
  spread?: number;
}

/** Đàn cá nhỏ bơi vòng quanh (x, y, z) bán kính `r`, `speed` m/s (âm = ngược chiều kim). */
export interface FishSchoolSpec {
  x: number;
  y: number;
  z: number;
  r: number;
  count: number;
  speed: number;
}

/**
 * Một loài cá cảnh trong đàn (V-310): màu lưng (đậm) → bụng (nhạt), vảy gợi bằng sọc / mảng `stripe`, vây + đuôi `fin`, mắt
 * `eye` + chấm sáng `glint`. `pattern`: `koi` = mảng loang (cá chép đỏ – trắng), `soc` = sọc vảy ngang thân.
 */
export interface FishKindSpec {
  back: string;
  belly: string;
  stripe: string;
  fin: string;
  eye: string;
  glint: string;
  pattern: 'koi' | 'soc';
}

/** Loài sinh vật biển (V-311): thần tiên, hề, nóc, đuối, cá ngựa, rùa con, sứa — mỗi loài một dáng riêng. */
export type SeaCreatureKind = 'than-tien' | 'he' | 'noc' | 'duoi' | 'ca-ngua' | 'rua' | 'sua';
export const SEA_CREATURE_KINDS: SeaCreatureKind[] = ['than-tien', 'he', 'noc', 'duoi', 'ca-ngua', 'rua', 'sua'];

/**
 * Cách bơi (V-311): `lang-thang` lượn đường cong ngẫu nhiên trong bán kính `r` (có lúc dừng lơ lửng, ngoái nhìn) ·
 * `cap-doi` như lang thang nhưng từng đôi cạnh nhau · `quanh` quanh quẩn một tâm (san hô / đá), có lúc đổi chiều ·
 * `dung` đứng dập dềnh tại chỗ (cá ngựa) · `luon` lượn vòng rộng (đuối, sát nền) · `nhap-nho` nhấp nhô thẳng đứng (sứa).
 */
export type SeaCreatureAct = 'lang-thang' | 'cap-doi' | 'quanh' | 'dung' | 'luon' | 'nhap-nho';
export const SEA_CREATURE_ACTS: SeaCreatureAct[] = ['lang-thang', 'cap-doi', 'quanh', 'dung', 'luon', 'nhap-nho'];

/** Một nhóm sinh vật (V-311): tâm (x, z), độ cao `y` trên nền, vùng bơi bán kính `r`, `count` con (cặp đôi: số đôi), `speed` m/s. */
export interface SeaCreatureSpec {
  kind: SeaCreatureKind;
  act: SeaCreatureAct;
  x: number;
  y: number;
  z: number;
  r: number;
  count?: number;
  speed?: number;
  /** hướng mặt (độ) cho kiểu `dung`; bỏ trống = ngẫu nhiên */
  rotY?: number;
  /**
   * vùng sống (m, V-331): tâm lượn tự trôi tới đích ngẫu nhiên trong bán kính này quanh (x, z), tránh công trình / lối / mép map
   * (`vungBoi.ts`) — cá hề ra rồi về hải quỳ, cá ngựa thỉnh thoảng thả đuôi sang rong gần. Bỏ trống / 0 = neo tâm như cũ.
   */
  roam?: number;
}

/** Bảng màu từng loài (V-311) — thứ tự màu ghi ở `DEFAULT_SEA_FLOOR.creatureColors`. */
export type SeaCreatureColors = Record<SeaCreatureKind, string[]>;

/** Công trình (V-275 đợt 1): danh sách ở `congTrinhBienSpec.ts`; trang trí (V-278): `trangTriBienSpec.ts` — rỗng = như cũ. */
export interface SeaFloorSpec extends SeaTownSpec, SeaDecorSpec {
  palace: SeaPalaceSpec;
  sand: SandPatchSpec[];
  caves: SeaCaveSpec[];
  clams: ClamSpec[];
  pillars: CoralPillarSpec[];
  corals: ScatterSpec[];
  kelp: ScatterSpec[];
  beams: SunBeamSpec[];
  bubbles: BubbleSpec[];
  fish: FishSchoolSpec[];
  /** loài cá trộn trong mỗi đàn (V-310, tối đa 3 — một draw call cho cả đàn); rỗng = cá trơn màu `colors.fish` */
  fishKinds: FishKindSpec[];
  /** sinh vật biển khác dáng, bơi đủ kiểu (V-311); rỗng = không có (như cũ) */
  creatures: SeaCreatureSpec[];
  /** cụm hải quỳ (V-323 — nhà cá hề), rải như san hô, chỉ ngắm; rỗng = không có */
  anemones: ScatterSpec[];
  /** màu hải quỳ (V-323): mỗi cây chọn một bộ (xúc tu, ngọn xúc tu, chân) */
  anemoneColors: { body: string; tip: string; foot: string }[];
  /** màu từng loài sinh vật (V-311) */
  creatureColors: SeaCreatureColors;
  /** ẩn sinh vật / cá cách nhân vật xa hơn số này (m, V-311) — 0 = luôn hiện */
  creatureHideDist: number;
  /** độ đậm vệt nắng 0…1 (cộng màu `colors.beam` × số này — số nhỏ, vì cộng sau khi đổi sang sRGB) */
  beamOpacity: number;
  /** cuội viền hai mép lối đi (`paths`) */
  pathPebbles: boolean;
  /** viền cuội quanh bãi hạc (`stoneYard`) */
  yardPebbles: boolean;
  seed: number;
  /**
   * xà cừ (kem, hồng, tím), môi cửa, lòng cửa tối, nền san hô (thân, mặt), bậc cửa tím, cột cửa + mái san hô, rong, cát,
   * cuội (2), đá hang (2), lòng hang, vỏ trai (ngoài, trong), ngọc / đèn ngọc, san hô (3), vệt nắng, bong bóng, cá (2)
   */
  colors: {
    nacre: [string, string, string];
    lip: string;
    doorway: string;
    plinth: string;
    plinthTop: string;
    steps: string;
    coral: string;
    kelp: string;
    sand: string;
    pebble: [string, string];
    rock: [string, string];
    cave: string;
    clam: string;
    clamInner: string;
    pearl: string;
    corals: [string, string, string];
    beam: string;
    bubble: string;
    fish: [string, string];
  };
  /** màu công trình (V-275) */
  townColors: SeaTownColors;
  /** Long Cung theo giờ (V-319, R-NGAY-7) — chỉ dùng khi cảnh bật `dayNight` (không bật → cảnh như cũ) */
  night: SeaNightSpec;
}

/**
 * Đáy biển theo giờ (V-319): vệt nắng đổi màu (ngày `colors.beam` → hoàng hôn đỏ cam → đêm ánh trăng bạc mờ); đêm sinh vật
 * phát sáng — san hô ngọn cung + rong tự sáng (`emissive`, đổi theo giờ như đèn), đốm quầng nướng sẵn quanh san hô / rong /
 * ngọc (1 InstancedMesh cộng màu, 1 draw call), hạt phù du lấp lánh (1 `Points`). Ngày: quầng + phù du ẩn hẳn (0 draw call).
 */
export interface SeaNightSpec {
  /** màu vệt nắng lúc hoàng hôn / bình minh đậm nhất, lúc đêm (ánh trăng); độ đậm đêm = `beamOpacity` × `beamDemOpacity` */
  beamHoang: string;
  beamDem: string;
  beamDemOpacity: number;
  /** màu tự sáng lúc đêm hẳn: san hô (ngọn cung) · rong */
  coralGlow: string;
  kelpGlow: string;
  /** màu tự sáng của sứa lúc đêm hẳn (V-311 sinh vật biển) */
  jellyGlow: string;
  /** đốm quầng sinh vật: 3 màu (san hô · rong · ngọc), bán kính (m), độ đậm 0…1, tối đa bao nhiêu đốm */
  glowColors: [string, string, string];
  glowSize: number;
  glowOpacity: number;
  glowMax: number;
  /** hạt phù du lấp lánh: số hạt (0 = tắt), màu, cỡ (m), cao tối đa trên đáy (m) */
  plankton: { count: number; color: string; size: number; height: number };
}

export const DEFAULT_SEA_NIGHT: SeaNightSpec = {
  beamHoang: '#ff9670',
  beamDem: '#b8c8f0',
  beamDemOpacity: 0.6,
  coralGlow: '#9a4aa0',
  kelpGlow: '#1f7a66',
  jellyGlow: '#8a6ae8',
  glowColors: ['#c85aa8', '#2ec8b4', '#5aa8d8'],
  glowSize: 0.9,
  glowOpacity: 0.5,
  glowMax: 120,
  plankton: { count: 420, color: '#c8fbff', size: 0.12, height: 7 },
};

/** Mặc định: không có đáy biển (cảnh cũ không đổi). */
export const DEFAULT_SEA_FLOOR: SeaFloorSpec = {
  palace: {
    enabled: false,
    x: 0,
    z: 0,
    rotY: 0,
    plinthR: 10,
    plinthH: 1,
    shellR: 6.5,
    shellAt: [-2, -0.5],
    spireLength: 16,
    doorW: 2.6,
    doorH: 3.6,
    columnH: 4.4,
    crownH: 4.5,
  },
  ...DEFAULT_SEA_TOWN,
  ...DEFAULT_SEA_DECOR,
  townColors: DEFAULT_SEA_TOWN_COLORS,
  night: DEFAULT_SEA_NIGHT,
  sand: [],
  caves: [],
  clams: [],
  pillars: [],
  corals: [],
  kelp: [],
  beams: [],
  bubbles: [],
  fish: [],
  fishKinds: [
    { back: '#f2552e', belly: '#fff6ec', stripe: '#fbf3ea', fin: '#ffd2bc', eye: '#1c1a22', glint: '#ffffff', pattern: 'koi' }, // chép đỏ – trắng
    { back: '#f08418', belly: '#ffe07a', stripe: '#d9620e', fin: '#ffb85a', eye: '#1c1a22', glint: '#ffffff', pattern: 'soc' }, // vàng – cam
    { back: '#2f9f9c', belly: '#eef6f6', stripe: '#bfe3e0', fin: '#8fe0d6', eye: '#1c1a22', glint: '#ffffff', pattern: 'soc' }, // xanh ngọc – bạc
  ],
  creatures: [],
  anemones: [],
  anemoneColors: [
    { body: '#f59ab8', tip: '#fff1f6', foot: '#b45f7e' }, // hồng
    { body: '#b99be8', tip: '#f6efff', foot: '#7b5ea8' }, // tím
    { body: '#9fd8a8', tip: '#f2ffe8', foot: '#5f9a78' }, // xanh lá nhạt
  ],
  creatureColors: {
    'than-tien': ['#f4f1e6', '#2c2f3a', '#ffd45e', '#fff7d6'], // thân bạc, sọc đứng, vây vàng, mép vây
    he: ['#ff7a1a', '#fffaf2', '#2a2128', '#ffb15a'], // cam, sọc trắng, viền đen, vây
    noc: ['#e9c26a', '#fff3cf', '#9a6b3a', '#f6a96b'], // lưng vàng đất, bụng kem, chấm nâu, vây
    duoi: ['#6fa7c9', '#f2f6f4', '#3f6f93', '#a9d4e6'], // lưng xanh, bụng trắng, đốm, mép cánh
    'ca-ngua': ['#ffb238', '#ffe08a', '#e06a2a', '#ffd2a0'], // vàng cam, khoang sáng, đậm, vây
    rua: ['#5fae7c', '#3f7d5a', '#c9b06a', '#a6dcb0'], // da xanh, mai đậm, viền mai, bụng nhạt
    sua: ['#f3b6e6', '#fff0fb', '#c58bf0', '#ffe2f6'], // hồng tím, mép sáng, xúc tu, lõi
  },
  creatureHideDist: 0,
  beamOpacity: 0.1,
  pathPebbles: false,
  yardPebbles: false,
  seed: 11,
  colors: {
    nacre: ['#f4e9dc', '#f2c6c2', '#d8c7e8'],
    lip: '#f8f1ea',
    doorway: '#3e5660',
    plinth: '#d9786a',
    plinthTop: '#e49484',
    steps: '#c9b6e0',
    coral: '#d9776a',
    kelp: '#5e9c6a',
    sand: '#efe6d2',
    pebble: ['#d6d2c8', '#b9b7ae'],
    rock: ['#9ea89e', '#b3ad9c'],
    cave: '#2f4448',
    clam: '#d9cfd8',
    clamInner: '#f2c6c2',
    pearl: '#fbf8f2',
    corals: ['#f08a7e', '#f4a261', '#b58bd6'],
    beam: '#d8fff4',
    bubble: '#eafcff',
    fish: ['#dfeef0', '#f6c79a'],
  },
};

/** Điểm (lx, lz) trong hệ nền cung (trước khi quay `rotY`) → toạ độ cảnh. Quay như three `rotation.y`. */
export function palaceToWorld(p: SeaPalaceSpec, lx: number, lz: number): XZ {
  const a = (p.rotY * Math.PI) / 180;
  return [p.x + lx * Math.cos(a) + lz * Math.sin(a), p.z - lx * Math.sin(a) + lz * Math.cos(a)];
}

/** Kiểm đáy biển: nền cung bước lên được (mỗi bậc ≤ 0,6 m), thân ốc + cửa nằm trên nền, cột không đè cửa. */
export function checkSeaFloor(f: SeaFloorSpec): string[] {
  const out: string[] = [...checkSeaTown(f), ...checkSeaDecor(f)];
  if (!(f.beamOpacity >= 0 && f.beamOpacity <= 1)) out.push(`seaFloor.beamOpacity: 0…1 (đang ${f.beamOpacity})`);
  const n = f.night;
  for (const [k, v] of [['beamDemOpacity', n.beamDemOpacity], ['glowOpacity', n.glowOpacity]] as const) if (!(v >= 0 && v <= 1)) out.push(`seaFloor.night.${k}: 0…1 (đang ${v})`);
  if (!(n.glowSize > 0 && n.glowSize <= 1.5)) out.push(`seaFloor.night.glowSize: 0 … 1,5 m (quầng to tốn điểm ảnh — đang ${n.glowSize})`);
  if (!(n.glowMax >= 0 && n.glowMax <= 200)) out.push(`seaFloor.night.glowMax: 0…200 (đang ${n.glowMax})`);
  if (!(n.plankton.count >= 0 && n.plankton.count <= 1000)) out.push(`seaFloor.night.plankton.count: 0…1000 (đang ${n.plankton.count})`);
  const p = f.palace;
  if (!p.enabled) return out;
  const at = 'seaFloor.palace';
  if (p.plinthH <= 0 || p.plinthH / 2 > 0.6) out.push(`${at}.plinthH: 0 … 1,2 m (hai bậc, mỗi bậc ≤ 0,6 — R-VA-3)`);
  if (p.shellR < 3 || p.shellR > 10) out.push(`${at}.shellR: 3 … 10 m`);
  const [sx, sz] = p.shellAt;
  if (Math.hypot(sx, sz) + p.shellR * 0.8 > p.plinthR) out.push(`${at}: thân ốc lòi khỏi nền — tăng plinthR hoặc dời shellAt`);
  if (sz + p.shellR + 1.6 > p.plinthR - 1.5) out.push(`${at}: trước cửa còn dưới 1,5 m nền — tăng plinthR hoặc lùi shellAt`);
  if (p.doorW < 1.6 || p.doorH < 2.4) out.push(`${at}: cửa tối thiểu 1,6 × 2,4 m`);
  if (p.doorH > p.shellR * 1.2) out.push(`${at}.doorH: cửa cao quá thân ốc (≤ ${(p.shellR * 1.2).toFixed(1)} m)`);
  return out;
}
