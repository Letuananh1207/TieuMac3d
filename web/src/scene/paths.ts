import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { GroundY } from './terrainHeight';
import type { Pad } from '../collision/ground';
import { lambert } from './materials';
import { brickTexture, paveTileM } from './environment';
import type { PathSpec, SceneSpec } from './spec';
import { pathQuads, quadPoint, type PathQuad } from './pathJoints';
import { curbRuns } from './curbLines';
import { SLAB_TILE_M, slabTex } from './textures';

/** Dải các lối đúng như được vẽ (đã xử lý chỗ nối — `pathJoints.ts`, L-50): mặt lối + bó vỉa + test dùng chung. */
export function drawnPaths(spec: SceneSpec): (PathQuad | null)[] {
  return pathQuads(spec.paths, spec.buildingStyle.pathLook === 'san');
}

/** Lối lát nổi trên mặt đất (m): trên sân lát (0,03) và chất nền khu (0,04 — `terrain.ts`) → không chớp. */
export const PATH_LIFT = 0.05;

/** Sai lệch độ cao (m) cho phép khi bỏ bớt hàng điểm giữa (mặt đất phẳng / dốc đều → ít tam giác). */
const FLAT_TOL = 0.01;

/**
 * Chỉ số các hàng điểm cần giữ của một dải chia đều `rows.length` hàng (mỗi hàng các độ cao theo bề ngang): bỏ hàng giữa khi
 * mọi hàng nằm trên đường thẳng nối hai hàng giữ hai bên (sai ≤ `FLAT_TOL`). Đất phẳng → chỉ còn hai đầu.
 */
export function keepRows(rows: number[][]): number[] {
  const n = rows.length - 1;
  if (n <= 1) return n === 1 ? [0, 1] : [0];
  const kept = [0];
  let last = 0;
  for (let a = 1; a < n; a++) {
    const end = a + 1;
    let ok = true;
    for (let m = last + 1; m < end && ok; m++) {
      const t = (m - last) / (end - last);
      for (let b = 0; b < rows[m].length; b++) {
        if (Math.abs(rows[m][b] - (rows[last][b] + (rows[end][b] - rows[last][b]) * t)) > FLAT_TOL) {
          ok = false;
          break;
        }
      }
    }
    if (!ok) {
      kept.push(a);
      last = a;
    }
  }
  kept.push(n);
  return kept;
}

/**
 * Lối lát đá: dải hơi nổi trên mặt sân (không đè hình nhau), không va chạm. Có địa hình: lưới bám theo độ cao mặt đất
 * (`groundY`) — lấy mẫu từng mét, bỏ hàng giữa ở chỗ đất phẳng / dốc đều — lên xuống bục, gờ, dốc theo đất (L-3).
 * `pave` (đặc tả `buildingStyle.pathLook: "san"`): mặt lối là gạch của sân lát, UV theo toạ độ cảnh như sân
 * (`terrain.ts` `addPaving`) → lối chạy trên sân không lộ mạch lệch; bỏ qua màu `path` / `color` từng lối.
 * Chỗ nối hai lối (góc, chữ T) cắt khít thành một mặt, không lòi góc vuông (`pathJoints.ts` — L-50).
 */
export function addPaths(
  scene: THREE.Scene,
  paths: PathSpec[],
  defaultColor: string,
  groundY: GroundY = () => 0,
  pave?: SceneSpec['ground'],
): void {
  const base = new Map<string, THREE.CanvasTexture>();
  const paveTex = pave ? brickTexture(pave) : null;
  const paveTile = pave ? paveTileM(pave) : 1;
  // `pave`: mọi lối cùng một ảnh, UV theo toạ độ cảnh → chỗ hai lối chồng nhau vẽ ra y hệt, không cần vật liệu riêng từng
  // lối để xếp lớp. Gộp hết vào MỘT khối (V-42: trước đây mỗi lối một draw call — tông môn 16 lối = 16 draw call).
  const paveGeos: THREE.BufferGeometry[] = [];
  const quads = pathQuads(paths, !!pave);
  paths.forEach((p, i) => {
    const color = p.color ?? defaultColor;
    let tex = paveTex ?? base.get(color);
    if (!tex && !p.dirt) {
      tex = slabTex(color); // phiến đá so le, mép vát (2026-11-13)
      base.set(color, tex);
    }
    const q = quads[i];
    if (!q) return;
    // units −2: nhìn thẳng từ trên (độ dốc sâu ≈ 0) lối vẫn nằm trên sân lát và trên chất nền khu (`terrain.floors`, units −1)
    // đất nện (`dirt`): màu trơn, không vân phiến đá; vẫn nằm trên mặt đất như lối lát (không theo `pave`)
    const offset = { polygonOffset: true, polygonOffsetFactor: -1 - i * 0.01, polygonOffsetUnits: -2 };
    const mat = p.dirt ? lambert(color, offset) : pave ? null : lambert(0xffffff, { map: tex, ...offset });
    const lift = PATH_LIFT + i * 0.001;
    const segs = Math.max(1, Math.ceil(q.len + Math.abs(q.s0 - q.s1) * q.hw));
    const across = 2;
    // hai đầu có thể xiên (chỗ nối — L-50): mỗi cột ngang chạy từ đường cắt đầu tới đường cắt cuối
    const at = (a: number, b: number): [number, number, number] => {
      const o = (b / across - 0.5) * p.width;
      const t0 = q.s0 * o;
      const t = t0 + (a / segs) * (q.len + q.s1 * o - t0);
      const [x, z] = quadPoint(q, t, o);
      return [x, z, t];
    };
    const rows: number[][] = [];
    for (let a = 0; a <= segs; a++) {
      const r: number[] = [];
      for (let b = 0; b <= across; b++) {
        const [x, z] = at(a, b);
        r.push(groundY(x, z));
      }
      rows.push(r);
    }
    const kept = keepRows(rows);
    // phiến đá: dọc lối đo từ gốc toạ độ cảnh chiếu lên trục (không từ đầu lối) → hai lối nối thẳng hàng liền vân (L-50 vòng 2)
    const along0 = q.x0 * q.dx + q.z0 * q.dz;
    const pos: number[] = [];
    const uv: number[] = [];
    for (const a of kept) {
      for (let b = 0; b <= across; b++) {
        const [x, z, t] = at(a, b);
        pos.push(x, rows[a][b] + lift, z);
        if (pave) uv.push(x / paveTile, -z / paveTile);
        else uv.push(((b / across) * p.width) / SLAB_TILE_M, (along0 + t) / SLAB_TILE_M);
      }
    }
    const idx: number[] = [];
    const w = across + 1;
    for (let a = 0; a < kept.length - 1; a++) {
      for (let b = 0; b < across; b++) {
        const q = a * w + b;
        idx.push(q, q + w, q + 1, q + 1, q + w, q + w + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    if (geo.getAttribute('normal').getY(0) < 0) {
      // mặt luôn hướng lên: đảo chiều mọi tam giác
      for (let k = 0; k < idx.length; k += 3) [idx[k + 1], idx[k + 2]] = [idx[k + 2], idx[k + 1]];
      geo.setIndex(idx);
      geo.computeVertexNormals();
    }
    if (pave && !p.dirt) paveGeos.push(geo);
    else scene.add(new THREE.Mesh(geo, mat!));
  });
  if (paveGeos.length) {
    const merged = mergeGeometries(paveGeos);
    for (const g of paveGeos) g.dispose();
    if (merged) scene.add(new THREE.Mesh(merged, lambert(0xffffff, { map: paveTex!, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })));
  }
}

/* ---------- bó vỉa đá (V-44) — đường gờ: `curbLines.ts` ---------- */

export { curbBlockPads, curbRuns, type CurbRun } from './curbLines';

/**
 * Dựng bó vỉa (`curbRuns`) thành một khối gờ thấp: mặt trên + hai mặt bên + hai đầu; bám mặt đất, đất phẳng thì ít tam giác.
 * `pads`: tấm nền nhà / thềm / thang đã dựng (`curbBlockPads`) — gờ dừng ở mép, không chui vào (L-50 vòng 2).
 */
export function addCurbs(scene: THREE.Scene, spec: SceneSpec, groundY: GroundY = () => 0, pads: readonly Pad[] = []): void {
  const runs = curbRuns(spec, pads);
  if (!runs.length) return;
  const { width: cw, height, color } = spec.buildingStyle.pathEdge;
  const pos: number[] = [];
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  /** tứ giác a b c d; đảo chiều nếu mặt không quay về hướng `want` (mặt trước = ngược chiều kim đồng hồ nhìn từ ngoài) */
  const quad = (a: number[], b: number[], c: number[], d: number[], want: [number, number, number]): void => {
    e1.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    e2.set(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
    const n = e1.cross(e2);
    if (n.x * want[0] + n.y * want[1] + n.z * want[2] >= 0) pos.push(...a, ...b, ...c, ...a, ...c, ...d);
    else pos.push(...a, ...c, ...b, ...a, ...d, ...c);
  };
  runs.forEach((run, k) => {
    const nx = run.dz; // ngang gờ
    const nz = -run.dx;
    const top = PATH_LIFT + height + (k % 2) * 0.004; // hai gờ chồng ở góc: lệch nhẹ độ cao → không chớp
    run.spans.forEach(([a, b], si) => {
      // đầu xiên (cắt khít mép lối / bục chặn — L-50): mỗi mép gờ chạy giữa hai đường cắt; gờ quá ngắn thì bớt xiên
      let [sa, sb] = run.cuts?.[si] ?? [0, 0];
      const spare = (b - a - 0.02) / (cw / 2);
      if (Math.abs(sa - sb) > spare) {
        const f = Math.max(0, spare) / Math.abs(sa - sb);
        sa *= f;
        sb *= f;
      }
      const segs = Math.max(1, Math.ceil(b - a));
      const rows: number[][] = [];
      const pts: [number, number][][] = [];
      for (let i = 0; i <= segs; i++) {
        const row: [number, number][] = [];
        for (const side of [-1, 1]) {
          const o = (side * cw) / 2;
          const t0 = a + sa * o;
          const t = t0 + ((b + sb * o - t0) * i) / segs;
          row.push([run.x0 + run.dx * t + nx * o, run.z0 + run.dz * t + nz * o]);
        }
        pts.push(row);
        rows.push(row.map(([x, z]) => groundY(x, z)));
      }
      const kept = keepRows(rows);
      const corner = (i: number, side: number, up: boolean): number[] => {
        const [x, z] = pts[i][side < 0 ? 0 : 1];
        const y = rows[i][side < 0 ? 0 : 1];
        return [x, up ? y + top : y - 0.02, z];
      };
      for (let q = 0; q < kept.length - 1; q++) {
        const i = kept[q];
        const j = kept[q + 1];
        quad(corner(i, -1, true), corner(j, -1, true), corner(j, 1, true), corner(i, 1, true), [0, 1, 0]); // mặt trên
        quad(corner(i, -1, false), corner(j, -1, false), corner(j, -1, true), corner(i, -1, true), [-nx, 0, -nz]); // mặt bên
        quad(corner(i, 1, true), corner(j, 1, true), corner(j, 1, false), corner(i, 1, false), [nx, 0, nz]); // mặt bên kia
      }
      const f = kept[0];
      const l = kept[kept.length - 1];
      quad(corner(f, 1, false), corner(f, -1, false), corner(f, -1, true), corner(f, 1, true), [-run.dx, 0, -run.dz]); // đầu gờ
      quad(corner(l, -1, false), corner(l, 1, false), corner(l, 1, true), corner(l, -1, true), [run.dx, 0, run.dz]);
    });
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals(); // không chỉ số → pháp tuyến từng mặt (gờ vuông cạnh)
  scene.add(new THREE.Mesh(geo, lambert(color)));
}
