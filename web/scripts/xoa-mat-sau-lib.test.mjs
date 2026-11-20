import { describe, expect, it } from 'vitest';
import { doanTruoc, HUONG, xoaMatSau } from './xoa-mat-sau-lib.mjs';

// Khối cầu UV (kinh / vĩ): u = 0,5 ở +z, u = 0 / 1 ở −z; v = 0 đỉnh. Texture trắng, mắt đen vẽ theo (u, v).
function cau(nu = 64, nv = 32) {
  const pos = [], uv = [], index = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv, lon = 2 * Math.PI * (u - 0.5), lat = Math.PI * (0.5 - v);
      pos.push(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon));
      uv.push(u, v);
    }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
      index.push(a, c, b, b, c, d); // pháp tuyến hướng ra ngoài
    }
  return { pos: Float32Array.from(pos), uv: Float32Array.from(uv), index: Uint32Array.from(index) };
}

const W = 512, H = 256, R = 5;
function anh(cham) {
  const data = new Uint8Array(W * H * 4).fill(240);
  for (const [u, v] of cham)
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++)
        if (Math.hypot(x + 0.5 - u * W, y + 0.5 - v * H) <= R) data.set([20, 20, 20, 255], (y * W + x) * 4);
  return { w: W, h: H, data };
}
const px = (t, u, v) => t.data[(Math.floor(v * H) * W + Math.floor(u * W)) * 4];
const MAT_TRUOC = [[0.45, 0.4], [0.55, 0.4], [0.5, 0.62]]; // 2 mắt + miệng (+z)
const MAT_SAU = [[0.05, 0.4], [0.95, 0.4]]; // 2 mắt chiếu lỗi ra lưng (−z)

describe('model:xoa-mat-sau (xoa-mat-sau-lib)', () => {
  it('xoá 2 chấm đen sau lưng, giữ mắt + miệng mặt trước, không đụng phần còn lại', () => {
    const m = cau(), tex = anh([...MAT_TRUOC, ...MAT_SAU]);
    const kq = xoaMatSau(m, tex, HUONG['+z']);
    expect(kq.cham).toHaveLength(2);
    expect(kq.chamTruoc).toHaveLength(3);
    for (const [u, v] of MAT_SAU) expect(px(tex, u, v)).toBeGreaterThan(200);
    for (const [u, v] of MAT_TRUOC) expect(px(tex, u, v)).toBeLessThan(40);
    expect(px(tex, 0.25, 0.5)).toBe(240);
  });

  it('model sạch (mắt chỉ ở trước): 0 chấm, texture y nguyên', () => {
    const m = cau(), tex = anh(MAT_TRUOC);
    const goc = Uint8Array.from(tex.data);
    expect(xoaMatSau(m, tex, HUONG['+z']).cham).toHaveLength(0);
    expect(Buffer.compare(Buffer.from(goc), Buffer.from(tex.data))).toBe(0);
  });

  it('chấm sau lưng nhưng thấp (dưới --tu-cao) thì giữ', () => {
    const m = cau(), tex = anh([...MAT_TRUOC, [0.05, 0.85]]);
    expect(xoaMatSau(m, tex, HUONG['+z'], { tuCao: 0.4 }).cham).toHaveLength(0);
  });

  it('--thu: báo chấm, không sửa texture', () => {
    const m = cau(), tex = anh([...MAT_TRUOC, ...MAT_SAU]);
    const goc = Uint8Array.from(tex.data);
    expect(xoaMatSau(m, tex, HUONG['+z'], { thu: true }).cham).toHaveLength(2);
    expect(Buffer.compare(Buffer.from(goc), Buffer.from(tex.data))).toBe(0);
  });

  it('đoán hướng: mặt có nhiều chấm hơn lưng (+z); hướng sai → mặt sau nhiều chấm hơn mặt trước (CLI cảnh báo)', () => {
    const m = cau(), tex = anh([...MAT_TRUOC, ...MAT_SAU]);
    expect(doanTruoc(m, tex).ten).toBe('+z');
    // model sạch mà ghi nhầm --truoc -z: mắt thật thành "mắt sau lưng", mặt trước (lưng thật) không có chấm nào
    const sai = xoaMatSau(m, anh(MAT_TRUOC), HUONG['-z'], { thu: true });
    expect(sai.cham.length).toBeGreaterThan(sai.chamTruoc.length);
  });
});
