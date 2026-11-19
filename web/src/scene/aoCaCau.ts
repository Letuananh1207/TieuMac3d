/**
 * Đồ câu ở ao cá (R-NONG-3 — chỉ hình, V-117): cần tre có đốt cầm từ tay người đứng đầu bến, dây câu võng mềm từ đầu cần
 * xuống phao, phao đỏ trắng nhấp nhẹ / chìm. Gợn tròn quanh phao vẽ trong shader nước (`aoCaNuoc.ts`) qua `ripple` — không
 * thêm hình. `off` ẩn hết · `float` nhấp nhẹ, gợn nhỏ · `bite` chìm, gợn to.
 */
import * as THREE from 'three';
import { markDynamic } from './merge';
import { joinParts, part, vertexLambert } from './nongVat';

const SPHERE = new THREE.SphereGeometry(1, 12, 8);
const HALF_TOP = new THREE.SphereGeometry(1, 12, 5, 0, Math.PI * 2, 0, Math.PI / 2);
const HALF_BOTTOM = new THREE.SphereGeometry(1, 12, 5, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 6);
const LINE_SEG = 14;

/** Cần tre dọc trục y (gốc y = 0 → ngọn y = len), thon dần, đốt tối mỗi ~0,35 m. */
function rodGeometry(len: number): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [new THREE.CylinderGeometry(0.011, 0.024, len, 6).translate(0, len / 2, 0)];
  const out = [part(parts[0], '#d9bc6a', [0, 0, 0])];
  parts[0].dispose();
  for (let y = 0.3; y < len - 0.1; y += 0.36) {
    const r = 0.024 - (0.013 * y) / len + 0.004;
    out.push(part(CYL, '#9a7a3a', [0, y, 0], [r, 0.025, r]));
  }
  return joinParts(out);
}

export class Bobber {
  private readonly float: THREE.Mesh;
  private readonly line: THREE.Line;
  private readonly rod: THREE.Mesh;
  private state: 'off' | 'float' | 'bite' = 'off';
  private t = 0;
  private readonly tip = new THREE.Vector3();
  private readonly p = new THREE.Vector3();

  /** [ripple] = ô uniform gợn của nước (x, z, mạnh, tốc độ lan) — phao ghi vào mỗi khung. */
  constructor(
    scene: THREE.Scene,
    private readonly at: THREE.Vector3,
    stand: THREE.Vector3,
    private readonly ripple: THREE.Vector4,
  ) {
    this.float = new THREE.Mesh(
      joinParts([
        part(HALF_TOP, '#d8443a', [0, 0, 0], [0.11, 0.1, 0.11]),
        part(HALF_BOTTOM, '#f6f2ea', [0, 0, 0], [0.11, 0.08, 0.11]),
        part(SPHERE, '#f6f2ea', [0, 0.1, 0], [0.035, 0.022, 0.035]),
        part(CYL, '#d8443a', [0, 0.17, 0], [0.013, 0.13, 0.013]),
      ]),
      vertexLambert(),
    );
    // cần tre từ tay người đứng ở [stand] chĩa ra phía phao, ngọn cao ≈ 2 m
    const dir = new THREE.Vector3().subVectors(at, stand).setY(0).normalize();
    const side = new THREE.Vector3(-dir.z, 0, dir.x);
    const hand = stand.clone().addScaledVector(dir, 0.3).addScaledVector(side, 0.18).setY(stand.y + 0.85);
    this.tip.copy(hand).addScaledVector(dir, 1.9).setY(stand.y + 2.0);
    const len = hand.distanceTo(this.tip);
    this.rod = new THREE.Mesh(rodGeometry(len), vertexLambert());
    this.rod.position.copy(hand);
    this.rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), this.tip.clone().sub(hand).normalize());
    const pts = new Float32Array((LINE_SEG + 1) * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pts, 3));
    this.line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: '#efe6cf' }));
    this.line.frustumCulled = false; // điểm dây đổi mỗi khung
    for (const o of [this.float, this.line, this.rod]) {
      o.visible = false;
      markDynamic(o);
      scene.add(o);
    }
  }

  set(state: 'off' | 'float' | 'bite'): void {
    if (state === this.state) return;
    this.state = state;
    this.t = 0;
    this.float.visible = this.line.visible = this.rod.visible = state !== 'off';
    if (state === 'off') this.ripple.z = 0;
  }

  /** Phao đang thả (cá kéo về gần). */
  get active(): boolean {
    return this.state !== 'off';
  }

  update(dt: number): void {
    if (this.state === 'off') return;
    this.t += dt;
    const bite = this.state === 'bite';
    const sink = bite ? Math.min(1, this.t * 6) * 0.12 : 0;
    const y = this.at.y + Math.sin(this.t * (bite ? 14 : 2.6)) * (bite ? 0.03 : 0.012) - sink;
    this.float.position.set(this.at.x, y, this.at.z);
    this.float.rotation.z = Math.sin(this.t * 1.7) * 0.08;
    this.ripple.set(this.at.x, this.at.z, bite ? 1 : 0.7, bite ? 9 : 3);
    // dây võng: nối thẳng đầu cần → đỉnh phao, trừ võng parabol (sâu ≈ 7 % độ dài), chạm phao gần thẳng đứng
    const pos = this.line.geometry.getAttribute('position') as THREE.BufferAttribute;
    const end = this.p.set(this.at.x, y + 0.2, this.at.z);
    const sag = this.tip.distanceTo(end) * (bite ? 0.03 : 0.07);
    for (let i = 0; i <= LINE_SEG; i++) {
      const u = i / LINE_SEG;
      const x = this.tip.x + (end.x - this.tip.x) * Math.sin((u * Math.PI) / 2);
      const z = this.tip.z + (end.z - this.tip.z) * Math.sin((u * Math.PI) / 2);
      pos.setXYZ(i, x, this.tip.y + (end.y - this.tip.y) * u - sag * 4 * u * (1 - u), z);
    }
    pos.needsUpdate = true;
  }
}
