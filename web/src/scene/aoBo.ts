import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Bờ ao cảnh (V-298): ao chữ nhật / ao tròn sát mặt sân. Thay bờ hộp vuông bằng vành đá mài **bo góc lớn**, mặt cắt vát
 * (mép trong, đỉnh phẳng hơi vồng, mép ngoài) — đỉnh sáng, chân tối (hai khối màu, gộp nướng bóng như mọi khối tĩnh);
 * đá cuội / đá tảng điểm không đều ở mép ngoài; cụm lá súng + búp sen ở góc mặt nước; khóm cỏ lau ven bờ (lay gió).
 * Hình dựng trong toạ độ cục bộ của ao (x, z nằm ngang, gốc = tâm ao, y = mặt sân).
 */

/** Một điểm trên vòng bờ: tâm cung (cx, cz) + pháp tuyến ra ngoài (nx, nz); điểm ở lệch `o` = c + n·(R + o). */
interface LoopPt {
  cx: number;
  cz: number;
  nx: number;
  nz: number;
}

/** Bờ ao: nửa rộng `a`, nửa sâu `b` (ao tròn: a = b = r, R = r), bán kính bo góc `R` (đo ở đường mép nước). */
export interface PondOutline {
  a: number;
  b: number;
  R: number;
}

/** Bán kính bo góc ao chữ nhật w × d: ~22 % cạnh ngắn, trong 0,6…1,6 m. */
export function cornerRadius(w: number, d: number): number {
  return Math.min(1.6, Math.max(0.6, Math.min(w, d) * 0.22), Math.min(w, d) / 2);
}

/** Khoảng cách (m) từ điểm (x, y) tới mép ao bo góc — dương bên trong. */
export function roundRectEdge(o: PondOutline) {
  return (x: number, y: number): number => {
    const qx = Math.abs(x) - (o.a - o.R);
    const qy = Math.abs(y) - (o.b - o.R);
    const out = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - o.R;
    return -out;
  };
}

/** Kéo các đỉnh mặt nước nằm ngoài góc bo về đường bo lùi `inset` m (mặt nước phẳng trong mặt xy, trước khi nằm ngang). */
export function clipToRoundRect(geo: THREE.BufferGeometry, o: PondOutline, inset: number): void {
  const pos = geo.getAttribute('position');
  const ex = o.a - o.R;
  const ey = o.b - o.R;
  const lim = Math.max(0.05, o.R - inset);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const qx = Math.abs(x) - ex;
    const qy = Math.abs(y) - ey;
    if (qx <= 0 || qy <= 0) continue;
    const l = Math.hypot(qx, qy);
    if (l <= lim) continue;
    pos.setXY(i, Math.sign(x) * (ex + (qx / l) * lim), Math.sign(y) * (ey + (qy / l) * lim));
  }
  pos.needsUpdate = true;
}

/** Vòng bờ khép kín, ngược chiều kim đồng hồ nhìn từ trên: góc chia cung 6 đoạn, cạnh thẳng chia ≤ 1 m. */
function outlineLoop(o: PondOutline): LoopPt[] {
  const ex = o.a - o.R;
  const ez = o.b - o.R;
  const pts: LoopPt[] = [];
  const corners: [number, number, number][] = [
    [ex, ez, 0],
    [-ex, ez, Math.PI / 2],
    [-ex, -ez, Math.PI],
    [ex, -ez, (Math.PI * 3) / 2],
  ];
  const arcSeg = ex === 0 && ez === 0 ? 10 : 6; // ao tròn: 4 cung × 10 = 40 đoạn
  for (let c = 0; c < 4; c++) {
    const [cx, cz, a0] = corners[c];
    for (let s = 0; s <= arcSeg; s++) {
      const a = a0 + (Math.PI / 2) * (s / arcSeg);
      pts.push({ cx, cz, nx: Math.cos(a), nz: Math.sin(a) });
    }
    // cạnh thẳng tới góc sau (điểm giữa)
    const [nx2, nz2] = corners[(c + 1) % 4];
    const len = Math.hypot(nx2 - cx, nz2 - cz);
    const n = Math.floor(len);
    const end = pts[pts.length - 1];
    for (let s = 1; s < n; s++) {
      const t = s / n;
      pts.push({ cx: cx + (nx2 - cx) * t, cz: cz + (nz2 - cz) * t, nx: end.nx, nz: end.nz });
    }
  }
  // bỏ điểm trùng (cuối cung c ≡ đầu cạnh, góc tròn: cuối cung ≡ đầu cung sau)
  return pts.filter((p, i) => {
    const q = pts[(i + 1) % pts.length];
    return Math.hypot(p.cx + p.nx - q.cx - q.nx, p.cz + p.nz - q.cz - q.nz) > 1e-4;
  });
}

/** Số giả ngẫu nhiên ổn định 0…1. */
export function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/**
 * Mặt cắt vành đá (lệch `o` so với mép nước, cao `y` so với mặt sân): chân trong chìm dưới nước → vát trong → đỉnh mài
 * (hơi vồng) → vát ngoài → chân ngoài lún đất. `top`: điểm thuộc mặt đỉnh (màu sáng); còn lại thuộc thân (màu tối).
 */
const PROFILE: { o: number; y: number }[] = [
  { o: -0.2, y: -0.04 },
  { o: -0.19, y: 0.15 },
  { o: -0.13, y: 0.21 },
  { o: 0.1, y: 0.22 },
  { o: 0.17, y: 0.18 },
  { o: 0.22, y: 0.08 },
  { o: 0.28, y: -0.08 },
];
/** chỉ số mặt cắt: đỉnh = TOP_FROM…TOP_TO (vát trong → đỉnh → vát ngoài), còn lại là thân */
const TOP_FROM = 1;
const TOP_TO = 4;
/** dài một phiến đá đỉnh (m) — phiến chẵn / lẻ hai tông lệch nhau để thấy mạch ghép */
const SLAB = 0.9;

/**
 * Dải mặt cắt từ `from` tới `to` (chỉ số trong PROFILE) chạy quanh vòng, nối khép kín, pháp tuyến mượt. Trả hai hình: đoạn
 * thuộc phiến chẵn / phiến lẻ (theo chiều dài dọc mép nước, mỗi phiến ~`SLAB` m).
 */
function ringBand(loop: LoopPt[], R: number, from: number, to: number, seed: number): [THREE.BufferGeometry, THREE.BufferGeometry] {
  const prof = PROFILE.slice(from, to + 1);
  const pos: number[] = [];
  for (let i = 0; i < loop.length; i++) {
    const p = loop[i];
    // đá mài thủ công: đỉnh nhấp nhô ±1,5 cm, mép xê dịch ±2 cm — không thẳng tắp như hộp
    const dy = (hash(seed + i * 1.7) - 0.5) * 0.03;
    const dw = (hash(seed + i * 2.3 + 5) - 0.5) * 0.04;
    for (const q of prof) {
      const r = R + q.o + (q.o > 0 ? dw : 0);
      pos.push(p.cx + p.nx * r, q.y + (q.y > 0.15 ? dy : 0), p.cz + p.nz * r);
    }
  }
  const m = prof.length;
  const idx: [number[], number[]] = [[], []];
  let run = 0;
  for (let i = 0; i < loop.length; i++) {
    const j = (i + 1) % loop.length;
    const p = loop[i];
    const q = loop[j];
    const len = Math.hypot(q.cx + q.nx * R - p.cx - p.nx * R, q.cz + q.nz * R - p.cz - p.nz * R);
    const slab = Math.floor((run + len / 2) / SLAB) % 2;
    run += len;
    for (let k = 0; k < m - 1; k++) {
      const a = i * m + k;
      const b = j * m + k;
      // vòng đi từ +x sang +z, mặt cắt từ trong ra ngoài → (b − a) × (a+1 − a) hướng lên / ra ngoài
      idx[slab].push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex([...idx[0], ...idx[1]]);
  g.computeVertexNormals();
  const ga = g.clone();
  ga.setIndex(idx[0]);
  g.setIndex(idx[1]);
  return [ga, g];
}

/** Hình bờ ao, mỗi phần một khối màu (gộp nướng bóng như khối tĩnh khác). Ao tròn bán kính r: a = b = R = r. */
export interface PondBankParts {
  /** mặt đỉnh đá mài (sáng) — phiến chẵn, phiến lẻ */
  top: [THREE.BufferGeometry, THREE.BufferGeometry];
  /** thân / chân bờ (tối) */
  side: THREE.BufferGeometry;
  /** đá cuội, đá tảng — ba tông */
  stones: [THREE.BufferGeometry | null, THREE.BufferGeometry | null, THREE.BufferGeometry | null];
  /** lá súng / lá sen trên mặt nước (mặt nước ở y = `waterY`) */
  pads: THREE.BufferGeometry | null;
  /** búp sen */
  flowers: THREE.BufferGeometry | null;
}

/**
 * `sen` (V-326, `WaterSpec.sen`): tâm các cụm sen thêm (toạ độ cục bộ của ao) — mỗi cụm 5 lá súng to (0,3…0,5 m) + 1–2 bông sen hồng
 * nở trên cuống cao 0,3…0,5 m (hai vòng cánh xoè, đài sen xanh) + 1 lá sen đứng hình ô. Nơi gọi tự chọn chỗ tránh vòng bơi ngỗng / cá.
 */
export function pondBank(o: PondOutline, seed: number, waterY: number, sen: readonly [number, number][] = []): PondBankParts {
  const loop = outlineLoop(o);
  const top = ringBand(loop, o.R, TOP_FROM, TOP_TO, seed);
  const parts = [...ringBand(loop, o.R, 0, TOP_FROM, seed), ...ringBand(loop, o.R, TOP_TO, PROFILE.length - 1, seed)].map((g) => {
    const n = g.toNonIndexed();
    g.dispose();
    return n;
  });
  const side = mergeGeometries(parts) ?? parts[0];
  for (const g of parts) if (g !== side) g.dispose();

  // đá cuội: rải dọc mép ngoài, bước ~0,9 m, bỏ ngẫu nhiên; mỗi góc thêm 1 đá tảng (2 góc chéo)
  const stoneGeos: THREE.BufferGeometry[][] = [[], [], []];
  const base = new THREE.IcosahedronGeometry(1, 0);
  const perim = 2 * Math.PI * o.R + 4 * (o.a - o.R) + 4 * (o.b - o.R);
  const count = Math.max(6, Math.round(perim / 0.9));
  const place = (u: number, off: number, size: number, k: number): void => {
    const i = Math.floor(u * loop.length) % loop.length;
    const p = loop[i];
    const r = o.R + off;
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(p.cx + p.nx * r, size * 0.18, p.cz + p.nz * r),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(hash(k + 1) * 0.6, hash(k + 2) * Math.PI * 2, hash(k + 3) * 0.6)),
      new THREE.Vector3(size * (0.9 + hash(k + 4) * 0.5), size * (0.55 + hash(k + 5) * 0.25), size * (0.8 + hash(k + 6) * 0.4)),
    );
    stoneGeos[Math.floor(hash(k + 7) * 3)].push(base.clone().applyMatrix4(m));
  };
  for (let s = 0; s < count; s++) {
    const k = seed * 31 + s * 7.3;
    if (hash(k) < 0.5) continue; // bỏ bớt — không đều, thành cụm
    const u = (s + hash(k + 9) * 1.4) / count;
    place(u, 0.3 + hash(k + 10) * 0.1, 0.1 + hash(k + 11) * 0.14, k);
    if (hash(k + 12) < 0.3) place(u + 0.25 / loop.length, 0.42 + hash(k + 13) * 0.08, 0.07 + hash(k + 14) * 0.06, k + 50);
  }
  // đá tảng ở hai góc chéo (góc đầu mỗi cung: chỉ số cung giữa)
  const cornerU = (c: number): number => {
    const target = [Math.PI / 4, (Math.PI * 5) / 4][c];
    let best = 0;
    let bd = 9;
    loop.forEach((p, i) => {
      const d = Math.abs(Math.atan2(p.nz, p.nx) - (target > Math.PI ? target - Math.PI * 2 : target));
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    return best / loop.length;
  };
  for (let c = 0; c < 2; c++) {
    const k = seed * 13 + c * 101;
    place(cornerU(c), 0.48, 0.42 + hash(k) * 0.18, k);
    place(cornerU(c) + 2.2 / loop.length, 0.4, 0.22 + hash(k + 1) * 0.08, k + 3);
  }
  base.dispose();
  const stones = stoneGeos.map((list) => {
    if (!list.length) return null;
    const g = mergeGeometries(list);
    for (const l of list) l.dispose();
    return g;
  }) as PondBankParts['stones'];

  // lá súng + búp sen: cụm ở hai góc chéo (+x +z và −x −z), cách mép 0,45…1,4 m — xa vòng bơi của ngỗng giữa ao
  const padList: THREE.BufferGeometry[] = [];
  const flowerList: THREE.BufferGeometry[] = [];
  const ex = o.a - o.R;
  const ez = o.b - o.R;
  const roomy = Math.min(o.a, o.b) > 1.2;
  const clusters: [number, number][] = roomy ? [[1, 1], [-1, -1]] : [];
  if (roomy && o.a * o.b > 12) clusters.push([-1, 1], [1, -1]);
  clusters.forEach(([sx, sz], ci) => {
    const n = o.a * o.b > 20 ? 6 : 4;
    for (let j = 0; j < n; j++) {
      const k = seed * 17 + ci * 37 + j * 5.1;
      const ang = Math.atan2(sz, sx) + (hash(k) - 0.5) * 1.4;
      const dist = o.R - 0.4 - hash(k + 1) * 0.8 - (j > 2 ? 0.35 : 0);
      const cx = sx * ex + Math.cos(ang) * Math.max(0.2, dist);
      const cz = sz * ez + Math.sin(ang) * Math.max(0.2, dist);
      const r = 0.2 + hash(k + 2) * 0.16;
      const pad = new THREE.CircleGeometry(r, 9, 0.35, Math.PI * 2 - 0.35); // khía chữ V của lá súng
      pad.rotateX(-Math.PI / 2);
      pad.rotateY(hash(k + 3) * Math.PI * 2);
      pad.translate(cx, waterY + 0.012 + j * 0.002, cz);
      padList.push(pad);
      if (j === 1 || (j === 3 && hash(k + 4) < 0.6)) {
        // búp sen: nụ 6 cạnh nhọn đầu, cao ~0,2 m trên mặt lá
        const bud = new THREE.ConeGeometry(0.08, 0.2, 6);
        bud.translate(cx, waterY + 0.12, cz);
        flowerList.push(bud);
      }
    }
  });
  sen.forEach(([cx, cz], ci) => lotusCluster(cx, cz, seed * 23 + ci * 41, waterY, padList, flowerList));
  const pads = padList.length ? mergeGeometries(padList) : null;
  const flowers = flowerList.length ? mergeGeometries(flowerList) : null;
  for (const g of [...padList, ...flowerList]) g.dispose();
  return { top, side, stones, pads, flowers };
}

/** Một bông sen nở: 6 cánh ngoài xoè + 5 cánh trong khum, gốc ở (0; 0; 0), cao ~0,2 m. Cánh = bầu dục dẹt 6 × 3 mặt. */
function lotusBloom(): THREE.BufferGeometry[] {
  const out: THREE.BufferGeometry[] = [];
  const ring = (n: number, tilt: number, len: number, off: number): void => {
    for (let i = 0; i < n; i++) {
      const p = new THREE.SphereGeometry(1, 6, 3);
      p.scale(0.055, len, 0.022);
      p.translate(0, len, 0);
      p.rotateX(tilt);
      p.rotateY(off + (i / n) * Math.PI * 2);
      out.push(p);
    }
  };
  ring(6, 0.95, 0.1, 0);
  ring(5, 0.4, 0.09, 0.5);
  return out;
}

/** Cụm sen (V-326): lá súng to quanh tâm, bông sen hồng nở trên cuống cao, một lá sen đứng hình ô. Cuống + đài cùng màu lá. */
function lotusCluster(cx: number, cz: number, k0: number, waterY: number, pads: THREE.BufferGeometry[], flowers: THREE.BufferGeometry[]): void {
  for (let j = 0; j < 5; j++) {
    const k = k0 + j * 4.7;
    const ang = (j / 5) * Math.PI * 2 + hash(k) * 0.9;
    const d = j === 0 ? 0 : 0.45 + hash(k + 1) * 0.35;
    const r = 0.3 + hash(k + 2) * 0.2;
    const pad = new THREE.CircleGeometry(r, 10, 0.35, Math.PI * 2 - 0.35);
    pad.rotateX(-Math.PI / 2);
    pad.rotateY(hash(k + 3) * Math.PI * 2);
    pad.translate(cx + Math.cos(ang) * d, waterY + 0.014 + j * 0.002, cz + Math.sin(ang) * d);
    pads.push(pad);
  }
  const blooms = 1 + (hash(k0 + 9) < 0.6 ? 1 : 0);
  for (let b = 0; b < blooms; b++) {
    const k = k0 + 30 + b * 7.1;
    const ang = hash(k) * Math.PI * 2;
    const [x, z] = [cx + Math.cos(ang) * 0.3 * b, cz + Math.sin(ang) * 0.3 * b];
    const h = 0.3 + hash(k + 1) * 0.2;
    const stem = new THREE.CylinderGeometry(0.012, 0.016, h, 4).translate(x, waterY + h / 2, z);
    pads.push(stem);
    const pod = new THREE.CylinderGeometry(0.035, 0.02, 0.05, 6).translate(x, waterY + h + 0.035, z);
    pads.push(pod);
    for (const p of lotusBloom()) flowers.push(p.translate(x, waterY + h, z));
  }
  // lá sen đứng: ô nông trên cuống cao 0,55…0,7 m, lệch về một phía cụm
  const k = k0 + 60;
  const ang = hash(k) * Math.PI * 2;
  const [x, z] = [cx + Math.cos(ang) * 0.55, cz + Math.sin(ang) * 0.55];
  const h = 0.55 + hash(k + 1) * 0.15;
  pads.push(new THREE.CylinderGeometry(0.012, 0.016, h, 4).translate(x, waterY + h / 2, z));
  const leaf = new THREE.ConeGeometry(0.34, 0.1, 10).rotateX(Math.PI).translate(x, waterY + h + 0.03, z);
  pads.push(leaf);
}

/**
 * Khóm cỏ lau ven bờ (ngoài vành đá): 2–3 khóm ở góc, mỗi khóm 13 lá cao 0,95…1,55 m nghiêng ra ngoài. Màu đỉnh gốc xanh →
 * ngọn vàng rơm; thuộc tính `aSway` (0 gốc → 1 ngọn) cho gió. `green`, `straw`: màu gốc / ngọn.
 */
/** `bo` (V-326): bỏ khóm có gốc (toạ độ cục bộ) rơi vào chỗ này — vd. dưới sàn thuỷ tạ. */
export function pondReeds(o: PondOutline, seed: number, green: THREE.Color, straw: THREE.Color, bo: (x: number, z: number) => boolean = () => false): THREE.BufferGeometry | null {
  const loop = outlineLoop(o);
  const pos: number[] = [];
  const col: number[] = [];
  const sway: number[] = [];
  const spots = Math.min(o.a, o.b) > 1.2 ? [0.12, 0.38, 0.62, 0.86] : [0.3, 0.8];
  spots.forEach((u0, si) => {
    const p = loop[Math.floor(((u0 + hash(seed + si) * 0.08) % 1) * loop.length)];
    const r = o.R + 0.45;
    const bx = p.cx + p.nx * r;
    const bz = p.cz + p.nz * r;
    if (bo(bx, bz)) return;
    for (let b = 0; b < 13; b++) {
      const k = seed * 19 + si * 23 + b * 3.7;
      const h = 0.95 + hash(k) * 0.6;
      const a = hash(k + 1) * Math.PI * 2;
      const ox = bx + Math.cos(a) * 0.18 * hash(k + 2);
      const oz = bz + Math.sin(a) * 0.18 * hash(k + 2);
      // nghiêng ra ngoài ao + lệch ngẫu nhiên
      const lean = 0.15 + hash(k + 3) * 0.25;
      const tx = ox + (p.nx * 0.7 + Math.cos(a) * 0.5) * lean * h;
      const tz = oz + (p.nz * 0.7 + Math.sin(a) * 0.5) * lean * h;
      const wx = -Math.sin(a) * 0.055;
      const wz = Math.cos(a) * 0.055;
      pos.push(ox - wx, 0, oz - wz, ox + wx, 0, oz + wz, tx, h, tz);
      const c0 = green;
      const c1 = green.clone().lerp(straw, 0.85);
      col.push(c0.r, c0.g, c0.b, c0.r, c0.g, c0.b, c1.r, c1.g, c1.b);
      sway.push(0, 0, 1);
    }
  });
  if (!pos.length) return null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('aSway', new THREE.Float32BufferAttribute(sway, 1));
  g.computeVertexNormals();
  return g;
}
