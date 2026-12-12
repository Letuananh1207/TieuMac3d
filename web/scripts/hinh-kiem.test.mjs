import { describe, expect, it } from 'vitest';
import { coWebp, kiemHinh, nganSach, tenDart, tenFile, TONG_TOI_DA, TONG_TU_TOI_DA } from './hinh-kiem.mjs';

/** WebP VP8X giả cỡ w × h, dài `len` byte. */
function webp(w, h, len = 4000) {
  const b = Buffer.alloc(Math.max(len, 30));
  b.write('RIFF', 0, 'ascii');
  b.write('WEBP', 8, 'ascii');
  b.write('VP8X', 12, 'ascii');
  b.writeUIntLE(w - 1, 24, 3);
  b.writeUIntLE(h - 1, 27, 3);
  return b;
}

const bang = (...hinh) => ({ hinh });

describe('hinh-kiem — ngân sách hình minh hoạ (V-72)', () => {
  it('đọc cỡ WebP VP8X; không phải WebP → null', () => {
    expect(coWebp(webp(160, 160))).toEqual({ w: 160, h: 160 });
    expect(coWebp(Buffer.from('not a webp image at all, nope!!'))).toBeNull();
  });

  it('tên file: cỡ đầu không hậu tố, cỡ khác @cỡ', () => {
    expect(tenFile('ban-do', 160, 160)).toBe('ban-do.webp');
    expect(tenFile('ban-do', 256, 160)).toBe('ban-do@256.webp');
    expect(tenDart('nhay-nut')).toBe('nhayNut');
  });

  it('trần: 16 KB cho 160, 32 KB cho 256', () => {
    expect(nganSach(160)).toBe(16 * 1024);
    expect(nganSach(256)).toBe(32 * 1024);
    expect(nganSach(512)).toBe(32 * 1024);
  });

  it('bảng đúng → không lỗi, chép đủ', () => {
    const r = kiemHinh(bang({ ma: 'ban-do', dot: 1, co: [160, 256] }), new Map([['ban-do.webp', webp(160, 160)], ['ban-do@256.webp', webp(256, 256)]]));
    expect(r.loi).toEqual([]);
    expect(r.chep.map((c) => c.ten)).toEqual(['ban-do.webp', 'ban-do@256.webp']);
  });

  it('thiếu file, sai cỡ, quá trần, mã sai, trùng mã → lỗi', () => {
    const r = kiemHinh(
      bang(
        { ma: 'thieu', dot: 1, co: [160] },
        { ma: 'sai-co', dot: 1, co: [160] },
        { ma: 'nang', dot: 1, co: [160] },
        { ma: 'Bản Đồ', dot: 1, co: [160] },
        { ma: 'nang', dot: 1, co: [160] },
      ),
      new Map([['sai-co.webp', webp(128, 128)], ['nang.webp', webp(160, 160, 17 * 1024)]]),
    );
    expect(r.loi.some((l) => l.includes('thieu') && l.includes('thiếu file'))).toBe(true);
    expect(r.loi.some((l) => l.includes('128×128'))).toBe(true);
    expect(r.loi.some((l) => l.startsWith('nang.webp') && l.includes('> 16 KB'))).toBe(true);
    expect(r.loi.some((l) => l.includes('mã không hợp lệ'))).toBe(true);
    expect(r.loi.some((l) => l.includes('trùng mã'))).toBe(true);
  });

  it('tổng vượt 1,5 MB → lỗi; file lạ trong xuat/ → chỉ cảnh báo', () => {
    const n = Math.ceil(TONG_TOI_DA / (15 * 1024)) + 1;
    const hinh = Array.from({ length: n }, (_, i) => ({ ma: `h${i}`, dot: 3, co: [160] }));
    const files = new Map(hinh.map((m) => [`${m.ma}.webp`, webp(160, 160, 15 * 1024)]));
    files.set('la.webp', webp(160, 160));
    const r = kiemHinh(bang(...hinh), files);
    expect(r.loi.some((l) => l.startsWith('tổng'))).toBe(true);
    expect(r.canh).toEqual(['xuat/la.webp không có trong hinh.json — bỏ qua']);
  });

  it('nhóm tu-vung: đợt = tên lô, ngân sách tổng riêng 3 MB (2026-11-21.5)', () => {
    const tu = (ma, dot) => ({ ma, nhom: 'tu-vung', dot, co: [160] });
    const ok = kiemHinh(bang(tu('tu-4e0d', 'hsk-01'), { ma: 'ban-do', dot: 1, co: [160] }), new Map([['tu-4e0d.webp', webp(160, 160, 6000)], ['ban-do.webp', webp(160, 160, 5000)]]));
    expect(ok.loi).toEqual([]);
    expect([ok.tong, ok.tongTu]).toEqual([5000, 6000]);
    const sai = kiemHinh(bang(tu('tu-8336', 3.5), { ma: 'ban-do', dot: 'hsk-01', co: [160] }), new Map([['tu-8336.webp', webp(160, 160)], ['ban-do.webp', webp(160, 160)]]));
    expect(sai.loi.filter((l) => l.includes('thiếu "dot"'))).toHaveLength(2);
    // 304 từ × 6 KB không vượt; vượt 3 MB → lỗi riêng, không tính vào 1,5 MB giao diện
    const n = Math.ceil(TONG_TU_TOI_DA / (15 * 1024)) + 1;
    const hinh = Array.from({ length: n }, (_, i) => tu(`tu-${i}`, 'hsk-01'));
    const r = kiemHinh(bang(...hinh), new Map(hinh.map((m) => [`${m.ma}.webp`, webp(160, 160, 15 * 1024)])));
    expect(r.loi.some((l) => l.startsWith('tổng hình từ vựng'))).toBe(true);
    expect(r.loi.some((l) => l.startsWith('tổng ') && !l.startsWith('tổng hình từ vựng'))).toBe(false);
  });

  it('tranh thẻ cảnh chuyển (R-TRUYEN-3): WebP 16:9, ≤ 160 KB, đợt = tên lô, không tính vào tổng giao diện', () => {
    const r = kiemHinh(
      bang({ ma: 'tranh-a', nhom: 'tranh', dot: 'hoi-1', co: [1280] }, { ma: 'tranh-b', nhom: 'tranh', dot: 'hoi-1', co: [1280] }),
      new Map([['tranh-a.webp', webp(1280, 720, 120 * 1024)], ['tranh-b.webp', webp(1280, 1280, 170 * 1024)]]),
    );
    expect(r.loi).toEqual(['tranh-b.webp: cỡ 1280×1280, cần 1280×720', 'tranh-b.webp: 170.0 KB > 160 KB']);
    expect(r.tong).toBe(0);
    expect(r.chep.map((c) => c.ten)).toEqual(['tranh-a.webp', 'tranh-b.webp']);
  });
});
