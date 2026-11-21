/**
 * Ảnh biển chung: mọi biển hiệu, cờ chữ, bảng giấy của một cảnh vẽ vào MỘT canvas 2048 × 2048, mỗi thứ một ô; các
 * tấm biển dùng chung một vật liệu nên `mergeStatic` gộp tất cả thành 1 draw call (trước: mỗi biển 1 draw call).
 * Mỗi lần dựng cảnh (`buildWorld`) gọi `resetSignAtlas()` để bắt đầu ảnh mới. Hết chỗ → biển đó dùng texture riêng.
 * Vật nhiều chữ (mặt bia Vườn Bia) dùng tờ riêng `bia` (2048 × 1024) để không chiếm chỗ biển chung — thêm 1 draw call.
 */
import * as THREE from 'three';
import type { SceneSpec } from './spec';
import { makeCanvasTex, SUNDIAL_HOURS } from './textures';

type Draw = (g: CanvasRenderingContext2D, w: number, h: number) => void;

/** Các tờ ảnh: rộng × cao (px). */
const SHEETS = { chung: [2048, 2048], bia: [2048, 1024] } as const;
export type SignSheet = keyof typeof SHEETS;
/** khe giữa các ô: mipmap không lem màu ô bên cạnh */
const PAD = 6;

interface Atlas {
  w: number;
  h: number;
  ctx: CanvasRenderingContext2D;
  tex: THREE.CanvasTexture;
  mat: THREE.MeshBasicMaterial;
  x: number;
  y: number;
  rowH: number;
}

const atlases = new Map<SignSheet, Atlas>();

function create(sheet: SignSheet): Atlas {
  const [w, h] = SHEETS[sheet];
  const tex = makeCanvasTex(w, h, () => {});
  const ctx = (tex.image as HTMLCanvasElement).getContext('2d')!;
  // alphaTest: ô có viền không vuông (hoành phi tai mây — `kien_truc/hoanh_phi.ts`) để trong suốt phần ngoài; ô khác tô kín
  return { w, h, ctx, tex, mat: new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5 }), x: 0, y: 0, rowH: 0 };
}

/** Bắt đầu ảnh biển mới cho cảnh sắp dựng (cảnh cũ giữ ảnh của nó). */
export function resetSignAtlas(): void {
  atlases.clear();
}

/** Xếp ô `pw` × `ph` px theo hàng (kệ). Trả về góc trên trái, hoặc null nếu hết chỗ. */
function place(a: Atlas, pw: number, ph: number): [number, number] | null {
  if (a.x + pw > a.w) {
    a.x = 0;
    a.y += a.rowH + PAD;
    a.rowH = 0;
  }
  if (a.y + ph > a.h) return null;
  const at: [number, number] = [a.x, a.y];
  a.x += pw + PAD;
  a.rowH = Math.max(a.rowH, ph);
  return at;
}

/** Một ô trên ảnh chung: vật liệu chung + khung uv (u0..u1, v0..v1) của ô. */
export interface SignCell {
  mat: THREE.MeshBasicMaterial;
  u0: number;
  u1: number;
  v0: number;
  v1: number;
}

/**
 * Vẽ `draw` vào một ô `pw` × `ph` px của ảnh chung `sheet`; trả vật liệu chung + khung uv. Hết chỗ → ảnh riêng cho ô
 * này (uv 0..1, thêm 1 draw call).
 */
export function signCell(pw: number, ph: number, draw: Draw, sheet: SignSheet = 'chung'): SignCell {
  let atlas = atlases.get(sheet);
  if (!atlas) {
    atlas = create(sheet);
    atlases.set(sheet, atlas);
  }
  const at = place(atlas, pw, ph);
  if (!at) return { mat: new THREE.MeshBasicMaterial({ map: makeCanvasTex(pw, ph, draw), alphaTest: 0.5 }), u0: 0, u1: 1, v0: 0, v1: 1 };
  const [px, py] = at;
  const { ctx } = atlas;
  ctx.save();
  ctx.translate(px, py);
  ctx.beginPath();
  ctx.rect(0, 0, pw, ph);
  ctx.clip();
  draw(ctx, pw, ph);
  ctx.restore();
  atlas.tex.needsUpdate = true;
  // CanvasTexture lật trục dọc (v = 1 là mép trên canvas)
  return { mat: atlas.mat, u0: px / atlas.w, u1: (px + pw) / atlas.w, v0: 1 - (py + ph) / atlas.h, v1: 1 - py / atlas.h };
}

/** Đổi uv 0..1 của `geo` về khung ô `c`. */
export function fitUv(geo: THREE.BufferGeometry, c: SignCell): void {
  const uv = geo.getAttribute('uv') as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, c.u0 + uv.getX(i) * (c.u1 - c.u0), c.v0 + uv.getY(i) * (c.v1 - c.v0));
}

/**
 * Tấm phẳng `w` × `h` m (mặt nhìn +z) mang hình `draw` vẽ trong ô `pw` × `ph` px của ảnh chung.
 * `fadeable` = vật sẽ đổi độ mờ riêng (mái nhà vào được) → cũng được, vì `rooms.ts` nhân bản vật liệu khi làm mờ.
 */
export function signMesh(w: number, h: number, pw: number, ph: number, draw: Draw, sheet: SignSheet = 'chung'): THREE.Mesh {
  const cell = signCell(pw, ph, draw, sheet);
  const geo = new THREE.PlaneGeometry(w, h);
  fitUv(geo, cell);
  return new THREE.Mesh(geo, cell.mat);
}

/** Mọi chữ sẽ vẽ lên biển / cờ / bảng của cảnh: nạp font "Han Serif" cho các chữ Hán trong đó trước khi dựng. */
export function signText(spec: Pick<SceneSpec, 'buildings' | 'gates' | 'props' | 'gameTables' | 'walls' | 'wallSegments'>): string {
  const gateSigns = [...spec.walls.gates, ...spec.wallSegments.map((s) => s.gate)].flatMap((g) => Object.values(g?.signs ?? {}));
  return [
    ...gateSigns,
    ...spec.buildings.flatMap((b) => [b.title, b.sign ?? '']),
    ...spec.gates.flatMap((g) => [g.title, g.hanTitle ?? '', g.backTitle ?? '']),
    ...spec.props.map((p) => p.text ?? (p.kind === 'nhat-quy' ? SUNDIAL_HOURS : '')),
    ...spec.gameTables.map((t) => t.sign?.han ?? ''),
  ].join('');
}
