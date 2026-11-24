import { describe, expect, it } from 'vitest';
import type { AnhMat } from './matDo';
import { doMatTrang } from './matTrang';

/** Ảnh mặt giả 100×100 (1 điểm ảnh / đơn vị, x0 = 0): da đỏ, hai mắt tròn trắng tâm (cx, 40) bán kính 10, con ngươi đen. */
function anh(mat: [number, number][], r = 10): AnhMat {
  const w = 100;
  const h = 100;
  const rgb = new Float32Array(w * h * 3);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const k = y * w + x;
      let c = [200, 50, 40];
      for (const [cx, cy] of mat) {
        const d = Math.hypot(x - cx, y - cy);
        if (d < r * 0.4) c = [30, 25, 25];
        else if (d < r) c = [240, 240, 235];
      }
      rgb.set(c, k * 3);
    }
  return { w, h, x0: 0, y1: 100, s: 1, rgb, z: new Float32Array(w * h), p: new Float32Array(w * h * 3), n: new Float32Array(w * h * 3), uv: new Float32Array(w * h * 2) };
}

describe('Dò mắt tròn trắng (R-MAT-1, V-266 — Cua Tướng, Tôm Binh)', () => {
  it('R-MAT-1: cặp đốm trắng có con ngươi, đối xứng qua trục → hai elip đúng chỗ, da = màu quanh mắt', () => {
    const kq = doMatTrang(anh([[30, 40], [70, 40]]), 50);
    expect(kq.mat).not.toBeNull();
    const [a, b] = kq.mat!;
    expect(a.cx).toBeCloseTo(30.5, 0); // điểm ảnh x phủ [x, x + 1)
    expect(b.cx).toBeCloseTo(70.5, 0);
    expect(a.cy).toBeCloseTo(40.5, 0);
    expect(a.rx).toBeGreaterThan(8);
    expect(kq.da).toEqual([200, 50, 40]);
  });

  it('R-MAT-1: lệch trục quá nhiều / chỉ một mắt → không dò (không chớp)', () => {
    expect(doMatTrang(anh([[30, 40], [70, 40]]), 30).mat).toBeNull();
    expect(doMatTrang(anh([[30, 40]]), 50).mat).toBeNull();
  });
});
