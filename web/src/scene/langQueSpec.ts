/**
 * Đặc tả Thôn Hạnh Hoa (V-335 đợt 1, cảnh `lang-que` — concept `design/concept/lang-que/`, design 2026-12-05.4, phiếu
 * `docs/phieu_thiet_ke/2026-12-05-concept-lang-que.md` bảng "Bố cục theo chức năng"; luật R-LANG-1/5/6/8/11): vật riêng của làng
 * dựng bằng khối — cổng tre (cổng làng, cổng ngõ), 6 thửa ruộng nhà mình, sườn ruộng bậc thang (nền, không đi được), cối xay
 * nước, cầu tre, sân chợ đá tròn + cây đa + ghế đá + 3 sạp + quầy cân, cầu ván câu, trâu / dê ở bãi chăn, vịt trên ao.
 * Đường, ao, suối, nhà dân, rào, NPC, cổng sang cảnh dùng trường chung của `SceneSpec`. Thuần dữ liệu + toán (không three) —
 * dựng ở `vat_lang.ts`, `ruongLua.ts`, `giaSucLang.ts`. Mặc định tắt / rỗng = cảnh cũ không đổi.
 */

type XZ = [number, number];

/** Dáng lúa của một thửa / bậc: nước mới cấy · mạ non · lúa xanh · chín vàng · trống (chỉ nước — thửa nhà mình chưa cấy). */
export const RUONG_DANG = ['nuoc', 'ma', 'xanh', 'chin', 'trong'] as const;
export type RuongDang = (typeof RUONG_DANG)[number];

/** Hàng bày của sạp chợ (R-LANG-5): hạt giống · thức ăn + dụng cụ · con giống trong lồng. */
export const HANG_SAP = ['hat', 'thuc-an', 'con-giong'] as const;

/** Gia súc làng (R-LANG-6). */
export const GIA_SUC = ['trau', 'de'] as const;

/**
 * Cổng tre: hai cột tre + xà ngang (+ xà phụ) trên hai đá kê, lòng cổng rộng `width` theo trục x trước khi quay, cao `height`;
 * `door` = một cánh cổng tre mở hé về phía trong (cổng ngõ). Chỉ hai cột chặn người.
 */
export interface LangGateSpec {
  x: number;
  z: number;
  /** độ, bội 90 */
  rotY?: number;
  width: number;
  height: number;
  door?: boolean;
}

/** Thửa ruộng phẳng (tâm, cạnh `w` theo x × `d` theo z): bờ đất thấp quanh, mặt nước + lúa theo dáng. Không chặn người. */
export interface PaddySpec {
  x: number;
  z: number;
  w: number;
  d: number;
  dang: RuongDang;
  /** thửa nhà mình (`r-1` … `r-6` theo thứ tự trong danh sách — R-LANG-7/8) */
  mine?: boolean;
}

/**
 * Sườn ruộng bậc thang (nền ngoài ranh đi — R-LANG-1): `steps` bậc chạy dọc z từ `from` tới `to`, bậc đầu sát mép thung lũng ở
 * `x`, các bậc sau lùi dần ra ngoài theo `side` (`dong` +x · `tay` −x) mỗi bậc rộng `stepW`, cao thêm `stepH` (bậc đầu cao `y0`).
 */
export interface TerraceSlopeSpec {
  side: 'dong' | 'tay';
  x: number;
  from: number;
  to: number;
  steps: number;
  stepW: number;
  stepH: number;
  y0: number;
}

/** Cối xay nước: bánh xe bán kính `r` quay quanh trục ngang (mặt bánh dọc hướng `rotY` — độ, 0 = dòng chảy về +z), máng gỗ dẫn nước. */
export interface WaterWheelSpec {
  x: number;
  z: number;
  rotY: number;
  r: number;
}

/** Cầu tre bắc qua suối: mặt cầu dài `length` dọc trục z cục bộ (`rotY` bội 90), rộng `width`; đi được (tấm phẳng). */
export interface BambooBridgeSpec {
  x: number;
  z: number;
  rotY: number;
  length: number;
  width: number;
}

/** Sạp chợ: mái vải màu `color` (chỉ số `colors.cloth`), mặt trước (quầy) nhìn +z trước khi quay (`rotY` độ, tuỳ ý). */
export interface LangStallSpec {
  x: number;
  z: number;
  rotY: number;
  color: number;
  hang: (typeof HANG_SAP)[number];
}

/** Một vật đặt tại chỗ, mặt trước nhìn +z trước khi quay (`rotY` độ, tuỳ ý). */
export interface SpotRot {
  x: number;
  z: number;
  rotY: number;
}

/** Cây đa đầu làng: thân to + rễ phụ buông, tán chùm rộng bán kính `r`, cao tới đỉnh tán `h`; `lanterns` đèn giấy treo cành. */
export interface BanyanSpec {
  x: number;
  z: number;
  h: number;
  r: number;
  lanterns: number;
}

/** Cầu ván câu cá chìa ra ao từ (x, z) theo hướng `rotY` (độ, 0 = +z), dài `length`, rộng `width` — chỉ hình (câu cá ghép sau — R-LANG-11). */
export interface PierSpec {
  x: number;
  z: number;
  rotY: number;
  length: number;
  width: number;
}

/**
 * Khung thẳng trục của cầu ván câu (chân ở (x, z), chạy dài `length` về +z cục bộ, quay `rotY` bội 90°) — mặt ván đi được + chỗ khoét
 * va chạm mặt nước (V-335 — câu cá ở ao làng, R-LANG-11).
 */
export function pierRect(s: PierSpec): { minX: number; maxX: number; minZ: number; maxZ: number } {
  const a = (s.rotY * Math.PI) / 180;
  const [ex, ez] = [s.x + Math.sin(a) * s.length, s.z + Math.cos(a) * s.length];
  const [hx, hz] = [Math.abs(Math.cos(a)) * (s.width / 2), Math.abs(Math.sin(a)) * (s.width / 2)];
  return { minX: Math.min(s.x, ex) - hx, maxX: Math.max(s.x, ex) + hx, minZ: Math.min(s.z, ez) - hz, maxZ: Math.max(s.z, ez) + hz };
}

/** Con gia súc ở bãi chăn: đi lững thững trong `pasture`, đứng gặm cỏ; đêm nằm nghỉ (R-LANG-6). */
export interface AnimalSpec {
  kind: (typeof GIA_SUC)[number];
  x: number;
  z: number;
  rotY?: number;
}

export interface LangQueSpec {
  enabled: boolean;
  seed: number;
  gates: LangGateSpec[];
  paddies: PaddySpec[];
  terraces: TerraceSlopeSpec[];
  /** cối xay nước (`r` 0 = không có) */
  wheel: WaterWheelSpec;
  bridges: BambooBridgeSpec[];
  /** sân chợ đá tròn (`r` 0 = không có) */
  square: { x: number; z: number; r: number };
  /** cây đa (`r` 0 = không có) */
  banyan: BanyanSpec;
  benches: SpotRot[];
  stalls: LangStallSpec[];
  /** quầy cân thu mua */
  counters: SpotRot[];
  piers: PierSpec[];
  /** bãi chăn (chữ nhật thẳng trục — rào dựng ở `fences`); gia súc đi trong đó */
  pasture: { from: XZ; to: XZ };
  animals: AnimalSpec[];
  /** vịt bơi vòng trên ao: tâm, bán kính vòng, số con */
  ducks: { x: number; z: number; r: number; count: number };
  colors: {
    bamboo: string;
    bambooDark: string;
    wood: string;
    woodDark: string;
    stone: string;
    stoneDark: string;
    earth: string;
    mud: string;
    /** mạ non · lúa xanh · lúa chín */
    rice: [string, string, string];
    /** ba màu vải mái sạp */
    cloth: [string, string, string];
    sack: string;
    lantern: string;
    bark: string;
    leaves: [string, string, string];
    buffalo: string;
    goat: string;
    duck: string;
    horn: string;
  };
}

/** Mặc định: không có làng (cảnh cũ không đổi). */
export const DEFAULT_LANG_QUE: LangQueSpec = {
  enabled: false,
  seed: 335,
  gates: [],
  paddies: [],
  terraces: [],
  wheel: { x: 0, z: 0, rotY: 0, r: 0 },
  bridges: [],
  square: { x: 0, z: 0, r: 0 },
  banyan: { x: 0, z: 0, h: 9, r: 0, lanterns: 0 },
  benches: [],
  stalls: [],
  counters: [],
  piers: [],
  pasture: { from: [0, 0], to: [0, 0] },
  animals: [],
  ducks: { x: 0, z: 0, r: 0, count: 0 },
  colors: {
    bamboo: '#c9b26e',
    bambooDark: '#8f7a44',
    wood: '#8a6448',
    woodDark: '#5a4636',
    stone: '#b9b2a2',
    stoneDark: '#948c7c',
    earth: '#9a7a56',
    mud: '#7d6446',
    rice: ['#9fcf6a', '#6fae4a', '#e2b84e'],
    cloth: ['#b8574a', '#d6a64a', '#3f8a86'],
    sack: '#d8c6a0',
    lantern: '#f1d9a6',
    bark: '#6a5240',
    leaves: ['#4f7a48', '#62904f', '#7fae62'],
    buffalo: '#55555c',
    goat: '#eeeae0',
    duck: '#f4efe2',
    horn: '#d9ccb0',
  },
};

/** Bậc ruộng bậc thang của một sườn: hộp (tâm x, bề ngang theo x, mặt trên y) — bậc `i` lùi ra ngoài `i` × `stepW`. */
export function terraceSteps(t: TerraceSlopeSpec): { x: number; w: number; top: number }[] {
  const dir = t.side === 'dong' ? 1 : -1;
  return Array.from({ length: t.steps }, (_, i) => ({ x: t.x + dir * (i + 0.5) * t.stepW, w: t.stepW, top: t.y0 + i * t.stepH }));
}

/** Đỉnh 4 góc thửa ruộng (để kiểm chồng). */
const rectOf = (p: { x: number; z: number; w: number; d: number }): [number, number, number, number] => [p.x - p.w / 2, p.x + p.w / 2, p.z - p.d / 2, p.z + p.d / 2];
const overlap = (a: [number, number, number, number], b: [number, number, number, number]): boolean => a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3];

/** Kiểm chéo đặc tả làng (chỉ báo). */
export function checkLangQue(s: LangQueSpec): string[] {
  const out: string[] = [];
  if (!s.enabled) return out;
  const mine = s.paddies.filter((p) => p.mine).length;
  if (mine !== 0 && mine !== 6) out.push(`langQue.paddies: ${mine} thửa nhà mình — cần đúng 6 (r-1 … r-6, R-LANG-7)`);
  s.paddies.forEach((p, i) => {
    if (p.w < 2 || p.d < 2) out.push(`langQue.paddies[${i}]: thửa ruộng tối thiểu 2 × 2 m`);
    s.paddies.forEach((q, j) => {
      if (j > i && overlap(rectOf(p), rectOf(q))) out.push(`langQue.paddies[${i}] chồng paddies[${j}]`);
    });
  });
  s.gates.forEach((g, i) => {
    if (g.width < 2.08) out.push(`langQue.gates[${i}]: lòng cổng ${g.width} m < 2,08 (vòng sáng cổng ∅ 2 m phải lọt — V-208)`);
    if ((g.rotY ?? 0) % 90 !== 0) out.push(`langQue.gates[${i}].rotY: bội 90`);
  });
  s.bridges.forEach((b, i) => {
    if (b.rotY % 90 !== 0) out.push(`langQue.bridges[${i}].rotY: bội 90 (mặt cầu là tấm thẳng trục)`);
    if (b.width < 1.4) out.push(`langQue.bridges[${i}].width: ≥ 1,4 m (người đi được)`);
  });
  s.terraces.forEach((t, i) => {
    if (t.steps < 1 || t.stepW <= 0 || t.stepH <= 0) out.push(`langQue.terraces[${i}]: steps ≥ 1, stepW / stepH > 0`);
    if (t.y0 < 0.6) out.push(`langQue.terraces[${i}].y0: bậc đầu cao ≥ 0,6 m — sườn là nền, không bước lên được (R-LANG-1, R-VA-3)`);
  });
  const [ax, az] = s.pasture.from;
  const [bx, bz] = s.pasture.to;
  s.animals.forEach((a, i) => {
    if (a.x < Math.min(ax, bx) || a.x > Math.max(ax, bx) || a.z < Math.min(az, bz) || a.z > Math.max(az, bz)) {
      out.push(`langQue.animals[${i}] (${a.x}; ${a.z}): ngoài bãi chăn — gia súc chỉ ở bãi chăn (R-LANG-6)`);
    }
  });
  if (s.stalls.length > 3 || s.counters.length > 1) out.push('langQue: chợ quê chỉ 3 sạp + 1 quầy cân (R-LANG-5, concept 2026-12-05.4)');
  return out;
}
