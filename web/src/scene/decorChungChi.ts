/**
 * Đồ trang trí "Chứng chỉ HSK n" (R-LOP-5, thiết kế 2026-11-22.19 `LopHoc-treo-nha-doc`): khung gỗ treo dây — giấy chứng nhận thu
 * nhỏ (tên lớp, "Giấy Chứng Nhận", tên người học, cấp, ấn son — chữ Việt, R-HUD-4). Gian trong chưa có ô vách → treo trên **giá gỗ
 * đứng sát tường** như Tranh chữ (thiết kế cho phép). Mặt giấy vẽ canvas một lần mỗi cấp, dùng chung; không có DOM (test) → giấy trơn.
 */
import * as THREE from 'three';
import { lambert } from './materials';
import { makeCanvasTex } from './textures';
import { box, column } from './kien_truc/hinh';

const WOOD = '#3a2418';
const FRAME = '#8a5a3a';
const PAPER = '#fff9ec';
/** Tên lớp + người học trên giấy (như `zones/lopHocView.ts` — chưa có tên nhân vật → "Đệ tử"). */
const LOP = 'HỌC ĐƯỜNG KHỞI NGUYÊN TRẤN';
const NGUOI = 'Đệ tử';

const texs = new Map<number, THREE.CanvasTexture | null>();

/** Dòng cấp trên giấy (như `giayChungNhan` ở `zones/lopHocView.ts`): "Bộ thủ · Nhập môn" · "HSK 1 · Sơ cấp" … */
const capGiay = (cap: number): string =>
  cap === 0 ? 'Bộ thủ · Nhập môn' : `${cap === 7 ? 'HSK 7–9' : `HSK ${cap}`} · ${cap <= 2 ? 'Sơ cấp' : cap <= 4 ? 'Trung cấp' : 'Cao cấp'}`;

function certTexture(cap: number): THREE.CanvasTexture | null {
  if (!texs.has(cap)) {
    texs.set(
      cap,
      typeof document === 'undefined'
        ? null
        : makeCanvasTex(320, 224, (ctx, w, h) => {
            ctx.fillStyle = PAPER;
            ctx.fillRect(0, 0, w, h);
            ctx.strokeStyle = '#e0533b';
            ctx.lineWidth = 3;
            ctx.strokeRect(9, 9, w - 18, h - 18);
            ctx.strokeStyle = '#d4a64a';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(15, 15, w - 30, h - 30);
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#8a6a52';
            ctx.font = '700 12px "Be Vietnam Pro", sans-serif';
            ctx.fillText(LOP, w / 2, 36, w - 40);
            ctx.fillStyle = '#b8392a';
            ctx.font = '700 30px Lora, Georgia, serif';
            ctx.fillText('Giấy Chứng Nhận', w / 2, 72, w - 40);
            ctx.fillStyle = '#5b3b26';
            ctx.font = 'italic 600 22px Lora, Georgia, serif';
            ctx.fillText(NGUOI, w / 2, 110, w - 40);
            ctx.fillStyle = '#2f6f52';
            ctx.font = '800 24px "Be Vietnam Pro", sans-serif';
            ctx.fillText(capGiay(cap), w / 2, 148, w - 40);
            ctx.fillStyle = '#c8402c'; // ấn son "MẶC ÔNG"
            ctx.save();
            ctx.translate(w - 50, h - 46);
            ctx.rotate(-0.14);
            ctx.fillRect(-18, -18, 36, 36);
            ctx.fillStyle = '#ffe9dd';
            ctx.font = '800 10px "Be Vietnam Pro", sans-serif';
            ctx.fillText('MẶC', 0, -6);
            ctx.fillText('ÔNG', 0, 7);
            ctx.restore();
          }),
    );
  }
  return texs.get(cap) ?? null;
}

/** Khung bao (m): như Tranh chữ, thấp hơn. */
export const CHUNG_CHI_SHAPE = { w: 1.0, d: 0.4, h: 1.75 } as const;

/** Dựng chứng chỉ cấp [cap]: giá gỗ chữ T hai cột, móc giữa xà, dây chữ V, khung 0,8 × 0,58 nghiêng nhẹ ra trước. */
export function chungChi(cap: number): (g: THREE.Group) => void {
  return (g) => {
    for (const s of [-1, 1]) {
      g.add(box(0.08, 0.06, 0.4, WOOD, s * 0.46, 0.03, 0));
      g.add(column(0.035, 1.66, WOOD, s * 0.46, 0.06, 0));
    }
    g.add(box(1.0, 0.05, 0.06, WOOD, 0, 1.7, 0));
    g.add(box(0.05, 0.05, 0.05, '#c9a14a', 0, 1.66, 0.02)); // móc
    for (const s of [-1, 1]) {
      const day = box(0.012, 0.3, 0.012, '#5a3a28', s * 0.16, 1.5, 0.03);
      day.rotation.z = s * 0.95;
      g.add(day);
    }
    g.add(box(0.8, 0.58, 0.04, FRAME, 0, 1.08, 0.03)); // khung gỗ
    const tex = certTexture(cap);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.49), tex ? lambert('#ffffff', { map: tex }) : lambert(PAPER));
    face.position.set(0, 1.08, 0.055);
    g.add(face);
  };
}
