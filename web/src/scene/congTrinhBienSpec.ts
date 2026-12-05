/**
 * Công trình Long Cung (V-275 đợt 1, concept `design/concept/long-cung-cong-trinh/` — mục thiết kế 2026-11-24.12): nền quảng
 * trường, vực xanh, sàn gỗ thuỷ tạ, nền tròn Ngọc Các, bệ Định Hải, cột rồng quấn, nhà ốc kín, đèn minh châu, chuông / trống
 * treo trong lầu, Thuỷ Trại, Chòi Tuần Biển. Thuần dữ liệu (không three) — là trường của `seaFloor` (`cungNgocSpec.ts`),
 * `congTrinhBien.ts` + `traiChoiBien.ts` dựng. Mọi danh sách mặc định rỗng = cảnh cũ không đổi. Đình / lầu (Thuỷ Tạ, lầu chuông,
 * lầu trống, Ngọc Các) là `buildings[]` kiểu `dinh`; cổng Long Cung là `gates[]` (`blank` — biển trống).
 */

type XZ = [number, number];

/** Nền tròn phẳng (quảng trường xà cừ) bán kính `r`, mặt nổi 8 cm, viền cuội — đi qua được, không chặn. */
export interface PlazaSpec {
  x: number;
  z: number;
  r: number;
}

/** Vực xanh (hố nước sâu để câu): đĩa xanh đậm sát mặt cát + vòng đá viền. Chỉ ngắm, không chặn. */
export interface PitSpec {
  x: number;
  z: number;
  r: number;
}

/** Sàn gỗ `w` × `d` (trục x × z trước khi quay `rotY` bội 90), mặt cao `h` (≤ 0,4 — bước lên được), cọc góc. Đi lên được. */
export interface DeckSpec {
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  rotY?: number;
}

/** Nền tròn một bậc (Ngọc Các) bán kính `r`, mặt cao `h` (≤ 0,4), viền vỏ sò quanh mép. Đi lên được. */
export interface RoundBaseSpec {
  x: number;
  z: number;
  r: number;
  h: number;
}

/** Bệ Định Hải: bệ đá tròn hai tầng bán kính `r`, lòng trống có vòng sáng (vật kể chuyện — để trống). Chặn. */
export interface AltarSpec {
  x: number;
  z: number;
  r: number;
}

/** Cột rồng quấn: chân vuông, thân tròn cao `h`, rồng lam ngọc quấn xoắn, đầu rồng nhìn +z (trước khi quay `rotY` độ). Chặn. */
export interface DragonPillarSpec {
  x: number;
  z: number;
  h: number;
  rotY?: number;
}

/** Nhà ốc kín (Phố San Hô): vỏ ốc xoắn dựng đứng bán kính đáy `r`, cao `h`, cửa vòm rèm rong khép nhìn +z (trước khi quay `rotY`). Chặn. */
export interface ShellHouseSpec {
  x: number;
  z: number;
  r: number;
  h: number;
  rotY?: number;
}

/** Đèn minh châu: trụ san hô cao `h` (mặc định 1,6) đỉnh cầu ngọc sáng. Chặn (vòng nhỏ). */
export interface PearlLampSpec {
  x: number;
  z: number;
  h?: number;
}

/** Chuông đồng / trống đỏ treo trong lầu: tâm (x, z), đáy chuông / tâm trống cao `y` (m trên đất). Chặn (vòng nhỏ dưới vật). */
export interface BellSpec {
  x: number;
  z: number;
  kind: 'chuong' | 'trong';
  y: number;
  rotY?: number;
}

/**
 * Thuỷ Trại: (x, z) = giữa cổng trại, cổng nhìn +z (trước khi quay `rotY` độ, tuỳ ý — vật cản là vòng tròn). Cổng hai trụ
 * san hô ở (±gate/2; 0) cao 3,2 + xà + mái lam ngọc + 3 cờ tam giác trơn (đỏ / lam / lục), rào cọc san hô hai bên + sau (sâu `d`),
 * hai lều tròn mái vỏ sò, giá binh khí đầu tròn — trong rào. Trước cổng trống (chỗ chủ trò đứng).
 */
export interface CampSpec {
  x: number;
  z: number;
  rotY?: number;
  w: number;
  d: number;
  /**
   * khoảng giữa hai trụ cổng trại (m, V-277); hẹp hơn `w` → rào trước chạy từ trụ ra hai góc (như concept), lều hai bên sau
   * lộ ra cạnh cổng. Thiếu = `w` (trụ ở hai góc trước — như V-275).
   */
  gate?: number;
}

/**
 * Chòi Tuần Biển: 4 cọc san hô quanh tâm (x, z), sàn gỗ vuông `size` ở cao `h` + lan can, thang ở mặt trước (+z trước khi
 * quay `rotY` độ), mái chóp xanh biển sâu chóp sao biển, loa ốc lớn treo cạnh sàn. Chặn ở cọc + thang.
 */
export interface TowerSpec {
  x: number;
  z: number;
  rotY?: number;
  h: number;
  size: number;
}

/**
 * Thuỷ Tinh Giảng Điện (V-332, concept `design/concept/long-cung-giang-dien/a-thuy-tinh-giang-dien.png`): nền xà cừ tròn bán kính
 * `r` nâng 3 bậc (mỗi bậc `stepH`, mặc định 0,18 m), 8 cột san hô cao `pillarH` (mặc định 3,6), vách pha lê trong mờ hai bên + sau,
 * mái cong lam ngọc hai tầng viền kim + chóp minh châu, đèn lồng ngọc; phía sau đài giảng thấp + bình phong pha lê 3 tấm (mặt trống,
 * vân sóng), trước đài đệm san hô hai hàng cong. Mặt trước nhìn +z (trước khi quay `rotY` — bội 90). Sàn + đài đi lên được; cột,
 * vách, bình phong chặn. Bố cục: `giangDienLayout.ts`.
 */
export interface HallSpec {
  x: number;
  z: number;
  r: number;
  rotY?: number;
  stepH?: number;
  pillarH?: number;
}

/** Các danh sách công trình (trường của `seaFloor`) + bảng màu. */
export interface SeaTownSpec {
  plazas: PlazaSpec[];
  pits: PitSpec[];
  decks: DeckSpec[];
  rounds: RoundBaseSpec[];
  altars: AltarSpec[];
  dragonPillars: DragonPillarSpec[];
  shellHouses: ShellHouseSpec[];
  lamps: PearlLampSpec[];
  bells: BellSpec[];
  camps: CampSpec[];
  towers: TowerSpec[];
  /** giảng điện (V-332) — rỗng = cảnh cũ */
  halls: HallSpec[];
}

/**
 * Màu công trình (concept: lam ngọc `#3F8F9A`, đỏ san hô `#D9776A`, gỗ `#B0784A`, vực `#2E7F8C`, mái chòi `#2E5F8C`): nền
 * quảng trường, vực, gỗ (sáng, sẫm), mái lam ngọc, mái xanh sâu, kim (viền, chóp), đồng (chuông), trống, rồng, cờ (3), vải lều,
 * mái lều (2), đá bệ.
 */
export interface SeaTownColors {
  plaza: string;
  pit: string;
  wood: string;
  woodDark: string;
  roof: string;
  /** rãnh ngói (sẫm hơn mái) */
  roofTile: string;
  roofDeep: string;
  roofDeepTile: string;
  /** dải vỏ nhà ốc: kem · hồng · tím (đậm hơn xà cừ của cung — đọc rõ sọc) */
  shell: [string, string, string];
  gold: string;
  bronze: string;
  drum: string;
  dragon: string;
  flags: [string, string, string];
  tent: string;
  tentRoof: [string, string];
  altar: string;
  /** vách / bình phong pha lê trong mờ (V-332) */
  crystal: string;
  /** cột + xà san hô đỏ của giảng điện (V-332 — như cột lầu chuông / trống) */
  hallPillar: string;
}

export const DEFAULT_SEA_TOWN: SeaTownSpec = {
  plazas: [],
  pits: [],
  decks: [],
  rounds: [],
  altars: [],
  dragonPillars: [],
  shellHouses: [],
  lamps: [],
  bells: [],
  camps: [],
  towers: [],
  halls: [],
};

export const DEFAULT_SEA_TOWN_COLORS: SeaTownColors = {
  plaza: '#f3ebe0',
  pit: '#2e7f8c',
  wood: '#b0784a',
  woodDark: '#7a5232',
  roof: '#1f8a94',
  roofTile: '#146470',
  roofDeep: '#1f4f86',
  roofDeepTile: '#143a66',
  shell: ['#f4e4cc', '#ec9c98', '#b48ad8'],
  gold: '#e8b032',
  bronze: '#e0a020',
  drum: '#d23a2c',
  dragon: '#1f9c86',
  flags: ['#e0594f', '#3f8fd0', '#4fa66a'],
  tent: '#efe2c8',
  tentRoof: ['#1f8a94', '#9a62cc'],
  altar: '#9fb8b4',
  crystal: '#d4f4f6',
  hallPillar: '#c8564a',
};

/** Vòng tròn chiếm chỗ của từng công trình (m) — san hô / rong không mọc vào, kiểm chồng nhau. Thuần. */
export function townFootprints(t: SeaTownSpec): { what: string; x: number; z: number; r: number }[] {
  const out: { what: string; x: number; z: number; r: number }[] = [];
  const rot = (x0: number, z0: number, rotY: number | undefined, lx: number, lz: number): XZ => {
    const a = ((rotY ?? 0) * Math.PI) / 180;
    return [x0 + lx * Math.cos(a) + lz * Math.sin(a), z0 - lx * Math.sin(a) + lz * Math.cos(a)];
  };
  t.plazas.forEach((p, i) => out.push({ what: `plazas[${i}]`, x: p.x, z: p.z, r: p.r }));
  t.pits.forEach((p, i) => out.push({ what: `pits[${i}]`, x: p.x, z: p.z, r: p.r + 0.4 }));
  t.decks.forEach((p, i) => out.push({ what: `decks[${i}]`, x: p.x, z: p.z, r: Math.hypot(p.w, p.d) / 2 }));
  t.rounds.forEach((p, i) => out.push({ what: `rounds[${i}]`, x: p.x, z: p.z, r: p.r + 0.3 }));
  t.altars.forEach((p, i) => out.push({ what: `altars[${i}]`, x: p.x, z: p.z, r: p.r + 0.3 }));
  t.dragonPillars.forEach((p, i) => out.push({ what: `dragonPillars[${i}]`, x: p.x, z: p.z, r: 0.9 }));
  t.shellHouses.forEach((p, i) => out.push({ what: `shellHouses[${i}]`, x: p.x, z: p.z, r: p.r + 0.3 }));
  t.lamps.forEach((p, i) => out.push({ what: `lamps[${i}]`, x: p.x, z: p.z, r: 0.4 }));
  t.camps.forEach((c, i) => {
    const [cx, cz] = rot(c.x, c.z, c.rotY, 0, -c.d / 2);
    out.push({ what: `camps[${i}]`, x: cx, z: cz, r: Math.hypot(c.w, c.d) / 2 + 0.3 });
  });
  t.towers.forEach((p, i) => out.push({ what: `towers[${i}]`, x: p.x, z: p.z, r: p.size * 0.75 + 0.6 }));
  t.halls.forEach((p, i) => out.push({ what: `halls[${i}]`, x: p.x, z: p.z, r: p.r + 0.4 }));
  return out;
}

/** Kiểm công trình: sàn / nền bước lên được (≤ 0,4 m), cỡ hợp lý. */
export function checkSeaTown(t: SeaTownSpec): string[] {
  const out: string[] = [];
  t.decks.forEach((d, i) => {
    if (!(d.h > 0 && d.h <= 0.4)) out.push(`seaFloor.decks[${i}].h: 0 … 0,4 m (bước lên được — R-VA-3)`);
    if ((d.rotY ?? 0) % 90 !== 0) out.push(`seaFloor.decks[${i}].rotY: bội 90`);
  });
  t.rounds.forEach((r, i) => {
    if (!(r.h > 0 && r.h <= 0.4)) out.push(`seaFloor.rounds[${i}].h: 0 … 0,4 m (bước lên được — R-VA-3)`);
  });
  t.towers.forEach((p, i) => {
    if (p.h < 1.5 || p.h > 4) out.push(`seaFloor.towers[${i}].h: 1,5 … 4 m`);
  });
  t.camps.forEach((c, i) => {
    if (c.w < 3 || c.d < 3) out.push(`seaFloor.camps[${i}]: rộng / sâu tối thiểu 3 m`);
    if (c.gate !== undefined && !(c.gate >= 3 && c.gate <= c.w)) out.push(`seaFloor.camps[${i}].gate: 3 m … w`);
  });
  t.halls.forEach((h, i) => {
    if (!(h.r >= 5 && h.r <= 9)) out.push(`seaFloor.halls[${i}].r: 5 … 9 m`);
    if (h.stepH !== undefined && !(h.stepH > 0 && h.stepH <= 0.3)) out.push(`seaFloor.halls[${i}].stepH: 0 … 0,3 m (bước lên được — R-VA-3)`);
    if (h.pillarH !== undefined && !(h.pillarH >= 2.8 && h.pillarH <= 5)) out.push(`seaFloor.halls[${i}].pillarH: 2,8 … 5 m`);
    if ((h.rotY ?? 0) % 90 !== 0) out.push(`seaFloor.halls[${i}].rotY: bội 90`);
  });
  t.halls.forEach((h, i) => {
    if (!(h.r >= 5 && h.r <= 9)) out.push(`seaFloor.halls[${i}].r: 5 … 9 m`);
    if (h.stepH !== undefined && !(h.stepH > 0 && h.stepH <= 0.3)) out.push(`seaFloor.halls[${i}].stepH: 0 … 0,3 m (bước lên được — R-VA-3)`);
    if (h.pillarH !== undefined && !(h.pillarH >= 2.8 && h.pillarH <= 5)) out.push(`seaFloor.halls[${i}].pillarH: 2,8 … 5 m`);
    if ((h.rotY ?? 0) % 90 !== 0) out.push(`seaFloor.halls[${i}].rotY: bội 90`);
  });
  return out;
}
