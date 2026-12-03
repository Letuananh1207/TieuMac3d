import * as THREE from 'three';
import type { GroundY } from './terrainHeight';
import { subtractRects, type Colliders, type Rect } from '../collision/colliders';
import type { Style } from './buildings';
import { lambert, softMaterial } from './materials';
import { DEFAULT_POND_LOOK } from './spec';
import { clipToRoundRect, cornerRadius, pondBank, pondReeds, roundRectEdge, type PondOutline } from './aoBo';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { LookSpec } from './look';
import type { SIDES, WaterSpec } from './spec';
import { circleEdge, linkWaterClock, rectEdge, setShore, softWaterMaterial } from './waterShader';

/**
 * Ao / hồ: mặt nước phẳng sát mặt sân + bờ đá. Không đi xuống được: ao tròn = vật cản tròn bán kính r,
 * ao chữ nhật = hộp (quay bội 90 thì đổi rộng ↔ sâu). `sunk` > 0: mặt nước thấp hơn mặt đất (kênh có kè đá Giang Nam) —
 * bờ thành kè đá dựng đứng từ mặt nước lên mép.
 */
/** Độ cao bờ quanh ao / kênh: cao nhất trong 4 điểm cách mép 1,5 m. */
function bankY(p: WaterSpec, groundY: GroundY): number {
  const hw = (p.r ?? (p.w ?? 0) / 2) + 1.5;
  const hd = (p.r ?? (p.d ?? 0) / 2) + 1.5;
  return Math.max(groundY(p.x + hw, p.z), groundY(p.x - hw, p.z), groundY(p.x, p.z + hd), groundY(p.x, p.z - hd));
}

/**
 * Độ cao mặt nước (m, thế giới) của ao / kênh chứa điểm (x, z) — đúng như `addWater` đặt (kênh có kè: bờ − `sunk`); không nằm
 * trong mặt nước nào → `null`. Thuyền đặt theo số này (fauna.ts — L-30: lòng kênh là bục thấp, lấy đất tại chỗ thì chìm thêm `sunk`).
 */
export function waterSurfaceAt(list: readonly WaterSpec[], x: number, z: number, groundY: GroundY): number | null {
  for (const p of list) {
    let inside: boolean;
    if (p.r !== undefined) inside = Math.hypot(x - p.x, z - p.z) <= p.r;
    else {
      const a = ((p.rotY ?? 0) * Math.PI) / 180;
      const dx = x - p.x;
      const dz = z - p.z;
      const lx = dx * Math.cos(a) - dz * Math.sin(a);
      const lz = dx * Math.sin(a) + dz * Math.cos(a);
      inside = Math.abs(lx) <= (p.w ?? 0) / 2 && Math.abs(lz) <= (p.d ?? 0) / 2;
    }
    if (!inside) continue;
    const sunk = p.shape === 'trang' ? 0 : (p.sunk ?? 0);
    return ((p.sunk ?? 0) > 0 ? bankY(p, groundY) : groundY(p.x, p.z)) + 0.06 - sunk;
  }
  return null;
}

/** Hình lưỡi liềm trong mặt xy: đường tròn ngoài R tâm gốc trừ đường tròn trong 0,85 R lệch +0,45 R theo y. */
const IN_K = 0.85;
const IN_C = 0.45;
function crescentShape(R: number): THREE.Shape {
  const yi = (IN_C * IN_C - IN_K * IN_K + 1) / (2 * IN_C); // giao điểm (tỉ lệ R)
  const xi = Math.sqrt(1 - yi * yi);
  const a1 = Math.atan2(yi, xi);
  const s = new THREE.Shape();
  s.absarc(0, 0, R, a1, Math.PI - a1, true); // vòng ngoài qua đáy
  const b0 = Math.atan2(yi - IN_C, -xi);
  const b1 = Math.atan2(yi - IN_C, xi) + Math.PI * 2;
  s.absarc(0, IN_C * R, IN_K * R, b0, b1, false); // vòng trong qua đáy, quay về điểm đầu
  return s;
}

/** Vòng va chạm dọc thân lưỡi liềm (toạ độ cục bộ x, z sau khi nằm ngang): tâm giữa bờ ngoài và bờ trong. */
export function crescentCircles(R: number): [number, number, number][] {
  const out: [number, number, number][] = [];
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * (0.18 + 0.64 * (i / 10)) + Math.PI; // nửa dưới (y âm)
    const ox = Math.cos(a) * R;
    const oy = Math.sin(a) * R;
    // bờ trong trên cùng tia từ gốc: |t·(cos,sin) − (0, c)| = k  →  t² − 2tc·sin + c² − k² = 0
    const c = IN_C * R;
    const k = IN_K * R;
    const sn = Math.sin(a);
    const disc = c * c * sn * sn - (c * c - k * k);
    const t = disc > 0 ? c * sn + Math.sqrt(disc) : 0;
    const ix = Math.cos(a) * t;
    const iy = Math.sin(a) * t;
    const th = Math.hypot(ox - ix, oy - iy);
    if (th < 0.6) continue;
    // mặt xy → nằm ngang: y → −z
    out.push([(ox + ix) / 2, -(oy + iy) / 2, th / 2 + 0.3]);
  }
  return out;
}

/** Nước cảnh mềm (NV4): kiểu nhìn, màu trời cho fresnel, có gợn không (mức Thấp: không — R-HIEU-1). */
export interface SoftWater {
  look: LookSpec;
  sky: string;
  ripple: boolean;
}

/**
 * Bờ ao cảnh (V-298) cho ao sát mặt sân: vành đá bo góc vát hai tông + đá cuội + lá súng / sen (khối Lambert thường — cảnh
 * mềm gộp nướng bóng vào một lượt vẽ chung) và cỏ lau mọi ao gộp một lưới (gió theo `aSway`).
 */
function pondDecor(style: Style, soft?: SoftWater) {
  const pl = { ...DEFAULT_POND_LOOK, ...style.pond };
  const stone = new THREE.Color(style.stone);
  const top = pl.top ? new THREE.Color(pl.top) : stone.clone().lerp(new THREE.Color('#ffffff'), 0.12);
  const side = pl.side ? new THREE.Color(pl.side) : stone.clone().multiplyScalar(0.7);
  const mats = {
    top: [lambert(top), lambert(top.clone().lerp(stone, 0.45))],
    side: lambert(side),
    stones: [lambert(side.clone().multiplyScalar(0.9)), lambert(stone.clone().multiplyScalar(0.85)), lambert(side.clone().lerp(stone, 0.5))],
    pad: lambert(pl.pad, { side: THREE.DoubleSide }), // lá sen đứng hình ô nhìn từ dưới (V-326)
    lotus: lambert(pl.lotus),
  };
  const reeds: THREE.BufferGeometry[] = [];
  return {
    add(g: THREE.Group, o: PondOutline, seed: number, waterY: number, sen: readonly [number, number][] = [], cuts: readonly Rect[] = []): void {
      const parts = pondBank(o, seed, waterY, sen);
      g.add(new THREE.Mesh(parts.top[0], mats.top[0]), new THREE.Mesh(parts.top[1], mats.top[1]), new THREE.Mesh(parts.side, mats.side));
      parts.stones.forEach((geo, i) => geo && g.add(new THREE.Mesh(geo, mats.stones[i])));
      if (parts.pads) g.add(new THREE.Mesh(parts.pads, mats.pad));
      if (parts.flowers) g.add(new THREE.Mesh(parts.flowers, mats.lotus));
      // khóm lau không mọc dưới sàn thuỷ tạ (vùng `cuts` nới 1,2 m ra bờ — V-326)
      const [px, pz, ry] = [g.position.x, g.position.z, g.rotation.y];
      const duoiSan = (x: number, z: number): boolean => {
        const [wx, wz] = [px + x * Math.cos(ry) + z * Math.sin(ry), pz - x * Math.sin(ry) + z * Math.cos(ry)];
        return cuts.some((c) => wx > c.minX - 1.2 && wx < c.maxX + 1.2 && wz > c.minZ - 1.2 && wz < c.maxZ + 1.2);
      };
      const r = pondReeds(o, seed, new THREE.Color(pl.reed), new THREE.Color(pl.reedTip), duoiSan);
      if (r) {
        g.updateWorldMatrix(true, false);
        reeds.push(r.applyMatrix4(g.matrixWorld));
      }
    },
    /** cỏ lau mọi ao: một lưới, một lượt vẽ */
    finish(scene: THREE.Scene): void {
      if (!reeds.length) return;
      const geo = mergeGeometries(reeds);
      for (const r of reeds) r.dispose();
      if (!geo) return;
      const mat = soft
        ? softMaterial(soft.look.wrap, THREE.DoubleSide, { amp: soft.look.wind * 1.5, sway: true })
        : lambert('#ffffff', { vertexColors: true, side: THREE.DoubleSide });
      scene.add(new THREE.Mesh(geo, mat));
    },
  };
}

/**
 * `cuts` (V-317): vùng mặt nước không chặn — dưới sàn thuỷ tạ chìa ra ao + khe bậc; hộp va chạm ao chữ nhật (không xoay lẻ) bỏ phần đó,
 * phần còn lại vẫn chặn (đi trên sàn là nhờ tấm đi được của nhà).
 */
export function addWater(scene: THREE.Scene, colliders: Colliders, list: WaterSpec[], style: Style, groundY: GroundY = () => 0, soft?: SoftWater, cuts: readonly Rect[] = []): void {
  if (list.length === 0) return;
  const waterMat = new THREE.MeshBasicMaterial({ color: style.water });
  const decor = pondDecor(style, soft);
  // cảnh mềm: mọi mặt nước gộp một lưới (1 draw call), shader nông → sâu + fresnel + gợn + viền bọt
  const softSurfaces: THREE.Mesh[] = [];
  const rimMat = lambert(style.stone);
  list.forEach((p, idx) => {
    const sunk = p.sunk ?? 0;
    const g = new THREE.Group();
    // kênh có kè: lòng kênh là bục thấp trong địa hình → lấy độ cao bờ (ngoài mép 1,5 m) làm gốc, không lấy tâm
    const base = sunk > 0 ? bankY(p, groundY) : groundY(p.x, p.z);
    g.position.set(p.x, base, p.z);
    if (p.r !== undefined && p.shape === 'trang') {
      g.rotation.y = ((p.rotY ?? 0) * Math.PI) / 180;
      const shape = new THREE.ShapeGeometry(crescentShape(p.r), 24);
      if (soft) setShore(shape, () => 1, 1); // lưỡi liềm: một màu nông, không viền bọt
      const surface = new THREE.Mesh(shape.rotateX(-Math.PI / 2), waterMat);
      surface.position.y = 0.06;
      g.add(surface);
      softSurfaces.push(surface);
      for (const [cx, cz, r] of crescentCircles(p.r)) {
        const rot = g.rotation.y;
        const wx = p.x + cx * Math.cos(rot) + cz * Math.sin(rot);
        const wz = p.z - cx * Math.sin(rot) + cz * Math.cos(rot);
        colliders.addCircle(wx, wz, r);
      }
    } else if (p.r !== undefined) {
      const disc = new THREE.CircleGeometry(p.r, 32);
      if (soft) setShore(disc, circleEdge(p.r), p.r);
      const surface = new THREE.Mesh(disc, waterMat);
      surface.rotation.x = -Math.PI / 2;
      surface.position.y = 0.06 - sunk;
      g.add(surface);
      softSurfaces.push(surface);
      if (sunk > 0) {
        const wall = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r, sunk, 32, 1, true), lambert(style.stone, { side: THREE.BackSide }));
        wall.position.y = -sunk / 2;
        g.add(wall);
      }
      if (sunk > 0) {
        const rim = new THREE.Mesh(new THREE.TorusGeometry(p.r, 0.28, 5, 32), rimMat);
        rim.rotation.x = -Math.PI / 2;
        rim.position.y = 0.1;
        g.add(rim);
      } else decor.add(g, { a: p.r, b: p.r, R: p.r }, idx + 1, 0.06); // ao tròn: vành đá vát tròn (V-298)
      colliders.addCircle(p.x, p.z, p.r);
    } else if (p.w !== undefined && p.d !== undefined) {
      const rot = p.rotY ?? 0;
      g.rotation.y = (rot * Math.PI) / 180;
      // ao cảnh (sát mặt sân, đủ bốn bờ): bờ bo góc (V-298) — mặt nước chia ô 0,5 m, đỉnh ngoài góc bo kéo về dưới vành đá
      const pond = sunk === 0 && !p.open?.length;
      const outline: PondOutline = { a: p.w / 2, b: p.d / 2, R: cornerRadius(p.w, p.d) };
      // cảnh mềm chia ô ≤ 1 m để màu nông → sâu chuyển mượt
      const plane = pond
        ? new THREE.PlaneGeometry(p.w, p.d, Math.ceil(p.w * 2), Math.ceil(p.d * 2))
        : soft
          ? new THREE.PlaneGeometry(p.w, p.d, Math.ceil(p.w), Math.ceil(p.d))
          : new THREE.PlaneGeometry(p.w, p.d);
      if (pond) clipToRoundRect(plane, outline, 0.13);
      if (soft) setShore(plane, pond ? roundRectEdge(outline) : rectEdge(p.w, p.d), Math.min(p.w, p.d) / 2);
      const surface = new THREE.Mesh(plane, waterMat);
      surface.rotation.x = -Math.PI / 2;
      surface.position.y = 0.06 - sunk;
      g.add(surface);
      softSurfaces.push(surface);
      // bờ dày 0,5 nằm giữa mép; kè (sunk) dày 1,2 lấn vào lòng nước 0,9 — che dải đất dốc của lưới địa hình (ô 1 m)
      const t = sunk > 0 ? 1.2 : 0.5;
      const k = sunk > 0 ? 0.3 : 0; // tâm bờ lùi vào trong bao nhiêu
      const edges: [string, number, number, number, number][] = [
        ['bac', 0, -p.d / 2 + k, p.w + t, t],
        ['nam', 0, p.d / 2 - k, p.w + t, t],
        ['tay', -p.w / 2 + k, 0, t, p.d + t],
        ['dong', p.w / 2 - k, 0, t, p.d + t],
      ];
      // cụm sen thêm (V-326): toạ độ cảnh → cục bộ ao
      const a = (rot * Math.PI) / 180;
      const sen = (p.sen ?? []).map(([x, z]): [number, number] => {
        const [dx, dz] = [x - p.x, z - p.z];
        return [dx * Math.cos(a) - dz * Math.sin(a), dx * Math.sin(a) + dz * Math.cos(a)];
      });
      if (pond) decor.add(g, outline, idx + 1, 0.06, sen, cuts);
      else for (const [side, x, z, w, d] of edges) {
        if (p.open?.includes(side as (typeof SIDES)[number])) continue;
        // kè: từ dưới mặt nước lên cao 0,15 trên mặt đất
        const h = 0.3 + sunk;
        const e = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), rimMat);
        e.position.set(x, 0.3 - h / 2, z);
        g.add(e);
      }
      const [hw, hd] = rot % 180 !== 0 ? [p.d / 2, p.w / 2] : [p.w / 2, p.d / 2];
      for (const r of subtractRects({ minX: p.x - hw, maxX: p.x + hw, minZ: p.z - hd, maxZ: p.z + hd }, rot % 90 === 0 ? cuts : [])) {
        colliders.add((r.minX + r.maxX) / 2, (r.minZ + r.maxZ) / 2, r.maxX - r.minX, r.maxZ - r.minZ);
      }
    }
    scene.add(g);
  });
  decor.finish(scene);
  if (soft && softSurfaces.length) {
    const geos = softSurfaces.map((m) => {
      m.updateWorldMatrix(true, false); // cả nhóm cha (vị trí, góc quay ao)
      const geo = m.geometry.clone().applyMatrix4(m.matrixWorld);
      geo.deleteAttribute('uv');
      geo.deleteAttribute('normal');
      m.removeFromParent();
      return geo;
    });
    const merged = mergeGeometries(geos);
    for (const geo of geos) geo.dispose();
    if (merged) scene.add(new THREE.Mesh(merged, linkWaterClock(softWaterMaterial(soft.look, soft.sky, soft.ripple))));
  }
}
