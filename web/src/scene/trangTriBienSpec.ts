/**
 * Trang trí Long Cung (V-278 — "dày như concept" `design/concept/long-cung-cong-trinh/toan-canh.png`): cây san hô lớn, san hô
 * quạt, đá xám to ở mép, rào cọc san hô, rương gỗ, sò / ốc / sao biển rải, chậu san hô. Thuần dữ liệu (không three) — là
 * trường của `seaFloor` (`cungNgocSpec.ts`), `trangTriBien.ts` dựng. Mọi danh sách mặc định rỗng = cảnh cũ không đổi.
 *
 * Vật to (đá, rào, chậu) có vật cản, luôn hiện. Vật nhỏ (cây san hô, quạt, rương, sò ốc — cùng san hô / rong / cuội có sẵn)
 * không cản, gộp lưới theo ô 18 m và ẩn khi ô cách nhân vật xa (`DECOR_HIDE_DIST`).
 */

type XZ = [number, number];

/** Cụm rải ngẫu nhiên `count` vật trong vòng `r` quanh (x, z), cỡ nhân `s` (mặc định 1). Tránh lối, công trình, sân chủ trò. */
export interface DecorScatterSpec {
  x: number;
  z: number;
  r: number;
  count: number;
  s?: number;
}

/** Tảng đá xám to cỡ `s` (bán kính ≈ m) + một tảng nhỏ kề, quay `rotY` độ. Chặn (vòng tròn). */
export interface BoulderSpec {
  x: number;
  z: number;
  s: number;
  rotY?: number;
}

/** Một đoạn rào cọc san hô (như rào Thuỷ Trại) `from` → `to`, cọc cách ≈ 0,75 m, cao 0,85, hai thanh ngang. Chặn ở từng cọc. */
export interface StakeFenceSpec {
  from: XZ;
  to: XZ;
}

/** Rương gỗ nắp hé (đai kim), mặt trước nhìn +z trước khi quay `rotY` độ, cỡ `s`. Không chặn. */
export interface ChestSpec {
  x: number;
  z: number;
  rotY?: number;
  s?: number;
}

/** Chậu san hô (chậu xà cừ viền kim, một khóm san hô cành): cỡ `s`. Chặn (vòng nhỏ). */
export interface CoralPotSpec {
  x: number;
  z: number;
  s?: number;
}

export interface SeaDecorSpec {
  /** cây san hô lớn (cao 2,4–3,8 m × `s`), nhiều màu */
  coralTrees: DecorScatterSpec[];
  /** san hô quạt (quạt dựng đứng ∅ ≈ 1,2 m × `s`) */
  fans: DecorScatterSpec[];
  boulders: BoulderSpec[];
  fences: StakeFenceSpec[];
  chests: ChestSpec[];
  /** sò, ốc, sao biển rải trên cát */
  shells: DecorScatterSpec[];
  pots: CoralPotSpec[];
}

export const DEFAULT_SEA_DECOR: SeaDecorSpec = {
  coralTrees: [],
  fans: [],
  boulders: [],
  fences: [],
  chests: [],
  shells: [],
  pots: [],
};

/** Ô gộp vật trang trí nhỏ (m) — mỗi ô 1 khối gộp (+ rong, cuội) → 1–3 draw call, ẩn / hiện cả ô. */
export const DECOR_CELL = 18;
/** Ô có tâm cách nhân vật từ khoảng này (m) trở lên thì ẩn vật nhỏ (như NPC — R-NPC-1, R-HANH-10). */
export const DECOR_HIDE_DIST = 38;

/** Mã ô chứa (x, z). Thuần. */
export function decorCell(x: number, z: number): { key: string; cx: number; cz: number } {
  const i = Math.floor(x / DECOR_CELL);
  const j = Math.floor(z / DECOR_CELL);
  return { key: `${i},${j}`, cx: (i + 0.5) * DECOR_CELL, cz: (j + 0.5) * DECOR_CELL };
}

/** Ô có tâm (cx, cz) còn hiện khi nhân vật ở (px, pz). Thuần. */
export function decorCellShown(cx: number, cz: number, px: number, pz: number): boolean {
  return Math.hypot(cx - px, cz - pz) < DECOR_HIDE_DIST;
}

/** Vòng chiếm chỗ của vật to (đá, chậu) + điểm cọc rào — kiểm lối / sân chủ trò. Thuần. */
export function decorFootprints(d: SeaDecorSpec): { what: string; x: number; z: number; r: number }[] {
  const out: { what: string; x: number; z: number; r: number }[] = [];
  d.boulders.forEach((b, i) => out.push({ what: `boulders[${i}]`, x: b.x, z: b.z, r: b.s * 0.9 }));
  d.pots.forEach((p, i) => out.push({ what: `pots[${i}]`, x: p.x, z: p.z, r: 0.5 * (p.s ?? 1) }));
  d.fences.forEach((f, i) => {
    for (const [x, z] of fencePosts(f)) out.push({ what: `fences[${i}]`, x, z, r: 0.28 });
  });
  return out;
}

/** Vị trí cọc dọc đoạn rào (cách ≈ 0,75 m, cả hai đầu). Thuần. */
export function fencePosts(f: StakeFenceSpec): XZ[] {
  const [ax, az] = f.from;
  const [bx, bz] = f.to;
  const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 0.75));
  return Array.from({ length: n + 1 }, (_, i): XZ => [ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n]);
}

export function checkSeaDecor(d: SeaDecorSpec): string[] {
  const out: string[] = [];
  d.fences.forEach((f, i) => {
    if (Math.hypot(f.to[0] - f.from[0], f.to[1] - f.from[1]) > 30) out.push(`seaFloor.fences[${i}]: đoạn rào dài tối đa 30 m`);
  });
  d.boulders.forEach((b, i) => {
    if (!(b.s >= 0.4 && b.s <= 5)) out.push(`seaFloor.boulders[${i}].s: 0,4 … 5`);
  });
  for (const [name, list] of [['coralTrees', d.coralTrees], ['fans', d.fans], ['shells', d.shells]] as const) {
    list.forEach((c, i) => {
      if (c.s !== undefined && !(c.s >= 0.3 && c.s <= 3)) out.push(`seaFloor.${name}[${i}].s: 0,3 … 3`);
    });
  }
  return out;
}
