import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { QUY_NGOI } from './dangNgoi';
import { DongTac, NGOI, TINH, type Joint, type Pose } from './dongTac';

/** Khớp ở tư thế gốc của `nhan-vat.glb` (khung model đã co giãn ×2,125 — chân y = 0, mặt trước +z), bên trái; phải đối xứng. */
const K = 2.125;
const REST: Record<string, [number, number, number]> = {
  hips: [0, 0.304, 0.006], spine: [0, 0.316, 0.013], chest: [0, 0.4, 0.015], upperChest: [0, 0.48, 0.017],
  armL: [0.121, 0.522, -0.006], foreL: [0.159, 0.469, -0.01], handL: [0.243, 0.376, -0.003],
  upLegL: [0.071, 0.247, 0.01], legL: [0.067, 0.147, 0.006], footL: [0.067, 0.048, -0.006],
};
for (const k of Object.keys(REST)) if (k.endsWith('L')) REST[k.slice(0, -1) + 'R'] = [-REST[k][0], REST[k][1], REST[k][2]];
const CHA: Record<string, string> = {
  spine: 'hips', chest: 'spine', upperChest: 'chest', armL: 'upperChest', foreL: 'armL', handL: 'foreL', upLegL: 'hips', legL: 'upLegL', footL: 'legL',
  armR: 'upperChest', foreR: 'armR', handR: 'foreR', upLegR: 'hips', legR: 'upLegR', footR: 'legR',
};
const HIP_Y = ((REST.upLegL[1] + REST.upLegR[1]) / 2) * K;
const A_POSE = 0.6655; // góc chữ A đo từ model nam (mixamoRig)

/** Vị trí khớp (khung nhân vật, mặt ngồi y = 0) — như `mixamoRig.apply`: góc khớp con trong khung khớp cha đã xoay. */
function viTri(pose: Pose): Record<string, THREE.Vector3> {
  const P: Record<string, THREE.Vector3> = {};
  const R: Record<string, THREE.Quaternion> = {};
  const rest = (k: string): THREE.Vector3 => new THREE.Vector3(...REST[k]).multiplyScalar(K);
  const q = (k: string): THREE.Quaternion => {
    const [x, y, z] = pose.j[k as Joint];
    return new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, 'XYZ'));
  };
  P.hips = rest('hips').setY(rest('hips').y + pose.lift);
  R.hips = q('hips');
  const order = ['spine', 'chest', 'upperChest', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'upLegL', 'legL', 'footL', 'upLegR', 'legR', 'footR'];
  for (const k of order) {
    const c = CHA[k];
    P[k] = rest(k).sub(rest(c)).applyQuaternion(R[c]).add(P[c]);
    R[k] = R[c].clone().multiply(q(k));
  }
  return P;
}

function ngoiQuy(): Pose {
  const d = new DongTac({ ...TINH['hoat-bat'], haTay: A_POSE - 0.06 }, 1);
  d.dangNgoi = QUY_NGOI;
  for (let i = 0; i < 120; i++) d.update(1 / 60, { mps: 0, sit: 1, sitDrop: HIP_Y - QUY_NGOI.ghe, tuDi: true });
  return d.pose;
}

describe('R-DIEU-7 / R-VA-4: Tĩnh toạ / bồ đoàn — quỳ ngồi trên gót (V-294)', () => {
  it('không đặt dáng quỳ (ghế, đôn, bàn chơi) → vẫn xếp bằng `NGOI`', () => {
    const d = new DongTac(TINH['hoat-bat'], 1);
    for (let i = 0; i < 120; i++) d.update(1 / 60, { mps: 0, sit: 1 });
    expect(d.pose.j.legL[0]).toBeCloseTo(NGOI.goi, 6);
    expect(d.pose.j.upLegL[2]).toBeCloseTo(NGOI.dang, 6);
  });

  it('hông chạm gót đúng độ cao, gối / cổ chân không xuyên đệm, gối ra trước, cổ chân dưới mông', () => {
    const P = viTri(ngoiQuy());
    const hongY = (P.upLegL.y + P.upLegR.y) / 2;
    expect(hongY).toBeCloseTo(QUY_NGOI.ghe, 1);
    for (const k of ['legL', 'legR', 'footL', 'footR']) expect(P[k].y, k).toBeGreaterThan(0.03);
    expect(P.legL.z).toBeGreaterThan(0.1); // gối chụm phía trước
    expect(P.footL.z).toBeLessThan(0.05); // gót dưới mông
  });

  it('hai tay chồng trong lòng: cổ tay thấp hơn vai, khuỷu không giơ, hai bàn tay gần nhau trước bụng', () => {
    const P = viTri(ngoiQuy());
    for (const s of ['L', 'R']) {
      expect(P['hand' + s].y, 'cổ tay ' + s).toBeLessThan(P['arm' + s].y - 0.1);
      expect(P['fore' + s].y, 'khuỷu ' + s).toBeLessThan(P['arm' + s].y);
      expect(P['hand' + s].z, 'trước bụng ' + s).toBeGreaterThan(0.05);
    }
    expect(P.handL.distanceTo(P.handR)).toBeLessThan(0.2);
  });
});
