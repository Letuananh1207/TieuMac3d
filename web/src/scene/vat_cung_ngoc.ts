/**
 * Long Cung (V-110, concept `design/concept/cung-ngoc-day-bien/`): Cung Vỏ Sò trên nền san hô, bãi cát trắng
 * viền cuội, hang đá, vỏ trai ngọc, cột san hô cửa lặn, san hô, rong, vệt nắng xiên, bong bóng, đàn cá.
 *
 * "Dưới nước" không có hậu kỳ: màu trời / sương xanh ngọc (đặc tả cảnh) + vệt nắng là dải cộng màu cố định (1 draw call) +
 * bong bóng, cá InstancedMesh (mỗi thứ 1 draw call, động). Khối tĩnh (cung, nền, hang, trai, cột, cát) là Lambert → `mergeSoft`
 * gộp thành khối mềm bóng nướng sẵn. San hô 2 dáng, rong (lay theo gió chung), cuội, ngọc: InstancedMesh. Không đèn thật.
 */
import * as THREE from 'three';
import type { Colliders } from '../collision/colliders';
import type { Pad } from '../collision/ground';
import type { SeaFloorSpec } from './cungNgocSpec';
import { townFootprints } from './congTrinhBienSpec';
import { addSeaTown } from './congTrinhBien';
import { addPalace } from './cungVoSo';
import { addBubbles, addFish } from './dongBien';
import { addCreatures } from './sinhVatBien';
import { swimWorld } from './vungBoi';
import { dayNightTag, lambert } from './materials';
import { addBioGlow, addPlankton, type GlowSpot } from './phatSangBien';
import { anemoneGeometry, branchCoralGeometry, instMaterial, onPath, PEBBLE_GAP, pebbleGeometry, shadeY, tubeCoralGeometry, v3, type V3 } from './hinhBien';
import { seededRandom } from './random';
import type { SceneSpec } from './spec';
import type { GroundY } from './terrainHeight';
import { addSeaDecor, DecorCells } from './trangTriBien';
import { finish } from './trees';
import { isSoft } from './look';

export interface SeaFloor3D {
  /** mặt nền san hô hai bậc (đi lên được) */
  pads: Pad[];
  glow?: V3[]; // tâm đèn minh châu (quầng giả)
  /** `player`: ẩn ô vật trang trí nhỏ ở xa (V-278 — `trangTriBienSpec.ts`); `eye`: camera (mái giảng điện — V-336) */
  update(dt: number, player?: { x: number; z: number }, eye?: { x: number; y: number; z: number }): void;
}

/* ---------- vật rải quanh sân ---------- */
/** Hang đá: gò đá cục mịch + 2 tảng, vòm đá + miệng hang tối nhìn +z (trước quay). */
function addCave(scene: THREE.Scene, colliders: Colliders, cv: SeaFloorSpec['caves'][number], i: number, f: SeaFloorSpec, y: number, rand: () => number): void {
  const g = new THREE.Group();
  g.position.set(cv.x, y, cv.z);
  g.rotation.y = ((cv.rotY ?? 0) * Math.PI) / 180;
  const r = cv.r;
  const rock = f.colors.rock[i % 2];
  const mound = new THREE.IcosahedronGeometry(1, 1);
  const mp = mound.getAttribute('position');
  for (let k = 0; k < mp.count; k++) {
    const j = 0.9 + rand() * 0.2;
    mp.setXYZ(k, mp.getX(k) * j, mp.getY(k) * j, mp.getZ(k) * j);
  }
  // đỉnh cùng chỗ của các mặt khác nhau lệch khác nhau → nứt; gộp lại theo vị trí gốc
  mound.deleteAttribute('normal');
  mound.deleteAttribute('uv');
  const merged = mergeVerticesByIndex(mound);
  merged.scale(r, r * 0.62, r * 0.75);
  merged.computeVertexNormals();
  const add = (geo: THREE.BufferGeometry, color: string, x: number, yy: number, z: number): void => {
    const m = new THREE.Mesh(geo, lambert(color));
    m.position.set(x, yy, z);
    g.add(m);
  };
  add(merged, rock, 0, 0, 0);
  add(new THREE.DodecahedronGeometry(r * 0.42, 0), f.colors.rock[(i + 1) % 2], r * 0.78, r * 0.08, -r * 0.18);
  add(new THREE.DodecahedronGeometry(r * 0.32, 0), rock, -r * 0.82, r * 0.02, -r * 0.05);
  const hole = 0.4 * r;
  add(new THREE.TorusGeometry(hole, 0.13 * r, 5, 10, Math.PI), rock, 0, 0, 0.8 * r);
  add(new THREE.CircleGeometry(hole, 10, 0, Math.PI), f.colors.cave, 0, 0, 0.8 * r);
  scene.add(g);
  colliders.addCircle(cv.x, cv.z, r * 0.85);
}

/** Gộp đỉnh trùng vị trí (Icosahedron không chỉ mục) để méo đỉnh không làm nứt mặt: dựng lại có chỉ mục. */
function mergeVerticesByIndex(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const pos = g.getAttribute('position');
  const key = new Map<string, number>();
  const out: number[] = [];
  const idx: number[] = [];
  const first: [number, number, number][] = [];
  for (let i = 0; i < pos.count; i++) {
    // làm tròn theo vị trí trước méo: dùng hướng (đỉnh trên mặt cầu đơn vị ±20 %) — hướng chuẩn hoá đủ phân biệt
    const v = v3(pos.getX(i), pos.getY(i), pos.getZ(i));
    const d = v.clone().normalize();
    const k = `${d.x.toFixed(3)},${d.y.toFixed(3)},${d.z.toFixed(3)}`;
    let at = key.get(k);
    if (at === undefined) {
      at = out.length / 3;
      key.set(k, at);
      out.push(v.x, v.y, v.z);
      first.push([v.x, v.y, v.z]);
    }
    idx.push(at);
  }
  const res = new THREE.BufferGeometry();
  res.setAttribute('position', new THREE.Float32BufferAttribute(out, 3));
  res.setIndex(idx);
  return res;
}

/** Vỏ trai mở: nửa dưới + nửa trên mở ~60° (bản lề phía sau), lòng hồng; ngọc trả về để dựng chung. */
function addClam(scene: THREE.Scene, colliders: Colliders, cl: SeaFloorSpec['clams'][number], f: SeaFloorSpec, y: number): { at: V3; r: number } {
  const s = cl.s ?? 1;
  const g = new THREE.Group();
  g.position.set(cl.x, y, cl.z);
  g.rotation.y = ((cl.rotY ?? 0) * Math.PI) / 180;
  g.scale.setScalar(s);
  const c = f.colors;
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.8, 12, 4, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1, 0.38, 0.85), lambert(c.clam));
  bowl.position.y = 0.3;
  g.add(bowl);
  const innerB = new THREE.Mesh(new THREE.CircleGeometry(0.76, 12).rotateX(-Math.PI / 2).scale(1, 1, 0.85), lambert(c.clamInner));
  innerB.position.y = 0.31;
  g.add(innerB);
  const hinge = new THREE.Group();
  hinge.position.set(0, 0.32, -0.66);
  hinge.rotation.x = -1.0;
  const lid = new THREE.Mesh(new THREE.SphereGeometry(0.8, 12, 4, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.42, 0.85), lambert(c.clam));
  lid.position.z = 0.66;
  hinge.add(lid);
  const innerT = new THREE.Mesh(new THREE.CircleGeometry(0.76, 12).rotateX(Math.PI / 2).scale(1, 1, 0.85), lambert(c.clamInner));
  innerT.position.set(0, -0.01, 0.66);
  hinge.add(innerT);
  g.add(hinge);
  scene.add(g);
  colliders.addCircle(cl.x, cl.z, 0.75 * s);
  g.updateMatrixWorld(true);
  return { at: v3(0, 0.55, 0.05).applyMatrix4(g.matrixWorld), r: 0.26 * s };
}

/** Cột đá san hô cửa lặn: chân vuông, thân sáu cạnh, mũ, khối đá mài trên đỉnh. */
function addPillar(scene: THREE.Scene, colliders: Colliders, pl: SeaFloorSpec['pillars'][number], color: string, y: number): void {
  const add = (geo: THREE.BufferGeometry, yy: number): void => {
    const m = new THREE.Mesh(geo, lambert(color));
    m.position.set(pl.x, y + yy, pl.z);
    scene.add(m);
  };
  add(new THREE.BoxGeometry(1.1, 0.5, 1.1), 0.25);
  add(new THREE.CylinderGeometry(0.36, 0.42, pl.h, 6), 0.5 + pl.h / 2);
  add(new THREE.CylinderGeometry(0.55, 0.45, 0.3, 6), 0.65 + pl.h);
  add(new THREE.DodecahedronGeometry(0.6, 0).scale(1, 1.15, 1), 1.4 + pl.h);
  colliders.addCircle(pl.x, pl.z, 0.62);
}

/** Hải quỳ (V-323): rải theo `f.anemones`, tránh chỗ chặn, gộp vào ô trang trí (không thêm draw call). Số ngẫu nhiên riêng — cảnh cũ không đổi. */
function addAnemones(f: SeaFloorSpec, cells: DecorCells, blocked: (x: number, z: number) => boolean, floorY: (x: number, z: number) => number): void {
  if (!f.anemones.length || !f.anemoneColors.length) return;
  const rand = seededRandom(f.seed + 71);
  const geos = f.anemoneColors.map((c, i) => anemoneGeometry(new THREE.Color(c.body), new THREE.Color(c.tip), new THREE.Color(c.foot), i + 1));
  const q = new THREE.Quaternion();
  const tint = new THREE.Color();
  for (const sc of f.anemones) {
    const pick = Math.floor(rand() * geos.length); // một cụm cùng màu (như hải quỳ thật mọc vô tính)
    for (let i = 0; i < sc.count; i++) {
      const a = rand() * Math.PI * 2;
      const d = Math.sqrt(rand()) * sc.r;
      const x = sc.x + Math.sin(a) * d;
      const z = sc.z + Math.cos(a) * d;
      const s = (0.85 + rand() * 0.5) * (sc.h ?? 1);
      q.setFromAxisAngle(v3(0, 1, 0), rand() * Math.PI * 2);
      const k = 0.92 + rand() * 0.12;
      if (blocked(x, z)) continue;
      cells.addPiece(geos[pick], new THREE.Matrix4().compose(v3(x, floorY(x, z), z), q, v3(s, s, s)), tint.setScalar(k));
    }
  }
}

/* ---------- ghép ---------- */

/**
 * Dựng đáy biển theo `spec.seaFloor`. Không có gì trong đặc tả → không dựng (cảnh cũ không đổi). Trả về tấm đi được (nền
 * cung) và hàm cập nhật (bong bóng, cá).
 */
export function addSeaFloor(scene: THREE.Scene, colliders: Colliders, spec: SceneSpec, groundY: GroundY, detail = 1): SeaFloor3D {
  const f = spec.seaFloor;
  // theo giờ (V-319, R-NGAY-7): chỉ khi cảnh bật ngày đêm; quầng sinh vật + phù du bỏ ở mức Thấp (như quầng đèn — R-NGAY-3)
  const dn = spec.dayNight.enabled;
  const night = f.night;
  const glowSpots: GlowSpot[] = [];
  /** tự sáng ban đêm (đổi theo giờ như đèn — `apGio.ts`, `userData.lamp`) */
  const nightGlow = <M extends THREE.MeshLambertMaterial>(mat: M, color: string): M => {
    if (!dn) return mat;
    mat.emissive.set(color);
    mat.emissiveIntensity = 0;
    mat.userData.lamp = 'den';
    return mat;
  };
  const look = spec.look;
  const p = f.palace;
  const town = townFootprints(f); // công trình V-275 (vòng chiếm chỗ — san hô / rong không mọc vào)
  const decor = f.coralTrees.length + f.fans.length + f.boulders.length + f.fences.length + f.chests.length + f.shells.length + f.pots.length;
  const empty = !p.enabled && !town.length && !decor && !f.bells.length && !f.sand.length && !f.caves.length && !f.clams.length && !f.pillars.length && !f.corals.length && !f.anemones.length && !f.kelp.length && !f.beams.length && !f.bubbles.length && !f.fish.length;
  if (empty) return { pads: [], update: () => {} };
  const rand = seededRandom(f.seed);
  const c = f.colors;
  const pearls: { at: V3; r: number }[] = [];
  const coralSpots: { at: V3; s: number; kind: number }[] = [];
  let pads: Pad[] = [];
  const py = p.enabled ? groundY(p.x, p.z) : 0;
  /** mặt đứng của vật trang trí: trên nền cung (hai bậc) hoặc mặt đất */
  const floorY = (x: number, z: number): number => {
    if (!p.enabled) return groundY(x, z);
    const d = Math.hypot(x - p.x, z - p.z);
    return d < p.plinthR - 0.8 ? py + p.plinthH : d < p.plinthR ? py + p.plinthH / 2 : groundY(x, z);
  };
  if (p.enabled) {
    const pal = addPalace(scene, colliders, f, py, c.kelp);
    pads = pal.pads;
    pearls.push(...pal.pearls);
    for (const t of pal.coralTops) coralSpots.push({ at: t, s: 0.9, kind: 0 });
  }
  // bãi cát trắng (cùng màu); bãi sau nổi cao hơn bãi trước 4 mm: chỗ chồng nhau luôn thấy một mặt (không chớp, không lộ vệt màu nướng lệch)
  f.sand.forEach((s, i) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(s.r, s.r, 0.06, Math.max(24, Math.round(s.r * 7))), lambert(c.sand));
    m.position.set(s.x, groundY(s.x, s.z) + 0.03 + i * 0.004, s.z);
    scene.add(m);
  });
  f.caves.forEach((cv, i) => addCave(scene, colliders, cv, i, f, groundY(cv.x, cv.z), rand));
  for (const cl of f.clams) pearls.push(addClam(scene, colliders, cl, f, groundY(cl.x, cl.z)));
  for (const pl of f.pillars) addPillar(scene, colliders, pl, c.coral, groundY(pl.x, pl.z));
  const built = addSeaTown(scene, colliders, f, groundY, spec.buildingStyle.stone, isSoft(spec.look) ? spec.look : undefined); // công trình V-275 (trước san hô / rong)
  pads.push(...built.pads);
  const taken = [...town, ...spec.buildings.map((b) => ({ x: b.x, z: b.z, r: Math.max(b.w, b.d) / 2 + 0.5 }))]; // + nền đình / lầu

  // sân trước chủ trò thoáng (V-278): quanh chỗ đứng 2 m + vòng 3 m tâm cách 2,5 m trước mặt
  const front = spec.chuTro.cum.flatMap((u) => {
    const a = ((u.rotY ?? 0) * Math.PI) / 180;
    return [{ x: u.x, z: u.z, r: 2 }, { x: u.x + Math.sin(a) * 2.5, z: u.z + Math.cos(a) * 2.5, r: 3 }];
  });
  // chỗ không rải san hô / rong: lối đi, bãi hạc, cổng, quanh thân ốc + trước cửa
  const yard = spec.stoneYard;
  const blocked = (x: number, z: number): boolean => {
    if (onPath(spec.paths, x, z, 0.35)) return true;
    if (yard.enabled && Math.hypot(x - yard.center[0], z - yard.center[1]) < yard.radius + 0.4) return true;
    if (spec.portals.some((pt) => x > pt.area.from[0] - 1 && x < pt.area.to[0] + 1 && z > pt.area.from[1] - 1 && z < pt.area.to[1] + 1)) return true;
    if (colliders.circles.some((cc) => Math.hypot(x - cc.x, z - cc.z) < cc.r + 0.3)) return true;
    if (taken.some((t) => Math.hypot(x - t.x, z - t.z) < t.r)) return true;
    if (front.some((t) => Math.hypot(x - t.x, z - t.z) < t.r)) return true; // sân trước chủ trò (V-278)
    if (p.enabled) {
      const a = (-p.rotY * Math.PI) / 180;
      const lx = (x - p.x) * Math.cos(a) + (z - p.z) * Math.sin(a);
      const lz = -(x - p.x) * Math.sin(a) + (z - p.z) * Math.cos(a);
      if (Math.abs(lx) < p.doorW / 2 + 1.0 && lz > p.shellAt[1]) return true; // lối bậc lên cửa
      const d = Math.hypot(x - p.x, z - p.z);
      if (d > p.plinthR - 1.0 && d < p.plinthR + 0.3) return true; // mép bậc nền
    }
    return false;
  };
  // trang trí V-278: đá + rào (chặn — trước khi rải san hô để san hô tránh), vật nhỏ vào ô ẩn xa
  const cells = new DecorCells();
  const branch = branchCoralGeometry();
  const tube = tubeCoralGeometry();
  addSeaDecor({ scene, colliders, f, groundY, blocked, cells, branch, wood: [f.townColors.wood, f.townColors.woodDark, f.townColors.gold] });
  const palaceTops = coralSpots.length; // ngọn cột / mái cung: luôn hiện (dáng cung)
  for (const sc of f.corals) {
    for (let i = 0; i < sc.count; i++) {
      const a = rand() * Math.PI * 2;
      const d = Math.sqrt(rand()) * sc.r;
      const x = sc.x + Math.sin(a) * d;
      const z = sc.z + Math.cos(a) * d;
      const kind = rand() < 0.55 ? 0 : 1;
      const s = 1.0 + rand() * 0.9;
      if (blocked(x, z)) continue;
      coralSpots.push({ at: v3(x, floorY(x, z), z), s, kind });
    }
  }
  const coralMat = nightGlow(instMaterial(look), night.coralGlow);
  for (const s of coralSpots) glowSpots.push({ at: s.at.clone().setY(s.at.y + 0.55 * s.s), kind: 0, s: 0.5 + 0.2 * s.s });
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const color = new THREE.Color();
  const crand = seededRandom(f.seed + 5);
  // ngọn cung: InstancedMesh chung (luôn hiện); san hô rải: gộp theo ô (ẩn xa — V-278). Thứ tự số ngẫu nhiên như cũ.
  [branch, tube].forEach((geo, kind) => {
    const list = coralSpots.map((s, i) => ({ ...s, top: i < palaceTops })).filter((s) => s.kind === kind);
    const tops = list.filter((s) => s.top);
    const mesh = tops.length ? new THREE.InstancedMesh(geo, coralMat, tops.length) : null;
    let ti = 0;
    for (const s of list) {
      q.setFromAxisAngle(v3(0, 1, 0), crand() * Math.PI * 2);
      m.compose(s.at, q, v3(s.s, s.s, s.s));
      color.set(c.corals[Math.floor(crand() * 3)]).multiplyScalar(0.95 + crand() * 0.1);
      if (s.top && mesh) {
        mesh.setMatrixAt(ti, m);
        mesh.setColorAt(ti++, color);
      } else cells.addPiece(geo, m, color);
    }
    if (mesh) finish(scene, [mesh]);
  });
  addAnemones(f, cells, blocked, floorY);

  // rong: dải lượn, lay theo gió chung (gốc đứng yên)
  const kelpSpots: { x: number; y: number; z: number; h: number }[] = [];
  for (const k of f.kelp) {
    for (let i = 0; i < k.count; i++) {
      const a = rand() * Math.PI * 2;
      const d = Math.sqrt(rand()) * k.r;
      const x = k.x + Math.sin(a) * d;
      const z = k.z + Math.cos(a) * d;
      const h = (1.8 + rand() * 2.4) * (k.h ?? 1);
      if (blocked(x, z)) continue;
      kelpSpots.push({ x, y: floorY(x, z), z, h });
    }
  }
  if (kelpSpots.length) {
    const geo = new THREE.PlaneGeometry(0.26, 1, 1, 6).translate(0, 0.5, 0);
    const kp = geo.getAttribute('position');
    for (let i = 0; i < kp.count; i++) {
      const y = kp.getY(i);
      kp.setX(i, kp.getX(i) * (1 - y * 0.55) + Math.sin(y * 5) * 0.07);
    }
    geo.computeVertexNormals();
    shadeY(geo, 1, 0.65);
    // ngẫu nhiên tính trước theo thứ tự cũ (chia ô không đổi dáng rong cũ)
    const placed = kelpSpots.map((s) => {
      q.setFromAxisAngle(v3(0, 1, 0), rand() * Math.PI);
      const at = new THREE.Matrix4().compose(v3(s.x, s.y, s.z), q, v3(1 + rand() * 0.3, s.h, 1));
      return { x: s.x, z: s.z, m: at, k: 0.85 + rand() * 0.3 };
    });
    for (const s of kelpSpots) if (s.h > 2.6) glowSpots.push({ at: v3(s.x, s.y + s.h * 0.75, s.z), kind: 1, s: 0.5 });
    cells.addInstanced(placed, geo, nightGlow(instMaterial(look, THREE.DoubleSide, { amp: look.wind * 4, tip: 1 }), night.kelpGlow), (s, i, mesh) => {
      mesh.setMatrixAt(i, s.m);
      mesh.setColorAt(i, color.set(c.kelp).multiplyScalar(s.k));
    });
  }

  // cuội viền: mép ngoài bãi cát, hai mép lối đi, quanh bãi hạc
  const pebbles: { x: number; z: number }[] = [];
  const inSand = (x: number, z: number, pad: number): boolean => f.sand.some((s) => Math.hypot(x - s.x, z - s.z) < s.r - pad);
  const inYard = (x: number, z: number): boolean => yard.enabled && Math.hypot(x - yard.center[0], z - yard.center[1]) < yard.radius + 0.25;
  const onPlinth = (x: number, z: number): boolean =>
    (p.enabled && Math.hypot(x - p.x, z - p.z) < p.plinthR + 0.3) || f.plazas.some((q) => Math.hypot(x - q.x, z - q.z) < q.r + 0.3); // nền cung, quảng trường
  for (const s of f.sand) {
    const n = Math.round((Math.PI * 2 * s.r) / PEBBLE_GAP);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const x = s.x + Math.sin(a) * (s.r + 0.08);
      const z = s.z + Math.cos(a) * (s.r + 0.08);
      if (!inSand(x, z, 0.02) && !inYard(x, z) && !onPlinth(x, z) && !onPath(spec.paths, x, z, 0.1)) pebbles.push({ x, z });
    }
  }
  if (f.pathPebbles) {
    for (const pt of spec.paths) {
      const dx = pt.to[0] - pt.from[0];
      const dz = pt.to[1] - pt.from[1];
      const L = Math.hypot(dx, dz);
      const n = Math.round(L / PEBBLE_GAP);
      for (const side of [-1, 1]) {
        const off = pt.width / 2 + 0.2;
        for (let i = 0; i <= n; i++) {
          const t = i / n;
          const x = pt.from[0] + dx * t + (-dz / L) * off * side;
          const z = pt.from[1] + dz * t + (dx / L) * off * side;
          if (!inSand(x, z, -0.3) && !inYard(x, z) && !onPlinth(x, z) && !onPath(spec.paths, x, z, 0.05)) pebbles.push({ x, z });
        }
      }
    }
  }
  if (f.yardPebbles && yard.enabled) {
    const R = yard.radius + 0.2;
    const n = Math.round((Math.PI * 2 * R) / PEBBLE_GAP);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const x = yard.center[0] + Math.sin(a) * R;
      const z = yard.center[1] + Math.cos(a) * R;
      if (!onPath(spec.paths, x, z, 0.05)) pebbles.push({ x, z });
    }
  }
  if (pebbles.length) {
    const geo = shadeY(pebbleGeometry(), 0.5, 0.75);
    const placed = pebbles.map((pb, i) => {
      q.setFromAxisAngle(v3(0, 1, 0), rand() * Math.PI);
      const s = 0.85 + rand() * 0.35;
      return { x: pb.x, z: pb.z, m: new THREE.Matrix4().compose(v3(pb.x, groundY(pb.x, pb.z) + 0.04, pb.z), q, v3(0.3 * s, 0.13 * s, 0.22 * s)), dark: i % 3 === 0 };
    });
    cells.addInstanced(placed, geo, instMaterial(look), (pb, i, mesh) => {
      mesh.setMatrixAt(i, pb.m);
      mesh.setColorAt(i, color.set(c.pebble[pb.dark ? 1 : 0]));
    });
  }

  // ngọc (trong trai) + đèn ngọc: không chịu sáng → trắng sáng nhẹ, một draw call
  if (pearls.length) {
    // đêm vẫn trắng sáng (không nhuộm tối — V-319) + quầng ngọc
    const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), dayNightTag(new THREE.MeshBasicMaterial({ color: c.pearl }), 'bo'), pearls.length); // V-278: 80 tam giác
    for (const pr of pearls) glowSpots.push({ at: pr.at, kind: 2, s: 0.35 });
    pearls.forEach((pr, i) => mesh.setMatrixAt(i, m.makeScale(pr.r, pr.r, pr.r).setPosition(pr.at)));
    finish(scene, [mesh]);
  }

  // vệt nắng: ống loe hở hai đầu, sáng ở trên, tắt dần về đáy; cộng màu, không sương, không ghi độ sâu
  if (f.beams.length) {
    const L = 44;
    const geo = new THREE.CylinderGeometry(0.32, 0.5, L, 6, 6, true).translate(0, L / 2, 0);
    const bp = geo.getAttribute('position');
    const col = new Float32Array(bp.count * 3);
    for (let i = 0; i < bp.count; i++) {
      const k = Math.min(1, Math.max(0, (bp.getY(i) - 1) / 14)) * (1 - 0.35 * (bp.getY(i) / L));
      col.set([k, k, k], i * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.MeshBasicMaterial({ color: c.beam,
      opacity: f.beamOpacity, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    // ngày xanh ngọc → hoàng hôn đỏ cam → đêm ánh trăng bạc mờ (V-319 — `apGio.ts`)
    if (dn) mat.userData.mauGio = { ngay: c.beam, hoang: night.beamHoang, dem: night.beamDem, demOpacity: night.beamDemOpacity };
    const mesh = new THREE.InstancedMesh(geo, mat, f.beams.length);
    f.beams.forEach((b, i) => {
      q.setFromAxisAngle(v3(0, 0, 1), ((b.tilt ?? 0) * Math.PI) / 180);
      m.compose(v3(b.x, groundY(b.x, b.z), b.z), q, v3(b.w, 1, b.w * 0.6));
      mesh.setMatrixAt(i, m);
    });
    mesh.renderOrder = 2;
    finish(scene, [mesh]);
  }

  const showCells = cells.build(scene, look);
  const bubbles = addBubbles(scene, f, groundY);
  const fish = addFish(scene, f, look, groundY);
  const creatures = addCreatures(scene, f, look, groundY, swimWorld(spec)); // V-331: con tự trôi tránh công trình / lối / mép map
  // sứa tự sáng ban đêm (V-319 — vật liệu sứa mang `userData.sua`, `sinhVatBien.ts`)
  scene.traverse((o) => {
    const mat = (o as THREE.Mesh).material;
    if (mat instanceof THREE.MeshLambertMaterial && mat.userData.sua && !mat.userData.lamp) nightGlow(mat, night.jellyGlow);
  });
  const soft = dn && detail >= 1;
  if (soft) addBioGlow(scene, glowSpots, night);
  const b = spec.bounds;
  const plankton = soft ? addPlankton(scene, b.enabled ? b.from : [-30, -10], b.enabled ? b.to : [30, 50], groundY, night, f.seed) : null;
  return {
    pads,
    glow: built.glow,
    update(dt, player, eye) {
      if (eye) built.update(eye, player);
      bubbles(dt);
      fish(dt);
      creatures(dt, player);
      plankton?.(dt);
      showCells(player);
    },
  };
}
