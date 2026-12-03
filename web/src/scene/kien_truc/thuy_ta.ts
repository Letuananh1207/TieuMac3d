import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { lambert } from '../materials';
import { markDynamic } from '../merge';
import type { BuildingSpec } from '../spec';
import { TA_BENCH_H, TA_RAIL_H, taLayout, type TaBench } from '../thuyTaLayout';
import type { Style } from './chi_tiet';
import { maiCong } from './mai_cong';

/**
 * Mặc Trì Thuỷ Tạ (V-317 — concept `design/concept/mac-tri-dinh/a-thuy-ta.png`, phiếu `2026-12-03-concept-mac-tri-dinh`): thuỷ tạ
 * 3 gian mở bờ đông ao — sàn đá, phần trước chìa ra mặt nước trên cọc đá tròn; 8 cột son tròn; mái yết sơn (歇山) ngói xám mép cong
 * **thấp hơn thân** (mái nhẹ — phiếu sửa so với ảnh); vách sau gỗ tối có cửa sổ tròn nhìn ra trúc, hai đầu ngỏ; ghế mỹ nhân kháo
 * (美人靠 — tựa cong ngả ra ngoài) ba mặt nước, khe giữa mặt trước có 2 bậc đá xuống nước (cho cá ăn); gian giữa án đá dài thấp + đệm
 * cói + nghiên + ống bút + giấy trắng có vệt nước mờ (không chữ — R-HUD-4). Số đo `thuyTaLayout.ts`. Khối Lambert tĩnh (gộp mềm cùng
 * cảnh), không đèn, không bóng thật.
 */

const WOOD_DARK = '#3a2418';
const STRAW = '#c9a35e';
const PAPER = '#f2ede1';
const INK = '#2c2d31';

export function thuyTa(g: THREE.Group, b: BuildingSpec, style: Style): void {
  const L = taLayout(b);
  const { h, colH } = L;
  const stone = lambert(style.stone);
  const stoneTop = lambert('#' + new THREE.Color(style.stone).lerp(new THREE.Color('#ffffff'), 0.18).getHexString());
  const stoneDark = lambert('#' + new THREE.Color(style.stone).multiplyScalar(0.78).getHexString());
  const son = lambert(b.pillarColor ?? style.pillar);
  const dark = lambert(WOOD_DARK);
  const box = (w: number, hh: number, d: number, m: THREE.Material, x: number, y: number, z: number, ry = 0): THREE.Mesh => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), m);
    mesh.position.set(x, y, z);
    mesh.rotation.y = ry;
    g.add(mesh);
    return mesh;
  };
  const cyl = (rt: number, rb: number, hh: number, seg: number, m: THREE.Material, x: number, y: number, z: number): THREE.Mesh => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, hh, seg), m);
    mesh.position.set(x, y, z);
    g.add(mesh);
    return mesh;
  };

  // sàn: phần trên bờ là khối đá đặc; phần chìa ra nước là tấm đá dày trên cọc tròn; viền mép trước sẫm
  const back = -b.d / 2;
  const landD = L.shore - back;
  box(b.w, h, landD, stone, 0, h / 2, (back + L.shore) / 2);
  const slab = 0.24;
  box(b.w, slab, L.front - L.shore, stone, 0, h - slab / 2, (L.shore + L.front) / 2);
  box(b.w - 0.2, 0.02, b.d - 0.2, stoneTop, 0, h + 0.01, 0); // mặt lát sáng hơn
  for (const p of L.posts) cyl(p.r, p.r * 1.08, h - slab + 0.5, 10, stoneDark, p.x, (h - slab - 0.5) / 2, p.z);
  for (const s of [...L.gapSteps, ...L.sideSteps]) box(s.w, s.h + 0.4, s.d, stone, s.x, (s.h - 0.4) / 2, s.z);

  // cột son trên chân đá + xà dọc / ngang trên đầu cột
  for (const p of L.pillars) {
    cyl(p.r * 1.45, p.r * 1.55, 0.14, 10, stoneTop, p.x, h + 0.07, p.z);
    cyl(p.r * 0.9, p.r, colH, 10, son, p.x, h + colH / 2, p.z);
  }
  const top = h + colH;
  const bw = L.ta.bodyW;
  for (const z of [L.zF, L.zB]) {
    box(bw + 0.3, 0.22, 0.2, son, 0, top - 0.14, z);
    box(bw, 0.26, 0.06, dark, 0, top - 0.42, z + (z === L.zF ? 0.02 : -0.02)); // diềm gỗ dưới xà
  }
  for (const x of [-bw / 2, bw / 2]) box(0.2, 0.22, L.ta.bodyD + 0.3, son, x, top - 0.14, (L.zF + L.zB) / 2);

  // vách sau gỗ tối, cửa sổ tròn (lỗ) + khung tròn
  const W = L.wall;
  const shape = new THREE.Shape();
  shape.moveTo(-W.w / 2, 0);
  shape.lineTo(W.w / 2, 0);
  shape.lineTo(W.w / 2, W.h);
  shape.lineTo(-W.w / 2, W.h);
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, W.moonY, W.moonR, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const wallGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: false, curveSegments: 20 });
  const wall = new THREE.Mesh(wallGeo, dark);
  wall.position.set(0, h, W.z - 0.05);
  g.add(wall);
  for (const x of [-bw / 3, bw / 3]) box(0.05, W.h, 0.14, lambert('#4a3020'), x, h + W.h / 2, W.z); // nẹp chia gian
  const moon = new THREE.Mesh(new THREE.TorusGeometry(W.moonR, 0.07, 4, 24), lambert('#5a3a26'));
  moon.position.set(0, h + W.moonY, W.z);
  g.add(moon);

  // ghế mỹ nhân kháo
  for (const s of L.benches) bench(g, s, h, son);

  // án đá thấp + đệm cói + nghiên + ống bút + giấy (vệt nước mờ, không chữ)
  const D = L.desk;
  box(D.w, 0.1, D.d, stoneTop, D.x, h + D.h - 0.05, D.z);
  for (const sx of [-1, 1]) box(0.16, D.h - 0.1, D.d - 0.1, stone, sx * (D.w / 2 - 0.2), h + (D.h - 0.1) / 2, D.z);
  const c = L.cushion;
  cyl(c.r, c.r + 0.03, c.h, 14, lambert(STRAW), c.x, h + c.h / 2, c.z);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(c.r * 0.55, 0.025, 3, 16), lambert('#a9843f'));
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(c.x, h + c.h + 0.005, c.z);
  g.add(ring);
  // đệm cói thứ hai trước án (bày, không ngồi)
  cyl(c.r, c.r + 0.03, c.h, 14, lambert(STRAW), D.x + 0.5, h + c.h / 2, D.z + D.d / 2 + 0.55);
  const deskTop = h + D.h;
  box(0.62, 0.01, 0.42, lambert(PAPER), D.x + 0.05, deskTop + 0.005, D.z);
  box(0.3, 0.004, 0.08, lambert('#d9d3c6'), D.x + 0.02, deskTop + 0.013, D.z + 0.04); // vệt nước mờ
  box(0.24, 0.05, 0.32, lambert(INK), L.inkstone.x, deskTop + 0.025, L.inkstone.z);
  const P = L.brushPot;
  cyl(0.08, 0.08, 0.22, 10, dark, P.x, deskTop + 0.11, P.z);
  for (const [dx, dz, lean] of [[-0.02, 0, -0.12], [0.025, 0.02, 0.1], [0, -0.03, 0.02]] as const) {
    const brush = cyl(0.018, 0.018, 0.34, 5, lambert('#7a5a32'), P.x + dx, deskTop + 0.3, P.z + dz);
    brush.rotation.z = lean;
  }

  // mái yết sơn: mái cong bốn mặt (nóc dài) + đầu hồi gỗ tam giác ở hai đầu nóc + bờ nóc; ván trần che lòng mái
  const eaveW = bw + 1.7;
  const eaveD = L.ta.bodyD + 1.7;
  const a = eaveW / 2 - eaveD * 0.3;
  const zc = (L.zF + L.zB) / 2;
  const roofY = top - 0.05;
  const rh = L.ta.roofH;
  const roof = new THREE.Group();
  roof.position.z = zc;
  g.add(roof);
  // camera ngồi ghế lùi sau lưng có thể lọt vào lòng mái → mái ẩn khi camera ở trong khối mái (`buildings.ts`); không gộp
  markDynamic(roof);
  g.userData.taRoof = roof;
  const soffit = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.9, 0.06, L.ta.bodyD + 0.9), dark); // ván trần che lòng mái — ẩn cùng mái
  soffit.position.y = top + 0.01;
  roof.add(soffit);
  const tile = '#' + new THREE.Color(b.roofColor).multiplyScalar(0.72).getHexString();
  maiCong(roof, {
    eave: [[-eaveW / 2, eaveD / 2], [eaveW / 2, eaveD / 2], [eaveW / 2, -eaveD / 2], [-eaveW / 2, -eaveD / 2]],
    top: [[-a, 0], [a, 0], [a, 0], [-a, 0]],
    y: roofY,
    h: rh,
    color: b.roofColor,
    tile,
    trim: b.trim ?? style.ridge,
    lift: 0.32,
  });
  // đầu hồi: tam giác đứng ngay trong mặt mái đầu nóc (phần trên của mái chái — dáng yết sơn)
  const gx = a + (eaveW / 2 - a) * 0.3;
  const gz = (eaveD / 2) * 0.32;
  const gableY = roofY + rh * 0.52;
  for (const sx of [-1, 1]) {
    const geo = new THREE.BufferGeometry();
    const x = sx * gx;
    geo.setAttribute('position', new THREE.Float32BufferAttribute([x, gableY, -gz, x, gableY, gz, x, roofY + rh + 0.02, 0], 3));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, lambert(WOOD_DARK, { side: THREE.DoubleSide }));
    roof.add(m);
  }
  // bờ nóc (V-326): ống mềm thay khối hộp, hai đầu cong vểnh lên cuộn; đầu hồi có ván gió viền hai cạnh dốc
  // + bờ hồi chạy từ đầu nóc xuống mái — cùng vật liệu viền, gộp theo vật liệu nên không thêm lượt vẽ
  const ridge = lambert(b.trim ?? style.ridge);
  const ry = roofY + rh + 0.04;
  const tube = (pts: [number, number, number][], r: number, seg = 14): void => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    roof.add(new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, 6, false), ridge));
  };
  const e = gx; // bờ nóc chạy tới đỉnh tam giác hồi
  tube([[-e - 0.22, ry + 0.42, 0], [-e - 0.12, ry + 0.2, 0], [-e + 0.15, ry + 0.06, 0], [-a * 0.5, ry, 0], [a * 0.5, ry, 0], [e - 0.15, ry + 0.06, 0], [e + 0.12, ry + 0.2, 0], [e + 0.22, ry + 0.42, 0]], 0.12, 24);
  for (const sx of [-1, 1]) {
    const end = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 5), ridge); // chỏm cuộn đầu nóc
    end.position.set(sx * (e + 0.2), ry + 0.46, 0);
    roof.add(end);
    // ván gió: hai cạnh dốc của tam giác hồi, nhô ra ngoài mặt hồi 0,04 m, hơi võng
    const x = sx * (gx + 0.04);
    const apex: [number, number, number] = [x, roofY + rh + 0.02, 0];
    for (const sz of [-1, 1]) {
      const foot: [number, number, number] = [x, gableY - 0.04, sz * (gz + 0.08)];
      const mid: [number, number, number] = [x, (apex[1] + foot[1]) / 2 - 0.04, (sz * gz) / 2];
      tube([apex, mid, foot], 0.055, 8);
      // bờ hồi: từ chân ván gió chạy xuống mặt mái chái, cong nhẹ ra góc
      tube([foot, [x + sx * 0.25, gableY - 0.16, sz * (gz + 0.3)], [x + sx * 0.5, gableY - 0.34, sz * (gz + 0.55)]], 0.07, 8);
    }
    // diềm chân hồi
    tube([[x, gableY - 0.02, -gz], [x, gableY - 0.02, gz]], 0.04, 4);
  }
  gopTheoVatLieu(roof);
}

/**
 * Mái không gộp chung cảnh (phải ẩn được) → tự gộp các khối mái theo vật liệu (ngói, rãnh, viền, gỗ hồi…) cho ít lượt vẽ.
 */
function gopTheoVatLieu(grp: THREE.Group): void {
  grp.updateMatrixWorld(true);
  const inv = grp.matrixWorld.clone().invert();
  const by = new Map<string, { mat: THREE.Material; geos: THREE.BufferGeometry[] }>();
  const meshes: THREE.Mesh[] = [];
  grp.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || Array.isArray(o.material)) return;
    let geo = (o.geometry as THREE.BufferGeometry).index ? (o.geometry as THREE.BufferGeometry).toNonIndexed() : (o.geometry as THREE.BufferGeometry).clone();
    geo = geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal') geo.deleteAttribute(k);
    if (!geo.attributes.normal) geo.computeVertexNormals();
    const m = o.material as THREE.MeshLambertMaterial;
    const key = `${m.type}|${m.color?.getHex()}|${m.side}|${m.vertexColors}`;
    const e = by.get(key) ?? { mat: m, geos: [] };
    e.geos.push(geo);
    by.set(key, e);
    meshes.push(o);
  });
  for (const m of meshes) m.removeFromParent();
  for (const { mat, geos } of by.values()) {
    const merged = mergeGeometries(geos);
    if (merged) grp.add(new THREE.Mesh(merged, mat));
  }
}

/** Đỉnh mái cao hơn nền (m). Thuần. */
export function thuyTaHeight(b: BuildingSpec): number {
  const L = taLayout(b);
  return L.h + L.colH + L.ta.roofH + 0.3;
}

/**
 * Ghế mỹ nhân kháo một đoạn: mặt ghế + diềm dưới, tựa ngả ra ngoài (khung + song đứng thưa + tay vịn cong ra ngoài trên đỉnh). Hướng
 * nhìn `s.rotY` (người ngồi nhìn ra ngoài — tựa ở mép ngoài).
 */
function bench(g: THREE.Group, s: TaBench, y0: number, son: THREE.Material): void {
  const grp = new THREE.Group();
  grp.position.set(s.x, y0, s.z);
  grp.rotation.y = s.rotY; // +z cục bộ = ra ngoài, x = dọc ghế
  g.add(grp);
  const add = (w: number, hh: number, d: number, x: number, y: number, z: number, rx = 0): void => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), son);
    m.position.set(x, y, z);
    m.rotation.x = rx;
    grp.add(m);
  };
  add(s.len, 0.07, 0.42, 0, TA_BENCH_H - 0.035, 0);
  add(s.len, TA_BENCH_H - 0.07, 0.06, 0, (TA_BENCH_H - 0.07) / 2, 0.16);
  // tựa: nghiêng ra ngoài 0,35 rad từ mép ngoài mặt ghế
  const lean = 0.35;
  const H = TA_RAIL_H + 0.08;
  const base = 0.2;
  const zMid = base + Math.sin(lean) * (H / 2);
  const yMid = TA_BENCH_H + Math.cos(lean) * (H / 2);
  const n = Math.max(2, Math.round(s.len / 0.42));
  for (let i = 0; i <= n; i++) add(0.05, H, 0.05, -s.len / 2 + (i * s.len) / n, yMid, zMid, lean);
  add(s.len, 0.06, 0.06, 0, TA_BENCH_H + 0.12, base + 0.04, lean); // thanh dưới
  // tay vịn trên đỉnh: hộp tròn dẹt, cong ra ngoài
  add(s.len + 0.06, 0.07, 0.14, 0, TA_BENCH_H + Math.cos(lean) * H, base + Math.sin(lean) * H + 0.03);
}
