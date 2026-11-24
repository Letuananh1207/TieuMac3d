/**
 * Mái cong vểnh có lớp ngói (V-275 Long Cung — concept `design/concept/long-cung-cong-trinh/cong-quang-truong.png`): mặt mái
 * lõm (thoải ở hiên, dốc dần lên nóc), bốn / sáu góc vểnh cong lên (không gai nhọn), mặt ngói gợn sóng theo hàng chạy từ hiên
 * lên nóc — hàng lồi màu mái, rãnh màu ngói sẫm (hai khối, gộp mềm) — viền hiên + bờ góc kim. Dùng cho mái chóp đa giác
 * (đình, lầu — đỉnh trùng một điểm), mái chóp cụt (tầng dưới mái chồng) và mái chái chữ nhật (cổng — đỉnh là đoạn nóc).
 * Toạ độ theo hệ nhóm `g`.
 */
import * as THREE from 'three';
import { lambert } from '../materials';
import { roofMat } from './mai';

type XZ = [number, number];

export interface MaiCongInput {
  /** góc mép hiên (x, z) theo vòng; mặt i nối góc i → i + 1 */
  eave: XZ[];
  /** điểm đỉnh tương ứng từng góc (chóp: cùng một điểm; chóp cụt: đa giác nhỏ; mái chái: hai đầu nóc) */
  top: XZ[];
  /** chân mái, cao mái (m) */
  y: number;
  h: number;
  color: string;
  /** màu rãnh ngói (sẫm hơn mái) */
  tile: string;
  /** màu viền hiên + bờ góc */
  trim: string;
  /** góc vểnh lên bao nhiêu (m), mặc định 0,4 */
  lift?: number;
  /** số hàng ngói mỗi mét mép hiên, mặc định 1,3 */
  rows?: number;
}

const lerp2 = (a: XZ, b: XZ, t: number): XZ => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Đỉnh tròn hai đầu (mái chóp) / bờ nóc (mái chái) không thuộc hàm này — nơi gọi thêm chỏm. Trả về cao đỉnh mái. */
export function maiCong(g: THREE.Group, o: MaiCongInput): number {
  const n = o.eave.length;
  const lift = o.lift ?? 0.4;
  const rows = o.rows ?? 1.3;
  const V = 4;
  /** điểm mặt i tại (u dọc mép, t từ hiên lên đỉnh); `bump` đẩy lồi ngói theo pháp tuyến ngang */
  const point = (i: number, u: number, t: number, bump = 0): THREE.Vector3 => {
    const e0 = o.eave[i];
    const e1 = o.eave[(i + 1) % n];
    const t0 = o.top[i];
    const t1 = o.top[(i + 1) % n];
    const [bx, bz] = lerp2(e0, e1, u);
    const [tx, tz] = lerp2(t0, t1, u);
    const [x, z] = [bx + (tx - bx) * t, bz + (tz - bz) * t];
    const corner = Math.pow(Math.abs(2 * u - 1), 3);
    const y = o.h * (1 - Math.pow(1 - t, 0.55)) + lift * corner * (1 - t) * (1 - t) + bump;
    return new THREE.Vector3(x, o.y + y, z);
  };
  const crest: number[] = [];
  const groove: number[] = [];
  const quad = (out: number[], a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3): void => {
    out.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, b.x, b.y, b.z, d.x, d.y, d.z, c.x, c.y, c.z);
  };
  for (let i = 0; i < n; i++) {
    const len = Math.hypot(o.eave[(i + 1) % n][0] - o.eave[i][0], o.eave[(i + 1) % n][1] - o.eave[i][1]);
    const k = Math.max(2, Math.round(len * rows));
    const U = k * 2;
    for (let a = 0; a < U; a++) {
      const out = a % 2 === 0 ? crest : groove;
      const bumpA = a % 2 === 0 ? 0.05 : 0;
      for (let b = 0; b < V; b++) {
        const t0 = b / V;
        const t1 = (b + 1) / V;
        const fade0 = 1 - t0;
        const fade1 = 1 - t1;
        quad(out, point(i, a / U, t0, bumpA * fade0), point(i, (a + 1) / U, t0, bumpA * fade0), point(i, a / U, t1, bumpA * fade1), point(i, (a + 1) / U, t1, bumpA * fade1));
      }
    }
  }
  const mat = (arr: number[], color: string): void => {
    if (!arr.length) return;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, roofMat(color)));
  };
  mat(crest, o.color);
  mat(groove, o.tile);
  // viền hiên + bờ góc (ống vuông kim), góc cuộn lên tròn — không gai
  const trim = lambert(o.trim);
  const tube = (pts: THREE.Vector3[], r: number): void => {
    if (pts.length < 2) return;
    const curve = new THREE.CatmullRomCurve3(pts);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, pts.length + 1, r, 3, false), trim));
  };
  for (let i = 0; i < n; i++) {
    tube(Array.from({ length: 5 }, (_, j) => point(i, j / 4, 0, 0.02)), 0.08);
    const hip = Array.from({ length: 5 }, (_, j) => point(i, 0, (j / 4) * 0.97, 0.06));
    const e = o.eave[i];
    const c = o.eave.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0]);
    const d = Math.hypot(e[0] - c[0], e[1] - c[1]) || 1;
    const curl = new THREE.Vector3(e[0] + ((e[0] - c[0]) / d) * 0.25, o.y + lift + 0.32, e[1] + ((e[1] - c[1]) / d) * 0.25);
    tube([curl, ...hip], 0.1);
  }
  return o.y + o.h;
}

/** Góc của đa giác đều `n` cạnh bán kính `r`, lệch `rot` (như three `CylinderGeometry` thetaStart: đỉnh ở (sin θ, cos θ)). */
export function polyCorners(n: number, r: number, rot: number): XZ[] {
  return Array.from({ length: n }, (_, i): XZ => {
    const a = rot + (i * 2 * Math.PI) / n;
    return [Math.sin(a) * r, Math.cos(a) * r];
  });
}

/** Mái chái chữ nhật (cổng): mép `w` × `d` (đã kể mái đua) quanh (0; 0), nóc dọc x dài `w − d` (≥ 0,4). */
export function rectRoof(w: number, d: number): { eave: XZ[]; top: XZ[] } {
  const a = Math.max(0.2, (w - d) / 2);
  return {
    eave: [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]],
    top: [[-a, 0], [a, 0], [a, 0], [-a, 0]],
  };
}
