/**
 * Hình khối low-poly **tạm** của vật nuôi mới (V-196 — R-NONG-17): vịt (cao ≈ 0,45 m), ngỗng (≈ 0,6 m), thỏ (≈ 0,35 m) — mỗi con
 * một hình tô màu đỉnh (gộp mảnh như gà khối `gaBay.ts`), nhìn +z, chân ở y 0. Nay chỉ là **dự phòng**: có model Tripo
 * `design/models/{vit,ngong,tho}.glb` thì `thuDan.ts` nạp model thay (V-20261122-197).
 * Kèm trái tim nhỏ cho vuốt ve (R-NONG-19).
 */
import * as THREE from 'three';

/** Loài mới trong cảnh (cùng mã `zones/nongLoai.ts` `THU` — lớp cảnh không import `zones/`). */
export const THU_KINDS = ['vit', 'ngong', 'tho'] as const;
export type Thu = (typeof THU_KINDS)[number];
import { BOX, CONE, CYL, joinParts, part, SPHERE } from './nongVat';

/** Chiều cao thật (m) — R-NONG-17. */
export const THU_HEIGHT: Readonly<Record<Thu, number>> = { vit: 0.45, ngong: 0.6, tho: 0.35 };

const EYE = '#2a2420';
const BILL = '#f0a040';

/** Vịt trắng: thân bầu, đuôi vểnh, đầu tròn, mỏ dẹt cam, cánh xếp, chân màng cam. */
function duck(): THREE.BufferGeometry {
  const W = '#fbf8f0';
  const wing = '#ece6d8';
  return joinParts([
    part(SPHERE, W, [0, 0.17, 0], [0.14, 0.11, 0.19]),
    part(CONE, W, [0, 0.22, -0.18], [0.06, 0.1, 0.04], [-1.1, 0, 0]),
    part(SPHERE, wing, [0.11, 0.19, -0.02], [0.04, 0.07, 0.13], [0, 0, -0.25]),
    part(SPHERE, wing, [-0.11, 0.19, -0.02], [0.04, 0.07, 0.13], [0, 0, 0.25]),
    part(CYL, W, [0, 0.27, 0.12], [0.045, 0.1, 0.045], [0.35, 0, 0]),
    part(SPHERE, W, [0, 0.35, 0.14], [0.08, 0.075, 0.085]),
    part(BOX, BILL, [0, 0.33, 0.23], [0.07, 0.022, 0.08]),
    part(SPHERE, EYE, [0.055, 0.37, 0.18], [0.013, 0.016, 0.01]),
    part(SPHERE, EYE, [-0.055, 0.37, 0.18], [0.013, 0.016, 0.01]),
    part(SPHERE, '#f4b8b0', [0.06, 0.34, 0.15], [0.016, 0.012, 0.01]),
    part(SPHERE, '#f4b8b0', [-0.06, 0.34, 0.15], [0.016, 0.012, 0.01]),
    part(CYL, BILL, [0.05, 0.04, 0], [0.01, 0.08, 0.01]),
    part(CYL, BILL, [-0.05, 0.04, 0], [0.01, 0.08, 0.01]),
    part(BOX, BILL, [0.05, 0.006, 0.03], [0.05, 0.012, 0.07]),
    part(BOX, BILL, [-0.05, 0.006, 0.03], [0.05, 0.012, 0.07]),
  ]);
}

/** Ngỗng: thân to trắng xám, cổ dài cong, đầu nhỏ, mỏ cam có u ở gốc. */
function goose(): THREE.BufferGeometry {
  const W = '#f6f3ec';
  const wing = '#d9d4ca';
  const orange = '#f08a30';
  return joinParts([
    part(SPHERE, W, [0, 0.2, -0.02], [0.16, 0.13, 0.23]),
    part(CONE, W, [0, 0.24, -0.25], [0.07, 0.1, 0.05], [-1.2, 0, 0]),
    part(SPHERE, wing, [0.13, 0.22, -0.05], [0.045, 0.08, 0.17], [0, 0, -0.2]),
    part(SPHERE, wing, [-0.13, 0.22, -0.05], [0.045, 0.08, 0.17], [0, 0, 0.2]),
    part(CYL, W, [0, 0.33, 0.15], [0.04, 0.16, 0.04], [0.35, 0, 0]),
    part(CYL, W, [0, 0.47, 0.19], [0.034, 0.14, 0.034], [0.05, 0, 0]),
    part(SPHERE, W, [0, 0.55, 0.21], [0.06, 0.055, 0.075]),
    part(CONE, orange, [0, 0.54, 0.31], [0.028, 0.08, 0.022], [Math.PI / 2, 0, 0]),
    part(SPHERE, orange, [0, 0.575, 0.27], [0.022, 0.022, 0.022]),
    part(SPHERE, EYE, [0.045, 0.565, 0.24], [0.011, 0.013, 0.009]),
    part(SPHERE, EYE, [-0.045, 0.565, 0.24], [0.011, 0.013, 0.009]),
    part(CYL, orange, [0.06, 0.045, 0], [0.012, 0.09, 0.012]),
    part(CYL, orange, [-0.06, 0.045, 0], [0.012, 0.09, 0.012]),
    part(BOX, orange, [0.06, 0.006, 0.035], [0.06, 0.012, 0.08]),
    part(BOX, orange, [-0.06, 0.006, 0.035], [0.06, 0.012, 0.08]),
  ]);
}

/** Thỏ: thân tròn ngồi, đầu to, tai dài (trong hồng), đuôi bông trắng, chân trước nhỏ. */
function rabbit(): THREE.BufferGeometry {
  const B = '#d8c8b6';
  const D = '#cbb9a6';
  return joinParts([
    part(SPHERE, B, [0, 0.11, -0.03], [0.11, 0.1, 0.14]),
    part(SPHERE, B, [0, 0.2, 0.09], [0.08, 0.075, 0.08]),
    part(SPHERE, '#f4eee6', [0, 0.18, 0.15], [0.045, 0.035, 0.035]),
    part(SPHERE, '#e89a96', [0, 0.195, 0.175], [0.012, 0.01, 0.008]),
    part(SPHERE, EYE, [0.045, 0.225, 0.14], [0.012, 0.015, 0.01]),
    part(SPHERE, EYE, [-0.045, 0.225, 0.14], [0.012, 0.015, 0.01]),
    part(SPHERE, D, [0.03, 0.31, 0.06], [0.022, 0.085, 0.032], [-0.25, 0, -0.15]),
    part(SPHERE, D, [-0.03, 0.31, 0.06], [0.022, 0.085, 0.032], [-0.25, 0, 0.15]),
    part(SPHERE, '#f2b8b0', [0.03, 0.31, 0.072], [0.011, 0.065, 0.012], [-0.25, 0, -0.15]),
    part(SPHERE, '#f2b8b0', [-0.03, 0.31, 0.072], [0.011, 0.065, 0.012], [-0.25, 0, 0.15]),
    part(SPHERE, '#fbf8f0', [0, 0.13, -0.17], [0.04, 0.04, 0.035]),
    part(SPHERE, D, [0.05, 0.03, 0.08], [0.028, 0.03, 0.04]),
    part(SPHERE, D, [-0.05, 0.03, 0.08], [0.028, 0.03, 0.04]),
    part(SPHERE, D, [0.07, 0.04, -0.07], [0.035, 0.035, 0.07]),
    part(SPHERE, D, [-0.07, 0.04, -0.07], [0.035, 0.035, 0.07]),
  ]);
}

/** Hình khối của loài [k], co đúng chiều cao [THU_HEIGHT] (hình vẽ ở cỡ chuẩn ≈ đúng — co lại cho chắc). */
export function thuGeometry(k: Thu): THREE.BufferGeometry {
  const g = k === 'vit' ? duck() : k === 'ngong' ? goose() : rabbit();
  g.computeBoundingBox();
  const h = g.boundingBox ? g.boundingBox.max.y - g.boundingBox.min.y : 1;
  return g.scale(THU_HEIGHT[k] / h, THU_HEIGHT[k] / h, THU_HEIGHT[k] / h);
}

/** Trái tim nhỏ (cao ≈ 0,16 m, mặt +z): hai cầu + một nón úp — vuốt ve (R-NONG-19). */
export function heartGeometry(): THREE.BufferGeometry {
  const R = '#ef5b6b';
  return joinParts([part(SPHERE, R, [0.035, 0.1, 0], [0.045, 0.045, 0.03]), part(SPHERE, R, [-0.035, 0.1, 0], [0.045, 0.045, 0.03]), part(CONE, R, [0, 0.05, 0], [0.072, 0.08, 0.03], [Math.PI, 0, 0])]);
}
