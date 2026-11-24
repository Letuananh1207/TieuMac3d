/**
 * Trang trí Long Cung (V-278 — `trangTriBienSpec.ts`): đá xám to + rào cọc san hô (khối Lambert tĩnh → `mergeSoft` gộp chung,
 * luôn hiện, có vật cản) và vật nhỏ (cây san hô lớn, san hô quạt, rương, sò / ốc / sao biển, chậu san hô; cùng san hô / rong /
 * cuội có sẵn của `vat_cung_ngoc.ts`) gộp theo ô `DECOR_CELL` m: mỗi ô một khối màu đỉnh + rong + cuội (InstancedMesh), ẩn cả ô
 * khi tâm ô cách nhân vật từ `DECOR_HIDE_DIST` m (như NPC — R-NPC-1). Không shader riêng, không bóng realtime.
 */
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Colliders } from '../collision/colliders';
import type { SeaFloorSpec } from './cungNgocSpec';
import { instMaterial, plain, shadeY, v3, type V3 } from './hinhBien';
import { lambert } from './materials';
import { markDynamic } from './merge';
import type { LookSpec } from './look';
import { seededRandom } from './random';
import { decorCell, decorCellShown, fencePosts } from './trangTriBienSpec';
import type { GroundY } from './terrainHeight';

/* ---------- ô gộp + ẩn xa ---------- */

interface Cell {
  cx: number;
  cz: number;
  group: THREE.Group;
  geos: THREE.BufferGeometry[];
}

/** Gom vật nhỏ theo ô: khối màu đỉnh (đã đặt vào toạ độ cảnh) gộp một lần ở `build`; vật khác (InstancedMesh) gắn thẳng vào ô. */
export class DecorCells {
  private readonly cells = new Map<string, Cell>();

  private cell(x: number, z: number): Cell {
    const { key, cx, cz } = decorCell(x, z);
    let c = this.cells.get(key);
    if (!c) {
      const group = new THREE.Group();
      group.name = 'trang-tri-o';
      markDynamic(group); // không để `mergeStatic` gộp sang ô khác (mất ẩn theo ô)
      c = { cx, cz, group, geos: [] };
      this.cells.set(key, c);
    }
    return c;
  }

  /** khối mẫu `geo` (có màu đỉnh xám `color` từ `shadeY`) đặt bằng `m`, nhuộm `tint` — vào ô chứa (x, z) của `m` */
  addPiece(geo: THREE.BufferGeometry, m: THREE.Matrix4, tint: THREE.Color): void {
    const g = geo.clone().applyMatrix4(m);
    const col = g.getAttribute('color');
    for (let i = 0; i < col.count; i++) col.setXYZ(i, col.getX(i) * tint.r, col.getY(i) * tint.g, col.getZ(i) * tint.b);
    const at = v3(0, 0, 0).applyMatrix4(m);
    this.cell(at.x, at.z).geos.push(g);
  }

  /**
   * Danh sách điểm chia theo ô → mỗi ô một InstancedMesh (`geo`, `mat` dùng chung), `put(item, i, mesh)` đặt từng cái.
   * Rỗng → không gì.
   */
  addInstanced<T extends { x: number; z: number }>(items: T[], geo: THREE.BufferGeometry, mat: THREE.Material, put: (it: T, i: number, mesh: THREE.InstancedMesh) => void): void {
    const by = new Map<Cell, T[]>();
    for (const it of items) {
      const c = this.cell(it.x, it.z);
      by.set(c, [...(by.get(c) ?? []), it]);
    }
    for (const [c, list] of by) {
      const mesh = new THREE.InstancedMesh(geo, mat, list.length);
      list.forEach((it, i) => put(it, i, mesh));
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere(); // cắt cả ô khi ra khỏi khung nhìn
      c.group.add(mesh);
    }
  }

  /** gộp khối từng ô, gắn vào cảnh; trả hàm ẩn / hiện theo vị trí nhân vật (không có = hiện hết) */
  build(scene: THREE.Scene, look: LookSpec): (player?: { x: number; z: number }) => void {
    const mat = instMaterial(look);
    const list = [...this.cells.values()];
    for (const c of list) {
      if (c.geos.length) {
        const merged = mergeGeometries(c.geos);
        for (const g of c.geos) g.dispose();
        if (merged) {
          const mesh = new THREE.Mesh(merged, mat);
          merged.computeBoundingSphere();
          c.group.add(mesh);
        }
      }
      c.geos = [];
      if (c.group.children.length) scene.add(c.group);
    }
    return (player) => {
      for (const c of list) c.group.visible = !player || decorCellShown(c.cx, c.cz, player.x, player.z);
    };
  }
}

/* ---------- hình mẫu (đơn vị, màu đỉnh xám theo độ cao — nhuộm khi đặt) ---------- */

/** San hô quạt: quạt hình nêm 110° dựng đứng (hai mặt), cao ≈ 0,9, trên cuống ngắn — 16 tam giác. */
function fanGeometry(): THREE.BufferGeometry {
  const front = new THREE.CircleGeometry(0.62, 5, Math.PI * 0.2, Math.PI * 0.6).scale(1, 1.25, 1).translate(0, 0.14, 0);
  const back = front.clone().rotateY(Math.PI);
  const stem = new THREE.CylinderGeometry(0.035, 0.05, 0.18, 4, 1, true).translate(0, 0.09, 0);
  return shadeY(mergeGeometries([front, back, stem].map(plain))!, 0.75, 0.72);
}

/** Sao biển: ngôi sao 5 cánh dẹt, giữa gồ — 10 tam giác. */
function starGeometry(): THREE.BufferGeometry {
  const pos: number[] = [];
  const rim: V3[] = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2;
    const r = i % 2 ? 0.11 : 0.3;
    return v3(Math.sin(a) * r, 0.015, Math.cos(a) * r);
  });
  const c = v3(0, 0.06, 0);
  for (let i = 0; i < 10; i++) {
    const a = rim[i];
    const b = rim[(i + 1) % 10];
    pos.push(c.x, c.y, c.z, a.x, a.y, a.z, b.x, b.y, b.z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return shadeY(g, 0.06, 0.85);
}

/** Ốc nằm: nón 5 cạnh nằm nghiêng — 10 tam giác. */
function snailGeometry(): THREE.BufferGeometry {
  const g = plain(new THREE.ConeGeometry(0.11, 0.32, 5).rotateZ(Math.PI / 2 - 0.25).translate(0, 0.08, 0));
  return shadeY(g, 0.18, 0.75);
}

/** Vỏ sò: quạt nửa tròn ngửa chếch lên — 5 tam giác. */
function scallopGeometry(): THREE.BufferGeometry {
  const g = plain(new THREE.CircleGeometry(0.2, 5, 0, Math.PI).rotateX(-Math.PI / 2 + 0.4).translate(0, 0.06, 0));
  return shadeY(g, 0.12, 0.8);
}

/** Rương gỗ: thân, nắp hé, hai đai + khoá kim — khối màu đỉnh (gỗ / gỗ sẫm / kim). */
function chestPieces(wood: string, dark: string, gold: string): { geo: THREE.BufferGeometry; color: string }[] {
  const lid = new THREE.BoxGeometry(0.92, 0.16, 0.62).translate(0, 0.08, 0.31).rotateX(-0.35).translate(0, 0.5, -0.31);
  return [
    { geo: new THREE.BoxGeometry(0.9, 0.5, 0.6).translate(0, 0.25, 0), color: wood },
    { geo: lid, color: dark },
    { geo: new THREE.BoxGeometry(0.08, 0.52, 0.62).translate(-0.28, 0.26, 0), color: gold },
    { geo: new THREE.BoxGeometry(0.08, 0.52, 0.62).translate(0.28, 0.26, 0), color: gold },
    { geo: new THREE.BoxGeometry(0.14, 0.14, 0.04).translate(0, 0.4, 0.31), color: gold },
  ].map((p) => ({ geo: shadeY(plain(p.geo), 0.6, 0.75), color: p.color }));
}

/** Chậu xà cừ (thân nở miệng + vành kim). */
function potPieces(body: string, gold: string): { geo: THREE.BufferGeometry; color: string }[] {
  return [
    { geo: new THREE.CylinderGeometry(0.42, 0.3, 0.55, 8).translate(0, 0.275, 0), color: body },
    { geo: new THREE.CylinderGeometry(0.46, 0.46, 0.08, 8).translate(0, 0.56, 0), color: gold },
  ].map((p) => ({ geo: shadeY(plain(p.geo), 0.6, 0.72), color: p.color }));
}

/** Tảng đá: khối hai mươi mặt méo (đỉnh dùng chung — không nứt), mặt phẳng low-poly. */
function boulderGeometry(rand: () => number): THREE.BufferGeometry {
  const base = new THREE.IcosahedronGeometry(1, 0);
  base.deleteAttribute('normal');
  base.deleteAttribute('uv');
  const g = mergeVertices(base);
  const p = g.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const j = 0.82 + rand() * 0.36;
    p.setXYZ(i, p.getX(i) * j, Math.max(-0.35, p.getY(i)) * j, p.getZ(i) * j); // đáy bằng (ngồi trên cát)
  }
  const flat = g.toNonIndexed();
  flat.computeVertexNormals();
  return flat;
}

/* ---------- dựng ---------- */

export interface SeaDecorCtx {
  scene: THREE.Scene;
  colliders: Colliders;
  f: SeaFloorSpec;
  groundY: GroundY;
  /** chỗ vật nhỏ không mọc (lối, công trình, sân chủ trò…) — của `vat_cung_ngoc.ts` */
  blocked: (x: number, z: number) => boolean;
  cells: DecorCells;
  /** cây san hô cành (cùng hình san hô có sẵn) */
  branch: THREE.BufferGeometry;
  /** gỗ, gỗ sẫm, kim (màu công trình) */
  wood: [string, string, string];
}

/** Dựng trang trí V-278 theo `f` (danh sách rỗng → không gì). Vật nhỏ vào `cells`; đá + rào vào cảnh (gộp mềm chung). */
export function addSeaDecor({ scene, colliders, f, groundY, blocked, cells, branch, wood }: SeaDecorCtx): void {
  const c = f.colors;
  const rand = seededRandom(f.seed + 78);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const tint = new THREE.Color();
  const up = v3(0, 1, 0);
  const place = (geo: THREE.BufferGeometry, x: number, z: number, yaw: number, s: V3, color: string, k = 1, dy = 0): void => {
    q.setFromAxisAngle(up, yaw);
    m.compose(v3(x, groundY(x, z) + dy, z), q, s);
    cells.addPiece(geo, m, tint.set(color).multiplyScalar(k));
  };
  /** rải `count` điểm trong vòng tròn, bỏ chỗ chặn */
  const scatter = (sc: { x: number; z: number; r: number; count: number }, each: (x: number, z: number) => void): void => {
    for (let i = 0; i < sc.count; i++) {
      const a = rand() * Math.PI * 2;
      const d = Math.sqrt(rand()) * sc.r;
      const x = sc.x + Math.sin(a) * d;
      const z = sc.z + Math.cos(a) * d;
      if (!blocked(x, z)) each(x, z);
    }
  };
  const coralColor = (): string => c.corals[Math.floor(rand() * 3)];

  // đá xám to (luôn hiện, chặn)
  f.boulders.forEach((b, i) => {
    const y = groundY(b.x, b.z);
    const yaw = (((b.rotY ?? 0) + rand() * 40) * Math.PI) / 180;
    const big = new THREE.Mesh(boulderGeometry(rand), lambert(c.rock[i % 2]));
    big.position.set(b.x, y - 0.12 * b.s, b.z);
    big.rotation.y = yaw;
    big.scale.set(b.s * 1.1, b.s * 0.78, b.s * 0.92);
    scene.add(big);
    const small = new THREE.Mesh(boulderGeometry(rand), lambert(c.rock[(i + 1) % 2]));
    const [sx, sz] = [b.x + Math.cos(yaw) * b.s * 1.05, b.z - Math.sin(yaw) * b.s * 1.05];
    small.position.set(sx, groundY(sx, sz) - 0.08 * b.s, sz);
    small.rotation.y = yaw * 1.7;
    small.scale.setScalar(b.s * 0.45);
    scene.add(small);
    colliders.addCircle(b.x, b.z, b.s * 0.9);
    colliders.addCircle(sx, sz, b.s * 0.38);
  });

  // rào cọc san hô (như Thuỷ Trại — luôn hiện, chặn ở cọc)
  for (const fe of f.fences) {
    const posts = fencePosts(fe);
    for (const [x, z] of posts) {
      const y = groundY(x, z);
      // dáng như rào Thuỷ Trại, ít mặt hơn (thân hở đáy, đầu tròn 8 tam giác) — rào dài
      const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.85, 5, 1, true), lambert(c.coral));
      stake.position.set(x, y + 0.42, z);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.1, 4, 2), lambert(c.coral));
      cap.position.set(x, y + 0.87, z);
      scene.add(stake, cap);
      colliders.addCircle(x, z, 0.28);
    }
    const [ax, az] = fe.from;
    const [bx, bz] = fe.to;
    const L = Math.hypot(bx - ax, bz - az);
    const mx = (ax + bx) / 2;
    const mz = (az + bz) / 2;
    for (const h of [0.32, 0.64]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(L, 0.07, 0.06), lambert(c.coral));
      rail.position.set(mx, groundY(mx, mz) + h, mz);
      rail.rotation.y = -Math.atan2(bz - az, bx - ax);
      scene.add(rail);
    }
  }

  // cây san hô lớn (cành, cao 2,4–3,8 m), san hô quạt, sò / ốc / sao biển — ô ẩn xa
  for (const t of f.coralTrees) {
    scatter(t, (x, z) => {
      const s = (2.2 + rand() * 1.3) * (t.s ?? 1);
      place(branch, x, z, rand() * Math.PI * 2, v3(s, s, s), coralColor(), 0.95 + rand() * 0.1);
    });
  }
  const fan = fanGeometry();
  for (const t of f.fans) {
    scatter(t, (x, z) => {
      const s = (0.9 + rand() * 0.7) * (t.s ?? 1);
      const col = rand() < 0.6 ? c.corals[2] : c.corals[0]; // quạt tím / đỏ san hô (cam đổ bóng thành nâu)
      place(fan, x, z, rand() * Math.PI, v3(s, s * (0.85 + rand() * 0.3), s), col, 1 + rand() * 0.12);
    });
  }
  const small = [
    { geo: starGeometry(), colors: [c.corals[1], c.corals[0]] },
    { geo: snailGeometry(), colors: [c.nacre[0], c.nacre[1]] },
    { geo: scallopGeometry(), colors: [c.nacre[1], c.nacre[2]] },
  ];
  for (const t of f.shells) {
    scatter(t, (x, z) => {
      const kind = small[Math.floor(rand() * small.length)];
      const s = (0.85 + rand() * 0.5) * (t.s ?? 1);
      place(kind.geo, x, z, rand() * Math.PI * 2, v3(s, s, s), kind.colors[Math.floor(rand() * 2)], 0.95 + rand() * 0.1);
    });
  }

  // rương gỗ (không chặn), chậu san hô (chặn vòng nhỏ)
  const chest = chestPieces(...wood);
  for (const ch of f.chests) {
    const s = ch.s ?? 1;
    for (const p of chest) place(p.geo, ch.x, ch.z, ((ch.rotY ?? 0) * Math.PI) / 180, v3(s, s, s), p.color);
  }
  const pot = potPieces(c.nacre[1], wood[2]);
  f.pots.forEach((pt, i) => {
    const s = pt.s ?? 1;
    for (const p of pot) place(p.geo, pt.x, pt.z, 0, v3(s, s, s), p.color);
    const cs = 1.25 * s;
    place(branch, pt.x, pt.z, i * 1.3, v3(cs, cs, cs), c.corals[i % 3], 1, 0.5 * s);
    colliders.addCircle(pt.x, pt.z, 0.5 * s);
  });
}
