import { existsSync, readFileSync } from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import { describe, expect, it } from 'vitest';
import { cowPose, cowYard, newCow, stepCow } from './scene/boConDi';
import { LEG_SIGN, legAttribute, legOf, legRig } from './scene/boConChan';
import { resolveSceneSpec } from './scene/specCheck';
import { COW_HEIGHT } from './scene/nongVat';

const COW = new URL('../../design/models/bo-con.glb', import.meta.url);
const nongTrai = resolveSceneSpec(JSON.parse(readFileSync(new URL('../../design/scene/nong-trai.json', import.meta.url), 'utf8')));

/** Đỉnh bò như `addCow` (hệ bò: mét, mặt +z, chân y 0, tâm ngang ở gốc) — x, y, z liền nhau. */
async function cowPoints(): Promise<Float32Array> {
  await MeshoptDecoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
  const doc = await io.readBinary(new Uint8Array(readFileSync(COW)));
  const raw: number[] = [];
  const el = [0, 0, 0];
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    const m = node.getWorldMatrix();
    for (const prim of mesh.listPrimitives()) {
      const pos = prim.getAttribute('POSITION')!;
      for (let i = 0; i < pos.getCount(); i++) {
        const [x, y, z] = pos.getElement(i, el);
        raw.push(m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]);
      }
    }
  }
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < raw.length; i++) {
    lo[i % 3] = Math.min(lo[i % 3], raw[i]);
    hi[i % 3] = Math.max(hi[i % 3], raw[i]);
  }
  const k = COW_HEIGHT / (hi[1] - lo[1]);
  const out = new Float32Array(raw.length);
  for (let i = 0; i < raw.length; i += 3) {
    out[i] = -(raw[i] - (lo[0] + hi[0]) / 2) * k; // quay 180° như addCow
    out[i + 1] = (raw[i + 1] - lo[1]) * k;
    out[i + 2] = -(raw[i + 2] - (lo[2] + hi[2]) / 2) * k;
  }
  return out;
}

describe('chân bò con bước (V-20261120-129 — R-NONG-1)', () => {
  it('chia chân thuần: 4 móng → 4 chân, thân / bụng không thuộc chân, trọng số 1 ở móng → 0 ở khớp hông', () => {
    // 4 cột chân 0,1 × 0,1 m cao 0,3 + một khối bụng ở giữa
    const pts: number[] = [];
    for (const [cx, cz] of [[-0.2, 0.3], [0.2, 0.3], [-0.2, -0.3], [0.2, -0.3]])
      for (let y = 0; y <= 0.3; y += 0.02) for (const [dx, dz] of [[-0.05, -0.05], [0.05, 0.05]]) pts.push(cx + dx, y, cz + dz);
    for (let z = -0.3; z <= 0.3; z += 0.05) pts.push(0, 0.2, z, 0, 0.6, z);
    const rig = legRig(pts, 1.2)!;
    expect(rig.hip).toBeCloseTo(0.24, 5);
    expect(rig.feet.map((f) => [Math.sign(f.x), Math.sign(f.z)])).toEqual([[-1, 1], [1, 1], [-1, -1], [1, -1]]);
    expect(legOf(rig, 0, 0.2, 0)).toBeNull(); // bụng giữa
    expect(legOf(rig, -0.2, 0.5, 0.3)).toBeNull(); // trên khớp hông
    expect(legOf(rig, -0.2, 0, 0.3)).toEqual({ leg: 0, w: 1 });
    expect(legOf(rig, 0.2, 0.239, -0.3)!.w).toBeLessThan(0.01);
    expect(LEG_SIGN[0]).toBe(LEG_SIGN[3]); // chéo đồng pha
    expect(LEG_SIGN[1]).toBe(LEG_SIGN[2]);
    expect(LEG_SIGN[0]).toBe(-LEG_SIGN[1]);
    const attr = legAttribute(rig, pts);
    expect(attr.length).toBe((pts.length / 3) * 2);
  });

  it('thiếu móng → không chia chân (chân đứng im)', () => {
    expect(legRig([0, 0, 0, 0.1, 0, 0.1, 0, 1, 0], 1.2)).toBeNull();
  });

  it.skipIf(!existsSync(COW))('`bo-con.glb`: đủ 4 chân (trước ở +z, sau ở −z, trái / phải theo x), không lẫn thân / bụng / đầu', async () => {
    const pts = await cowPoints();
    const rig = legRig(pts, COW_HEIGHT)!;
    expect(rig).not.toBeNull();
    const [fl, fr, rl, rr] = rig.feet;
    expect(fl.z).toBeGreaterThan(0);
    expect(fr.z).toBeGreaterThan(0);
    expect(rl.z).toBeLessThan(0);
    expect(rr.z).toBeLessThan(0);
    expect(fl.x).toBeLessThan(0);
    expect(rl.x).toBeLessThan(0);
    expect(fr.x).toBeGreaterThan(0);
    expect(rr.x).toBeGreaterThan(0);
    const count = [0, 0, 0, 0];
    for (let i = 0; i < pts.length; i += 3) {
      const l = legOf(rig, pts[i], pts[i + 1], pts[i + 2]);
      if (!l) continue;
      count[l.leg]++;
      expect(pts[i + 1]).toBeLessThan(rig.hip); // không đỉnh nào trên khớp hông
      // bụng / bầu vú giữa hai chân (|x| < 0,055): chỉ chạm mép khớp hông, trọng số ≈ 0 (không bị kéo theo chân)
      if (Math.abs(pts[i]) < 0.055) expect(l.w).toBeLessThan(0.1);
    }
    for (const n of count) expect(n).toBeGreaterThan(80);
    // chân là phần nhỏ của model
    expect(count.reduce((a, b) => a + b, 0)).toBeLessThan(pts.length / 3 / 3); // chân dưới một phần ba số đỉnh (lưới AI dày ở chân)
  });

  it('Nông trại bật chân bước (legSwing ≈ 20–25°); cảnh khác / thiếu → 0 = chân đứng im', () => {
    const ro = nongTrai.spec.farm.cowPen.roam!;
    expect(nongTrai.problems).toEqual([]);
    expect(ro.legSwing! * (180 / Math.PI)).toBeGreaterThanOrEqual(20);
    expect(ro.legSwing! * (180 / Math.PI)).toBeLessThanOrEqual(25);
    const yard = cowYard(ro, 0, 0, { x: 0, z: 2 });
    const off = { ...ro, legSwing: undefined };
    const s = newCow(yard.x0, yard.z0, 0);
    s.act = 'walk';
    s.tx = yard.x1;
    s.tz = yard.z0;
    s.yaw = Math.PI / 2;
    expect(cowPose(s, 0, off).leg).toBe(0);
  });

  it('đi → chân vung theo pha bước (đổi dấu, tới ≈ legSwing); dừng → chân về 0 mượt', () => {
    const ro = nongTrai.spec.farm.cowPen.roam!;
    const yard = cowYard(ro, 0, 0, { x: 0, z: 2 });
    const s = newCow(yard.x0, yard.z0, Math.PI / 2);
    s.act = 'walk';
    s.tx = yard.x1;
    s.tz = yard.z0;
    const rnd = (): number => 0.5;
    const legs: number[] = [];
    for (let i = 0; i < 120 && s.act === 'walk'; i++) {
      stepCow(s, 1 / 30, { hay: false }, ro, yard, rnd);
      legs.push(cowPose(s, 0, ro).leg);
    }
    expect(Math.max(...legs)).toBeGreaterThan(ro.legSwing! * 0.7);
    expect(Math.min(...legs)).toBeLessThan(-ro.legSwing! * 0.7);
    for (const l of legs) expect(Math.abs(l)).toBeLessThanOrEqual(ro.legSwing! + 1e-9);
    // dừng: biên độ giảm dần, không nhảy về 0 ngay
    s.act = 'idle';
    s.left = 100;
    const before = Math.abs(cowPose(s, 0, ro).leg);
    stepCow(s, 1 / 30, { hay: false }, ro, yard, rnd);
    const one = Math.abs(cowPose(s, 0, ro).leg);
    if (before > 0.05) expect(one).toBeGreaterThan(0);
    for (let i = 0; i < 30; i++) stepCow(s, 1 / 30, { hay: false }, ro, yard, rnd);
    expect(Math.abs(cowPose(s, 0, ro).leg)).toBeLessThan(1e-9);
  });
});
