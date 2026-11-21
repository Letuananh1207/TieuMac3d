/**
 * Trái tim bay khi vuốt ve con vật (V-196 — R-NONG-19): tối đa [MAX] tim, một InstancedMesh (+1 draw call), mỗi tim bay lên lắc nhẹ,
 * to dần rồi nhỏ lại và mất sau [LIFE] giây; vui lần đầu trong giờ → 3 tim to, vuốt lại → 1 tim nhỏ.
 */
import * as THREE from 'three';
import { markDynamic } from './merge';
import { vertexLambert } from './nongVat';
import { heartGeometry } from './thuHinh';

const MAX = 9;
const LIFE = 1.6;

interface Heart {
  x: number;
  y: number;
  z: number;
  t: number;
  size: number;
  sway: number;
}

export class TimBay {
  private readonly mesh: THREE.InstancedMesh;
  private readonly hearts: Heart[] = [];
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly p = new THREE.Vector3();
  private readonly s = new THREE.Vector3();
  private readonly up = new THREE.Vector3(0, 1, 0);
  private yaw = 0;

  constructor(scene: THREE.Scene) {
    this.mesh = new THREE.InstancedMesh(heartGeometry(), vertexLambert(), MAX);
    this.mesh.count = 0;
    this.mesh.frustumCulled = false;
    markDynamic(this.mesh);
    scene.add(this.mesh);
  }

  /** Tim bay từ (x, y, z); [big] = vui lần đầu trong giờ. */
  burst(x: number, y: number, z: number, big: boolean): void {
    const n = big ? 3 : 1;
    for (let i = 0; i < n; i++) {
      if (this.hearts.length >= MAX) this.hearts.shift();
      this.hearts.push({ x: x + (i - (n - 1) / 2) * 0.16, y, z, t: -i * 0.18, size: big ? 1.3 : 0.85, sway: i * 1.7 });
    }
  }

  /** [eye] = camera (tim quay mặt về camera). */
  update(dt: number, eye?: { x: number; z: number }): void {
    if (!this.hearts.length && this.mesh.count === 0) return;
    for (const h of this.hearts) h.t += dt;
    while (this.hearts.length && this.hearts[0].t >= LIFE) this.hearts.shift();
    let n = 0;
    for (const h of this.hearts) {
      if (h.t < 0) continue;
      const u = h.t / LIFE;
      const k = h.size * Math.sin(Math.min(1, u * 1.25) * Math.PI) ** 0.6;
      if (eye) this.yaw = Math.atan2(eye.x - h.x, eye.z - h.z);
      this.q.setFromAxisAngle(this.up, this.yaw);
      this.m.compose(this.p.set(h.x + Math.sin(h.t * 5 + h.sway) * 0.06, h.y + u * 0.7, h.z), this.q, this.s.setScalar(Math.max(0.001, k)));
      this.mesh.setMatrixAt(n++, this.m);
    }
    this.mesh.count = n;
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
