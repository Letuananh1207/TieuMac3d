import { applyVariant } from './bienThe';
import { resolveSceneSpec, type ResolvedScene } from './specCheck';

/** Mã cảnh tông môn (nhà, trạm gốc) — file `design/scene/scene.json`. Cảnh vùng: `design/scene/<mã vùng>.json`. */
export const HOME_SCENE = 'tong-mon';

// Vite đọc các file lúc build (glob: chưa có file thì ra object rỗng, không lỗi build).
// Phiên thiết kế ghi các file này; xem decisions/0002-thiet-ke-3d.md. Mỗi vùng một đặc tả (mục 2026-11-13.6).
const found = import.meta.glob('../../../design/scene/*.json', { eager: true, import: 'default' });

/** đường dẫn file → mã cảnh: `scene.json` = tông môn, `<mã>.json` = vùng */
const byId = new Map<string, unknown>();
for (const [path, raw] of Object.entries(found)) {
  const name = path.slice(path.lastIndexOf('/') + 1, -'.json'.length);
  byId.set(name === 'scene' ? HOME_SCENE : name, raw);
}

/**
 * Mã cảnh cũ đã gộp vào cảnh khác (V-335 — R-LANG-2): map Nông trại (`nong-trai`) gộp vào khu nhà `nha-ta` — đường cũ
 * (`?vung=nong-trai`, Canvas 3D) mở khu nhà, đứng ở khu chuồng (`farm.arrive`).
 */
export const SCENE_ALIASES: Readonly<Record<string, string>> = { 'nong-trai': 'nha-ta' };

/** Các vùng đã có cảnh (có file đặc tả riêng) — chỉ vùng có cảnh mới đi được, không khoá theo tiến độ (R-HANH-1). */
export const REGION_SCENES: ReadonlySet<string> = new Set([...byId.keys()].filter((id) => id !== HOME_SCENE));

/** `aliasOf` = mã cũ đã gọi (vd. `nong-trai`) khi mở qua bí danh; không thì `null`. */
export type LoadedScene = ResolvedScene & { id: string; file: string; fromFile: boolean; aliasOf: string | null };

/** Đường dẫn file đặc tả của cảnh `id`, tính từ gốc repo (để in thông báo). */
export function sceneFile(id: string): string {
  return `design/scene/${id === HOME_SCENE ? 'scene' : id}.json`;
}

/** Cảnh đã kiểm. Mã lạ / chưa có file → tông môn (chưa có cả `scene.json` → cảnh mặc định trong code). */
export function loadScene(id: string | null, variant?: { name: string; patch: unknown }): LoadedScene {
  const alias = id && !byId.has(id) && SCENE_ALIASES[id] && byId.has(SCENE_ALIASES[id]) ? SCENE_ALIASES[id] : null;
  const key = alias ?? (id && byId.has(id) ? id : HOME_SCENE);
  const aliasOf = alias ? id : null;
  const raw = byId.get(key);
  if (!variant || raw === undefined) return { ...resolveSceneSpec(raw), id: key, file: sceneFile(key), fromFile: raw !== undefined, aliasOf };
  // biến thể bố cục (chỉ Canvas 3D, `?bocuc=` — scene/bienThe.ts): ghép lên đặc tả rồi kiểm như thường
  const problems: string[] = [];
  const res = resolveSceneSpec(applyVariant(raw, variant.patch, problems));
  return { spec: res.spec, problems: [...problems, ...res.problems], id: key, file: `${sceneFile(key)} + design/scene/bien_the/${variant.name}.json`, fromFile: true, aliasOf };
}
