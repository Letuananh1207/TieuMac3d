import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { KHOANH_CHAN } from './dangNgoi';
import { sitDropFor } from './mixamoCharacter';
import { DongTac, NGOI, TINH, type Joint, type Pose } from './dongTac';

/** Khớp ở tư thế gốc của `nhan-vat.glb` (khung model đã co giãn ×2,125 — chân y = 0, mặt trước +z), bên trái; phải đối xứng. */
const K = 2.125;
const REST: Record<string, [number, number, number]> = {
  hips: [0, 0.304, 0.006], spine: [0, 0.316, 0.013], chest: [0, 0.4, 0.015], upperChest: [0, 0.48, 0.017], neck: [0, 0.576, -0.006],
  head: [0, 0.634, 0.002],
  armL: [0.121, 0.522, -0.006], foreL: [0.159, 0.469, -0.01], handL: [0.243, 0.376, -0.003],
  upLegL: [0.071, 0.247, 0.01], legL: [0.067, 0.147, 0.006], footL: [0.067, 0.048, -0.006],
};
for (const k of Object.keys(REST)) if (k.endsWith('L')) REST[k.slice(0, -1) + 'R'] = [-REST[k][0], REST[k][1], REST[k][2]];
const CHA: Record<string, string> = {
  spine: 'hips', chest: 'spine', upperChest: 'chest', neck: 'upperChest', head: 'neck', armL: 'upperChest', foreL: 'armL', handL: 'foreL', upLegL: 'hips', legL: 'upLegL', footL: 'legL',
  armR: 'upperChest', foreR: 'armR', handR: 'foreR', upLegR: 'hips', legR: 'upLegR', footR: 'legR',
};
const HIP_Y = ((REST.upLegL[1] + REST.upLegR[1]) / 2) * K;
const A_POSE = 0.6655; // góc chữ A đo từ model nam (mixamoRig)

/** Vị trí khớp (khung nhân vật, mặt ngồi y = 0) — như `mixamoRig.apply`: góc khớp con trong khung khớp cha đã xoay. */
function viTri(pose: Pose, R: Record<string, THREE.Quaternion> = {}): Record<string, THREE.Vector3> {
  const P: Record<string, THREE.Vector3> = {};
  const rest = (k: string): THREE.Vector3 => new THREE.Vector3(...REST[k]).multiplyScalar(K);
  const q = (k: string): THREE.Quaternion => {
    const [x, y, z] = pose.j[k as Joint];
    return new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'XYZ'));
  };
  P.hips = rest('hips').setY(rest('hips').y + pose.lift);
  R.hips = q('hips');
  const order = ['spine', 'chest', 'upperChest', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'upLegL', 'legL', 'footL', 'upLegR', 'legR', 'footR'];
  for (const k of order) {
    const c = CHA[k];
    P[k] = rest(k).sub(rest(c)).applyQuaternion(R[c]).add(P[c]);
    R[k] = R[c].clone().multiply(q(k));
  }
  return P;
}

/** Góc nghiêng thân (độ, dương = cúi về trước): vector hông → cổ so với phương thẳng đứng. */
function gocThan(P: Record<string, THREE.Vector3>): number {
  const v = P.neck.clone().sub(P.hips);
  return (Math.atan2(v.z, v.y) * 180) / Math.PI;
}

/** Góc cúi đầu (độ, dương = cúi): hướng nhìn (+z của xương đầu) so với phương ngang. */
function gocDau(pose: Pose): number {
  const R: Record<string, THREE.Quaternion> = {};
  viTri(pose, R);
  const f = new THREE.Vector3(0, 0, 1).applyQuaternion(R.head);
  return (Math.asin(-f.y) * 180) / Math.PI;
}

/** Dáng ngồi của người chơi sau 2 s ngồi (mọi chỗ ngồi — V-357): chân `KHOANH_CHAN`, hạ thân như `mixamoCharacter` */
function ngoi(): Pose {
  const d = new DongTac({ ...TINH['hoat-bat'], haTay: A_POSE - 0.06 }, 1);
  d.chanNgoi = KHOANH_CHAN;
  for (let i = 0; i < 120; i++) d.update(1 / 60, { mps: 0, sit: 1, sitDrop: sitDropFor(HIP_Y, true), tuDi: true });
  return d.pose;
}

describe('R-DIEU-7 / R-VA-4 / R-NGOI-1: mọi chỗ ngồi của người chơi — ngồi khoanh chân (xếp bằng, V-357)', () => {
  it('NPC (không đặt chân riêng) vẫn xếp bằng `NGOI` chung', () => {
    const d = new DongTac(TINH['hoat-bat'], 1);
    for (let i = 0; i < 120; i++) d.update(1 / 60, { mps: 0, sit: 1 });
    expect(d.pose.j.legL[0]).toBeCloseTo(NGOI.goi, 6);
    expect(d.pose.j.upLegL[2]).toBeCloseTo(NGOI.dang, 6);
  });

  it('mông chạm mặt ngồi; gối ra hai bên – trước, sát mặt ngồi mà không lún', () => {
    const P = viTri(ngoi());
    expect((P.upLegL.y + P.upLegR.y) / 2).toBeCloseTo(0.07, 2); // háng 0,07 m trên mặt ngồi (`SIT_SEAT_PLAYER`)
    for (const s of ['L', 'R']) {
      const goi = P['leg' + s];
      expect(goi.y, 'gối ' + s).toBeGreaterThan(0.02);
      expect(goi.y, 'gối ' + s).toBeLessThan(0.08);
      expect(Math.abs(goi.x), 'gối ra ngoài háng ' + s).toBeGreaterThan(Math.abs(P['upLeg' + s].x) + 0.03);
      expect(goi.z, 'gối ra trước ' + s).toBeGreaterThan(0.12);
    }
  });

  it('hai cẳng chân bắt chéo trước bụng: cổ chân vượt đường giữa, trái trên phải, cả hai trước háng, trên mặt ngồi', () => {
    const P = viTri(ngoi());
    expect(P.footL.x).toBeLessThan(0.01); // cổ chân trái sang phía phải (x âm) — chéo
    expect(P.footR.x).toBeGreaterThan(-0.01);
    expect(P.footL.y).toBeGreaterThan(P.footR.y); // trái gác trên
    for (const s of ['L', 'R']) {
      expect(P['foot' + s].y, 'cổ chân ' + s).toBeGreaterThan(0.03);
      expect(P['foot' + s].z, 'trước háng ' + s).toBeGreaterThan(P['upLeg' + s].z + 0.1);
    }
  });

  it('tay đặt trong lòng: cổ tay thấp hơn vai, khuỷu không giơ, hai bàn tay khép trước bụng, trên mặt ngồi', () => {
    const P = viTri(ngoi());
    for (const s of ['L', 'R']) {
      expect(P['hand' + s].y, 'cổ tay ' + s).toBeLessThan(P['arm' + s].y - 0.1);
      expect(P['fore' + s].y, 'khuỷu ' + s).toBeLessThan(P['arm' + s].y);
      expect(P['hand' + s].z, 'trước bụng ' + s).toBeGreaterThan(0.12);
      expect(Math.abs(P['hand' + s].x), 'khép vào ' + s).toBeLessThan(Math.abs(P['arm' + s].x) - 0.08);
      expect(P['hand' + s].y, 'trên mặt ngồi ' + s).toBeGreaterThan(0.15);
    }
  });

  it('V-358: lưng người chơi gần thẳng (hông → cổ nghiêng trước ≤ 8°), đầu nhìn thẳng (cúi ≤ 6°); NPC giữ lưng tròn `NGOI`', () => {
    const p = ngoi();
    const than = gocThan(viTri(p));
    expect(than).toBeLessThan(8);
    expect(than).toBeGreaterThan(-6); // không ngả hẳn ra sau
    expect(Math.abs(gocDau(p))).toBeLessThan(6);
    const npc = new DongTac(TINH['hoat-bat'], 1);
    for (let i = 0; i < 120; i++) npc.update(1 / 60, { mps: 0, sit: 1 });
    expect(npc.pose.j.spine[0]).toBeCloseTo(NGOI.cui, 1);
    expect(npc.pose.j.head[0]).toBeCloseTo(NGOI.dau, 1);
    expect(npc.pose.j.hips[0]).toBeCloseTo(0, 6);
  });
});
