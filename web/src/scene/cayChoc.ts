/**
 * Cây không chọc vào nhà / lối (R-VA-8, V-346): soát hình cây ĐÃ DỰNG (mesh `userData.thanCay` do `trees.ts` gắn — thân, tán,
 * thân trúc, túm lá) với những chỗ người đi và công trình:
 * - **tấm đi được** (`LayeredGround.pads` — nền nhà, bậc, cầu thang, sàn tầng 2, cầu, đài…): không phần cây nào trong khoảng
 *   cao người đứng (mặt tấm … + `HEAD`);
 * - **lối lát / bậc đá** (`paths`, `terrain.stairs`): như trên, tính từ mặt đất;
 * - **chân nhà** (`buildings`, hộp w × d) tới `EAVE` m: tán thấp hơn mái không thò vào lòng nhà;
 * - **lòng cổng**, **vật cản** (lan can, tường, đồ, bàn — `Colliders.boxes` trừ thân cây) trong khoảng cao người đứng.
 * Cây đứng trên chính tấm phẳng đó (bồn cây trên sân / đài — R-VA-6 xét riêng) bỏ qua tấm ấy. Lấy mẫu: đỉnh + điểm dọc cạnh
 * hình cây (cách ≤ `STEP`) — thân trúc mảnh xuyên tay vịn cũng bắt được. Chỉ test / Canvas 3D dùng (không vào bản app).
 */
import * as THREE from 'three';
import type { Box, Colliders } from '../collision/colliders';
import { surfaceY, type Ground, type Pad } from '../collision/ground';
import type { SceneSpec, XZ } from './spec';
import { groveTrees, TRUNK_SIZE, type TreeKind } from './cayTrenNen';

/** Khoảng cao người đứng tính từ mặt đi (m). */
export const HEAD = 2.0;
/** Lòng nhà: từ chân nhà tới cao này (m) — tán thấp hơn mái. */
export const EAVE = 3.2;
/** Cao coi cho vật cản thấp (`h` 0 — lan can, bậc, đồ). */
const LOW = 1.0;
/** Điểm cây sát đất hơn chừng này (m) là thảm cánh / rễ trên đất — không tính. */
const SOIL = 0.15;
/** Khoảng lấy mẫu dọc cạnh hình cây (m, toạ độ hình). */
const STEP = 0.2;

export interface TreeHit {
  /** cây đặc tả gần nhất: `trees.yard[3]` · `trees.groves[1] cây 4` · `?` (cây không từ `trees`) */
  tree: string;
  kind: string;
  /** gốc cây đặc tả (hoặc gốc phần cây) */
  x: number;
  z: number;
  /** chỗ chọc */
  at: { x: number; y: number; z: number };
  /** chọc vào gì */
  into: string;
}

const n = (v: number): string => String(Math.round(v * 10) / 10).replace('.', ',');

interface Vol {
  what: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** khoảng cao chọc (toạ độ cảnh) tại (x, z); `null` = ngoài */
  span(x: number, z: number): [number, number] | null;
  /** hộp xoay / đoạn thẳng: (x, z) có trong không */
  inside?(x: number, z: number): boolean;
}

/** Điểm mẫu (toạ độ hình) của một hình: đỉnh + điểm dọc cạnh tam giác. Nhớ theo hình. */
const samplesOf = new WeakMap<THREE.BufferGeometry, Float32Array>();
function samples(geo: THREE.BufferGeometry): Float32Array {
  const got = samplesOf.get(geo);
  if (got) return got;
  const pos = geo.getAttribute('position');
  const idx = geo.getIndex();
  const tri = idx ? idx.count : pos.count;
  const out: number[] = [];
  const seen = new Set<string>();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const at = (i: number): number => (idx ? idx.getX(i) : i);
  for (let i = 0; i < pos.count; i++) out.push(pos.getX(i), pos.getY(i), pos.getZ(i));
  for (let t = 0; t + 2 < tri; t += 3) {
    for (let e = 0; e < 3; e++) {
      const i0 = at(t + e);
      const i1 = at(t + ((e + 1) % 3));
      const key = i0 < i1 ? `${i0}|${i1}` : `${i1}|${i0}`;
      if (seen.has(key)) continue;
      seen.add(key);
      a.fromBufferAttribute(pos, i0);
      b.fromBufferAttribute(pos, i1);
      const cuts = Math.floor(a.distanceTo(b) / STEP);
      for (let k = 1; k <= cuts; k++) {
        const f = k / (cuts + 1);
        out.push(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, a.z + (b.z - a.z) * f);
      }
    }
  }
  const arr = new Float32Array(out);
  samplesOf.set(geo, arr);
  return arr;
}

/** Hộp tâm (cx, cz), cạnh w × d, quay `rotY` độ (bội 90) → hộp thẳng trục. */
function axisBox(cx: number, cz: number, w: number, d: number, rotY = 0): { minX: number; maxX: number; minZ: number; maxZ: number } {
  const side = Math.round(rotY / 90) % 2 !== 0;
  const hw = (side ? d : w) / 2;
  const hd = (side ? w : d) / 2;
  return { minX: cx - hw, maxX: cx + hw, minZ: cz - hd, maxZ: cz + hd };
}

function segmentVol(what: string, from: XZ, to: XZ, width: number, ground: Ground): Vol {
  const [ax, az] = from;
  const dx = to[0] - ax;
  const dz = to[1] - az;
  const r = width / 2;
  const inside = (x: number, z: number): boolean => {
    const k = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - (ax + dx * k), z - (az + dz * k)) < r;
  };
  return {
    what,
    minX: Math.min(ax, to[0]) - r,
    maxX: Math.max(ax, to[0]) + r,
    minZ: Math.min(az, to[1]) - r,
    maxZ: Math.max(az, to[1]) + r,
    inside,
    span: (x, z) => {
      const y = ground.heightAt(x, z);
      return [y - 0.05, y + HEAD];
    },
  };
}

/** Mọi khối cây không được chạm của cảnh đã dựng. */
export function treeVolumes(spec: SceneSpec, pads: readonly Pad[], ground: Ground, colliders: Colliders, base: (x: number, z: number) => number): Vol[] {
  const out: Vol[] = [];
  pads.forEach((p, i) => {
    if (p.helix) return;
    const ramp = p.ramp ? ' (dốc / thang)' : '';
    out.push({
      what: `tấm đi ${i}${p.upper ? ' tầng trên' : ''}${ramp} y ${p.y.toFixed(1)}`,
      minX: p.minX,
      maxX: p.maxX,
      minZ: p.minZ,
      maxZ: p.maxZ,
      span: (x, z) => {
        const y = surfaceY(p, x, z, Infinity);
        return y === null ? null : [y - 0.05, y + HEAD];
      },
    });
  });
  spec.paths.forEach((p, i) => out.push(segmentVol(`paths[${i}]`, p.from, p.to, p.width, ground)));
  if (spec.terrain.enabled) spec.terrain.stairs.forEach((p, i) => out.push(segmentVol(`terrain.stairs[${i}]`, p.from, p.to, p.width, ground)));
  for (const b of spec.buildings) {
    const y0 = base(b.x, b.z);
    out.push({ what: `nhà ${b.id}`, ...axisBox(b.x, b.z, b.w, b.d, b.rotY), span: () => [y0 - 0.05, y0 + EAVE] });
  }
  for (const g of spec.gates) {
    const y0 = base(g.x, g.z);
    out.push({ what: `cổng ${g.id}`, ...axisBox(g.x, g.z, g.width, 3, g.rotY), span: () => [y0 - 0.05, y0 + EAVE] });
  }
  // vật cản (lan can, tường, đồ, bàn…), trừ hộp thân cây
  const trunk = new Set(treeTrunkBoxes(spec).map((t) => `${t.x.toFixed(3)}|${t.z.toFixed(3)}`));
  colliders.boxes.forEach((b: Box, i) => {
    const cx = (b.minX + b.maxX) / 2;
    const cz = (b.minZ + b.maxZ) / 2;
    if (trunk.has(`${cx.toFixed(3)}|${cz.toFixed(3)}`)) return;
    const w = b.maxX - b.minX;
    const d = b.maxZ - b.minZ;
    if (w > 40 || d > 40) return; // biên cảnh / mặt nước lớn — không phải công trình
    if (b.h <= 0 && w > 2 && d > 2) return; // vùng thấp rộng (ao, ruộng, luống): tán che trên là thường
    // cao vật: `h` (che camera = cao thật, từ mặt đất), thấp (h 0) coi ~1 m; tầng trên (`minY`) tính từ mặt sàn đó
    const tall = Math.min(b.h > 0 ? b.h : LOW, EAVE);
    out.push({
      what: `vật cản ${i} (${n(b.minX)}…${n(b.maxX)} × ${n(b.minZ)}…${n(b.maxZ)})`,
      ...b,
      span: (x, z) => {
        const y = b.minY ?? ground.heightAt(x, z);
        return [y - 0.05, (b.maxY ?? y) + tall];
      },
    });
  });
  return out;
}

/** Cây đặc tả (lẻ + cụm): mã, kiểu, gốc, cỡ. */
export function specTrees(spec: SceneSpec): { tree: string; kind: TreeKind; x: number; z: number; scale: number; planter?: boolean }[] {
  const out: { tree: string; kind: TreeKind; x: number; z: number; scale: number; planter?: boolean }[] = [];
  spec.trees.yard.forEach((t, i) => out.push({ tree: `trees.yard[${i}]`, kind: t.kind ?? 'tan', x: t.x, z: t.z, scale: t.scale, planter: t.planter }));
  spec.trees.groves.forEach((g, i) =>
    groveTrees(g, spec.trees.seed, i).forEach((p, k) => out.push({ tree: `trees.groves[${i}] cây ${k}`, kind: g.kind, x: p.x, z: p.z, scale: p.scale, planter: g.planter })),
  );
  return out;
}

function treeTrunkBoxes(spec: SceneSpec): { x: number; z: number }[] {
  return specTrees(spec).map((t) => ({ x: t.x, z: t.z }));
}

/** Phần cây đã dựng chọc vào nhà / lối / vật cản. Gộp theo (cây, chỗ chạm) — mỗi cặp một dòng. */
export function treeHits(scene: THREE.Scene, spec: SceneSpec, vols: readonly Vol[], base: (x: number, z: number) => number): TreeHit[] {
  scene.updateMatrixWorld(true);
  const trees = specTrees(spec);
  const owner = (x: number, z: number): { tree: string; kind: string; x: number; z: number } => {
    let best: { tree: string; kind: string; x: number; z: number } = { tree: '?', kind: '?', x, z };
    let bd = Infinity;
    for (const t of trees) {
      const d = Math.hypot(t.x - x, t.z - z);
      if (d < bd && d < 2.5 * Math.max(1, t.scale)) [best, bd] = [t, d];
    }
    return best;
  };
  const found = new Map<string, TreeHit>();
  const m = new THREE.Matrix4();
  const inst = new THREE.Matrix4();
  const p = new THREE.Vector3();
  const root = new THREE.Vector3();
  scene.traverse((o) => {
    if (!o.userData.thanCay) return;
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;
    const pts = samples(mesh.geometry);
    const im = (o as THREE.InstancedMesh).isInstancedMesh ? (o as THREE.InstancedMesh) : null;
    const count = im ? im.count : 1;
    for (let n = 0; n < count; n++) {
      if (im) m.multiplyMatrices(mesh.matrixWorld, (im.getMatrixAt(n, inst), inst));
      else m.copy(mesh.matrixWorld);
      if (Math.abs(m.determinant()) < 1e-9) continue; // bản ẩn (co về 0)
      root.setFromMatrixPosition(m);
      const own = owner(root.x, root.z);
      const rootY = base(own.x, own.z);
      // tấm phẳng dưới chính gốc cây (bồn cây trên sân / đài — R-VA-6 xét riêng): bỏ qua
      const skip = new Set(vols.filter((v) => v.what.startsWith('tấm đi') && !v.what.includes('dốc') && own.x >= v.minX && own.x <= v.maxX && own.z >= v.minZ && own.z <= v.maxZ && (v.span(own.x, own.z)?.[0] ?? Infinity) <= rootY + 0.35));
      for (let k = 0; k < pts.length; k += 3) {
        p.set(pts[k], pts[k + 1], pts[k + 2]).applyMatrix4(m);
        if (p.y < base(p.x, p.z) + SOIL) continue;
        for (const v of vols) {
          if (p.x <= v.minX || p.x >= v.maxX || p.z <= v.minZ || p.z >= v.maxZ || skip.has(v)) continue;
          if (v.inside && !v.inside(p.x, p.z)) continue;
          const s = v.span(p.x, p.z);
          if (!s || p.y <= s[0] || p.y >= s[1]) continue;
          const key = `${own.tree}|${own.x.toFixed(1)}|${own.z.toFixed(1)}|${v.what}`;
          if (!found.has(key)) found.set(key, { tree: own.tree, kind: own.kind, x: own.x, z: own.z, at: { x: p.x, y: p.y, z: p.z }, into: v.what });
        }
      }
    }
  });
  return [...found.values()];
}

/** Câu báo lỗi. */
export function hitProblem(h: TreeHit): string {
  return `${h.tree} (${h.kind} ${n(h.x)}; ${n(h.z)}) chọc vào ${h.into} tại (${n(h.at.x)}; ${n(h.at.y)}; ${n(h.at.z)}) — dời cây ra ≥ tán + 0,3 m (R-VA-8)`;
}

export { TRUNK_SIZE };
