/**
 * Bến ván gỗ ra biển mây (`bridges` kiểu `go` — V-223, concept `design/concept/chan-bac-tran/b-cau-tau.png`): bậc đá cổng nam
 * Khởi Nguyên Trấn đổ xuống nối vào mặt ván. Hệ cục bộ của cầu (`bridges.ts`): chạy dọc z từ −len/2 (đầu gần, chân bậc) tới
 * +len/2 (đầu xa, giữa mây), mặt ván ở y 0. Ván ngang + hai dầm dọc, cột gỗ chìm xuống mây, lan can dây thừng võng giữa các
 * cọc hai bên, cuối bến hai cột đèn có cần ngang treo đèn lồng giấy (không chữ — R-HUD-4). Đèn lồng tự sáng bằng vật liệu
 * (`lampMaterial`, không đèn thật — decisions/0005). Khối tĩnh: `mergeStatic` / `mergeSoft` gộp theo vật liệu.
 */
import * as THREE from 'three';
import type { Style } from './buildings';
import { lambert, lampMaterial } from './materials';
import type { BridgeSpec } from './spec';

/** Dày ván, khoảng ván (m) — ván ngang, khe 0,05. */
const PLANK_T = 0.1;
const PLANK_STEP = 0.42;
/** Cột chống: bán kính, chìm dưới mặt ván bao nhiêu (m) — biển mây cách mặt ván ~1 m, phần dưới khuất trong mây. */
const PILE_R = 0.16;
const PILE_DEPTH = 4;
/** Cọc lan can: bán kính, cao trên mặt ván, khoảng cách tối đa; dây thừng cao, võng giữa nhịp (m). */
const POST_R = 0.11;
const POST_H = 1.05;
const POST_STEP = 1.9;
const ROPE_Y = 0.85;
const ROPE_SAG = 0.16;
const ROPE_T = 0.05;
/** Cột đèn cuối bến: cao, cần ngang dài; đèn lồng giấy (bán kính, cao) treo dưới cần. */
const LAMP_POST_H = 2.7;
const ARM = 0.75;
const LANTERN_R = 0.27;
const LANTERN_H = 0.52;
/** Màu ván (gỗ mộc nâu vừa — concept), dây thừng, giấy đèn lồng, nẹp đèn (như cầu treo `treo` / đèn giấy chợ đêm). */
const PLANK = '#7d5a3c';
const ROPE = '#c2a574';
const PAPER = '#f7d79c';
const TRIM = '#5a3c26';

/** Thanh thẳng từ (z0, y0) tới (z1, y1) ở x (tiết diện vuông `t`). */
function bar(t: number, z0: number, y0: number, z1: number, y1: number, x: number, mat: THREE.Material): THREE.Mesh {
  const len = Math.hypot(z1 - z0, y1 - y0);
  const m = new THREE.Mesh(new THREE.BoxGeometry(t, t, len), mat);
  m.position.set(x, (y0 + y1) / 2, (z0 + z1) / 2);
  m.rotation.x = -Math.atan2(y1 - y0, z1 - z0);
  return m;
}

/** Hình bến gỗ vào nhóm `g` (đã đặt ở tâm cầu, mặt ván y 0). `rail` = bề dày lan can trong bề rộng cầu. */
export function benGo(g: THREE.Group, b: BridgeSpec, style: Style, rail: number): void {
  const h = b.length / 2;
  const plank = lambert(PLANK);
  const timber = lambert(style.timber);
  const rope = lambert(ROPE);
  // ván ngang: mỗi tấm hơi lệch dài / cao cho đỡ đều tăm tắp
  const n = Math.max(2, Math.round(b.length / PLANK_STEP));
  const step = b.length / n;
  for (let i = 0; i < n; i++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(b.width + ((i * 7) % 3) * 0.06, PLANK_T, step - 0.05), plank);
    p.position.set(((i * 5) % 3) * 0.02 - 0.02, -PLANK_T / 2 - (i % 2) * 0.01, -h + (i + 0.5) * step);
    g.add(p);
  }
  // hai dầm dọc dưới ván + dầm ngang mỗi nhịp cột
  const ix = b.width / 2 - 0.35;
  for (const s of [-1, 1]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, b.length), timber);
    beam.position.set(s * ix, -PLANK_T - 0.12, 0);
    g.add(beam);
  }
  const spans = Math.max(1, Math.round(b.length / 2.4));
  for (let i = 0; i <= spans; i++) {
    const z = -h + 0.3 + ((b.length - 0.6) * i) / spans;
    const cross = new THREE.Mesh(new THREE.BoxGeometry(b.width - 0.2, 0.2, 0.2), timber);
    cross.position.set(0, -PLANK_T - 0.3, z);
    g.add(cross);
    if (i === 0) continue; // đầu gần tựa lên chân bậc
    for (const s of [-1, 1]) {
      const pile = new THREE.Mesh(new THREE.CylinderGeometry(PILE_R, PILE_R * 1.1, PILE_DEPTH, 7), timber);
      pile.position.set(s * ix, -PILE_DEPTH / 2, z);
      g.add(pile);
    }
  }
  // lan can dây thừng: cọc gỗ hai bên (cọc cuối là cột đèn), dây võng giữa hai cọc liền nhau
  const rx = b.width / 2 - rail / 2;
  const posts = Math.max(1, Math.ceil((b.length - 0.3) / POST_STEP));
  const zs = Array.from({ length: posts + 1 }, (_, i) => -h + 0.15 + ((b.length - 0.3) * i) / posts);
  for (const s of [-1, 1]) {
    const x = s * rx;
    zs.forEach((z, i) => {
      if (i === posts) return; // cột đèn
      const post = new THREE.Mesh(new THREE.CylinderGeometry(POST_R, POST_R * 1.08, POST_H, 7), timber);
      post.position.set(x, POST_H / 2, z);
      const wrap = new THREE.Mesh(new THREE.CylinderGeometry(POST_R + 0.025, POST_R + 0.025, 0.12, 7), rope);
      wrap.position.set(x, ROPE_Y, z);
      g.add(post, wrap);
    });
    for (let i = 0; i < posts; i++) ropeSpan(g, x, zs[i], zs[i + 1], rope);
  }
  // cuối bến: dây chắn ngang giữa hai cột đèn
  const endZ = zs[posts];
  const across = new THREE.Group(); // z cục bộ của nhóm → x của bến
  across.rotation.y = Math.PI / 2;
  across.position.z = endZ;
  ropeSpan(across, 0, -rx, rx, rope);
  g.add(across);
  // hai cột đèn: cột cao, cần ngang chìa vào trong bến + thanh chống chéo, đèn lồng giấy treo dưới đầu cần
  const paper = lampMaterial(PAPER);
  const trim = lambert(TRIM);
  for (const s of [-1, 1]) {
    const x = s * rx;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(POST_R * 1.25, POST_R * 1.4, LAMP_POST_H, 7), timber);
    post.position.set(x, LAMP_POST_H / 2, endZ);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(ARM + 0.15, 0.12, 0.12), timber);
    arm.position.set(x - s * (ARM / 2 - 0.05), LAMP_POST_H - 0.2, endZ);
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.07), timber);
    brace.position.set(x - s * 0.2, LAMP_POST_H - 0.42, endZ);
    brace.rotation.z = -s * 0.75; // đầu phía trong bến cao lên, đỡ cần
    const wrap = new THREE.Mesh(new THREE.CylinderGeometry(POST_R * 1.25 + 0.025, POST_R * 1.25 + 0.025, 0.12, 7), rope);
    wrap.position.set(x, ROPE_Y, endZ);
    g.add(post, arm, brace, wrap);
    const lx = x - s * (ARM - 0.1);
    const cord = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.22, 0.025), trim);
    cord.position.set(lx, LAMP_POST_H - 0.37, endZ);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(LANTERN_R, LANTERN_R, LANTERN_H, 10), paper);
    body.position.set(lx, LAMP_POST_H - 0.48 - LANTERN_H / 2, endZ);
    for (const e of [-1, 1]) {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(LANTERN_R * 0.7, LANTERN_R * 0.7, 0.05, 10), trim);
      cap.position.set(lx, body.position.y + e * (LANTERN_H / 2 + 0.02), endZ);
      g.add(cap);
    }
    g.add(cord, body);
  }
}

/** Dây thừng võng giữa hai cọc (z0 → z1) ở x: chuỗi đoạn thẳng. */
function ropeSpan(g: THREE.Group, x: number, z0: number, z1: number, mat: THREE.Material): void {
  const seg = 4;
  const y = (t: number): number => ROPE_Y - ROPE_SAG * Math.sin(Math.PI * t);
  for (let i = 0; i < seg; i++) {
    const t0 = i / seg;
    const t1 = (i + 1) / seg;
    g.add(bar(ROPE_T, z0 + (z1 - z0) * t0, y(t0), z0 + (z1 - z0) * t1, y(t1), x, mat));
  }
}
