/**
 * Ẩn cây che tầm nhìn khi camera bao quát (V-191 — R-NHA-6, R-NONG-12): tre ngoài tường, tùng, tán hoa đào… quanh vùng đặt trang
 * trí / khu chăn nuôi bị ẩn (`visible` false — không đổi vật liệu, không hậu kỳ); ánh hồng / bóng dưới gốc, mái nhà, tường giữ.
 * Thoát → trả lại như cũ. Cây được ẩn = mesh có `userData.chum` (cây chùm — `cayChum.ts`) hoặc `userData.cay` (trúc mao, cánh
 * hoa đào, cây kiểu cũ). Mỗi mesh gom nhiều cây (InstancedMesh) → xét cả khối theo khung cầu bao.
 */
import type * as THREE from 'three';

/** Hộp vùng (tâm + nửa cạnh, x / z). */
export interface AreaBox {
  center: readonly [number, number];
  half: readonly [number, number];
}

/** Khung cầu (tâm x, z + bán kính) chạm hộp nới thêm `margin` m? */
export function nearBox(x: number, z: number, r: number, box: AreaBox, margin: number): boolean {
  const dx = Math.max(0, Math.abs(x - box.center[0]) - box.half[0]);
  const dz = Math.max(0, Math.abs(z - box.center[1]) - box.half[1]);
  return Math.hypot(dx, dz) <= r + margin;
}

const isTree = (o: THREE.Object3D): boolean => !!(o.userData.chum || o.userData.cay);

export class CayAn {
  private hidden: [THREE.Object3D, boolean][] = [];

  constructor(private readonly root: THREE.Object3D) {}

  /** Ẩn cây quanh `box` (null = trả lại hết). Gọi lặp không sao. */
  set(box: AreaBox | null, margin = 8): void {
    for (const [o, was] of this.hidden) o.visible = was;
    this.hidden = [];
    if (!box) return;
    this.root.traverse((o) => {
      if (!isTree(o)) return;
      const m = o as THREE.Mesh & { boundingSphere?: THREE.Sphere | null };
      const s = m.boundingSphere ?? m.geometry?.boundingSphere ?? null;
      // cánh rơi / lấp lánh không có khung bao (bay tự do) → ẩn cùng cây
      if (s && !nearBox(s.center.x + o.position.x, s.center.z + o.position.z, s.radius, box, margin)) return;
      this.hidden.push([o, o.visible]);
    });
    this.keep();
  }

  /** Mỗi khung: giữ ẩn (cánh hoa đào tự bật / tắt theo giờ — `hoaDao.ts`). */
  keep(): void {
    for (const [o] of this.hidden) o.visible = false;
  }

  /** số mesh đang ẩn (test / đo) */
  get count(): number {
    return this.hidden.length;
  }
}
