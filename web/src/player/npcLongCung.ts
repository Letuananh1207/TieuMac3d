/**
 * NPC chủ trò Long Cung ở Cung Ngọc (V-264, concept `design/concept/chu-tro-cung-ngoc/`) — **thế bằng khối hình con vật** khi
 * chưa có model `design/models/<mã>.glb` hoặc nạp model lỗi (có file thì `npc.ts` dùng model Tripo đứng tĩnh — V-264b,
 * `NPC_MODEL_TINH`; đồ cầm tay dưới đây chỉ còn ở bản khối dự phòng). Hoạt hình cường điệu
 * ≈ 4–5 đầu, bo tròn, không gai / răng; cao ≈ 1,1 đệ tử (tôm nhỏ hơn qua `scale` của đặc tả). Không chữ trên vật (R-HUD-4).
 * - `quy-thua-tuong`: rùa ngồi đệm, mai rêu, áo quan lam viền vàng, râu + mày trắng, mũ ô sa hai cánh, cần câu tre + phao đỏ.
 * - `cua-tuong`: cua đỏ ưỡn ngực, mũ trụ vàng chùm lông đỏ, áo choàng đỏ, càng phải giơ cờ lệnh cam, càng trái chống hông.
 * - `tom-binh`: tôm hồng đào, râu dài, mũ + giáp ngực lam có sao biển; thể (`the`): `oc` áp ốc loa + nâng ngọc · `vot` vợt
 *   lưới · `chao` giơ tay chào.
 * - `long-nu`: thiếu nữ, mũ ngọc vàng, sừng rồng ngọc vàng, cung phục xanh ngọc viền ngà, đuôi rồng ngọc, nâng minh châu.
 * Mọi khối Lambert → `createBlockNpc` gộp thành 1 khối màu theo đỉnh (+ đĩa bóng) — 2 draw call mỗi NPC.
 */
import * as THREE from 'three';
import { lambert } from '../scene/materials';
import { GROUND_SHADOW } from './character';

type P3 = [number, number, number];

const UP = new THREE.Vector3(0, 1, 0);

/** Khối màu [color] đặt tại [p], xoay Euler [r], co giãn [s]. */
function k(g: THREE.Object3D, geo: THREE.BufferGeometry, color: string, p: P3, r: P3 = [0, 0, 0], s: P3 = [1, 1, 1]): THREE.Mesh {
  const m = new THREE.Mesh(geo, lambert(color));
  m.position.set(...p);
  m.rotation.set(...r);
  m.scale.set(...s);
  g.add(m);
  return m;
}

/** Ống tròn bán kính [r] nối hai điểm (tay, cần câu, râu, cán cờ). */
function ong(g: THREE.Object3D, a: P3, b: P3, r: number, color: string): THREE.Mesh {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const d = vb.clone().sub(va);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 7), lambert(color));
  m.position.copy(va).add(vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(UP, d.normalize());
  g.add(m);
  return m;
}

const cau = (r: number, w = 12, h = 9): THREE.SphereGeometry => new THREE.SphereGeometry(r, w, h);
const nuaCau = (r: number): THREE.SphereGeometry => new THREE.SphereGeometry(r, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2);
const tru = (r0: number, r1: number, h: number, n = 12): THREE.CylinderGeometry => new THREE.CylinderGeometry(r0, r1, h, n);
const non = (r: number, h: number, n = 8): THREE.ConeGeometry => new THREE.ConeGeometry(r, h, n);

/** Hai mắt tròn to (lòng trắng + con ngươi + đốm sáng) nhìn +z — tâm giữa hai mắt [c], cách nhau [dx]. */
function mat(g: THREE.Object3D, c: P3, dx: number, r: number): void {
  for (const sx of [-1, 1]) {
    k(g, cau(r, 10, 8), '#ffffff', [c[0] + sx * dx, c[1], c[2]], [0, 0, 0], [1, 1, 0.6]);
    k(g, cau(r * 0.55, 8, 6), '#1a120c', [c[0] + sx * dx, c[1] - r * 0.05, c[2] + r * 0.45], [0, 0, 0], [1, 1.1, 0.5]);
  }
}

/** Miệng cười: nửa vòng xuyến sẫm. */
function mieng(g: THREE.Object3D, c: P3, r: number, color = '#5a2a22'): void {
  k(g, new THREE.TorusGeometry(r, r * 0.28, 4, 10, Math.PI), color, c, [0, 0, Math.PI]);
}

/* ---------- Quy Thừa Tướng ---------- */

function quyThuaTuong(g: THREE.Group): void {
  const da = '#86c06e';
  const ao = '#3f6fb5';
  const vien = '#e8d6a8';
  const vang = '#d4a64a';
  const trang = '#f4f1ea';
  const y0 = 0.22; // ngồi trên đệm (đệm thuộc cụm Bến Câu)
  // chân xếp bằng + vạt áo
  for (const sx of [-1, 1]) k(g, cau(0.26), ao, [sx * 0.24, y0 + 0.16, 0.18], [0, 0, 0], [1.35, 0.6, 1]);
  k(g, tru(0.5, 0.62, 0.42), ao, [0, y0 + 0.24, 0]);
  k(g, tru(0.63, 0.63, 0.06), vien, [0, y0 + 0.05, 0]);
  // thân béo tròn + đai vàng + ngực viền be
  k(g, cau(0.52), ao, [0, y0 + 0.78, 0], [0, 0, 0], [1, 1.02, 0.92]);
  k(g, tru(0.5, 0.5, 0.1), vang, [0, y0 + 0.56, 0]);
  k(g, new THREE.BoxGeometry(0.26, 0.5, 0.08), vien, [0, y0 + 0.86, 0.43]);
  // mai rùa sau lưng (vòm quay ra sau) + viền mai
  k(g, nuaCau(0.62), '#4f7a3a', [0, y0 + 0.85, -0.3], [-Math.PI / 2, 0, 0], [1, 1, 0.62]);
  k(g, new THREE.TorusGeometry(0.6, 0.06, 5, 16), '#8a6a3a', [0, y0 + 0.85, -0.3]);
  // đầu + mõm, mắt cười híp, mày + râu trắng
  const hy = y0 + 1.45;
  k(g, cau(0.4), da, [0, hy, 0.06]);
  k(g, cau(0.2), '#9ccf86', [0, hy - 0.12, 0.36], [0, 0, 0], [1.2, 0.8, 0.8]);
  for (const sx of [-1, 1]) {
    k(g, new THREE.TorusGeometry(0.07, 0.022, 4, 8, Math.PI), '#1a120c', [sx * 0.15, hy + 0.06, 0.39], [0, 0, 0]);
    k(g, new THREE.BoxGeometry(0.2, 0.05, 0.06), trang, [sx * 0.2, hy + 0.18, 0.34], [0, 0, sx * -0.35]);
    ong(g, [sx * 0.1, hy - 0.12, 0.44], [sx * 0.32, hy - 0.22, 0.4], 0.035, trang); // ria
  }
  mieng(g, [0, hy - 0.2, 0.43], 0.07);
  k(g, non(0.17, 0.5), trang, [0, hy - 0.42, 0.4], [Math.PI - 0.3, 0, 0]); // râu dài vừa, không quá ngực
  // mũ ô sa: chóp tròn chàm + hai cánh ngang
  k(g, tru(0.3, 0.34, 0.26), '#1f2a44', [0, hy + 0.36, -0.02]);
  k(g, cau(0.22), '#1f2a44', [0, hy + 0.5, -0.12], [0, 0, 0], [1, 0.8, 0.8]);
  for (const sx of [-1, 1]) k(g, new THREE.BoxGeometry(0.42, 0.06, 0.12), '#1f2a44', [sx * 0.52, hy + 0.42, -0.14]);
  k(g, cau(0.05), '#4fb59a', [0, hy + 0.36, 0.31]);
  // tay áo ôm cần câu trước mặt; cần câu tre + dây + phao đỏ trên cát
  const tayP: P3 = [0.16, y0 + 0.74, 0.5];
  const tayT: P3 = [-0.12, y0 + 0.66, 0.5];
  ong(g, [0.44, y0 + 1.02, 0.05], tayP, 0.13, ao);
  ong(g, [-0.44, y0 + 1.02, 0.05], tayT, 0.13, ao);
  k(g, cau(0.1), da, tayP);
  k(g, cau(0.1), da, tayT);
  const ngon: P3 = [-0.25, y0 + 1.75, 1.55];
  ong(g, [0.22, y0 + 0.62, 0.42], ngon, 0.03, '#c9a25e');
  ong(g, ngon, [-0.25, 0.14, 1.55], 0.008, '#e8e2d6');
  k(g, cau(0.13), '#e0453a', [-0.25, 0.12, 1.55]);
}

/* ---------- Cua Tướng ---------- */

function cuaTuong(g: THREE.Group): void {
  const do_ = '#e0503c';
  const vang = '#d4a64a';
  // sáu chân ngắn bo tròn
  for (const sx of [-1, 1])
    for (const [i, dz] of [-0.25, 0, 0.25].entries()) {
      ong(g, [sx * 0.5, 0.62, dz], [sx * (0.85 + i * 0.03), 0.05, dz * 1.4], 0.07, do_);
      k(g, cau(0.08), do_, [sx * (0.85 + i * 0.03), 0.05, dz * 1.4]);
    }
  // áo choàng đỏ sau lưng
  k(g, new THREE.BoxGeometry(1.35, 1.15, 0.07), '#b8322a', [0, 0.95, -0.5], [0.18, 0, 0]);
  // mai tròn ưỡn ngực + yếm kem + vai giáp vàng
  k(g, cau(0.62), do_, [0, 0.95, 0], [0, 0, 0], [1.25, 0.95, 0.95]);
  k(g, cau(0.44), '#f6d2b0', [0, 0.85, 0.36], [0, 0, 0], [1, 0.9, 0.5]);
  for (const sx of [-1, 1]) k(g, cau(0.22), vang, [sx * 0.62, 1.3, 0], [0, 0, 0], [1, 0.6, 1]);
  // mũ trụ vàng + chùm lông đỏ
  k(g, nuaCau(0.42), vang, [0, 1.42, -0.05]);
  k(g, tru(0.44, 0.44, 0.07), vang, [0, 1.44, -0.05]);
  k(g, non(0.12, 0.55), '#d9443a', [0, 1.95, -0.2], [-0.6, 0, 0]);
  // mắt thò trên cuống, mày oai, miệng cười
  for (const sx of [-1, 1]) {
    ong(g, [sx * 0.2, 1.3, 0.42], [sx * 0.24, 1.55, 0.5], 0.05, do_);
    k(g, new THREE.BoxGeometry(0.2, 0.05, 0.05), '#3a1a14', [sx * 0.25, 1.75, 0.55], [0, 0, sx * 0.4]);
  }
  mat(g, [0, 1.6, 0.53], 0.24, 0.13);
  mieng(g, [0, 1.08, 0.58], 0.12);
  // càng phải giơ cờ lệnh cam; càng trái chống hông
  ong(g, [0.7, 1.05, 0.05], [0.98, 1.5, 0.15], 0.1, do_);
  k(g, cau(0.28), do_, [1.02, 1.68, 0.18], [0, 0, 0.3], [0.9, 1.1, 0.7]);
  k(g, cau(0.14), do_, [1.18, 1.92, 0.2], [0, 0, -0.4], [0.7, 1.2, 0.6]);
  ong(g, [1.0, 1.1, 0.24], [1.0, 2.7, 0.24], 0.035, '#7a5232');
  k(g, new THREE.CircleGeometry(0.36, 3), '#f28a2e', [0.72, 2.5, 0.24], [0, 0, Math.PI]).material = lambert('#f28a2e', { side: THREE.DoubleSide });
  ong(g, [-0.7, 1.05, 0.05], [-0.95, 0.85, 0.22], 0.1, do_);
  k(g, cau(0.26), do_, [-0.88, 0.85, 0.32], [0, 0, -0.4], [0.9, 1, 0.7]);
}

/* ---------- Tôm Binh ---------- */

function tomBinh(g: THREE.Group, the: string): void {
  const hong = '#f4a08a';
  const lam = '#2f5f9e';
  // chân + đuôi cong ra sau, quạt đuôi
  for (const sx of [-1, 1]) ong(g, [sx * 0.13, 0.62, 0], [sx * 0.16, 0.05, 0.04], 0.07, hong);
  k(g, cau(0.3), hong, [0, 0.62, -0.1]);
  k(g, cau(0.22), hong, [0, 0.48, -0.45]);
  k(g, cau(0.16), hong, [0, 0.36, -0.72]);
  k(g, non(0.2, 0.3, 6), '#ee8a72', [0, 0.3, -0.95], [-Math.PI / 2, 0, 0], [1, 1, 0.4]);
  // ngực + giáp lam
  k(g, cau(0.34), hong, [0, 1.0, 0]);
  k(g, cau(0.33), lam, [0, 1.0, 0.1], [0, 0, 0], [1, 1, 0.65]);
  // đầu, mắt to, miệng cười, mũ lam có sao biển, râu dài cong
  k(g, cau(0.36), hong, [0, 1.48, 0.05]);
  mat(g, [0, 1.48, 0.34], 0.14, 0.12);
  mieng(g, [0, 1.32, 0.38], 0.07);
  k(g, nuaCau(0.38), lam, [0, 1.58, 0.02]);
  k(g, new THREE.CircleGeometry(0.1, 5), '#f5c542', [0, 1.78, 0.34], [-0.4, 0, 0]);
  for (const sx of [-1, 1]) {
    ong(g, [sx * 0.1, 1.85, 0.15], [sx * 0.35, 2.3, 0.35], 0.022, '#e0705c');
    ong(g, [sx * 0.35, 2.3, 0.35], [sx * 0.62, 2.2, 0.05], 0.02, '#e0705c');
  }
  // tay theo thể
  const vai = (sx: number): P3 => [sx * 0.3, 1.12, 0.02];
  if (the === 'vot') {
    ong(g, vai(1), [0.38, 0.92, 0.32], 0.07, hong);
    ong(g, vai(-1), [-0.32, 0.9, 0.3], 0.07, hong);
    ong(g, [0.38, 0.78, 0.36], [0.62, 1.75, 0.7], 0.025, '#7a5232');
    k(g, new THREE.TorusGeometry(0.22, 0.025, 4, 14), '#7a5232', [0.66, 1.9, 0.76], [-0.5, 0, 0]);
    const net = k(g, new THREE.CircleGeometry(0.21, 12), '#e6efe8', [0.66, 1.9, 0.76], [-0.5, 0, 0]);
    net.material = lambert('#e6efe8', { side: THREE.DoubleSide });
  } else if (the === 'chao') {
    ong(g, vai(1), [0.3, 1.55, 0.3], 0.07, hong);
    k(g, cau(0.08), hong, [0.25, 1.6, 0.33]);
    ong(g, vai(-1), [-0.4, 0.8, 0.12], 0.07, hong);
  } else {
    // tuần biển: tay phải áp ốc loa lên tai, tay trái nâng ngọc trai; giáo đầu tròn thuộc cụm Bãi Trai
    ong(g, vai(1), [0.46, 1.4, 0.05], 0.07, hong);
    k(g, non(0.15, 0.5, 8), '#f1d6c6', [0.48, 1.62, 0.0], [0, 0, -0.5]);
    k(g, new THREE.TorusGeometry(0.1, 0.035, 4, 10), '#e8b8a8', [0.4, 1.48, 0.0], [0, Math.PI / 2, 0]);
    ong(g, vai(-1), [-0.45, 1.35, 0.3], 0.07, hong);
    k(g, cau(0.11), '#fdfaf2', [-0.47, 1.5, 0.33]);
  }
}

/* ---------- Long Nữ ---------- */

function longNu(g: THREE.Group): void {
  const ngoc = '#2fa58a';
  const vay = '#9fdac8';
  const nga = '#f4ead6';
  const vang = '#e3c35a';
  const da = '#f6dcc8';
  const toc = '#1f1a1a';
  // đuôi rồng ngọc cong ra sau + vây vàng
  k(g, cau(0.2), ngoc, [0.05, 0.25, -0.5]);
  k(g, cau(0.15), ngoc, [0.3, 0.22, -0.78]);
  k(g, cau(0.11), ngoc, [0.55, 0.3, -0.92]);
  k(g, non(0.14, 0.32, 6), vang, [0.72, 0.42, -0.98], [0, 0, -0.9], [1, 1, 0.4]);
  // váy, viền ngà, thân áo giao lĩnh, đai vàng
  k(g, tru(0.3, 0.56, 0.95), vay, [0, 0.48, 0]);
  k(g, tru(0.57, 0.57, 0.07), nga, [0, 0.05, 0]);
  k(g, tru(0.26, 0.32, 0.42), ngoc, [0, 1.13, 0]);
  k(g, tru(0.33, 0.33, 0.09), vang, [0, 0.95, 0]);
  for (const [x, rz] of [[-0.06, 0.55], [0.07, -0.5]] as const) k(g, new THREE.BoxGeometry(0.06, 0.34, 0.03), nga, [x, 1.15, 0.28], [0, 0, rz]);
  // dải lụa ngà vắt vai
  k(g, new THREE.BoxGeometry(0.1, 0.6, 0.04), nga, [0.18, 1.05, 0.27], [0, 0, 0.6]);
  // tay áo rộng nâng minh châu trước ngực
  for (const sx of [-1, 1]) {
    ong(g, [sx * 0.3, 1.28, 0], [sx * 0.16, 1.12, 0.36], 0.11, ngoc);
    k(g, cau(0.07), da, [sx * 0.13, 1.12, 0.42]);
  }
  k(g, cau(0.19), '#fff6e8', [0, 1.24, 0.47]);
  // đầu, tóc búi hai bên, tóc dài sau lưng, mắt điềm tĩnh, môi
  k(g, cau(0.4, 16, 12), da, [0, 1.68, 0]);
  k(g, cau(0.42), toc, [0, 1.75, -0.06], [0, 0, 0], [1, 0.95, 0.95]);
  k(g, new THREE.BoxGeometry(0.62, 0.7, 0.14), toc, [0, 1.42, -0.3]);
  for (const sx of [-1, 1]) {
    k(g, cau(0.15), toc, [sx * 0.34, 1.9, -0.06]);
    k(g, cau(0.05), '#f08a7e', [sx * 0.42, 1.95, 0.04]);
    k(g, cau(0.075, 10, 8), '#1a120c', [sx * 0.14, 1.66, 0.36], [0, 0, 0], [1, 0.75, 0.4]);
    k(g, new THREE.BoxGeometry(0.13, 0.025, 0.03), '#3a2a22', [sx * 0.15, 1.78, 0.37], [0, 0, sx * -0.12]);
  }
  k(g, cau(0.035), '#d9706a', [0, 1.52, 0.39], [0, 0, 0], [1.4, 0.7, 0.6]);
  // mũ ngọc vàng + sừng rồng ngọc vàng có nhánh
  k(g, tru(0.14, 0.18, 0.12), vang, [0, 2.12, -0.02]);
  k(g, cau(0.06), ngoc, [0, 2.2, 0.1]);
  for (const sx of [-1, 1]) {
    k(g, non(0.06, 0.34, 6), vang, [sx * 0.2, 2.2, -0.02], [0, 0, sx * -0.45]);
    k(g, non(0.035, 0.16, 6), vang, [sx * 0.3, 2.24, -0.02], [0, 0, sx * -1.1]);
  }
}

/** NPC [id] có thế khối hình con vật; không có → `false` (dùng đệ tử khối đổi màu như cũ). */
export function hasLongCungBlock(id: string): boolean {
  return id in BUILD;
}

const BUILD: Record<string, (g: THREE.Group, the: string) => void> = {
  'quy-thua-tuong': quyThuaTuong,
  'cua-tuong': cuaTuong,
  'tom-binh': tomBinh,
  'long-nu': longNu,
};

/**
 * Dựng NPC Long Cung bằng khối: `root` đặt vị trí, `body` (nhìn +z) xoay theo đặc tả — mọi khối Lambert nằm trong `body`;
 * đĩa bóng giả (tên `GROUND_SHADOW`) trên `root`.
 */
export function createLongCungBlock(id: string, the = ''): { root: THREE.Group; body: THREE.Group } {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  BUILD[id]?.(body, the);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.62, 20), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.22, depthWrite: false }));
  shadow.name = GROUND_SHADOW;
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  root.add(shadow);
  return { root, body };
}
