/**
 * Mũi tên chỉ đường nằm trên mặt đất (V-295, R-NHIEM-9): chữ V ngọc viền trắng (cùng hình `chuV` của HUD) trải trên mặt nền
 * trước chân nhân vật ~1,2 m về phía đích (cỡ 0,5 m — người dùng chọn 2026-12-03, V-301), lấy độ cao + pháp tuyến mặt nền (`Ground` của va chạm — tầng 2, bậc đá) nên bám dốc.
 * Một mặt phẳng + texture canvas: `MeshBasicMaterial` trong suốt, `depthWrite:false`, polygonOffset — 1 draw call, không bóng.
 * Nhịp sáng + nhích về phía đích trong vòng lặp; `prefers-reduced-motion` → đứng yên.
 */
import * as THREE from 'three';

/** Độ cao mặt nền (va chạm): `fromY` = chân đang ở độ cao nào (nhà nhiều tầng). */
export type MatNen = (x: number, z: number, fromY?: number) => number;

/** ≤ chừng này (m, ngang) tới đích → tắt mũi tên (R-NHIEM-9). */
export const MUI_TEN_GAN_TAT = 5;
/** Cách chân (m) về phía đích. */
export const MUI_TEN_CACH = 1.2;
/** Nâng khỏi mặt nền (m) chống z-fighting — trên cả đường lát (cao ~4 cm hơn mặt va chạm, V-301). */
export const MUI_TEN_NANG = 0.06;
/** Nửa khoảng lấy mẫu dốc (m). */
const MAU = 0.3;
/** Dốc nghiêng tối đa (độ) — mép tường / bậc cao hơn thế → coi như phẳng. */
const DOC_MAX = 40;
/** Cạnh mũi tên (m). */
const CO = 0.5;

export interface DatMuiTen {
  x: number;
  y: number;
  z: number;
  /** hướng ngang về đích (đơn vị, y = 0) */
  hx: number;
  hz: number;
  /** pháp tuyến mặt nền (đơn vị) */
  n: [number, number, number];
}

/** Chỗ + hướng + pháp tuyến của mũi tên; `null` = không vẽ (không đích / ≤ 5 m). Thuần. */
export function datMuiTen(chan: { x: number; y: number; z: number }, dich: { x: number; z: number } | null, nen: MatNen, cach = MUI_TEN_CACH): DatMuiTen | null {
  if (!dich) return null;
  const dx = dich.x - chan.x;
  const dz = dich.z - chan.z;
  const xa = Math.hypot(dx, dz);
  if (xa <= MUI_TEN_GAN_TAT) return null;
  const hx = dx / xa;
  const hz = dz / xa;
  const x = chan.x + hx * cach;
  const z = chan.z + hz * cach;
  // dọc hướng đi: 9 mẫu trên chiều dài mũi tên
  const doc = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map((k) => ({ s: k * MAU, y: nen(x + hx * k * MAU, z + hz * k * MAU, chan.y) }));
  const y0 = doc[4].y;
  const yt = doc[8].y;
  const ys = doc[0].y;
  const yp = nen(x - hz * MAU, z + hx * MAU, chan.y);
  const yq = nen(x + hz * MAU, z - hx * MAU, chan.y);
  // dốc theo hướng đi (gd) và ngang (gn) — vi phân trung tâm
  const gd = (yt - ys) / (2 * MAU);
  const gn = (yp - yq) / (2 * MAU);
  const tanMax = Math.tan((DOC_MAX * Math.PI) / 180);
  const phang = Math.hypot(gd, gn) > tanMax;
  // pháp tuyến = (−∂y/∂x, 1, −∂y/∂z); ∂/∂x = gd·hx + gn·(−hz), ∂/∂z = gd·hz + gn·hx
  const ax = phang ? 0 : gd * hx - gn * hz;
  const az = phang ? 0 : gd * hz + gn * hx;
  const l = Math.hypot(ax, 1, az);
  // bậc thang: mặt nghiêng qua tâm có thể cắt mép bậc → nâng mặt phẳng lên trên mọi mẫu dọc hướng đi (V không chìm dưới bậc)
  // + bậc địa hình: va chạm là dốc trơn nhưng hình là bậc → mũi bậc nhô trên dốc tới nửa chiều cao bậc; nâng theo độ dốc
  const nangBac = phang ? 0 : Math.min(0.15, 0.3 * Math.abs(gd));
  const y = (phang ? y0 : Math.max(...doc.map((m) => m.y - gd * m.s))) + MUI_TEN_NANG + nangBac;
  return { x, y, z, hx, hz, n: [-ax / l, 1 / l, -az / l] };
}

/** Vẽ chữ V (cùng đường SVG `chuV`, hộp 26) lên canvas: ngọc #3E8C6A, viền trắng, bóng mờ dưới. */
function veV(): HTMLCanvasElement {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d');
  if (!g) return c;
  const k = s / 26;
  g.scale(k, k);
  g.translate(0.3, 0); // canh giữa (đường SVG lệch trái)
  g.beginPath();
  g.moveTo(4, 3);
  g.lineTo(22, 13);
  g.lineTo(4, 23);
  g.lineTo(9, 13);
  g.closePath();
  g.lineJoin = 'round';
  g.shadowColor = 'rgba(20,40,32,.55)';
  g.shadowBlur = 3 * k * 0.5;
  g.lineWidth = 2.2;
  g.strokeStyle = '#fff';
  g.stroke();
  g.shadowColor = 'transparent';
  g.fillStyle = '#3E8C6A';
  g.fill();
  return c;
}

export class MuiTenDat {
  private readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private readonly t = new THREE.Vector3();
  private readonly nv = new THREE.Vector3();
  private readonly b = new THREE.Vector3();
  private readonly m = new THREE.Matrix4();
  private readonly dungYen: boolean;

  constructor(scene: THREE.Scene, private readonly nen: MatNen) {
    const geo = new THREE.PlaneGeometry(CO, CO);
    geo.rotateX(-Math.PI / 2); // nằm trên XZ, mũi V chỉ +x
    const tex = new THREE.CanvasTexture(veV());
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      toneMapped: false,
    });
    this.mesh = new THREE.Mesh(geo, mat);
    this.mesh.name = 'muiTenDat';
    this.mesh.matrixAutoUpdate = false;
    this.mesh.renderOrder = 2;
    this.mesh.visible = false;
    scene.add(this.mesh);
    this.dungYen = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /** Mỗi khung: [dich] = đích theo dõi trong cảnh này (null = không theo dõi), [hien] = cùng bản đồ nhỏ. */
  update(chan: THREE.Vector3, dich: { x: number; z: number } | null, hien: boolean): void {
    const now = performance.now();
    const pha = this.dungYen ? 0.5 : 0.5 - 0.5 * Math.cos((now / 1400) * Math.PI * 2); // 0..1, chu kỳ 1,4 s
    const d = hien ? datMuiTen(chan, dich, this.nen, MUI_TEN_CACH + pha * 0.1) : null;
    this.mesh.visible = d !== null;
    if (!d) return;
    this.mesh.material.opacity = 0.75 + 0.25 * pha;
    this.nv.set(d.n[0], d.n[1], d.n[2]);
    // hướng tiếp tuyến = hướng ngang chiếu lên mặt nghiêng
    this.t.set(d.hx, 0, d.hz);
    this.t.addScaledVector(this.nv, -this.t.dot(this.nv)).normalize();
    this.b.crossVectors(this.t, this.nv);
    this.m.makeBasis(this.t, this.nv, this.b).setPosition(d.x, d.y, d.z);
    this.mesh.matrix.copy(this.m);
    this.mesh.matrixWorldNeedsUpdate = true;
  }
}
