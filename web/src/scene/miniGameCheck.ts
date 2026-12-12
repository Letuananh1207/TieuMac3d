/**
 * Kiểm `miniGames` của đặc tả cảnh (trò nhỏ — V-66 B4; V-360 chỉ còn Đàn cầm): đọc từng mục theo loại (`parseMiniGame`,
 * dùng trong `specCheck.ts`), rồi kiểm chéo với cảnh (`checkMiniGames`): đá tồn tại, chỗ ngồi gần đá. Chữ Hán trên biển /
 * tên đã có kiểm chung (R-HUD-4). Thuần.
 */
import { MINI_GAME_KINDS, type MiniGameSpec, type SceneSpec, type XZ } from './spec';

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isXZ = (v: unknown): v is XZ => Array.isArray(v) && v.length === 2 && num(v[0]) && num(v[1]);
const isIndex = (v: unknown): v is number => num(v) && Number.isInteger(v) && v >= 0;

const FIELDS: Record<MiniGameSpec['kind'], string[]> = {
  'dan-cam': ['kind', 'prop', 'seat', 'guide'],
};

/** Một mục `miniGames[i]`; sai → bỏ cả mục (ghi lý do vào [out]). */
export function parseMiniGame(raw: unknown, path: string, out: string[]): Obj | null {
  if (!isObj(raw)) {
    out.push(`${path}: cần một object — bỏ`);
    return null;
  }
  const kind = raw.kind as MiniGameSpec['kind'];
  if (!(MINI_GAME_KINDS as readonly string[]).includes(kind as string)) {
    out.push(`${path}.kind: chỉ ${MINI_GAME_KINDS.join(' · ')} — bỏ`);
    return null;
  }
  for (const k of Object.keys(raw)) if (!FIELDS[kind].includes(k)) out.push(`${path}.${k}: trường lạ, bỏ qua`);
  const bad: string[] = [];
  if (raw.guide !== undefined && !isXZ(raw.guide)) bad.push(`${path}.guide: cần [x, z]`);
  if (!isIndex(raw.prop)) bad.push(`${path}.prop: cần chỉ số vật`);
  const s = raw.seat;
  if (!isObj(s) || !num(s.dx) || !num(s.dz) || (s.rotY !== undefined && !num(s.rotY))) bad.push(`${path}.seat: cần {dx, dz, rotY?}`);
  if (bad.length) {
    out.push(...bad, `${path}: bỏ phần tử này`);
    return null;
  }
  const res: Obj = {};
  for (const k of FIELDS[kind]) if (raw[k] !== undefined) res[k] = raw[k];
  return res;
}

/** Kiểm chéo `miniGames` với phần còn lại của cảnh. */
export function checkMiniGames(s: SceneSpec): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  s.miniGames.forEach((m, i) => {
    const at = `miniGames[${i}] (${m.kind})`;
    if (seen.has(m.kind)) out.push(`${at}: mỗi cảnh một trò mỗi loại`);
    seen.add(m.kind);
    const p = s.props[m.prop];
    if (!p || p.kind !== 'dan-cam') out.push(`${at}: props[${m.prop}] phải là tảng đá "dan-cam"`);
    if (Math.hypot(m.seat.dx, m.seat.dz) > 2.5) out.push(`${at}: chỗ ngồi xa đá quá 2,5 m`);
  });
  return out;
}
