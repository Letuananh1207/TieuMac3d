import { describe, expect, it } from 'vitest';
import { DongHo, HenGio, KET_THUC, lacGoc, moRa, nayK, NHIP, PhanHoi, phaoGiay, phongVao, rungDx, type BoHen } from './troHieuUng';

/** Bộ hẹn giả: giờ do test đẩy. */
function boGia(): BoHen & { di(ms: number): void } {
  let now = 0;
  let id = 0;
  const q = new Map<number, { den: number; fn: () => void }>();
  return {
    dat: (fn, ms) => {
      q.set(++id, { den: now + ms, fn });
      return id;
    },
    huy: (i) => void q.delete(i),
    now: () => now,
    di(ms) {
      const den = now + ms;
      for (;;) {
        const next = [...q.entries()].filter(([, h]) => h.den <= den).sort((a, b) => a[1].den - b[1].den)[0];
        if (!next) break;
        q.delete(next[0]);
        now = next[1].den;
        next[1].fn();
      }
      now = den;
    },
  };
}

describe('R-TRO-13: hiệu ứng đúng / sai', () => {
  it('R-TRO-13: ô đề rung ±5 trong 320 ms rồi đứng yên; giảm chuyển động → không rung', () => {
    let m = 0;
    for (let t = 0; t < NHIP.rung; t += 0.005) m = Math.max(m, Math.abs(rungDx(t)));
    expect(m).toBeGreaterThan(3.5);
    expect(m).toBeLessThanOrEqual(5);
    expect(rungDx(0.33)).toBe(0);
    expect(rungDx(-0.01)).toBe(0);
    expect(rungDx(0.05, true)).toBe(0);
  });

  it('R-TRO-13: biểu tượng mạng vừa mất phóng 1 → 1,45 → 1 trong 400 ms; ô điểm nảy 1,18 / 300 ms', () => {
    expect(nayK(0)).toBe(1);
    expect(nayK(0.2)).toBeCloseTo(1.45, 5);
    expect(nayK(0.4)).toBe(1);
    expect(nayK(0.15, NHIP.diemNay, NHIP.diemDinh)).toBeCloseTo(1.18, 5);
    expect(nayK(0.2, NHIP.nay, NHIP.nayDinh, true)).toBe(1);
  });

  it('R-TRO-13: vật sai lắc −16° / +14° / −12° / +9° trong 340 ms', () => {
    const deg = (t: number) => (lacGoc(t) * 180) / Math.PI;
    expect(deg(0.34 / 5)).toBeCloseTo(-16, 3);
    expect(deg((0.34 * 2) / 5)).toBeCloseTo(14, 3);
    expect(deg((0.34 * 3) / 5)).toBeCloseTo(-12, 3);
    expect(deg((0.34 * 4) / 5)).toBeCloseTo(9, 3);
    expect(lacGoc(0.35)).toBe(0);
    expect(lacGoc(0.1, true)).toBe(0);
  });

  it('R-TRO-13: chuyển câu — vật mới phóng 0,88 → 1 (220 ms), vật cũ co 0,9 + mờ hẳn sau 240 ms', () => {
    expect(phongVao(0).k).toBeCloseTo(0.88, 5);
    expect(phongVao(0.22)).toEqual({ k: 1, alpha: 1 });
    expect(moRa(0)).toEqual({ k: 1, alpha: 1 });
    expect(moRa(0.239)?.k).toBeCloseTo(0.9, 2);
    expect(moRa(0.24)).toBeNull();
    expect(phongVao(0, true).k).toBe(1);
  });

  it('R-TRO-13: PhanHoi — đúng: viền xanh, ô điểm nảy; sai: rung + mạng vừa mất nảy; chữ đề hiện dần 160 ms', () => {
    const p = new PhanHoi(false);
    p.dung(1, 'āyí', 'cô');
    expect(p.vien(1.1)?.mau).toBe('#2f8f5f');
    expect(p.diemK(1.15)).toBeGreaterThan(1.1);
    expect(p.deDx(1.05)).toBe(0);
    p.sai(2, 2);
    expect(p.vien(2.1)?.mau).toBe('#a8322a');
    expect(p.mangK(2.2, 2)).toBeCloseTo(1.45, 5);
    expect(p.mangK(2.2, 1)).toBe(1);
    expect(p.diemK(2.15)).toBe(1);
    expect(p.vien(2.7)).toBeNull();
    p.doiCau(3);
    expect(p.deAlpha(3)).toBe(0);
    expect(p.deAlpha(3.08)).toBeCloseTo(0.5, 5);
    expect(p.deAlpha(3.2)).toBe(1);
  });
});

describe('R-TRO-14: luồng kết thúc', () => {
  it('R-TRO-14: thắng chờ 520 ms, thua 450 ms; thẻ 200 ms; sao bật 120 / 250 / 380 ms; tiếng sao 600 ms sau tiếng thắng', () => {
    expect(KET_THUC.choThang).toBe(0.52);
    expect(KET_THUC.choThua).toBe(0.45);
    expect(KET_THUC.saoMs).toEqual([120, 250, 380]);
    expect(KET_THUC.amSaoMs).toBe(600);
    expect(KET_THUC.theMs).toBe(200);
  });

  it('R-TRO-14: pháo giấy 26 mảnh — cỡ 5×7 / 7×11, 5 màu, rơi 1,3–1,84 s, trễ ≤ 280 ms, xoay 240–480°, lệch ≤ 42', () => {
    let s = 7;
    const rand = () => (s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31;
    const p = phaoGiay(26, rand);
    expect(p).toHaveLength(26);
    expect(new Set(p.map((m) => m.mau)).size).toBe(5);
    for (const m of p) {
      expect(`${m.w}x${m.h}`).toBe(m.w === 5 ? '5x7' : '7x11');
      expect(m.dai).toBeGreaterThanOrEqual(1300);
      expect(m.dai).toBeLessThanOrEqual(1840);
      expect(m.tre).toBeGreaterThanOrEqual(0);
      expect(m.tre).toBeLessThanOrEqual(280);
      expect(m.xoay).toBeGreaterThanOrEqual(240);
      expect(m.xoay).toBeLessThanOrEqual(480);
      expect(Math.abs(m.dx)).toBeLessThanOrEqual(42);
    }
  });
});

describe('R-TRO-15: đồng hồ đóng băng + hẹn giờ có khoá', () => {
  it('R-TRO-15: tab ẩn / thẻ kết quả → đồng hồ dừng, mở lại chạy tiếp đúng chỗ (không nhảy cóc)', () => {
    const d = new DongHo();
    d.datLai(1000);
    expect(d.gio(5000)).toBe(4);
    d.dong('an', 5000);
    expect(d.gio(35000)).toBe(4);
    d.dong('the', 36000); // hai lý do cùng lúc
    d.mo('an', 40000);
    expect(d.dangDong).toBe(true);
    expect(d.gio(41000)).toBe(4);
    d.mo('the', 42000);
    expect(d.gio(43000)).toBe(5);
    d.datLai(50000);
    expect(d.gio(50500)).toBe(0.5);
  });

  it('R-TRO-15: đặt lại khoá → huỷ hẹn cũ; xoá hết → không hẹn cũ nào chạy lọt', () => {
    const bo = boGia();
    const h = new HenGio(bo);
    const da: string[] = [];
    h.dat('sao', 600, () => da.push('sao-1'));
    h.dat('sao', 600, () => da.push('sao-2'));
    bo.di(700);
    expect(da).toEqual(['sao-2']);
    h.dat('sao', 600, () => da.push('cu'));
    h.dat('khac', 100, () => da.push('cu-2'));
    h.xoaHet();
    bo.di(1000);
    expect(da).toEqual(['sao-2']);
    expect(h.soHen).toBe(0);
  });

  it('R-TRO-15: tạm (tab ẩn) giữ phần còn lại, tiếp → chạy sau đúng phần đó', () => {
    const bo = boGia();
    const h = new HenGio(bo);
    const da: number[] = [];
    h.dat('sao', 600, () => da.push(bo.now()));
    bo.di(200);
    h.tam();
    bo.di(10000);
    expect(da).toEqual([]);
    h.tiep();
    bo.di(399);
    expect(da).toEqual([]);
    bo.di(1);
    expect(da).toEqual([10600]);
  });
});
