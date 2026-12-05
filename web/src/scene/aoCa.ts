/**
 * Ao cá + chỗ câu Nhà của ta (R-NONG-1, R-NONG-3 — hình theo ảnh đích V-117 `design/concept/nong-trai-nha/ao-ca-dich.png`):
 * vòng đá cuội tròn to đều (xám ấm, đỉnh sáng), mặt nước shader (`aoCaNuoc.ts` — bóng cá, gợn, vân sáng), lá súng có khía,
 * sen hồng nhiều cánh, 2 cụm cỏ nến lay gió (`SwayBuilder`), đồ câu (`aoCaCau.ts`). Chỗ câu: bến 4 ván dọc + cọc + giỏ tre
 * (`pond.pier`), hoặc (V-123 — kiểu Mole bản web) dãy đệm tròn đỏ dọc bờ, mỗi đệm có cần tre + dây + phao — cắm sẵn, hoặc (V-125 `seatGearOnCast`) chỉ hiện ở đệm đang câu —, cùng
 * biển gỗ hai cọc "Ao cá" (chữ trong ảnh biển chung `signAtlas`).
 * Có `design/models/ao-ca.glb` (Tripo — vòng đá + lòng ao; bến của model đã cắt bỏ V-122, `scripts/ao-ca-bo-ben.mjs`) → nạp thay
 * đá code (căn tâm ao, co theo `pond.model`); `model.rimOnly` → bến code giữ lại, không thì model thay cả đá + bến.
 * Gộp: đá + bến 1 lưới · lá + sen + giỏ 1 lưới · cỏ nến 1 lưới · nước 1 → 4 draw call. Va chạm như V-114.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Colliders } from '../collision/colliders';
import type { Pad } from '../collision/ground';
import { Bobber, handRod, rodGeometry, type Rig } from './aoCaCau';
import { FishSchool, pondWaterMaterial } from './aoCaNuoc';
import { markDynamic } from './merge';
import { softMaterial } from './materials';
import type { FarmSpec } from './nongSpec';
import { vertexLambert, type Rect } from './nongVat';
import { pondAt, pondSeats, signFacing } from './nongSpec';
import { addPondLocks } from './aoKhoa';
import { signMesh } from './signAtlas';
import { loadStaticModel, staticModelUrl } from './staticModel';
import { drawStoneSign } from './textures';
import { SwayBuilder } from './swayGeo';

const ROCK = new THREE.IcosahedronGeometry(1, 1);
const BOX = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 7);
const PETAL = new THREE.SphereGeometry(1, 8, 5);

/** Hình không chỉ số đã đặt chỗ ([m]) + màu đỉnh theo `color(vị trí gốc, pháp tuyến sau đặt)`. */
function piece(geo: THREE.BufferGeometry, m: THREE.Matrix4, color: (local: THREE.Vector3, n: THREE.Vector3) => THREE.Color, flat = false): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.deleteAttribute('uv');
  const local = g.getAttribute('position').clone();
  g.applyMatrix4(m);
  if (flat) g.computeVertexNormals();
  const nrm = g.getAttribute('normal');
  const out = new Float32Array(local.count * 3);
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  for (let i = 0; i < local.count; i++) color(p.fromBufferAttribute(local, i), n.fromBufferAttribute(nrm, i)).toArray(out, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(out, 3));
  return g;
}

const mat = (x: number, y: number, z: number, sx: number, sy: number, sz: number, q = new THREE.Quaternion()): THREE.Matrix4 =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(sx, sy, sz));
const yaw = (a: number): THREE.Quaternion => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a);
const flatColor = (c: string) => {
  const col = new THREE.Color(c);
  return () => col;
};

function join(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const g = mergeGeometries(parts);
  if (!g) throw new Error('aoCa: gộp hình lỗi');
  for (const p of parts) p.dispose();
  return g;
}

/** Một hòn đá cuội: khối 20 mặt chia 1 lần, méo mềm (liền mặt), dẹt, mặt phẳng từng mảnh; đỉnh sáng, chân tối. */
function cobble(x: number, y: number, z: number, s: number, seed: number, base: THREE.Color, top: THREE.Color): THREE.BufferGeometry {
  const g = ROCK.clone();
  const pos = g.getAttribute('position');
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const k = 1 + 0.08 * Math.sin(v.x * 3.1 + seed) * Math.cos(v.z * 2.7 + seed * 1.3) + 0.05 * Math.sin(v.y * 4 + seed * 0.7);
    pos.setXYZ(i, v.x * k, v.y * k, v.z * k);
  }
  const r = (n: number): number => 0.5 + 0.5 * Math.sin(seed * n);
  const tint = 0.96 + 0.08 * r(5.3);
  const c = new THREE.Color();
  const out = piece(g, mat(x, y, z, s * (1.02 + 0.12 * r(1.7)), s * (0.6 + 0.08 * r(2.9)), s * (0.92 + 0.1 * r(3.3)), yaw(seed)), (l, n) =>
    c.copy(base).lerp(top, THREE.MathUtils.smoothstep(n.y, 0.25, 0.9)).multiplyScalar(tint * (l.y < -0.2 ? 0.86 : 1)), true);
  g.dispose();
  return out;
}

/** Vòng đá cuội quanh mép (chừa khe bến khi có bến). */
function rimStones(f: FarmSpec, y: number, pierAng: number): THREE.BufferGeometry {
  const p = f.pond;
  const c = f.colors;
  const parts: THREE.BufferGeometry[] = [];
  const R = p.r + 0.12;
  const n = Math.max(8, Math.floor((2 * Math.PI * R) / (p.stone * 1.85)));
  const gap = p.pier ? (p.pierWidth / 2 + p.stone * 0.5) / R : -1;
  const base = new THREE.Color(c.stone);
  const top = new THREE.Color(c.stoneTop);
  for (let i = 0; i < n; i++) {
    const a = pierAng + ((i + 0.5) / n) * Math.PI * 2;
    if (Math.abs(Math.atan2(Math.sin(a - pierAng), Math.cos(a - pierAng))) < gap) continue;
    const s = p.stone * (0.9 + 0.2 * (0.5 + 0.5 * Math.sin(i * 2.3)));
    parts.push(cobble(p.x + Math.cos(a) * R, y + 0.1, p.z + Math.sin(a) * R, s, i * 1.7 + 0.4, base, top));
  }
  return join(parts);
}

/** Bến 4 ván dọc, đà ngang, cọc (bến ngắn < 2,8 m: 2 hàng cọc = 4 cọc; dài hơn: thêm hàng giữa). */
function pierPlanks(f: FarmSpec, y: number): THREE.BufferGeometry {
  const p = f.pond;
  const c = f.colors;
  const parts: THREE.BufferGeometry[] = [];
  // bến: trục dọc `along` từ chân (bờ) tới đầu (trên nước), ngang `side`
  const [ax, az] = p.pierFrom;
  const [bx, bz] = p.pierEnd;
  const len = Math.hypot(bx - ax, bz - az);
  const rot = yaw(-Math.atan2(bz - az, bx - ax)); // trục x của hộp dọc bến
  const deck = y + p.deckY;
  const at = (t: number, s: number): [number, number] => [ax + ((bx - ax) * t) - ((bz - az) / len) * s, az + ((bz - az) * t) + ((bx - ax) / len) * s];
  const plank = new THREE.Color(c.plank);
  const dark = new THREE.Color(c.plank).multiplyScalar(0.86);
  const bw = (p.pierWidth - 0.09) / 4;
  for (let k = 0; k < 4; k++) {
    const s = -p.pierWidth / 2 + bw / 2 + k * (bw + 0.03);
    const [cx, cz] = at(0.5, s);
    const col = k % 2 ? dark : plank;
    parts.push(piece(BOX, mat(cx, deck - 0.035, cz, len + 0.08 * Math.sin(k * 2.1), 0.07, bw, rot), (l) => (l.y > 0.4 ? col : col.clone().multiplyScalar(0.8))));
  }
  const beam = flatColor(c.wood);
  for (const t of [0.04, 0.5, 0.96]) {
    const [cx, cz] = at(t, 0);
    parts.push(piece(BOX, mat(cx, deck - 0.12, cz, 0.12, 0.1, p.pierWidth + 0.1, rot), beam));
  }
  const post = flatColor('#9b7552');
  for (const t of len < 2.8 ? [0.03, 0.97] : [0.03, 0.5, 0.97]) {
    for (const s of [-1, 1]) {
      const [cx, cz] = at(t, s * (p.pierWidth / 2 + 0.02));
      const h = t > 0.9 || t < 0.1 ? deck - y + 0.42 : deck - y + 0.2; // cọc đầu / chân bến nhô trên mặt ván
      parts.push(piece(CYL, mat(cx, y - 0.2 + h / 2, cz, 0.075, h, 0.075), post));
    }
  }
  return join(parts);
}

/** Lá súng (tròn, khía hình nêm) + sen hồng nhiều cánh + giỏ tre trên bến (có bến). */
function lilyLotusBasket(f: FarmSpec, wy: number, deck: number, basketAt: [number, number] | null): THREE.BufferGeometry {
  const p = f.pond;
  const c = f.colors;
  const parts: THREE.BufferGeometry[] = [];
  const leafEdge = new THREE.Color(c.lily);
  const leafMid = new THREE.Color(c.lily).multiplyScalar(0.82);
  const pad = new THREE.CircleGeometry(1, 18, 0.32, Math.PI * 2 - 0.64).rotateX(-Math.PI / 2);
  const cc = new THREE.Color();
  p.lilies.forEach(([dx, dz, r], i) => {
    parts.push(piece(pad, mat(p.x + dx, wy + 0.012 + i * 0.002, p.z + dz, r, 1, r, yaw(i * 2.4 + 0.7)), (l) => cc.copy(leafMid).lerp(leafEdge, Math.min(1, Math.hypot(l.x, l.z) * 1.1))));
  });
  pad.dispose();
  const tip = new THREE.Color(c.lotus);
  const root = new THREE.Color('#fde8ef');
  for (const [dx, dz, size] of p.lotus) {
    const bx = p.x + dx;
    const bz = p.z + dz;
    const by = wy + 0.03;
    const rings: [number, number, number, number][] = [
      [9, 0.32, 0.25, 0],
      [7, 0.8, 0.21, 0.4],
      [5, 1.15, 0.16, 0.9],
    ];
    for (const [k, elev, plen, off] of rings) {
      for (let i = 0; i < k; i++) {
        const a = off + (i / k) * Math.PI * 2;
        const d = new THREE.Vector3(Math.cos(a) * Math.cos(elev), Math.sin(elev), Math.sin(a) * Math.cos(elev));
        const L = plen * size;
        // cánh: trục dài theo d, mặt cánh ôm vào tâm hoa (trục mỏng ⟂ d trong mặt phẳng đứng qua tâm)
        const t = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a));
        const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(t, d.clone().cross(t), d));
        parts.push(piece(PETAL, mat(bx + (d.x * L) / 2, by + (d.y * L) / 2, bz + (d.z * L) / 2, 0.42 * L * 0.55, 0.12 * L, L / 2, q), (l) => cc.copy(root).lerp(tip, THREE.MathUtils.smoothstep(l.z, -0.6, 0.9))));
      }
    }
    parts.push(piece(CYL, mat(bx, by + 0.05 * size, bz, 0.055 * size, 0.06 * size, 0.055 * size), flatColor('#f2c53d')));
  }
  if (!basketAt) return join(parts);
  // giỏ tre đan (thân loe, sọc đan theo độ cao, vành)
  const [kx, kz] = basketAt;
  const body = new THREE.LatheGeometry([[0.12, 0], [0.19, 0.07], [0.215, 0.15], [0.2, 0.23], [0.16, 0.29], [0.15, 0.31]].map(([r, h]) => new THREE.Vector2(r, h - 0.16)), 12);
  const weave = [new THREE.Color('#d8b06a'), new THREE.Color('#b8904e')];
  parts.push(piece(body, mat(kx, deck + 0.16, kz, 1, 1, 1), (l) => weave[Math.floor((l.y + 0.16) / 0.0534) % 2]));
  body.dispose();
  parts.push(piece(CYL, mat(kx, deck + 0.01, kz, 0.12, 0.02, 0.12), flatColor('#a88346')));
  const rim = new THREE.TorusGeometry(0.155, 0.022, 5, 14).rotateX(Math.PI / 2);
  parts.push(piece(rim, mat(kx, deck + 0.31, kz, 1, 1, 1), flatColor('#a07a3e')));
  rim.dispose();
  return join(parts);
}

/** 2 cụm cỏ nến: lá dài cong ra ngoài + thân thẳng mang bông nâu, lay theo gió (trọng số tăng theo độ cao). */
function cattails(b: SwayBuilder, f: FarmSpec, y: number): void {
  const p = f.pond;
  p.cattails.forEach(([dx, dz], ci) => {
    const cx = p.x + dx;
    const cz = p.z + dz;
    const out = Math.atan2(dz, dx);
    for (let i = 0; i < 13; i++) {
      const a = out + (i - 6) * 0.42 + Math.sin(i * 3.7 + ci) * 0.2;
      const len = 1.1 + 0.6 * (0.5 + 0.5 * Math.sin(i * 2.1 + ci));
      const lean = 0.25 + 0.2 * (0.5 + 0.5 * Math.cos(i * 1.3));
      const pts = [0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => new THREE.Vector3(cx + Math.cos(a) * (0.06 + lean * u * u), y + len * u, cz + Math.sin(a) * (0.06 + lean * u * u)));
      b.strip(pts, 0.036, i % 2 ? '#5b8640' : '#6c984c', (u) => u ** 1.5);
    }
    for (let i = 0; i < 6; i++) {
      const a = out + (i - 2.5) * 0.75;
      const h = 1.6 + 0.6 * (0.5 + 0.5 * Math.sin(i * 2.7 + ci * 1.9));
      const lx = Math.cos(a) * 0.12;
      const lz = Math.sin(a) * 0.12;
      const sx = cx + Math.cos(a) * 0.05;
      const sz = cz + Math.sin(a) * 0.05;
      const w = (yy: number): number => Math.max(0, (yy - y) / h) ** 1.5;
      b.strip([0, 0.5, 1].map((u) => new THREE.Vector3(sx + lx * u, y + h * u, sz + lz * u)), 0.011, '#7a9a4a', (u) => u ** 1.5);
      const top = new THREE.Vector3(sx + lx * 0.97, y + h - 0.06, sz + lz * 0.97);
      b.hangingTube(top, 0.058, 0.36, f.colors.cattail, w(top.y), w(top.y - 0.36));
      const spike = top.clone().setY(y + h + 0.1);
      b.hangingTube(spike, 0.008, 0.16, '#8a7a5a', 1, w(spike.y - 0.16), 4);
    }
  });
}

/** Đệm, cần cắm, cọc + mặt sau biển: hình đã đặt (giữ màu đỉnh sẵn có của [geo]). */
function placed(geo: THREE.BufferGeometry, m: THREE.Matrix4): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  if (g.getAttribute('uv')) g.deleteAttribute('uv');
  return g.applyMatrix4(m);
}

/** Cao mặt đệm ngồi câu so với nền (m) — tấm đứng / ngồi (`Pad`). */
const CUSHION_TOP = 0.12;

/**
 * Dãy chỗ ngồi câu (V-123): đệm tròn dẹt đỏ (mặt phồng nhẹ, viền đậm) trên bờ sát vòng đá; cần tre cắm cạnh đệm chĩa ra
 * nước, ngọn cao ≈ 1,5 m (dây + phao: `Bobber`), hòn đá nhỏ giữ chân cần. Biển gỗ hai cọc (mặt chữ là tấm riêng).
 */
function seatGear(f: FarmSpec, y: number, wy: number, signY = y): { geo: THREE.BufferGeometry | null; rigs: Rig[]; seats: THREE.Vector3[]; rods: THREE.Mesh[] } {
  const p = f.pond;
  const c = f.colors;
  const parts: THREE.BufferGeometry[] = [];
  const rigs: Rig[] = [];
  const seats: THREE.Vector3[] = [];
  const rods: THREE.Mesh[] = []; // `seatGearOnCast`: cần là lưới riêng từng đệm (chỉ hiện lúc câu)
  const k = p.seatSize;
  // đệm: tiện tròn 18 cạnh — đáy, hông phồng, mép bo, mặt hơi vồng; viền đậm ở hông + một đường chỉ nổi quanh mặt
  const cushion = new THREE.LatheGeometry(
    [[0, 0], [0.86, 0], [0.97, 0.12], [1, 0.4], [0.97, 0.68], [0.88, 0.86], [0.6, 0.97], [0, 1]].map(([r, h]) => new THREE.Vector2(r, h)),
    18,
  );
  const top = new THREE.Color(c.cushion);
  const rim = new THREE.Color(c.cushionRim);
  const mid = new THREE.Color(c.cushion).lerp(new THREE.Color('#ffffff'), 0.12);
  const piping = new THREE.TorusGeometry(0.9, 0.05, 4, 18).rotateX(Math.PI / 2);
  const stoneBase = new THREE.Color(f.colors.stone);
  const stoneTop = new THREE.Color(f.colors.stoneTop);
  for (const [i, q] of pondSeats(p).entries()) {
    const out = new THREE.Vector3(q.x - p.x, 0, q.z - p.z).normalize(); // từ tâm ao ra đệm
    const inw = out.clone().negate();
    const side = new THREE.Vector3(-inw.z, 0, inw.x); // bên phải người ngồi quay mặt ra ao
    const cc = new THREE.Color();
    parts.push(
      piece(cushion, mat(q.x, y, q.z, k, CUSHION_TOP, k, yaw(i)), (l) =>
        Math.hypot(l.x, l.z) > 0.9 && l.y < 0.8 ? rim : cc.copy(top).lerp(mid, 1 - Math.min(1, Math.hypot(l.x, l.z) / 0.8))),
    );
    parts.push(piece(piping, mat(q.x, y + CUSHION_TOP * 0.84, q.z, k, k * 0.9, k), flatColor(c.cushionRim)));
    // cần cắm: chân xiên trong đất cạnh đệm (bên phải, nhích ra phía ao) → ngọn trên mặt nước
    const foot = new THREE.Vector3(q.x, y - 0.06, q.z).addScaledVector(side, k + 0.16).addScaledVector(inw, 0.12);
    const reach = Math.min(2.1, p.seatCast - 0.7);
    const tip = new THREE.Vector3(q.x, y + 1.5, q.z).addScaledVector(inw, reach).addScaledVector(side, 0.25);
    const len = foot.distanceTo(tip);
    const rod = rodGeometry(len, 0.026);
    const rq = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), tip.clone().sub(foot).normalize());
    if (p.seatGearOnCast) {
      const mesh = new THREE.Mesh(rod, vertexLambert());
      mesh.position.copy(foot);
      mesh.quaternion.copy(rq);
      rods.push(mesh);
    } else {
      parts.push(placed(rod, new THREE.Matrix4().compose(foot, rq, new THREE.Vector3(1, 1, 1))));
      rod.dispose();
    }
    parts.push(cobble(foot.x + out.x * 0.05, y + 0.02, foot.z + out.z * 0.05, 0.09, i * 2.1 + 0.3, stoneBase, stoneTop));
    rigs.push({ tip, at: new THREE.Vector3(q.fx, wy + 0.01, q.fz) });
    seats.push(new THREE.Vector3(q.x, y + CUSHION_TOP, q.z));
  }
  cushion.dispose();
  piping.dispose();
  // biển gỗ: hai cọc tròn + tấm ván (mặt chữ quay ra ngoài ao, phía người đi tới)
  if (p.sign) {
    const [sx, sz] = pondAt(p, p.sign.angle, p.sign.dist);
    const a = (signFacing(p.sign) * Math.PI) / 180;
    const rot = yaw(-Math.atan2(Math.sin(a), Math.cos(a)) + Math.PI / 2); // trục x của hộp = dọc mặt biển
    const t = new THREE.Vector3(-Math.sin(a), 0, Math.cos(a));
    const post = flatColor(c.wood);
    for (const s of [-1, 1]) parts.push(piece(CYL, mat(sx + t.x * s * 0.5, signY + 0.55, sz + t.z * s * 0.5, 0.055, 1.1, 0.055), post));
    const board = new THREE.Color(c.plank);
    parts.push(piece(BOX, mat(sx, signY + 0.8, sz, 1.22, 0.5, 0.06, rot), (l) => (Math.abs(l.x) > 0.47 || Math.abs(l.y) > 0.42 ? board.clone().multiplyScalar(0.78) : board)));
  }
  return { geo: parts.length ? join(parts) : null, rigs, seats, rods };
}

/** Mặt chữ biển gỗ (ảnh biển chung — `mergeStatic` gộp chung 1 draw call với mọi biển của cảnh). */
function signFace(f: FarmSpec, y: number): THREE.Mesh | null {
  const p = f.pond;
  if (!p.sign) return null;
  const text = p.sign.text;
  const face = signMesh(1.1, 0.4, 330, 120, (g, w, h) => drawStoneSign(g, w, h, text, f.colors.plank));
  const a = (signFacing(p.sign) * Math.PI) / 180;
  // ván dày 0,06 (mặt trước cách tâm 0,03): chữ nổi 1 cm — 2 mm thì quét mặt trùng (L-10) báo ở hướng biển xiên (V-128)
  const [sx, sz] = pondAt(p, p.sign.angle, p.sign.dist);
  face.position.set(sx + Math.cos(a) * 0.04, y + 0.8, sz + Math.sin(a) * 0.04);
  face.rotation.y = Math.atan2(Math.cos(a), Math.sin(a)); // pháp tuyến +z của tấm → hướng ra ngoài ao
  return face;
}

/** Một chỗ câu: chỗ đứng / ngồi, phao, vùng hiện nút "Câu cá"; `sit` = ngồi đệm (V-123), không thì đứng đầu bến. */
export interface FishSpot {
  stand: THREE.Vector3;
  float: THREE.Vector3;
  rect: Rect;
  sit: boolean;
}

export interface Pond3D {
  spots: FishSpot[];
  /** biển "Ao cá": ô quanh hai cọc (vùng nút "Xem ao" — R-NONG-9) + điểm neo nút; không có biển → `null` */
  sign: { rect: Rect; at: THREE.Vector3 } | null;
  pads: Pad[];
  bobber: Bobber;
  /** dấu khoá trên đệm + thẻ khoá ở biển khi ao cấm câu (R-NONG-16) */
  setLock(on: boolean): void;
  /** số cá trong ao (R-NONG-10, L-32): bóng cá hiện đúng số đó, tối đa `pond.fish` dựng sẵn */
  setFish(n: number): void;
  update(dt: number): void;
}

/** Ao cá + bến hoặc dãy đệm ngồi câu (R-NONG-1, R-NONG-3). [rich] = mức đồ hoạ đủ (vân sáng nước). [koi] = màu thân cá (ao sân nhà — V-177); thiếu = bóng cá. */
export function addPond(scene: THREE.Scene, colliders: Colliders, f: FarmSpec, y: number, rich: boolean, koi?: string, gearOnly?: { deckY: number }): Pond3D {
  const p = f.pond;
  if (gearOnly) return addPondGear(scene, colliders, f, y, gearOnly.deckY);
  const pierAng = Math.atan2(p.pierFrom[1] - p.z, p.pierFrom[0] - p.x);
  const deckY = y + p.deckY;
  const wy = y + 0.06;
  const add = (o: THREE.Object3D): void => {
    markDynamic(o); // đã gộp sẵn / vật liệu riêng: mergeStatic không đụng
    scene.add(o);
  };
  // mặt nước (lấn dưới chân đá)
  const waterMat = pondWaterMaterial(p.x, p.z, p.r - 0.18, { deep: f.colors.water, edge: f.colors.waterEdge, sky: '#d4e8e6', rich, koi });
  const water = new THREE.Mesh(new THREE.CircleGeometry(p.r + 0.05, 48).rotateX(-Math.PI / 2), waterMat);
  water.position.set(p.x, wy, p.z);
  add(water);
  // model chỉ thay vòng đá (`rimOnly`) → bến / đệm code là lưới riêng (+1 draw call); không thì đá + bến 1 lưới, model thay cả hai
  const url = staticModelUrl('ao-ca');
  const rimMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  const stones = rimStones(f, y, pierAng);
  const pierGeo = p.pier ? pierPlanks(f, y) : null;
  const gear = seatGear(f, y, wy);
  const split = url !== null && p.model.rimOnly;
  const rim = new THREE.Mesh(split || !pierGeo ? stones : join([stones, pierGeo]), rimMat);
  add(rim);
  if (split && pierGeo) add(new THREE.Mesh(pierGeo, rimMat));
  if (gear.geo) add(new THREE.Mesh(gear.geo, rimMat)); // đệm + cần + biển: model không thay
  const face = signFace(f, y);
  if (face) scene.add(face); // mặt chữ: ảnh biển chung, để `mergeStatic` gộp
  const [ax, az] = p.pierFrom;
  const [bx, bz] = p.pierEnd;
  const plen = Math.hypot(bx - ax, bz - az);
  const side = Math.min(0.42, p.pierWidth / 2 - 0.2); // giỏ trên mép bến, không lòi ra ngoài
  const basket: [number, number] | null = p.pier ? [ax + (bx - ax) * 0.3 - ((bz - az) / plen) * side, az + (bz - az) * 0.3 + ((bx - ax) / plen) * side] : null;
  add(new THREE.Mesh(lilyLotusBasket(f, wy, deckY, basket), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  const sway = new SwayBuilder();
  cattails(sway, f, wy - 0.02);
  if (!sway.empty) add(sway.mesh(softMaterial(0.5, THREE.DoubleSide, { amp: 0.1, sway: true })));
  // model Tripo (vòng đá + lòng ao) thay đá code (+ bến code nếu không `rimOnly`)
  if (url)
    loadStaticModel(url)
      .then((m) => {
        const size = new THREE.Box3().setFromObject(m).getSize(new THREE.Vector3());
        const k = p.model.fit / (Math.max(size.x, size.z) || 1);
        m.scale.set(k, k * p.model.sy, k);
        m.rotation.y = THREE.MathUtils.degToRad(p.model.rotY);
        m.position.set(p.x, y + p.model.y, p.z);
        add(m);
        rim.removeFromParent();
        rim.geometry.dispose();
      })
      .catch((e: unknown) => {
        console.warn('ao-ca.glb nạp lỗi — giữ đá code', e);
      });
  const core = p.r * 0.63;
  colliders.addCircle(p.x, p.z, core);
  const spots: FishSpot[] = [];
  const pads: Pad[] = [];
  const rip = waterMat.uniforms.uRip.value as THREE.Vector4[];
  let bobber: Bobber;
  if (p.pier) {
    // va chạm: lõi ao + vòng tròn quanh mép, chừa khe phía bến (đứng trên bến tới đầu lõi)
    const ring = p.r - 0.5;
    for (let k = 0; k < 8; k++) {
      const a = pierAng + Math.PI / 4 + (k * Math.PI) / 4;
      if (k === 7) continue; // khe bến
      colliders.addCircle(p.x + Math.cos(a) * ring, p.z + Math.sin(a) * ring, 1.25);
    }
    // hai bên phần bến trên mặt nước: hàng vòng chặn sát mép ván (không bước từ bến xuống nước)
    for (let d = 0.35; d <= plen; d += 0.7) {
      const ux = (bx - ax) / plen;
      const uz = (bz - az) / plen;
      const qx = ax + ux * d;
      const qz = az + uz * d;
      if (Math.hypot(qx - p.x, qz - p.z) > p.r - 0.3) continue;
      for (const s of [-1, 1]) colliders.addCircle(qx - uz * s * (p.pierWidth / 2 + 0.45), qz + ux * s * (p.pierWidth / 2 + 0.45), 0.4);
    }
    const dir = new THREE.Vector3(Math.cos(pierAng), 0, Math.sin(pierAng)); // từ tâm ra chân bến
    const stand = new THREE.Vector3(p.x + dir.x * (core + 0.6), deckY, p.z + dir.z * (core + 0.6));
    const float = new THREE.Vector3(p.x - dir.x * 0.4 + dir.z * 0.5, wy + 0.01, p.z - dir.z * 0.4 + dir.x * 0.5);
    const half = p.pierWidth / 2;
    const along = bx !== ax;
    const rect: Rect = { x0: Math.min(ax, bx) - (along ? 0 : half), x1: Math.max(ax, bx) + (along ? 0 : half), z0: Math.min(az, bz) - (along ? half : 0), z1: Math.max(az, bz) + (along ? half : 0) };
    pads.push({ minX: rect.x0, maxX: rect.x1, minZ: rect.z0, maxZ: rect.z1, y: deckY });
    spots.push({ stand, float, rect, sit: false });
    const hand = handRod(stand, float);
    bobber = new Bobber(scene, [{ tip: hand.tip, at: float }], rip[0], { idle: false, hand: hand.mesh });
  } else {
    // va chạm (V-123): lõi + vòng tròn nhỏ dày sát mép nước, khép kín (không bến) — đệm ngồi câu ở ngoài vòng chặn
    const ring = p.r - 0.35;
    const n = Math.ceil((2 * Math.PI * ring) / 1.2);
    for (let k = 0; k < n; k++) colliders.addCircle(p.x + Math.cos((k / n) * Math.PI * 2) * ring, p.z + Math.sin((k / n) * Math.PI * 2) * ring, 0.7);
    gear.seats.forEach((stand, i) => {
      const r = p.seatSize;
      pads.push({ minX: stand.x - r, maxX: stand.x + r, minZ: stand.z - r, maxZ: stand.z + r, y: stand.y, round: true });
      const reach = r + 0.25; // vùng nút: quanh đệm (≤ 0,3 m ngoài khung — như bến)
      spots.push({ stand, float: gear.rigs[i].at, rect: { x0: stand.x - reach, x1: stand.x + reach, z0: stand.z - reach, z1: stand.z + reach }, sit: true });
    });
    bobber = new Bobber(scene, gear.rigs, rip[0], p.seatGearOnCast ? { idle: false, scale: 0.8, rods: gear.rods } : { idle: true, scale: 0.8 });
  }
  // biển gỗ: hai cọc chặn (người không đi xuyên biển)
  let sign: Pond3D['sign'] = null;
  if (p.sign) {
    const a = (signFacing(p.sign) * Math.PI) / 180;
    const [sx, sz] = pondAt(p, p.sign.angle, p.sign.dist);
    for (const s of [-1, 1]) colliders.addCircle(sx - Math.sin(a) * s * 0.5, sz + Math.cos(a) * s * 0.5, 0.15);
    colliders.addCircle(sx, sz, 0.15);
    sign = { rect: { x0: sx - 0.6, x1: sx + 0.6, z0: sz - 0.6, z1: sz + 0.6 }, at: new THREE.Vector3(sx, y + 1.9, sz) };
  }
  const lily = p.lilies[p.lilies.length - 1];
  if (lily) rip[1].set(p.x + lily[0], p.z + lily[1], 0.35, 2.2); // gợn nhẹ quanh một lá súng
  const locks = addPondLocks(scene, gear.seats, p, p.sign ? { at: pondAt(p, p.sign.angle, p.sign.dist), face: signFacing(p.sign), y } : null, f.colors);
  const fish = new FishSchool(p.fish, p.x, p.z, p.r - 0.75, waterMat.uniforms.uFish.value as THREE.Vector4[]);
  return {
    spots,
    sign,
    pads,
    bobber,
    setLock: (on) => locks.set(on),
    setFish: (n) => fish.setCount(n),
    update(dt) {
      fish.attract = bobber.active ? bobber.at : null;
      fish.update(dt);
      bobber.update(dt);
    },
  };
}

/**
 * Chỉ đồ câu của ao làng (V-335 — R-LANG-11, khu `ao`): mặt nước, bờ, cầu ván là của cảnh (`water`, `langQue.piers`) — ở đây chỉ
 * đệm ngồi câu (trên mặt cầu ván, cao [deckY]), cần + dây + phao, biển "Ao cá" (trên nền [y]), khoá cấm câu. Không va chạm ao
 * (nước của cảnh đã chặn), không bóng cá. [y] = nền bờ (biển), mặt nước ≈ nền giữa ao + 0,06 như `water.ts`.
 */
function addPondGear(scene: THREE.Scene, colliders: Colliders, f: FarmSpec, y: number, deckY: number): Pond3D {
  const p = f.pond;
  const wy = y + 0.06;
  const gear = seatGear(f, deckY, wy, y);
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  if (gear.geo) {
    const m = new THREE.Mesh(gear.geo, mat);
    markDynamic(m);
    scene.add(m);
  }
  const face = signFace(f, y);
  if (face) scene.add(face);
  const spots: FishSpot[] = [];
  const pads: Pad[] = [];
  gear.seats.forEach((stand, i) => {
    const r = p.seatSize;
    pads.push({ minX: stand.x - r, maxX: stand.x + r, minZ: stand.z - r, maxZ: stand.z + r, y: stand.y, round: true });
    const reach = r + 0.25;
    spots.push({ stand, float: gear.rigs[i].at, rect: { x0: stand.x - reach, x1: stand.x + reach, z0: stand.z - reach, z1: stand.z + reach }, sit: true });
  });
  const bobber = new Bobber(scene, gear.rigs, new THREE.Vector4(), p.seatGearOnCast ? { idle: false, scale: 0.8, rods: gear.rods } : { idle: true, scale: 0.8 });
  let sign: Pond3D['sign'] = null;
  if (p.sign) {
    const a = (signFacing(p.sign) * Math.PI) / 180;
    const [sx, sz] = pondAt(p, p.sign.angle, p.sign.dist);
    for (const s of [-1, 1]) colliders.addCircle(sx - Math.sin(a) * s * 0.5, sz + Math.cos(a) * s * 0.5, 0.15);
    colliders.addCircle(sx, sz, 0.15);
    sign = { rect: { x0: sx - 0.6, x1: sx + 0.6, z0: sz - 0.6, z1: sz + 0.6 }, at: new THREE.Vector3(sx, y + 1.9, sz) };
  }
  const locks = addPondLocks(scene, gear.seats, p, p.sign ? { at: pondAt(p, p.sign.angle, p.sign.dist), face: signFacing(p.sign), y } : null, f.colors);
  return {
    spots,
    sign,
    pads,
    bobber,
    setLock: (on) => locks.set(on),
    setFish: () => undefined, // ao làng: không bóng cá dựng sẵn
    update: (dt) => bobber.update(dt),
  };
}
