/**
 * Nông trại Nhà của ta (V-114 — R-NONG-1, concept `design/concept/nong-trai-nha/`): dựng 4 công trình đặt sẵn theo
 * `spec.farm` (`nongSpec.ts`): **chuồng gà** (sân rào tre + chuồng sàn mái ngói, máng, ổ rơm), **ao cá** (`aoCa.ts` — V-117,
 * nước shader, bờ đá cuội, sen, cỏ nến, bến gỗ đi lên được hoặc dãy đệm ngồi câu + biển gỗ — V-123), **chuồng bò con** (rào gỗ, mái ngói nửa đông, máng cỏ, đống rơm), **giàn
 * bầu bí** (3 vòm tre qua lối trục, đi qua dưới được). Khối đứng yên Lambert → `mergeStatic` / `mergeSoft` gộp; vật động
 * (`nongVat.ts`) đánh dấu `markDynamic`. Va chạm: rào sân gà, chuồng bò, ao (chừa bến) chặn, đệm ngồi câu đứng lên được; cột giàn chặn, lòng giàn không.
 */
import * as THREE from 'three';
import type { Colliders } from '../collision/colliders';
import type { Pad } from '../collision/ground';
import { lambert } from './materials';
import { farmHasPens, farmHasPond, farmPondGearOnly, penSwap, stretchXAt, type FarmModelFit, type FarmSpec } from './nongSpec';
import type { GroundY } from './terrainHeight';
import { addTrellis } from './nongGian';
import { Flock } from './gaBay';
import { addCow, addStatic, part, toggleMesh, type Rect, type VineLook } from './nongVat';
import { addPond, type FishSpot } from './aoCa';
import { bakeTransforms, loadStaticModel, staticModelUrl } from './staticModel';
import { markDynamic } from './merge';
import { cowYard } from './boConDi';
import type { Bobber } from './aoCaCau';
import { addFeeder, type Feeder3D } from './thungThucAn';
import { vatNeo } from './vatNeo';
import { vatKey } from './vatTu';
import { CON_NONG, quanhKey } from './vatTuQuanh';
import { roamPlan, type Lead, type RoamPlan } from './raChuong';
import { ThuDan } from './thuDan';
import { TimBay } from './timBay';
import type { Thu } from './thuHinh';

export type { FishSpot, Rect, VineLook };
/** Loài có trong cảnh (thẻ con, vuốt ve). */
export type AnimalKind = 'ga' | 'bo' | Thu;

const BOX = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 6);
const SPHERE = new THREE.SphereGeometry(1, 8, 6);

export interface Farm3D {
  /** chuồng gà / chuồng bò — `null` ở cảnh chỉ có ao (ao làng, khu `ao` — V-335) */
  coop: { rect: Rect; nest: THREE.Vector3 } | null;
  pen: { rect: Rect; trough: THREE.Vector3; /** hướng ra phía máng cỏ */ out: { x: number; z: number } } | null;
  /** chỗ câu: đầu bến (đứng) hoặc từng đệm ngồi câu (V-123) — chỗ đứng / ngồi, phao, vùng hiện nút */
  fishing: FishSpot[];
  /** biển "Ao cá" (nút "Xem ao" — R-NONG-9) */
  pondSign: { rect: Rect; at: THREE.Vector3 } | null;
  /** mặt ao (tâm + bán kính, m) — chạm ao mở bảng ao (R-NONG-9); `null` = cảnh không có ao (khu nhà — V-335, R-LANG-2) */
  pond: { x: number; z: number; r: number } | null;
  /** giàn bầu bí — V-139: đã xoá khỏi nông trại; `null` khi spec không có `trellis` */
  trellis: { rect: Rect; roots: Record<'bau' | 'dua-leo', THREE.Vector3> } | null;
  pads: Pad[];
  /** thùng thức ăn chung (V-145, R-NONG-14); `null` = cảnh không có */
  feeder: Feeder3D | null;
  /** chỗ đứng từng con lúc này (cùng thứ tự đàn / `thu`) + y nền (m) — thẻ con R-NONG-15, vuốt ve R-NONG-19 */
  animals(): Record<AnimalKind, readonly { x: number; z: number }[]> & { y: number };
  /** y dưới con (nền / mặt nước khi vịt bơi) */
  baseY(k: AnimalKind, i: number): number;
  /** vuốt ve (R-NONG-19): con đứng chờ [sec] giây quay về (fx, fz) · vui (nhảy + tim; [big] = lần đầu trong giờ) */
  hold(k: AnimalKind, i: number, sec: number, fx: number, fz: number): void;
  pet(k: AnimalKind, i: number, big: boolean): void;
  /** dắt đi dạo (R-NONG-20): con rời đàn, bước tới [to] (đích + tốc độ khung này; [snap] = đặt thẳng); `null` = thôi dắt, về bãi / chuồng */
  lead(k: AnimalKind, i: number, to: Lead | null, snap?: boolean): void;
  /** giờ VN đã đặt (`null` = chưa) + giờ ra bãi [from, to) của kế hoạch (`null` = cảnh không có ra / về) — R-NONG-18/20 */
  hour(): number | null;
  roamHours: { from: number; to: number } | null;
  /** giờ VN (ngày ra bãi, đêm về — R-NONG-18) */
  setHour(h: number): void;
  setCoop(grain: boolean, eggs: boolean): void;
  setPen(hay: boolean, milk: boolean): void;
  /** đàn trong sân / chuồng (R-NONG-13/17): màu từng con gà (`true` = nâu) theo thứ tự, số bò con (0–2 — L-32: đúng số đã thả, 0 = chuồng trống), số vịt / ngỗng / thỏ */
  setHerd(brownHens: readonly boolean[], cows: number, thu?: Partial<Record<Thu, number>>): void;
  setVine(vine: 'bau' | 'dua-leo', look: VineLook): void;
  /** ao cấm câu (R-NONG-16): dấu khoá trên đệm + thẻ khoá ở biển */
  setPondLock(on: boolean): void;
  /** số cá trong ao (R-NONG-10, L-32): bóng cá trong nước hiện đúng số đó */
  setPondFish(n: number): void;
  bobber: Bobber;
  /** [eye] = vị trí camera (giàn mờ khi camera dưới vòm); [player] = chỗ người chơi (bò quay nhìn khi lại gần) */
  update(dt: number, eye?: { x: number; y: number; z: number }, player?: { x: number; z: number }): void;
}

/** Hộp màu [c] tâm (x, y, z) cỡ (w, h, d), xoay quanh y [ry]. */
function block(g: THREE.Group, c: string, x: number, y: number, z: number, w: number, h: number, d: number, ry = 0, rx = 0): THREE.Mesh {
  const m = new THREE.Mesh(BOX, lambert(c));
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  m.rotation.set(rx, ry, 0);
  g.add(m);
  return m;
}

/** Cột tròn đứng từ y0 cao h. */
function post(g: THREE.Group, c: string, x: number, y0: number, z: number, r: number, h: number): void {
  const m = new THREE.Mesh(CYL, lambert(c));
  m.position.set(x, y0 + h / 2, z);
  m.scale.set(r, h, r);
  g.add(m);
}

/** Mái hai dốc (nóc dọc trục x) phủ w × d, chân mái ở y, cao thêm rise; đầu hồi lấp bằng lăng trụ màu [gable]. */
function gableRoof(g: THREE.Group, tile: string, gable: string, x: number, y: number, z: number, w: number, d: number, rise: number): void {
  const half = d / 2;
  const slope = Math.atan2(rise, half);
  const len = Math.hypot(rise, half) + 0.15;
  for (const s of [-1, 1]) block(g, tile, x, y + rise / 2, z + (s * half) / 2, w + 0.3, 0.08, len, 0, s * slope);
  block(g, tile, x, y + rise + 0.03, z, w + 0.35, 0.1, 0.14);
  // đầu hồi: lăng trụ tam giác (mặt cắt trong yz) chạy dọc x
  const shape = new THREE.Shape([new THREE.Vector2(-half, 0), new THREE.Vector2(half, 0), new THREE.Vector2(0, rise * 0.95)]);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: w - 0.05, bevelEnabled: false }).translate(0, 0, -(w - 0.05) / 2).rotateY(Math.PI / 2);
  const p = new THREE.Mesh(geo, lambert(gable));
  p.position.set(x, y, z);
  g.add(p);
}

/** Rào quanh ô [r]: trụ mỗi [every] m + [rails] thanh ngang (hoặc nan dọc dày nếu [slats]). */
function fence(g: THREE.Group, r: Rect, y: number, h: number, c: string, every: number, rails: number[], slats: boolean, skip?: (x: number, z: number) => boolean): void {
  const sides: [number, number, number, number][] = [
    [r.x0, r.z0, r.x1, r.z0],
    [r.x1, r.z0, r.x1, r.z1],
    [r.x1, r.z1, r.x0, r.z1],
    [r.x0, r.z1, r.x0, r.z0],
  ];
  for (const [ax, az, bx, bz] of sides) {
    const len = Math.hypot(bx - ax, bz - az);
    const n = Math.max(1, Math.round(len / every));
    for (let i = 0; i <= n; i++) {
      const x = ax + ((bx - ax) * i) / n;
      const z = az + ((bz - az) * i) / n;
      if (!skip?.(x, z)) post(g, c, x, y, z, 0.055, h + 0.1);
    }
    const along = ax === bx ? 'z' : 'x';
    for (const ry of rails) block(g, c, (ax + bx) / 2, y + ry, (az + bz) / 2, along === 'x' ? len : 0.05, 0.05, along === 'z' ? len : 0.05);
    if (slats) {
      const m = Math.round(len / 0.16);
      for (let i = 1; i < m; i++) {
        const x = ax + ((bx - ax) * i) / m;
        const z = az + ((bz - az) * i) / m;
        post(g, c, x, y, z, 0.022, h - 0.04 * (i % 2));
      }
    }
  }
}

const rectOf = (x: number, z: number, w: number, d: number): Rect => ({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });

/**
 * Co model Tripo của nông trại (`coop.model`, `cowPen.model` — gốc `root` = tâm công trình trên nền): ngang `fit` × `fitZ`,
 * cao theo `fit` rồi kéo / dẹt từng khúc quanh `cut` (`sy` dưới, `syTop` trên — liền mạch ở `cut`), kéo ngang dải `stretchX`, xoay `rotY`.
 */
export function placeFarmModel(root: THREE.Object3D, cm: FarmModelFit): void {
  const size = new THREE.Box3().setFromObject(root).getSize(new THREE.Vector3());
  const k = cm.fit / (size.x || 1);
  root.scale.set(k, k, (cm.fitZ ?? cm.fit) / (size.z || 1));
  const cut = cm.cut ?? Infinity;
  const top = cm.syTop ?? cm.sy;
  const wrap = new THREE.Group();
  wrap.add(root);
  for (const mesh of bakeTransforms(wrap)) {
    const pos = mesh.geometry.getAttribute('position');
    for (let i = 0; i < pos.count; i++) {
      const h = pos.getY(i);
      pos.setY(i, h <= cut ? h * cm.sy : cut * cm.sy + (h - cut) * top);
      if (cm.stretchX) pos.setX(i, stretchXAt(pos.getX(i), cm.stretchX));
    }
    pos.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
    mesh.geometry.computeBoundingBox();
    mesh.geometry.computeBoundingSphere();
    root.add(mesh); // lưới đã mang toạ độ cảnh co sẵn → `root` về đơn vị
  }
  root.scale.set(1, 1, 1);
  root.rotation.y = THREE.MathUtils.degToRad(cm.rotY);
  root.removeFromParent();
}

/** Chuồng gà + sân (R-NONG-1, R-NONG-2). */
function addCoop(scene: THREE.Scene, colliders: Colliders, f: FarmSpec, y: number, plan: RoamPlan | null) {
  const g = new THREE.Group();
  const c = f.colors;
  const { x, z, w, d } = f.coop;
  const r = rectOf(x, z, w, d);
  fence(g, r, y, 0.7, c.bamboo, 1.2, [0.18, 0.62], true);
  colliders.add(x, z, w, d);
  // chuồng sàn góc tây bắc: sàn cao 0,5 trên 4 chân, thân ván, mái ngói hai dốc, cửa nhìn nam
  const hx = r.x0 + 1.7;
  const hz = r.z0 + 1.3;
  const hy = y + 0.55;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) post(g, c.darkWood, hx + sx * 1.2, y, hz + sz * 0.85, 0.07, 0.6);
  block(g, c.wood, hx, hy + 0.04, hz, 2.8, 0.1, 2.0);
  block(g, c.wood, hx, hy + 0.72, hz, 2.6, 1.36, 1.8);
  block(g, '#3a2c22', hx - 0.45, hy + 0.55, hz + 0.91, 0.6, 0.8, 0.04); // ô cửa tối
  gableRoof(g, c.tile, c.wood, hx, hy + 1.4, hz, 2.8, 2.3, 0.85);
  block(g, c.wood, hx - 0.45, y + 0.3, hz + 1.45, 0.55, 0.05, 1.2, 0, -0.45); // cầu thang gà
  // ổ rơm bên phải cửa
  const nest = new THREE.Vector3(hx + 0.7, hy + 0.15, hz + 1.15);
  block(g, c.wood, nest.x, nest.y - 0.05, nest.z, 0.7, 0.12, 0.45);
  const straw = new THREE.Mesh(SPHERE, lambert(c.straw));
  straw.position.set(nest.x, nest.y + 0.02, nest.z);
  straw.scale.set(0.32, 0.08, 0.2);
  g.add(straw);
  // máng gỗ + đĩa nước đá
  block(g, c.wood, r.x1 - 1.5, y + 0.12, r.z1 - 0.8, 1.3, 0.22, 0.32);
  const dish = new THREE.Mesh(CYL, lambert(c.stoneTop));
  dish.position.set(r.x0 + 0.9, y + 0.05, r.z1 - 0.8);
  dish.scale.set(0.35, 0.1, 0.35);
  g.add(dish);
  addStatic(scene, g);
  // model Tripo (V-118) thay chòi + rào + máng + bát code: ổ rơm, ô chòi theo model; code giữ tới khi nạp xong (lỗi → giữ code)
  const cm = f.coop.model;
  const url = cm ? staticModelUrl('chuong-ga') : null;
  let avoid: Rect = { x0: hx - 1.4, x1: hx + 1.4, z0: hz - 1.0, z1: hz + 1.6 };
  if (cm && url) {
    nest.set(x + cm.nest[0], y + cm.nest[1], z + cm.nest[2]);
    avoid = { x0: x + cm.hut[0], z0: z + cm.hut[1], x1: x + cm.hut[2], z1: z + cm.hut[3] };
    swapInModel(scene, g, 'chuong-ga', url, cm, x, y, z);
  }
  // ổ trứng mang từ 鸡蛋 (L-?1): neo đúng ổ (model: điểm `nest` của model), không phải tâm sân
  vatNeo.markBox(vatKey.trung, new THREE.Box3(new THREE.Vector3(nest.x - 0.35, nest.y - 0.1, nest.z - 0.25), new THREE.Vector3(nest.x + 0.35, nest.y + 0.2, nest.z + 0.25)));
  const eggs = toggleMesh(scene, [0, 1, 2].map((i) => part(SPHERE, '#f3e7d0', [nest.x - 0.13 + i * 0.13, nest.y + 0.09, nest.z + (i % 2) * 0.05], [0.055, 0.07, 0.055])));
  const grainAt = { x: x + 1, z: r.z1 - 1.5 };
  let seed = 3;
  const rnd = (): number => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const grain = toggleMesh(scene, Array.from({ length: 36 }, () => part(BOX, '#e6c25a', [grainAt.x + (rnd() - 0.5) * 1.4, y + 0.02, grainAt.z + (rnd() - 0.5) * 1.0], [0.04, 0.02, 0.04])));
  const flock = new Flock(scene, f.coop.chickens, r, avoid, y, [c.chicken, c.hen], f.coop.chickenModel, plan); // gà model: V-20261120-133
  return { rect: r, nest, eggs, grain, grainAt, flock, avoid };
}

/** Thay khối code [g] bằng model `design/models/<id>.glb` đặt theo [fit] ở (x, y, z) khi nạp xong; lỗi → giữ code. */
function swapInModel(scene: THREE.Scene, g: THREE.Group, id: string, url: string, fit: FarmModelFit, x: number, y: number, z: number): void {
  loadStaticModel(url)
    .then((m) => {
      placeFarmModel(m, fit);
      m.position.set(x, y + fit.y, z);
      markDynamic(m);
      scene.add(m);
      g.removeFromParent();
      g.traverse((o) => {
        if (o instanceof THREE.Mesh) o.geometry.dispose();
      });
    })
    .catch((e: unknown) => {
      console.warn(`${id}.glb nạp lỗi — giữ bản code`, e);
    });
}

/** Chuồng bò con (R-NONG-1, R-NONG-4). */
function addCowPen(scene: THREE.Scene, colliders: Colliders, f: FarmSpec, y: number, plan: RoamPlan | null) {
  const g = new THREE.Group();
  const c = f.colors;
  const { x, z, w, d } = f.cowPen;
  // xoay cả chuồng quanh tâm (rotY: bội của 90 độ; 0 = máng cỏ ở rào tây) — dựng theo toạ độ gốc, nhóm xoay, điểm tương tác qua `P`
  const th = ((f.cowPen.rotY ?? 0) * Math.PI) / 180;
  const cs = Math.round(Math.cos(th));
  const sn = Math.round(Math.sin(th));
  const P = (lx: number, lz: number): { x: number; z: number } => ({ x: x + (lx - x) * cs + (lz - z) * sn, z: z - (lx - x) * sn + (lz - z) * cs });
  g.rotation.y = th;
  g.position.set(x - (x * cs + z * sn), 0, z - (-x * sn + z * cs));
  const swap = penSwap(f.cowPen);
  const r = swap ? rectOf(x, z, d, w) : rectOf(x, z, w, d);
  const lr = rectOf(x, z, w, d); // khung trước khi xoay
  fence(g, lr, y, 0.95, c.wood, 1.25, [0.45, 0.85], false);
  colliders.add(x, z, swap ? d : w, swap ? w : d);
  // mái ngói che nửa đông: 4 cột + mái hai dốc (nóc dọc x)
  const sx0 = x + 0.1;
  const sx1 = lr.x1 - 0.2;
  for (const px of [sx0, sx1]) for (const pz of [lr.z0 + 0.25, lr.z1 - 0.25]) post(g, c.darkWood, px, y, pz, 0.08, 2.0);
  gableRoof(g, c.tile, c.darkWood, (sx0 + sx1) / 2, y + 2.0, z, sx1 - sx0 + 0.4, d - 0.1, 0.8);
  // đống rơm dưới mái, máng cỏ sát rào tây (đứng ngoài rào cho ăn)
  for (const [dx, dz, s] of [[0.9, -0.9, 0.55], [1.4, 0.6, 0.45], [0.5, 0.9, 0.4]]) {
    const hay = new THREE.Mesh(SPHERE, lambert(c.straw));
    hay.position.set(x + dx, y + s * 0.4, z + dz);
    hay.scale.set(s, s * 0.6, s * 0.9);
    g.add(hay);
  }
  const lt = new THREE.Vector3(lr.x0 + 0.45, y, z); // máng cỏ (toạ độ trước xoay)
  block(g, c.wood, lt.x, y + 0.25, lt.z, 0.45, 0.3, 1.6);
  block(g, '#3a2c22', lt.x, y + 0.38, lt.z, 0.33, 0.06, 1.45);
  const trough = new THREE.Vector3(P(lt.x, lt.z).x, y, P(lt.x, lt.z).z);
  // ghế đẩu + bình sữa ngoài góc đông nam
  const jx = lr.x1 + 0.55;
  const jz = lr.z1 - 0.4;
  block(g, c.wood, jx, y + 0.3, jz, 0.42, 0.06, 0.42);
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) post(g, c.wood, jx + a * 0.15, y, jz + b * 0.15, 0.025, 0.3);
  const jug = new THREE.Mesh(SPHERE, lambert('#b07a52'));
  jug.position.set(jx, y + 0.55, jz);
  jug.scale.set(0.16, 0.22, 0.16);
  g.add(jug);
  vatNeo.mark(vatKey.sua, jug); // bình sữa mang từ 牛奶 (L-?1) — lưới con trong nhóm chuồng đã xoay
  addStatic(scene, g);
  // phần động (cỏ trong máng, bình sữa): thân dài theo trục máng → xoay cùng chuồng bằng hoán đổi kích thước khi quay 90 / 270
  let alongX = swap;
  let hayY = y + 0.44;
  let jw = P(jx, jz);
  let jm = P(jx - 0.55, jz);
  let cp = P(x - 0.2, z);
  // model Tripo (V-20261119-118) thay lán + rào + máng + rơm + bình code: bò, cỏ, xô sữa, ghế theo model; code giữ tới khi nạp xong
  const pm = f.cowPen.model;
  const url = pm ? staticModelUrl('chuong-bo') : null;
  if (pm && url) {
    trough.set(x + pm.trough[0], y, z + pm.trough[2]);
    hayY = y + pm.trough[1];
    alongX = Math.round(pm.rotY / 90) % 2 === 0; // máng của model dọc trục x của model
    jw = { x: x + pm.jug[0], z: z + pm.jug[1] };
    jm = { x: x + pm.milk[0], z: z + pm.milk[1] };
    cp = { x: x + pm.cow[0], z: z + pm.cow[1] };
    vatNeo.markBox(vatKey.sua, new THREE.Box3(new THREE.Vector3(jw.x - 0.25, y, jw.z - 0.25), new THREE.Vector3(jw.x + 0.25, y + 0.8, jw.z + 0.25))); // ghế + bình của model
    swapInModel(scene, g, 'chuong-bo', url, pm, x, y, z);
  }
  colliders.add(jw.x, jw.z, 0.5, 0.5);
  const len = (pm && url && pm.troughLen) || 1.4; // cỏ dài theo máng (máng kéo ngang — V-20261120-124)
  const hs = alongX ? ([len, 0.32] as const) : ([0.32, len] as const);
  const hs2 = alongX ? ([len * 0.43, 0.18] as const) : ([0.18, len * 0.43] as const);
  const hayIn = toggleMesh(scene, [part(BOX, c.straw, [trough.x, hayY, trough.z], [hs[0], 0.1, hs[1]]), part(SPHERE, c.straw, [trough.x, hayY + 0.06, trough.z], [hs2[0], 0.08, hs2[1]])]);
  const milk = toggleMesh(scene, [part(CYL, '#9aa0a0', [jm.x, y + 0.17, jm.z], [0.15, 0.34, 0.15]), part(CYL, '#fbfaf4', [jm.x, y + 0.35, jm.z], [0.13, 0.02, 0.13])]);
  // bò quay mặt ra máng (model: hướng từ chỗ đứng tới máng; code: như cũ)
  const face = pm && url ? Math.atan2(trough.x - cp.x, trough.z - cp.z) : -Math.PI / 2 + th;
  // bò đi lại trong ô `roam.area` (V-20261120-124); không có → đứng yên như cũ
  const roam = f.cowPen.roam;
  const yard = roam ? cowYard(roam, x, z, trough) : null;
  const cow = addCow(scene, cp.x, y, cp.z, face, c.cow, roam && yard ? { roam, yard, plan, idx: 0 } : null);
  const out = { x: -cs, z: sn }; // hướng từ trong chuồng ra phía máng cỏ / lối vào
  // bò con thứ hai (mua thả từ Kho nông trại — R-NONG-13): dựng khi cần, cạnh con đầu, đi lại cùng ô
  const all = [cow];
  const cows: typeof all = [cow]; // bò đang có (L-32: đúng số đã thả — 0…2); con dư ẩn
  const setCows = (n: number): void => {
    if (n >= 2 && all.length < 2) {
      const at = roam ? { x: cp.x + 0.9, z: cp.z + 0.5 } : { x: cp.x + 0.9 * Math.sign(trough.x - cp.x || 1), z: cp.z + 0.8 };
      all.push(addCow(scene, at.x, y, at.z, face + 0.6, c.cow, roam && yard ? { roam, yard, plan, idx: 1 } : null, 29));
    }
    cows.length = 0;
    all.forEach((b, i) => {
      b.root.visible = i < n;
      if (i < n) cows.push(b);
    });
  };
  // ô thỏ đứng (V-196): ô bò đứng, không có → lòng chuồng chừa rào 0,6 m
  const inner: Rect = yard ?? { x0: r.x0 + 0.6, x1: r.x1 - 0.6, z0: r.z0 + 0.6, z1: r.z1 - 0.6 };
  return { rect: r, trough, hayIn, milk, cows, setCows, out, inner };
}

/**
 * Dựng nông trại (`spec.farm.enabled`); tắt → `null`. Nền nhà nằm trên bục phẳng → độ cao lấy ở tâm từng công trình.
 * [rich] = mức đồ hoạ đủ (nước ao có vân sáng — R-HIEU-1).
 */
export function addFarm(scene: THREE.Scene, colliders: Colliders, f: FarmSpec, groundY: GroundY, rich = true): Farm3D | null {
  if (!f.enabled) return null;
  const hasPond = farmHasPond(f);
  const gearOnly = farmPondGearOnly(f);
  const pondAt = hasPond ? { x: f.pond.x, z: f.pond.z, r: f.pond.r } : null;
  const pond = hasPond
    ? gearOnly
      ? addPond(scene, colliders, f, groundY(f.pond.pierFrom[0], f.pond.pierFrom[1]), rich, undefined, { deckY: groundY(f.pond.pierFrom[0], f.pond.pierFrom[1]) + f.pond.deckY })
      : addPond(scene, colliders, f, groundY(f.pond.x, f.pond.z), rich)
    : null;
  const pens = farmHasPens(f) ? addPens(scene, colliders, f, groundY, rich, hasPond && !gearOnly ? pondAt : null) : null;
  return {
    coop: pens ? { rect: pens.coop.rect, nest: pens.coop.nest } : null,
    pen: pens ? { rect: pens.pen.rect, trough: pens.pen.trough, out: pens.pen.out } : null,
    fishing: pond?.spots ?? [],
    pondSign: pond?.sign ?? null,
    pond: pondAt,
    trellis: pens?.tr ? { rect: pens.tr.rect, roots: pens.tr.roots } : null,
    pads: pond?.pads ?? [],
    bobber: pond?.bobber ?? NO_BOBBER,
    feeder: pens?.feeder ?? null,
    animals: () => pens?.animals() ?? { ga: [], bo: [], vit: [], ngong: [], tho: [], y: 0 },
    baseY: (k, i) => pens?.baseY(k, i) ?? 0,
    hold: (k, i, sec, fx, fz) => pens?.hold(k, i, sec, fx, fz),
    pet: (k, i, big) => pens?.pet(k, i, big),
    lead: (k, i, to, snap) => pens?.lead(k, i, to, snap),
    hour: () => pens?.hour() ?? null,
    roamHours: pens?.roamHours ?? null,
    setHour: (h) => pens?.setHour(h),
    setCoop: (grain, eggs) => pens?.setCoop(grain, eggs),
    setPen: (hay, milk) => pens?.setPen(hay, milk),
    setHerd: (brownHens, cows, n) => pens?.setHerd(brownHens, cows, n),
    setVine: (vine, look) => pens?.setVine(vine, look),
    setPondLock: (on) => pond?.setLock(on),
    setPondFish: (n) => pond?.setFish(n),
    update(dt, eye, player) {
      pens?.update(dt, eye, player);
      pond?.update(dt);
    },
  };
}

/** Cảnh không có ao: phao không bao giờ hiện. */
const NO_BOBBER = { set: () => undefined, update: () => undefined, active: false, at: new THREE.Vector3() } as unknown as Bobber;

/** Chuồng gà + chuồng bò + giàn + thùng thức ăn + vịt / ngỗng / thỏ (khu `du`, `chuong`); [pond] = ao cho vịt bơi (`null` = không ao). */
function addPens(scene: THREE.Scene, colliders: Colliders, f: FarmSpec, groundY: GroundY, _rich: boolean, pond: { x: number; z: number; r: number } | null) {
  const plan = f.roam ? roamPlan(f.roam, pond) : null; // ngày ra bãi, đêm về (V-196)
  const coop = addCoop(scene, colliders, f, groundY(f.coop.x, f.coop.z), plan);
  const pen = addCowPen(scene, colliders, f, groundY(f.cowPen.x, f.cowPen.z), plan);
  const tr = f.trellis ? addTrellis(scene, colliders, { ...f, trellis: f.trellis }, groundY) : null;
  const feeder = f.feeder ? addFeeder(scene, colliders, f, groundY(f.feeder.x, f.feeder.z)) : null;
  const yAt = groundY(f.coop.x, f.coop.z);
  // vịt · ngỗng · thỏ (V-196; model Tripo V-20261122-197, thiếu file → khối tạm), tim vuốt ve (R-NONG-19)
  const thu = new ThuDan(scene, { coop: coop.rect, avoid: coop.avoid, pen: pen.inner, y: yAt, waterY: pond ? groundY(pond.x, pond.z) + 0.06 : yAt, pond }, plan);
  const hearts = new TimBay(scene);
  let hour: number | null = null;
  const spotsOf = (k: AnimalKind): readonly { x: number; z: number }[] => (k === 'ga' ? coop.flock.spots() : k === 'bo' ? pen.cows.map((c) => c.root.position) : thu.spots(k));
  const lift: Record<AnimalKind, number> = { ga: 0.55, bo: 1.3, vit: 0.5, ngong: 0.68, tho: 0.42 };
  // sổ Quanh ta (R-VAT-1): bong bóng 鸡 牛 鸭子 鹅 兔子 đi theo từng con đang ở nông trại
  const yOf = (k: AnimalKind, i: number): number => (k === 'ga' || k === 'bo' ? yAt : thu.baseY(k, i));
  for (const k of CON_NONG) vatNeo.setParts(quanhKey.con(k), () => spotsOf(k).map((p, i) => ({ x: p.x, z: p.z, top: yOf(k, i) + lift[k], r: 0.4 })));
  const api: Pick<Farm3D, 'animals' | 'baseY' | 'hold' | 'pet' | 'lead' | 'hour' | 'roamHours' | 'setHour' | 'setCoop' | 'setPen' | 'setHerd' | 'setVine' | 'update'> = {
    animals: () => ({ ga: spotsOf('ga'), bo: spotsOf('bo'), vit: spotsOf('vit'), ngong: spotsOf('ngong'), tho: spotsOf('tho'), y: yAt }),
    baseY: (k, i) => (k === 'ga' || k === 'bo' ? yAt : thu.baseY(k, i)),
    hold(k, i, sec, fx, fz) {
      if (k === 'ga') coop.flock.hold(i, sec, fx, fz);
      else if (k !== 'bo') thu.hold(k, i, sec, fx, fz);
    },
    pet(k, i, big) {
      const p = spotsOf(k)[i];
      if (!p) return;
      if (k === 'ga') coop.flock.cheer(i);
      else if (k === 'bo') pen.cows[i]?.cheer();
      else thu.cheer(k, i);
      hearts.burst(p.x, (k === 'ga' || k === 'bo' ? yAt : thu.baseY(k, i)) + lift[k], p.z, big);
    },
    lead(k, i, to, snap) {
      if (k === 'ga') coop.flock.lead(i, to, snap);
      else if (k === 'bo') pen.cows[i]?.lead(to, snap);
      else thu.lead(k, i, to, snap);
    },
    hour: () => hour,
    roamHours: plan ? { from: plan.outFrom, to: plan.outTo } : null,
    setHour(h) {
      hour = h;
      coop.flock.setHour(h);
      thu.setHour(h);
    },
    setCoop(grain, eggs) {
      coop.grain.visible = grain;
      coop.eggs.visible = eggs;
      coop.flock.setFood(grain ? coop.grainAt : null);
    },
    setPen(hay, milk) {
      pen.hayIn.visible = hay;
      pen.milk.visible = milk;
    },
    setHerd(brownHens, cows, n) {
      coop.flock.setFlock(brownHens);
      pen.setCows(cows);
      if (n) thu.setCounts(n);
    },
    setVine(vine, look) {
      tr?.vines[vine].set(look);
    },
    update(dt, eye, player) {
      tr?.fade(dt, eye);
      coop.flock.update(dt);
      for (const cow of pen.cows) cow.update(dt, { hay: pen.hayIn.visible, player, hour });
      thu.update(dt);
      hearts.update(dt, eye);
    },
  };
  return { ...api, coop, pen, tr, feeder };
}
