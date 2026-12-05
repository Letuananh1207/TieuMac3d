/**
 * Hình + tiện ích dùng chung cho Long Cung (V-110): màu đỉnh theo độ cao, ống thon, cửa vòm, vật liệu InstancedMesh,
 * kiểm điểm trên lối đi, hình san hô cành / ống (V-278: dùng chung với `trangTriBien.ts`). Dùng ở `congTrinhBien.ts`, `dongBien.ts`, `vat_cung_ngoc.ts`.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { isSoft, type LookSpec } from './look';
import { softMaterial } from './materials';
import type { PathSpec } from './spec';

export type V3 = THREE.Vector3;
export const v3 = (x: number, y: number, z: number): V3 => new THREE.Vector3(x, y, z);


/** Màu đỉnh xám theo độ cao (bóng nướng cho InstancedMesh): chân `lo`, từ `top` m trở lên 1. */
export function shadeY<G extends THREE.BufferGeometry>(g: G, top: number, lo = 0.7): G {
  const pos = g.getAttribute('position');
  const col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const k = lo + (1 - lo) * Math.min(1, Math.max(0, pos.getY(i) / top));
    col.set([k, k, k], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

/** Ống thon dọc đường gấp khúc `pts`: bán kính `r0` ở gốc → `r1` ở ngọn, `radial` cạnh, ngọn bịt nhọn. */
export function taperTube(pts: V3[], r0: number, r1: number, radial = 5): THREE.BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  const n = pts.length;
  let normal = v3(1, 0, 0);
  for (let i = 0; i < n; i++) {
    const t = pts[Math.min(n - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize();
    // khung song song: bỏ thành phần dọc trục của pháp tuyến cũ
    normal = normal.sub(t.clone().multiplyScalar(normal.dot(t)));
    if (normal.lengthSq() < 1e-6) normal = Math.abs(t.y) < 0.9 ? v3(0, 1, 0).cross(t) : v3(1, 0, 0).cross(t);
    normal.normalize();
    const bin = t.clone().cross(normal);
    const r = r0 + (r1 - r0) * (i / (n - 1));
    for (let k = 0; k < radial; k++) {
      const a = (k / radial) * Math.PI * 2;
      const p = pts[i].clone().addScaledVector(normal, Math.cos(a) * r).addScaledVector(bin, Math.sin(a) * r);
      pos.push(p.x, p.y, p.z);
    }
  }
  for (let i = 0; i < n - 1; i++) {
    for (let k = 0; k < radial; k++) {
      const a = i * radial + k;
      const b = i * radial + ((k + 1) % radial);
      const c = a + radial;
      const d = b + radial;
      idx.push(a, b, c, b, d, c); // pháp tuyến hướng ra
    }
  }
  // chóp ngọn
  const tip = pts[n - 1].clone().add(pts[n - 1].clone().sub(pts[n - 2]).setLength(r1 * 1.5));
  const ti = pos.length / 3;
  pos.push(tip.x, tip.y, tip.z);
  for (let k = 0; k < radial; k++) idx.push((n - 1) * radial + k, (n - 1) * radial + ((k + 1) % radial), ti);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Bỏ mọi thuộc tính trừ vị trí + pháp tuyến, không chỉ mục — để `mergeGeometries` ghép được. */
export function plain(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const out = g.index ? g.toNonIndexed() : g;
  for (const name of Object.keys(out.attributes)) if (name !== 'position' && name !== 'normal') out.deleteAttribute(name);
  return out;
}

/** Cửa vòm (x giữa, đáy y 0): rộng `w`, cao `h` (đỉnh nửa tròn). Thứ tự điểm ngược kim (mặt nhìn +z). */
export function archPoints(w: number, h: number, seg = 8): THREE.Vector2[] {
  const r = w / 2;
  const pts = [new THREE.Vector2(r, 0), new THREE.Vector2(r, h - r)];
  for (let i = 1; i < seg; i++) {
    const a = (i / seg) * Math.PI;
    pts.push(new THREE.Vector2(Math.cos(a) * r, h - r + Math.sin(a) * r));
  }
  pts.push(new THREE.Vector2(-r, h - r), new THREE.Vector2(-r, 0));
  return pts;
}

/** Vật liệu InstancedMesh có màu đỉnh: cảnh mềm → vật liệu mềm chung (tuỳ gió), cảnh cũ → Lambert màu đỉnh. */
export function instMaterial(look: LookSpec, side: THREE.Side = THREE.FrontSide, wind?: { amp: number; tip: number }): THREE.MeshLambertMaterial {
  return isSoft(look) ? softMaterial(look.wrap, side, wind) : new THREE.MeshLambertMaterial({ vertexColors: true, side });
}

/** Điểm (x, z) nằm trên lối đi (cách trục lối < nửa rộng + `pad`). */
export function onPath(paths: PathSpec[], x: number, z: number, pad: number): boolean {
  return paths.some((p) => {
    const [ax, az] = p.from;
    const dx = p.to[0] - ax;
    const dz = p.to[1] - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - ax - dx * t, z - az - dz * t) < p.width / 2 + pad;
  });
}

/** Khoảng cuội viền lối / bãi cát Long Cung (m) — V-277: map rộng, lối dài gấp đôi → 0,55 → 0,7 (≈ −20 % viên). */
export const PEBBLE_GAP = 0.7;

/**
 * Viên cuội thấp: chân ngũ giác bán kính 1 ở y −0,4, vai ngũ giác 0,62 ở y 0,55 (quay lệch), mặt trên phẳng — 15 tam giác
 * (khối hai mươi mặt cũ 20). V-277: map rộng, lối dài gấp đôi.
 */
export function pebbleGeometry(): THREE.BufferGeometry {
  const pos: number[] = [];
  const ring = (r: number, y: number, off: number): V3[] => Array.from({ length: 5 }, (_, i) => v3(Math.sin((i / 5) * Math.PI * 2 + off) * r, y, Math.cos((i / 5) * Math.PI * 2 + off) * r));
  const lo = ring(1, -0.4, 0);
  const hi = ring(0.62, 0.55, Math.PI / 5);
  const tri = (a: V3, b: V3, c: V3): void => void pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  for (let i = 0; i < 5; i++) {
    const j = (i + 1) % 5;
    tri(lo[i], lo[j], hi[i]);
    tri(hi[i], lo[j], hi[j]);
    tri(v3(0, 0.62, 0), hi[i], hi[j]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/* ---------- san hô ---------- */
export function branchCoralGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [taperTube([v3(0, 0, 0), v3(0, 0.35, 0), v3(0, 0.5, 0)], 0.13, 0.1, 6)];
  const arms: [number, number, number][] = [
    [0.38, 0.95, 0.05],
    [-0.36, 0.9, 0.12],
    [0.08, 1.05, -0.32],
    [-0.12, 1.0, -0.3],
    [0.02, 1.1, 0.34],
  ];
  for (const [x, y, z] of arms) {
    const pts = new THREE.CatmullRomCurve3([v3(0, 0.4, 0), v3(x * 0.55, 0.6, z * 0.55), v3(x * 0.85, y * 0.85, z * 0.85), v3(x, y, z)]).getPoints(3);
    parts.push(taperTube(pts, 0.085, 0.05, 4)); // V-277: 3 đoạn × 4 cạnh (map rộng, nhiều cụm hơn — ≈ 150 tam giác một cây)
  }
  return shadeY(mergeGeometries(parts.map(plain))!, 0.9);
}

/** San hô ống (organ pipe): 5 ống nghiêng toả ra, miệng ống tối (màu đỉnh), cao ≈ 1 m. */
export function tubeCoralGeometry(): THREE.BufferGeometry {
  const tubes: [number, number, number, number][] = [
    [0, 0, 1.0, 0],
    [0.22, 0.05, 0.8, 0.25],
    [-0.2, 0.1, 0.72, -0.25],
    [0.05, -0.22, 0.6, 0.18],
    [-0.08, 0.24, 0.52, -0.2],
  ];
  const parts = tubes.map(([x, z, h, lean]) => {
    const c = new THREE.CylinderGeometry(0.11, 0.13, h, 6).translate(0, h / 2, 0);
    c.rotateZ(-lean * 0.35).rotateX(z * 0.8).translate(x, 0, z);
    return plain(c);
  });
  const g = mergeGeometries(parts)!;
  shadeY(g, 0.7, 0.72);
  // miệng ống: mặt hướng lên ở đỉnh ống tối như lỗ
  const pos = g.getAttribute('position');
  const nrm = g.getAttribute('normal');
  const col = g.getAttribute('color');
  for (let i = 0; i < pos.count; i++) if (nrm.getY(i) > 0.8 && pos.getY(i) > 0.4) col.setXYZ(i, 0.45, 0.45, 0.45);
  return g;
}

/**
 * Hải quỳ (V-323 — nhà cá hề): chân trụ ngắn + đĩa miệng + 16 xúc tu búp thon toả lên, ngọn nhạt. Màu đỉnh đã tô (`body` xúc tu,
 * `tip` ngọn, `foot` chân) — gộp vào ô trang trí như san hô (không thêm draw call). Cao ≈ 0,45 m, ∅ ≈ 0,9 m, ≈ 70 tam giác.
 */
export function anemoneGeometry(body: THREE.Color, tip: THREE.Color, foot: THREE.Color, seed = 1): THREE.BufferGeometry {
  const paint = (g: THREE.BufferGeometry, f: (y: number) => THREE.Color): THREE.BufferGeometry => {
    const p = plain(g);
    const pos = p.getAttribute('position');
    const col = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const c = f(pos.getY(i));
      col.set([c.r, c.g, c.b], i * 3);
    }
    p.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return p;
  };
  const tmp = new THREE.Color();
  const parts = [
    paint(new THREE.CylinderGeometry(0.2, 0.24, 0.16, 6, 1, true).translate(0, 0.08, 0), (y) => tmp.copy(foot).multiplyScalar(0.8 + y)),
    paint(new THREE.CircleGeometry(0.2, 6).rotateX(-Math.PI / 2).translate(0, 0.16, 0), () => tmp.copy(body).lerp(foot, 0.5)),
  ];
  let s = seed * 9301 + 49297;
  const r = (): number => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + r() * 0.3;
    const ring = i % 2 ? 0.17 : 0.09;
    const len = 0.24 + r() * 0.12;
    const lean = (i % 2 ? 0.75 : 0.4) + r() * 0.2; // vòng ngoài ngả nhiều
    const g = new THREE.ConeGeometry(0.035, len, 3, 1, true).translate(0, len / 2, 0).rotateX(lean).rotateY(a).translate(Math.sin(a) * ring, 0.15, Math.cos(a) * ring);
    parts.push(paint(g, (y) => tmp.copy(body).lerp(tip, Math.min(1, Math.max(0, (y - 0.2) / 0.2)))));
  }
  const out = mergeGeometries(parts)!;
  out.computeVertexNormals();
  return out;
}
