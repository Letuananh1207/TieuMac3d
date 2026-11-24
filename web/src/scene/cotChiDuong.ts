/**
 * Dựng cột chỉ đường (V-280 — số đo, kiểm: `cotChiDuongSpec.ts`): đế đá tròn, cột san hô thon có hai nhánh san hô nhỏ,
 * đỉnh vòng kim + ngọc; mỗi tấm = thân mũi tên dày (màu viền kim) + hai mặt chữ trên ảnh biển chung (`signAtlas`) — mặt
 * nào cũng có mũi tên chĩa đúng phía và chữ đọc xuôi. Khối Lambert tĩnh + mặt chữ chung vật liệu ảnh biển → `world.ts`
 * gộp (gần như không thêm draw call). Không shadow, không shader riêng.
 */
import * as THREE from 'three';
import type { Colliders } from '../collision/colliders';
import { bladeHeading, bladeLength, bladeY, SIGNPOST, type SignBladeSpec, type SignpostSpec, type SignpostsSpec } from './cotChiDuongSpec';
import { lambert } from './materials';
import type { PartBuilt } from './partBuild';
import { fitUv, signCell } from './signAtlas';
import type { GroundY } from './terrainHeight';
import { SIGN_FONT } from './textures';

/** px mỗi mét trên ảnh biển (chữ cao ≈ 63 px) */
const PX = 256;
/** viền kim lộ quanh mặt chữ (m) */
const RIM = 0.03;

type Colors = SignpostsSpec['colors'];

/** Đường viền mũi tên dài `w` cao `h` (px) thụt `ins`, mũi ở phải (`right`) hoặc trái. */
function arrowPath(g: CanvasRenderingContext2D, w: number, h: number, tip: number, ins: number, right: boolean): void {
  const pts: [number, number][] = [
    [ins, ins],
    [w - tip, ins],
    [w - ins * 1.6, h / 2],
    [w - tip, h - ins],
    [ins, h - ins],
  ];
  g.beginPath();
  pts.forEach(([x, y], i) => {
    const px = right ? x : w - x;
    if (i === 0) g.moveTo(px, y);
    else g.lineTo(px, y);
  });
  g.closePath();
}

/** Mặt chữ một tấm: nền lam ngọc hình mũi tên, chỉ kim mảnh bên trong, chữ ngà; ngoài mũi tên trong suốt. */
function drawFace(g: CanvasRenderingContext2D, w: number, h: number, text: string, right: boolean, c: Colors): void {
  g.clearRect(0, 0, w, h);
  const tip = SIGNPOST.tip * PX;
  const ins = RIM * PX;
  arrowPath(g, w, h, tip, ins, right);
  g.fillStyle = c.blade;
  g.fill();
  arrowPath(g, w, h, tip, ins + 7, right);
  g.strokeStyle = c.rim;
  g.lineWidth = 3;
  g.stroke();
  // chữ trong phần thân (trừ mũi nhọn), dài thì ép hẹp (maxWidth)
  const pad = 0.08 * PX;
  const x0 = right ? pad : tip;
  const x1 = right ? w - tip : w - pad;
  g.fillStyle = c.ink;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `700 ${Math.round(h * 0.6)}px ${SIGN_FONT}`;
  g.fillText(text, (x0 + x1) / 2, h / 2 + 2, x1 - x0);
}

/** Thân mũi tên (x 0 … L, mũi ở +x), dày `SIGNPOST.bladeD`, tâm dày ở z = 0. */
function bladeBody(len: number): THREE.ExtrudeGeometry {
  const h = SIGNPOST.bladeH / 2;
  const s = new THREE.Shape();
  s.moveTo(0, -h);
  s.lineTo(len - SIGNPOST.tip, -h);
  s.lineTo(len, 0);
  s.lineTo(len - SIGNPOST.tip, h);
  s.lineTo(0, h);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: SIGNPOST.bladeD, bevelEnabled: false });
  geo.translate(0, 0, -SIGNPOST.bladeD / 2);
  return geo;
}

/** Mặt chữ phẳng (mũi ở phải trên ảnh) đặt dọc thân, `z` lệch ra trước / sau. */
function bladeFace(len: number, text: string, right: boolean, c: Colors): THREE.Mesh {
  const pw = Math.round(len * PX);
  const ph = Math.round(SIGNPOST.bladeH * PX);
  const cell = signCell(pw, ph, (g, w, h) => drawFace(g, w, h, text, right, c));
  const geo = new THREE.PlaneGeometry(len, SIGNPOST.bladeH);
  fitUv(geo, cell);
  return new THREE.Mesh(geo, cell.mat);
}

function addBlade(g: THREE.Group, p: SignpostSpec, b: SignBladeSpec, i: number, c: Colors): void {
  const len = bladeLength(b.text);
  const bg = new THREE.Group();
  bg.position.set(0, bladeY(i), 0);
  // nhóm quay: +x cục bộ → hướng tới `to` (rotation.y = θ đưa +x về (cos θ, 0, −sin θ))
  bg.rotation.y = -bladeHeading(p, b);
  const body = new THREE.Mesh(bladeBody(len), lambert(c.rim));
  body.position.x = SIGNPOST.start;
  const z = SIGNPOST.bladeD / 2 + 0.006;
  // mặt trước (+z): nhìn từ +z thấy +x bên phải → mũi bên phải ảnh; mặt sau quay π: mũi bên trái ảnh, chữ vẫn xuôi
  const front = bladeFace(len, b.text, true, c);
  front.position.set(SIGNPOST.start + len / 2, 0, z);
  const back = bladeFace(len, b.text, false, c);
  back.position.set(SIGNPOST.start + len / 2, 0, -z);
  back.rotation.y = Math.PI;
  bg.add(body, front, back);
  g.add(bg);
}

/** Một cột: đế đá, thân san hô thon, hai nhánh san hô nhỏ dưới tấm, vòng kim + ngọc đỉnh, các tấm. */
function addPost(scene: THREE.Scene, colliders: Colliders, p: SignpostSpec, c: Colors, ground: GroundY): void {
  const g = new THREE.Group();
  g.position.set(p.x, ground(p.x, p.z), p.z);
  const h = p.h ?? SIGNPOST.h;
  const put = (geo: THREE.BufferGeometry, color: string, x: number, y: number, z: number, rz = 0, ry = 0): void => {
    const m = new THREE.Mesh(geo, lambert(color));
    m.position.set(x, y, z);
    m.rotation.set(0, ry, rz, 'YXZ');
    g.add(m);
  };
  put(new THREE.CylinderGeometry(0.28, 0.34, 0.18, 8), c.base, 0, 0.09, 0);
  put(new THREE.CylinderGeometry(0.075, 0.1, h, 7), c.post, 0, h / 2, 0);
  // nhánh san hô nhỏ dưới tấm thấp nhất — hướng theo vị trí cột để các cột không giống hệt nhau
  const a0 = (p.x * 1.7 + p.z) % (Math.PI * 2);
  const twig = (r: number, len: number): THREE.CylinderGeometry => new THREE.CylinderGeometry(r * 0.6, r, len, 5).translate(0, len / 2, 0);
  put(twig(0.05, 0.5), c.post, 0, 0.45, 0, 0.7, a0);
  put(twig(0.04, 0.4), c.post, 0, 0.62, 0, -0.65, a0 + 0.9);
  put(new THREE.CylinderGeometry(0.12, 0.12, 0.07, 8), c.rim, 0, h + 0.02, 0);
  put(new THREE.SphereGeometry(0.13, 8, 6), c.cap, 0, h + 0.15, 0);
  p.blades.forEach((b, i) => addBlade(g, p, b, i, c));
  scene.add(g);
  colliders.addCircle(p.x, p.z, SIGNPOST.r);
}

/** Dựng mọi cột chỉ đường. Rỗng → không dựng gì. */
export function addSignposts(scene: THREE.Scene, colliders: Colliders, s: SignpostsSpec, ground: GroundY): PartBuilt {
  for (const p of s.posts) addPost(scene, colliders, p, s.colors, ground);
  return {};
}
