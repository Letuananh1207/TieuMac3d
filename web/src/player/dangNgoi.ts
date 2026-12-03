/**
 * Phương án dáng ngồi của nhân vật người chơi (V-294 — người dùng xem nhiều đề án rồi chọn; đã nghiêng về b → biến thể lưng / tay b1…b5): mỗi phương án một bộ góc xương
 * Mixamo, chọn bằng `?dang-ngoi=a|b|c|d|e|b1…b5`; không có / lạ → dáng hiện tại (`NGOI` của `dongTac.ts`). Thuần — không three.
 *
 * Góc theo quy ước của `dongTac.ts` (tay / chân `x` âm = ra trước; thân `x` dương = cúi; tay trái `z` âm = khép), thứ tự
 * Euler XYZ như `mixamoRig.ts`. Riêng cánh tay: `z` là phần **cộng thêm** vào tay buông (`sit()` cộng `∓haTay`): tay trái
 * dương = dạng ra, tay phải ngược dấu. Bộ số giải từ hướng đùi / ống chân / bàn chân / cánh tay mong muốn (khung nhân vật,
 * số xương model `nhan-vat.glb`) rồi chỉnh theo ảnh chụp; tay chibi ngắn (vai cao ~0,69 m trên mặt ngồi, cả tay ~0,5 m).
 */
import type { Euler3, Joint } from './dongTac';

export const DANG_NGOI_IDS = ['a', 'b', 'c', 'd', 'e', 'b1', 'b2', 'b3', 'b4', 'b5'] as const;
export type DangNgoiId = (typeof DANG_NGOI_IDS)[number];

export interface DangNgoi {
  /** tên chữ Việt (nhãn ảnh so) */
  ten: string;
  /** tâm khớp háng cách mặt ngồi (m, khung model đã co giãn — như `SIT_SEAT_PLAYER`) */
  ghe: number;
  /** góc khớp (rad); thiếu = 0. Cánh tay: `z` tính từ tay buông */
  j: Partial<Record<Joint, Euler3>>;
  /** tay nào nhấp nhô theo thở (mặc định cả hai; ngực / vai / đầu luôn thở) — tay chống đất thì không */
  thoTay?: { L: boolean; R: boolean };
}

export const DANG_NGOI: Record<DangNgoiId, DangNgoi> = {
  a: {
    ten: 'Xếp bằng thiền, vạt áo xoè',
    ghe: 0.11,
    j: {
      spine: [0.1, 0, 0], chest: [0.08, 0, 0], upperChest: [0.05, 0, 0], neck: [0.04, 0, 0], head: [0.12, 0, 0],
      upLegL: [0.19, 2.52, -1.48], legL: [2.03, 0, 0], footL: [0.94, 0, -0.9],
      upLegR: [0.26, -2.51, 1.52], legR: [2.19, 0, 0], footR: [0.88, 0.05, 0.81],
      armL: [-0.66, -1.17, -0.22], foreL: [-0.54, -0.4, -0.11], handL: [0.3, 0, 0],
      armR: [-0.66, 1.17, 0.22], foreR: [-0.54, 0.4, 0.11], handR: [0.3, 0, 0],
    },
  },
  b: {
    ten: 'Quỳ ngồi trên gót',
    ghe: 0.2,
    j: {
      spine: [0.08, 0, 0], chest: [0.04, 0, 0], upperChest: [0, 0, 0], neck: [-0.04, 0, 0], head: [0.06, 0, 0],
      upLegL: [-0.85, -0.28, 0.21], legL: [2.39, 0, 0], footL: [1.36, -0.38, 0.34],
      upLegR: [-0.85, 0.28, -0.21], legR: [2.39, 0, 0], footR: [1.36, 0.38, -0.34],
      armL: [-0.57, 0.49, -0.26], foreL: [-0.16, -0.13, -0.01], handL: [0.35, 0, 0],
      armR: [-0.57, -0.49, 0.26], foreR: [-0.16, 0.13, 0.01], handR: [0.35, 0, 0],
    },
  },
  c: {
    ten: 'Ngồi bó gối',
    ghe: 0.09,
    j: {
      spine: [0.18, 0, 0], chest: [0.1, 0, 0], upperChest: [0.06, 0, 0], neck: [0.04, 0, 0], head: [0.16, 0, 0],
      upLegL: [-2.22, -0.02, 0.15], legL: [1.5, 0, 0], footL: [0.62, -0.34, 0.07],
      upLegR: [-2.22, 0.02, -0.15], legR: [1.5, 0, 0], footR: [0.62, 0.34, -0.07],
      armL: [0.66, -1.77, 1.51], foreL: [-0.35, -0.28, -0.05], handL: [0.1, 0, 0],
      armR: [0.66, 1.77, -1.51], foreR: [-0.35, 0.28, 0.05], handR: [0.1, 0, 0],
    },
  },
  d: {
    ten: 'Ngồi duỗi thư thả',
    ghe: 0.11,
    j: {
      spine: [-0.36, 0, 0], chest: [-0.16, 0, 0], upperChest: [-0.08, 0, 0], neck: [0.24, 0, 0], head: [0.16, 0.15, 0],
      upLegL: [-2.23, -0.04, 0.2], legL: [1.5, 0, 0], footL: [0.62, -0.35, 0.09],
      upLegR: [-1.45, -0.01, -0.1], legR: [-0.07, 0, 0.07], footR: [0.51, 0.18, 0],
      armL: [-0.37, 0.32, -0.3], foreL: [0.12, 0.04, 0.03], handL: [0.4, 0, 0],
      armR: [0.95, -0.12, -0.22], foreR: [0, 0, 0], handR: [-0.9, 0, 0],
    },
    thoTay: { L: true, R: false },
  },
  e: {
    ten: 'Ngồi nghiêng chân một bên',
    ghe: 0.12,
    j: {
      spine: [0.04, 0, -0.26], chest: [0.03, 0, -0.14], upperChest: [0, 0, -0.08], neck: [0.04, 0, 0.2], head: [0.06, 0, 0.16],
      upLegL: [0.03, 1.1, -1.45], legL: [1.82, 0, 0], footL: [1.5, 0.17, -1.39],
      upLegR: [-0.16, 0.89, -1.24], legR: [1.83, 0, 0], footR: [1.88, 0.34, -1.42],
      armL: [-0.11, -0.09, 0.92], foreL: [0, 0, -0.02], handL: [-0.9, 0, 0],
      armR: [-1.19, 0.73, 0.89], foreR: [-0.51, 0.39, 0.1], handR: [0.3, 0, 0],
    },
    thoTay: { L: false, R: true },
  },
  b1: {
    ten: 'Quỳ — lưng thẳng, tay úp trên đùi',
    ghe: 0.2,
    j: {
      spine: [-0.02, 0, 0], chest: [-0.04, 0, 0], upperChest: [-0.02, 0, 0], neck: [0.03, 0, 0], head: [0.04, 0, 0],
      upLegL: [-0.85, -0.28, 0.21], legL: [2.39, 0, 0], footL: [1.36, -0.38, 0.34],
      upLegR: [-0.85, 0.28, -0.21], legR: [2.39, 0, 0], footR: [1.36, 0.38, -0.34],
      armL: [-0.07, -0.38, -0.17], foreL: [-0.27, -0.22, -0.03], handL: [0.15, 0, 0.3],
      armR: [-0.07, 0.38, 0.17], foreR: [-0.27, 0.22, 0.03], handR: [0.15, 0, -0.3],
    },
  },
  b2: {
    ten: 'Quỳ — hơi ngả sau, tay chồng trong lòng',
    ghe: 0.2,
    j: {
      spine: [-0.05, 0, 0], chest: [-0.02, 0, 0], upperChest: [0, 0, 0], neck: [0.04, 0, 0], head: [0.05, 0, 0],
      upLegL: [-0.85, -0.28, 0.21], legL: [2.39, 0, 0], footL: [1.36, -0.38, 0.34],
      upLegR: [-0.85, 0.28, -0.21], legR: [2.39, 0, 0], footR: [1.36, 0.38, -0.34],
      armL: [-0.59, -1.08, -0.34], foreL: [-0.5, -0.38, -0.1], handL: [0.2, 0, 0],
      armR: [-0.56, 1, 0.31], foreR: [-0.61, 0.45, 0.14], handR: [0.1, 0, 0],
    },
  },
  b3: {
    ten: 'Quỳ — thân đổ từ hông, tay đặt về phía gối',
    ghe: 0.2,
    j: {
      hips: [0.22, 0, 0], spine: [-0.04, 0, 0], chest: [-0.02, 0, 0], upperChest: [0, 0, 0], neck: [-0.08, 0, 0], head: [0.1, 0, 0],
      upLegL: [-1.07, -0.28, 0.21], legL: [2.39, 0, 0], footL: [1.36, -0.38, 0.34],
      upLegR: [-1.07, 0.28, -0.21], legR: [2.39, 0, 0], footR: [1.36, 0.38, -0.34],
      armL: [-0.47, 0.02, -0.14], foreL: [-0.11, -0.08, -0.04], handL: [0.1, -0.6, 0],
      armR: [-0.47, -0.02, 0.14], foreR: [-0.11, 0.08, 0.04], handR: [0.1, 0.6, 0],
    },
  },
  b4: {
    ten: 'Quỳ — lưng thả lỏng, tay chống đệm',
    ghe: 0.2,
    j: {
      spine: [0.06, 0, 0.2], chest: [0.05, 0, 0.14], upperChest: [0.04, 0, 0.08], neck: [0.02, 0, -0.12], head: [0.04, 0, 0.12],
      upLegL: [-0.85, -0.28, 0.21], legL: [2.39, 0, 0], footL: [1.36, -0.38, 0.34],
      upLegR: [-0.85, 0.28, -0.21], legR: [2.39, 0, 0], footR: [1.36, 0.38, -0.34],
      armL: [-0.44, -0.25, -0.59], foreL: [-0.27, -0.22, -0.03], handL: [0.15, 0, 0.3],
      armR: [-0.18, 0.07, -0.55], foreR: [0, 0, 0], handR: [-1.2, 0, 0],
    },
    thoTay: { L: true, R: false },
  },
  b5: {
    ten: 'Quỳ — chắp tay trong tay áo',
    ghe: 0.2,
    j: {
      spine: [-0.02, 0, 0], chest: [-0.03, 0, 0], upperChest: [0, 0, 0], neck: [0.03, 0, 0], head: [0.04, 0, 0],
      upLegL: [-0.85, -0.28, 0.21], legL: [2.39, 0, 0], footL: [1.36, -0.38, 0.34],
      upLegR: [-0.85, 0.28, -0.21], legR: [2.39, 0, 0], footR: [1.36, 0.38, -0.34],
      armL: [-0.22, -1.07, -0.04], foreL: [-0.88, -0.57, -0.27], handL: [0, -0.5, 0],
      armR: [-0.22, 1.02, 0.05], foreR: [-0.93, 0.59, 0.3], handR: [0, 0.5, 0],
    },
  },
};

/** Phương án theo tham số URL `dang-ngoi` (chuỗi `location.search`); không có / lạ → `null` (dáng hiện tại). */
export function dangNgoiTuUrl(search: string): DangNgoiId | null {
  const v = new URLSearchParams(search).get('dang-ngoi');
  return (DANG_NGOI_IDS as readonly string[]).includes(v ?? '') ? (v as DangNgoiId) : null;
}

const ZERO: Euler3 = [0, 0, 0];

/** dáng ngồi theo phương án [d] (V-294): góc từ bảng, cánh tay đổi độ dạng sang góc khớp, cổ / đầu giữ hướng nhìn; thở nhẹ */
export function sitDang(j: Record<Joint, Euler3>, d: DangNgoi, haTay: number, br: number, w: number): void {
  for (const k of Object.keys(j) as Joint[]) {
    const e = d.j[k] ?? ZERO;
    if (k === 'armL' || k === 'armR') {
      const s = k === 'armL' ? 1 : -1;
      const tho = (k === 'armL' ? d.thoTay?.L : d.thoTay?.R) ?? true;
      mixTo(j[k], [e[0], e[1], e[2] + s * (-haTay + (tho ? br * 0.4 : 0))], w);
    } else if (k === 'neck' || k === 'head') {
      mixX(j[k], e[0], w);
      j[k][1] += e[1] * w;
      j[k][2] += (e[2] - j[k][2]) * w;
    } else mixTo(j[k], e, w);
  }
  j.spine[0] -= br * 0.3 * w;
  j.chest[0] -= br * 0.5 * w;
  j.upperChest[0] -= br * w;
  j.head[0] += br * 0.3 * w;
}

/** trộn góc khớp [e] về [to] theo trọng số [w] (tại chỗ) */
function mixTo(e: Euler3, to: Euler3, w: number): void {
  for (let i = 0; i < 3; i++) e[i] += (to[i] - e[i]) * w;
}

/** trộn riêng trục `x` (cúi) */
function mixX(e: Euler3, x: number, w: number): void {
  e[0] += (x - e[0]) * w;
}
