/**
 * Sổ đăng ký PHẦN CẢNH — phía dữ liệu (thuần: không three, không DOM — `spec.ts` / `vite.config.ts` đọc được).
 *
 * Một phần cảnh (Chợ Đêm, Rừng Nấm, nông trại…) khai báo ở `scene/parts/<tên>.ts`: các trường gốc của `SceneSpec` nó sở hữu
 * (`defaults` — giá trị giữ nguyên cảnh cũ), cách đọc danh sách trong file đặc tả (`lists`) và kiểm chéo (`check`). Danh sách
 * duy nhất: `scene/parts/index.ts`. Phía dựng (three): `scene/partBuild.ts` + `scene/parts/dung.ts`.
 * Thêm phần mới KHÔNG sửa `spec.ts`, `specCheck.ts`, `world.ts`.
 */
import type { SceneSpec } from './spec';

/**
 * Một vùng cỏ trang trí không mọc lên (mặt nạ `coLoaiTru.ts` — R-VA-7): chữ nhật tâm (x; z) cạnh `w` (trục x trước khi quay) ×
 * `d` quay `rotY` độ · tròn · dải dọc đoạn thẳng. Khai ở đây (không ở `coLoaiTru.ts`) để kiểu phần cảnh không vòng import.
 */
export type NoGrassShape =
  | { kind: 'box'; x: number; z: number; w: number; d: number; rotY?: number }
  | { kind: 'circle'; x: number; z: number; r: number }
  | { kind: 'line'; from: [number, number]; to: [number, number]; width: number };

export interface NoGrassZone {
  /** nền gì (in khi `scene:check` báo) */
  what: string;
  shape: NoGrassShape;
  /** lề riêng (m); thiếu = `GRASS_MARGIN` */
  pad?: number;
}

type Obj = Record<string, unknown>;
/** đọc một phần tử danh sách; sai → `null` (bỏ phần tử) và ghi vấn đề vào `out` */
export type ItemParser = (raw: unknown, path: string, out: string[]) => Obj | null;
export type ItemCheck = (o: Obj, path: string) => string[];

/** Bộ đọc danh sách của `specCheck.ts` — truyền vào `lists(t)` để phần cảnh không import `specCheck` (tránh vòng import). */
export interface ListTools {
  /** phần tử: `required` bắt buộc, `optional` có thì kiểm (khuôn = kiểu + giá trị mẫu), `check` báo thêm lỗi */
  item(required: Obj, optional?: Obj, check?: ItemCheck): ItemParser;
  all(...checks: ItemCheck[]): ItemCheck;
  positive(...fields: string[]): ItemCheck;
  range(field: string, lo: number, hi: number): ItemCheck;
  oneOf(field: string, allowed: readonly (string | number)[]): ItemCheck;
  /** `rotY` bội 90 */
  rot: ItemCheck;
  /** khuôn toạ độ [x, z] */
  XZ0: [number, number];
}

/** Đồ dùng cho `check` (tính lười — chỉ tốn khi phần cần). */
export interface CheckTools {
  /** độ cao địa hình (m) tại (x, z) — `terrainHeightFn(spec.terrain, spec.paths)` */
  heightAt(): (x: number, z: number) => number;
}

export interface ScenePart<K extends string = string, D extends object = object> {
  /** mã phần (khoá trong `PART_BUILDS`) */
  key: K;
  /** trường gốc của `SceneSpec` phần này sở hữu + giá trị mặc định (giữ nguyên cảnh cũ — thường tắt / rỗng) */
  defaults: D;
  /** đường dẫn danh sách (vd. `'sandCity.walls'`) → cách đọc một phần tử; danh sách không khai = bộ cố định số phần tử */
  lists?: (t: ListTools) => Record<string, ItemParser>;
  /** đường dẫn trường khuôn `null` (không có = tắt, vd. `'farm.coop.model'`) → cách đọc khi file có trường đó */
  nullable?: (t: ListTools) => Record<string, ItemParser>;
  /** nền / đế của phần mà cỏ, hoa, đá trang trí không mọc lên (mặt nạ chung `coLoaiTru.ts` — R-VA-7) */
  grassFree?: (s: SceneSpec) => NoGrassZone[];
  /** chỗ trên mặt nước (`spec.water`) không chặn người — cầu / bến của phần đi lên được (V-335: cầu ván câu ao làng) */
  waterCuts?: (s: SceneSpec) => { minX: number; maxX: number; minZ: number; maxZ: number }[];
  /** kiểm chéo sau khi ghép (chỉ báo, không sửa) */
  check?: (s: SceneSpec, t: CheckTools) => string[];
}

export function definePart<const K extends string, D extends object>(p: ScenePart<K, D>): ScenePart<K, D> {
  return p;
}

/** Ghép kiểu `defaults` của mọi phần trong danh sách thành một kiểu (để `SceneSpec extends`). */
export type PartSpecsOf<P extends readonly unknown[]> = P extends readonly [ScenePart<string, infer D>, ...infer R] ? D & PartSpecsOf<R> : unknown;
