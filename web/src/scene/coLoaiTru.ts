/**
 * Mặt nạ loại trừ cỏ trang trí (R-VA-7, L-?1): một nguồn duy nhất — dựng từ đặc tả cảnh — liệt kê mọi nền công trình mà búi
 * cỏ / bông hoa / đá rải (`grass.ts`, `coHoa.ts`) không được mọc lên: luống vườn + nền đất nện, sân lát / nền khu / lối /
 * bậc, nền + bậc nhà, lòng cổng, ao + bờ đá, kênh, cầu, hành lang, lan can, chuồng / sân gà / chuồng bò / ao cá nông trại,
 * luống chè, đài đá, chỗ ngồi, đồ trang trí cố định, giếng, đài truyền tống, vòng sáng cổng (`portals`), đế phần cảnh
 * (`ScenePart.grassFree`). Mỗi vùng nới lề `GRASS_MARGIN` (búi cỏ xoè ~0,25 m). `scene:check` + test soát cỏ đã rải
 * (`grassOnBuilt`). Mặt nạ thuần dữ liệu; chỉ `grassSpots` đọc ma trận mesh.
 */
import * as THREE from 'three';
import { GAME_SLOT, type SceneSpec, type XZ } from './spec';
import { SCENE_PARTS } from './parts';
import type { NoGrassShape, NoGrassZone } from './sceneParts';
import { alcoveLayout } from './hocNui';
import { teaBox } from './luongCheLayout';
import { fenceBox, gardenFootprints } from './vuonLayout';

export type { NoGrassShape, NoGrassZone };

/** Lề quanh mỗi nền (m). */
export const GRASS_MARGIN = 0.3;

const box = (x: number, z: number, w: number, d: number, rotY?: number): NoGrassShape => ({ kind: 'box', x, z, w, d, rotY });
const rect = (a: XZ, b: XZ): NoGrassShape => box((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
const line = (from: XZ, to: XZ, width: number): NoGrassShape => ({ kind: 'line', from, to, width });
const circle = (x: number, z: number, r: number): NoGrassShape => ({ kind: 'circle', x, z, r });

/** Mọi nền công trình của cảnh (cỏ trang trí không mọc trong đó). */
export function noGrassZones(s: SceneSpec): NoGrassZone[] {
  const out: NoGrassZone[] = [];
  const add = (what: string, shape: NoGrassShape, pad?: number): void => {
    out.push({ what, shape, pad });
  };
  const t = s.terrain;
  // sân lát / lối / bậc: lề như cũ (`grass.onBuilt` — bục 0,5 m, lối + bậc 0,8 m)
  t.plateaus.forEach((p, i) => p.pave && add(`terrain.plateaus[${i}] (sân lát)`, rect(p.from, p.to), 0.5));
  t.floors.forEach((p, i) => add(`terrain.floors[${i}] (nền khu)`, rect(p.from, p.to)));
  s.paths.forEach((p, i) => add(`paths[${i}]`, line(p.from, p.to, p.width), 0.8));
  t.stairs.forEach((p, i) => add(`terrain.stairs[${i}]`, line(p.from, p.to, p.width), 0.8));
  // nền + hiên + bậc nhà: chân nhà nới 0,5 m mỗi phía (như kiểm đất phẳng `specCheck`)
  for (const b of s.buildings) add(`nhà ${b.id}`, box(b.x, b.z, b.w + 1, b.d + 1, b.rotY));
  for (const g of s.gates) add(`cổng ${g.id}`, box(g.x, g.z, g.width + 1, 3, g.rotY));
  // ao + bờ đá
  s.water.forEach((w, i) =>
    add(`water[${i}] (ao)`, w.r !== undefined ? circle(w.x, w.z, w.r) : box(w.x, w.z, w.w ?? 0, w.d ?? 0, w.rotY), GRASS_MARGIN + 0.5),
  );
  s.channels.forEach((c, i) => c.points.slice(1).forEach((p, k) => add(`channels[${i}]`, line(c.points[k], p, c.width ?? 3), GRASS_MARGIN + 0.5)));
  s.bridges.forEach((b, i) => add(`bridges[${i}]`, box(b.x, b.z, b.width, b.length, b.rotY)));
  s.galleries.forEach((g, i) => add(`galleries[${i}] (hành lang)`, line(g.from, g.to, g.width ?? 3)));
  s.fences.forEach((f, i) => add(`fences[${i}] (lan can)`, line(f.from, f.to, 0.3)));
  // vườn rau: luống + nền đất nện viền đá (không rào) / trong rào
  const g = s.garden;
  for (const f of gardenFootprints(g)) add(`luống ${f.what.slice('garden.plots "'.length, -1)}`, box(f.x, f.z, f.w, f.d));
  if (g.enabled && g.layout === 'mo') g.border.forEach((b, i) => add(`nền vườn [${i}]`, rect(b.from, b.to)));
  if (g.enabled && g.layout !== 'mo') {
    const f = fenceBox(g);
    add('nền vườn (trong rào)', rect([f.x0, f.z0], [f.x1, f.z1]));
  }
  s.teaRows.forEach((r, i) => {
    const b = teaBox(r, s.teaStyle);
    add(`teaRows[${i}] (luống chè)`, box(b.x, b.z, b.w, b.d), 0.2);
  });
  s.terraces.forEach((d, i) => add(`terraces[${i}] (đài đá)`, box(d.x, d.z, d.w, d.d, d.rotY)));
  s.alcoves.forEach((a, i) => {
    const r = alcoveLayout(a).roof;
    add(`alcoves[${i}] (hốc núi)`, rect([r.x0, r.z0], [r.x1, Math.max(r.z1, a.from[1], a.to[1])]));
  });
  s.seats.forEach((c, i) => add(`chỗ ngồi seats[${i}]`, circle(c.x, c.z, 0.5)));
  s.props.forEach((p, i) => add(`props[${i}] (${p.kind})`, circle(p.x, p.z, 0.8 * (p.scale ?? 1))));
  for (const gt of s.gameTables) add(`bàn chơi ${gt.id}`, box(gt.x, gt.z, (gt.boards ?? 1) * GAME_SLOT + 1, 4, gt.rotY));
  if (s.well.enabled) add('giếng', circle(s.well.x, s.well.z, 1.2));
  const tp = s.teleport;
  if (tp.enabled) add('đài truyền tống', circle(tp.center[0], tp.center[1], Math.max(tp.radius, tp.ringRadius + 0.9 + Math.max(0, tp.dais.tiers) * tp.dais.tierWidth)));
  if (s.stoneYard.enabled) add('sân đá', circle(s.stoneYard.center[0], s.stoneYard.center[1], s.stoneYard.radius));
  s.portals.forEach((p, i) => add(`portals[${i}] (vòng sáng)`, rect(p.area.from, p.area.to)));
  for (const p of SCENE_PARTS) for (const z of p.grassFree?.(s) ?? []) out.push(z);
  return out;
}

/** Điểm (x; z) có trong vùng `z` (kể lề) không. */
export function inZone(z: NoGrassZone, x: number, y: number): boolean {
  const m = z.pad ?? GRASS_MARGIN;
  const s = z.shape;
  if (s.kind === 'circle') return Math.hypot(x - s.x, y - s.z) <= s.r + m;
  if (s.kind === 'line') {
    const [ax, az] = s.from;
    const dx = s.to[0] - ax;
    const dz = s.to[1] - az;
    const k = Math.min(1, Math.max(0, ((x - ax) * dx + (y - az) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - (ax + dx * k), y - (az + dz * k)) <= s.width / 2 + m;
  }
  // về hệ của hộp (quay ngược rotY quanh trục y — cùng chiều `rotateXZ`)
  const a = ((s.rotY ?? 0) * Math.PI) / 180;
  const lx = x - s.x;
  const lz = y - s.z;
  const u = lx * Math.cos(a) - lz * Math.sin(a);
  const v = lx * Math.sin(a) + lz * Math.cos(a);
  return Math.abs(u) <= s.w / 2 + m && Math.abs(v) <= s.d / 2 + m;
}

/** Hàm chặn chung cho bộ rải cỏ / hoa / đá: điểm nằm trong vùng nào thì không mọc. Không có vùng → `undefined`. */
export function grassBlocked(s: SceneSpec): ((x: number, z: number) => boolean) | undefined {
  const zones = noGrassZones(s);
  return zones.length ? (x, z) => zones.some((zn) => inZone(zn, x, z)) : undefined;
}

/** Tên mesh búi cỏ / hoa trang trí (đặt ở `grass.ts`, `coHoa.ts`). */
export const GRASS_MESH = 'co-trang-tri';
export const FLOWER_MESH = 'hoa-trang-tri';

/** Gốc mọi búi cỏ / bông hoa đã rải trong cảnh (đọc ma trận các mesh tên `GRASS_MESH` / `FLOWER_MESH`). */
export function grassSpots(scene: THREE.Object3D): { x: number; z: number }[] {
  const out: { x: number; z: number }[] = [];
  const m = new THREE.Matrix4();
  const p = new THREE.Vector3();
  scene.traverse((o) => {
    if (!(o instanceof THREE.InstancedMesh) || (o.name !== GRASS_MESH && o.name !== FLOWER_MESH)) return;
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, m);
      p.setFromMatrixPosition(m);
      out.push({ x: p.x, z: p.z });
    }
  });
  return out;
}

/** Búi cỏ / bông hoa rơi vào vùng loại trừ (`scene:check` báo lỗi). */
export function grassOnBuilt(s: SceneSpec, scene: THREE.Object3D): { what: string; x: number; z: number }[] {
  const zones = noGrassZones(s);
  const out: { what: string; x: number; z: number }[] = [];
  for (const p of grassSpots(scene)) {
    const z = zones.find((zn) => inZone(zn, p.x, p.z));
    if (z) out.push({ what: z.what, ...p });
  }
  return out;
}
