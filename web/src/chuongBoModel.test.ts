import { existsSync, readFileSync } from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { GLB_HEIGHT } from './player/glbCharacter';
import { checkFarm, DEFAULT_FARM, stretchXAt } from './scene/nongSpec';
import { COW_HEIGHT } from './scene/nongVat';
import { resolveSceneSpec } from './scene/specCheck';

const GLB = new URL('../../design/models/chuong-bo.glb', import.meta.url);
const COW = new URL('../../design/models/bo-con.glb', import.meta.url);
const nongTrai = resolveSceneSpec(JSON.parse(readFileSync(new URL('../../design/scene/nha-ta.json', import.meta.url), 'utf8')));

/** Mọi đỉnh model (toạ độ cảnh của file, đã nhân biến đổi nút). */
async function points(file: URL): Promise<THREE.Vector3[]> {
  await MeshoptDecoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
  const doc = await io.readBinary(new Uint8Array(readFileSync(file)));
  const out: THREE.Vector3[] = [];
  const el = [0, 0, 0];
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    const m = new THREE.Matrix4().fromArray(node.getWorldMatrix());
    for (const prim of mesh.listPrimitives()) {
      const pos = prim.getAttribute('POSITION');
      if (!pos) continue;
      for (let i = 0; i < pos.getCount(); i++) out.push(new THREE.Vector3().fromArray(pos.getElement(i, el)).applyMatrix4(m));
    }
  }
  return out;
}

/** Đỉnh sau khi đặt như `placeFarmModel` (nongTrai.ts, `rotY` 0): toạ độ so với tâm chuồng, y so với nền. */
async function placed(): Promise<THREE.Vector3[]> {
  const m = nongTrai.spec.farm.cowPen.model!;
  const pts = await points(GLB);
  const box = new THREE.Box3().setFromPoints(pts);
  const size = box.getSize(new THREE.Vector3());
  const c = box.getCenter(new THREE.Vector3());
  const k = m.fit / size.x;
  const kz = (m.fitZ ?? m.fit) / size.z;
  const cut = m.cut ?? Infinity;
  const top = m.syTop ?? m.sy;
  return pts.map((p) => {
    const h = (p.y - box.min.y) * k;
    return new THREE.Vector3(stretchXAt((p.x - c.x) * k, m.stretchX), (h <= cut ? h * m.sy : cut * m.sy + (h - cut) * top) + m.y, (p.z - c.z) * kz);
  });
}

/** 4 cột lán (tâm [dx, dz] so với tâm chuồng) sau kéo ngang `stretchX` — cột model gốc ở x −1,28 / 1,06. */
const POSTS = [[-1.28, -1.28], [1.06, -1.28], [-1.28, 0.22], [1.06, 0.22]].map(([x, z]) => [stretchXAt(x, nongTrai.spec.farm.cowPen.model!.stretchX), z]);

/**
 * Điểm đặc tả (so với tâm chuồng trên bản đồ, sau xoay `model.rotY`) → hệ model gốc (máng ở +z) mà `placed()` trả về.
 * V-150: model xoay 270° (máng quay tây về chỗ xuất hiện).
 */
function local([x, z]: readonly number[]): [number, number] {
  const a = THREE.MathUtils.degToRad(nongTrai.spec.farm.cowPen.model!.rotY);
  const c = Math.round(Math.cos(a) * 1e9) / 1e9;
  const s = Math.round(Math.sin(a) * 1e9) / 1e9;
  return [x * c - z * s, x * s + z * c];
}

/** `cow`, `trough`, `roam.area`, `roam.eat` của đặc tả, đổi về hệ model gốc. */
function inModel() {
  const f = nongTrai.spec.farm.cowPen;
  const m = f.model!;
  const ro = f.roam!;
  const [tx, tz] = local([m.trough[0], m.trough[2]]);
  const [ax0, az0] = local([ro.area[0], ro.area[1]]);
  const [ax1, az1] = local([ro.area[2], ro.area[3]]);
  return {
    cow: local(m.cow),
    trough: [tx, m.trough[1], tz] as [number, number, number],
    area: [Math.min(ax0, ax1), Math.min(az0, az1), Math.max(ax0, ax1), Math.max(az0, az1)] as [number, number, number, number],
    eat: local(ro.eat),
  };
}

const q = (a: number[], f: number): number => [...a].sort((x, y) => x - y)[Math.floor(f * (a.length - 1))];

describe('model Tripo chuồng bò (V-20261119-118)', () => {
  it('R-NONG-1: mặc định không có model (cảnh cũ giữ chuồng code); Nông trại bật model, máng quay tây (về chỗ xuất hiện) như cowPen.rotY 0', () => {
    expect(DEFAULT_FARM.cowPen.model).toBeNull();
    const p = nongTrai.spec.farm.cowPen;
    expect(nongTrai.problems).toEqual([]);
    // V-20261120-124: bề ngang lán 6,5 m, sâu 5 m; V-150: chuồng ở dãy chăn nuôi cuối lối (cạnh sân gà), máng + lối vào quay tây (về chỗ
    // xuất hiện) → bề ngang 6,5 m nằm dọc trục z (`d`), sâu 5 m dọc x (`w`)
    // V-335: nông trại gộp vào khu nhà — cả dãy chăn nuôi dời (+25; −3,5) sang khu chuồng phía đông sân nhà
    expect([p.x, p.z, p.w, p.d, p.rotY]).toEqual([30, -1.45, 5, 6.5, 0]);
    expect(p.x - p.w / 2).toBeGreaterThan(0);
    const m = p.model!;
    expect(m.rotY).toBe(270); // máng của model gốc ở +z → xoay 270° ra −x (tây)
    expect(m.trough[0]).toBeLessThan(-1); // máng phía tây tâm
    expect(m.trough[0]).toBeLessThan(m.cow[0] - 1); // bò đứng sau máng, quay mặt ra máng
    const l = inModel();
    expect(l.trough[2]).toBeGreaterThan(1); // hệ model: máng phía +z
  });

  it('R-NONG-1: cow / trough / milk / jug ngoài ô chuồng → scene:check báo', () => {
    const f = nongTrai.spec.farm;
    const bad = { ...f, cowPen: { ...f.cowPen, model: { ...f.cowPen.model!, jug: [4, 0] as [number, number] } } };
    expect(checkFarm(bad).some((s) => s.startsWith('farm.cowPen.model'))).toBe(true);
  });

  it.skipIf(!existsSync(GLB))('R-NONG-1: sau co, xà lán ≈ 1,15 × nhân vật, rào ≈ ngực, máng ≈ gối, viền cỏ chìm, nằm trong ô chuồng', async () => {
    const pts = await placed();
    const m = inModel();
    // xà ngang đầu hai cột trước (giữa hai cột, z ≈ 0,22): đáy xà
    const beam = Math.min(...pts.filter((p) => Math.abs(p.x + 0.11) < 0.6 && Math.abs(p.z - 0.22) < 0.15 && p.y > 1.2).map((p) => p.y));
    expect(beam).toBeGreaterThanOrEqual(1.0 * GLB_HEIGHT);
    expect(beam).toBeLessThanOrEqual(1.3 * GLB_HEIGHT);
    // rào chữ U trước mặt (z > 2): đỉnh ≈ 0,4–0,6 × nhân vật (chibi: ngực ngay trên thắt lưng)
    const fence = q(pts.filter((p) => p.z > 2).map((p) => p.y), 0.99);
    expect(fence).toBeGreaterThanOrEqual(0.4 * GLB_HEIGHT);
    expect(fence).toBeLessThanOrEqual(0.6 * GLB_HEIGHT);
    // máng cỏ ≈ gối, cỏ (`trough[1]`) nằm ngay dưới miệng máng
    const trough = q(pts.filter((p) => Math.abs(p.x - m.trough[0]) < 0.6 && Math.abs(p.z - m.trough[2]) < 0.25).map((p) => p.y), 0.99);
    expect(trough).toBeGreaterThanOrEqual(0.18 * GLB_HEIGHT);
    expect(trough).toBeLessThanOrEqual(0.32 * GLB_HEIGHT);
    expect(Math.abs(trough - m.trough[1])).toBeLessThan(0.15);
        // viền cỏ (ngoài lán + rào) chìm dưới nền; mọi thứ nhô lên nằm trong ô chuồng 6,5 × 5 m (+ 0,25), rào hai bên ≈ mép ô
    const half = nongTrai.spec.farm.cowPen.d / 2;
    const rim = pts.filter((p) => Math.abs(p.x) > half + 0.1 || Math.abs(p.z) > 2.45).map((p) => p.y);
    expect(q(rim, 0.9)).toBeLessThan(0.02);
    const up = pts.filter((p) => p.y > 0.05);
    const xs = up.map((p) => p.x);
    expect(Math.max(...xs.map(Math.abs))).toBeLessThanOrEqual(half + 0.25);
    expect(Math.max(...up.map((p) => Math.abs(p.z)))).toBeLessThanOrEqual(2.5 + 0.25);
    expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThanOrEqual(6.2);
  });

  it.skipIf(!existsSync(COW))('R-NONG-1: bò con `bo-con.glb` cao 1,2 m, lưng ≈ ngực nhân vật, mặt ở −z của file (code quay 180°), đứng giữa 4 cột lán', async () => {
    const raw = await points(COW);
    const box = new THREE.Box3().setFromPoints(raw);
    const size = box.getSize(new THREE.Vector3());
    const k = COW_HEIGHT / size.y;
    const c = box.getCenter(new THREE.Vector3());
    // như `addCow`: tâm ngang về gốc, đáy y 0, co theo chiều cao, xoay 180° (mặt file ở −z → +z)
    const pts = raw.map((p) => new THREE.Vector3(-(p.x - c.x) * k, (p.y - box.min.y) * k, -(p.z - c.z) * k));
    expect(COW_HEIGHT).toBeCloseTo(1.2, 5);
    // đầu (5 % đỉnh cao nhất — sừng, tai) nằm nửa trước (+z sau khi xoay)
    const head = [...pts].sort((a, b) => b.y - a.y).slice(0, Math.ceil(pts.length * 0.05));
    expect(head.reduce((t, p) => t + p.z, 0) / head.length).toBeGreaterThan(0.1);
    // lưng (giữa thân, nửa sau): đỉnh ≈ 0,3–0,5 × nhân vật (ngực chibi)
    const back = Math.max(...pts.filter((p) => p.z < -0.05 && p.z > -0.35).map((p) => p.y));
    expect(back).toBeGreaterThanOrEqual(0.3 * GLB_HEIGHT);
    expect(back).toBeLessThanOrEqual(0.5 * GLB_HEIGHT);
    // chỗ đứng trong lán: khung bao (quay mặt ra máng) cách 4 cột lán ≥ 0,1 m
    const m = inModel();
    const yaw = Math.atan2(m.trough[0] - m.cow[0], m.trough[2] - m.cow[1]);
    const placedCow = pts.map((p) => new THREE.Vector2(m.cow[0] + p.x * Math.cos(yaw) + p.z * Math.sin(yaw), m.cow[1] - p.x * Math.sin(yaw) + p.z * Math.cos(yaw)));
    for (const [px, pz] of POSTS)
      expect(Math.min(...placedCow.map((v) => Math.hypot(v.x - px, v.y - pz)))).toBeGreaterThan(0.1 + 0.12);
  });
  it.skipIf(!existsSync(COW) || !existsSync(GLB))('R-NONG-1 (V-20261120-124): bò đi lại trong `roam.area` quay hướng nào cũng không chạm 4 cột lán, máng, rào; chỗ ăn đưa mõm tới máng', async () => {
    const f = nongTrai.spec.farm.cowPen;
    const ro = inModel();
    const m = { ...f.model!, ...inModel() };
    const raw = await points(COW);
    const box = new THREE.Box3().setFromPoints(raw);
    const k = COW_HEIGHT / box.getSize(new THREE.Vector3()).y;
    const c = box.getCenter(new THREE.Vector3());
    const cow = raw.filter((_, i) => i % 7 === 0).map((p) => new THREE.Vector3(-(p.x - c.x) * k, (p.y - box.min.y) * k, -(p.z - c.z) * k));
    const pen = await placed();
    // máng: khối model quanh `trough` (dưới miệng máng); rào trước: z > 2,05
    const trough = pen.filter((p) => p.z > 1.45 && p.z < 2.05 && p.y > 0.1 && p.y < m.trough[1] + 0.1);
    const tx0 = Math.min(...trough.map((p) => p.x));
    const tx1 = Math.max(...trough.map((p) => p.x));
    const [a0, b0, a1, b1] = ro.area;
    const at = (x: number, z: number, yaw: number) => cow.map((p) => ({ x: x + p.x * Math.cos(yaw) + p.z * Math.sin(yaw), y: p.y, z: z - p.x * Math.sin(yaw) + p.z * Math.cos(yaw) }));
    for (const x of [a0, (a0 + a1) / 2, a1])
      for (const z of [b0, (b0 + b1) / 2, b1])
        for (let i = 0; i < 12; i++) {
          const body = at(x, z, (i / 12) * Math.PI * 2);
          for (const [px, pz] of POSTS) expect(Math.min(...body.map((v) => Math.hypot(v.x - px, v.z - pz))), `cột (${px}; ${pz}) — bò (${x}; ${z})`).toBeGreaterThan(0.1);
          // thân dưới miệng máng không lọt vào máng; mọi phần trước rào trước
          expect(body.filter((v) => v.y < m.trough[1] && v.z > 1.5 && v.x > tx0 && v.x < tx1).map((v) => `${v.x.toFixed(2)},${v.y.toFixed(2)},${v.z.toFixed(2)}`).slice(0, 3), `máng — bò (${x}; ${z}) yaw ${i}`).toEqual([]);
          expect(Math.max(...body.map((v) => v.z))).toBeLessThan(2.05);
        }
    // chỗ ăn quay ra máng: mõm (đỉnh trước nhất) chạm vùng máng
    const yaw = Math.atan2(m.trough[0] - ro.eat[0], m.trough[2] - ro.eat[1]);
    const snout = Math.max(...at(ro.eat[0], ro.eat[1], yaw).map((v) => v.z));
    expect(snout).toBeGreaterThan(1.4);
    expect(ro.eat[0]).toBeGreaterThan(tx0 + 0.5);
    expect(ro.eat[0]).toBeLessThan(tx1 - 0.5);
    expect(m.troughLen!).toBeLessThanOrEqual(tx1 - tx0);
  });
});
