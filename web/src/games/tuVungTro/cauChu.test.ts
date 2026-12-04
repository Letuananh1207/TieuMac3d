import { describe, expect, test } from 'vitest';
import type { Tu } from '../../zones/tuVung/tu';
import { LUOT_VAN } from './bai';
import { caCan, chuCuaTu, chuNhieu, LAN_Y, soCa, taoLuot, tocDoCa, VanCauChu, viTriCa, X_MAX, X_MIN } from './cauChu';

function rng(seed = 7) {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
}

const mk = (han: string, meaning = han): Tu =>
  ({ id: han, han, pinyin: han, thanh: [], meaning, example: { han: '', pinyin: '', meaning: '' }, cap: 4, bai: '', am: false, amCau: false }) as Tu;

/** "Bài": 12 từ, có từ 1 chữ, từ 3 chữ, từ có chữ lặp. */
const BAI = ['奖学金', '将来', '硕士', '博士', '签证', '适应', '当', '入学', '交流', '教师', '常常', '申请', '留学'].map((h, i) => mk(h, `nghĩa ${i}`));

/** Câu đúng hết lượt đang chơi. */
function cauDungHet(v: VanCauChu): void {
  const i = v.soLuot;
  while (!v.ketThuc && v.soLuot === i) {
    const c = v.caDung();
    if (!c) throw new Error('thiếu cá đúng');
    v.cau(c.id);
  }
}

describe('R-TRO-6: Câu chữ ghép từ — cá mang chữ, chỉ chữ của bài', () => {
  test('cá có đủ chữ của từ (chữ lặp → mỗi lần một cá) + nhiễu từ từ khác cùng bài, không trùng chữ đáp án', () => {
    const l = taoLuot(BAI[0], BAI, 0, LUOT_VAN, rng(3));
    const chu = l.ca.map((c) => c.chu);
    expect(l.chu).toEqual(['奖', '学', '金']);
    for (const c of l.chu) expect(chu).toContain(c);
    const nhieu = chu.filter((c) => !l.chu.includes(c));
    const chuBai = new Set(BAI.flatMap(chuCuaTu));
    for (const c of nhieu) expect(chuBai.has(c)).toBe(true);
    expect(new Set(nhieu).size).toBe(nhieu.length);
    const lap = taoLuot(mk('常常'), BAI, 0, LUOT_VAN, rng(1));
    expect(lap.ca.filter((c) => c.chu === '常')).toHaveLength(2);
    expect(chuNhieu(BAI[0], BAI, 50, rng(2))).not.toContain('学');
  });
  test('6 cá lượt 1–6, 8 cá lượt 7–12; cá nhanh dần theo lượt', () => {
    expect(soCa(0, 12, 2)).toBe(6);
    expect(soCa(6, 12, 2)).toBe(8);
    expect(soCa(0, 12, 4)).toBe(7);
    expect(tocDoCa(0, 12)).toBeLessThan(tocDoCa(11, 12));
    expect(taoLuot(BAI[1], BAI, 0, 12, rng()).ca).toHaveLength(6);
    expect(taoLuot(BAI[1], BAI, 11, 12, rng()).ca).toHaveLength(8);
  });
  test('cá ở 4 làn, luôn trong khung', () => {
    const l = taoLuot(BAI[0], BAI, 11, 12, rng(5));
    expect(new Set(l.ca.map((c) => c.lan)).size).toBe(LAN_Y.length);
    for (const c of l.ca)
      for (let i = 0; i < 300; i++) {
        const p = viTriCa(c, i * 0.13);
        expect(p.x).toBeGreaterThanOrEqual(X_MIN - 1e-6);
        expect(p.x).toBeLessThanOrEqual(X_MAX + 1e-6);
      }
  });
  test('lưỡi rơi trên cá → cá đó cắn; rơi chỗ trống → không; cá đã câu → không', () => {
    const l = taoLuot(BAI[0], BAI, 0, 12, rng(9));
    const p = viTriCa(l.ca[2], 1.5);
    expect(caCan(l.ca, 1.5, p.x, p.y)).toBe(2);
    expect(caCan(l.ca, 1.5, p.x, p.y, new Set([2]))).not.toBe(2);
    expect(caCan(l.ca, 1.5, 422, 30)).toBeNull();
  });
});

describe('R-TRO-6 + R-TRO-4: ván 12 lượt, đúng thứ tự chữ, sai, sao, không thua', () => {
  test('12 lượt, chỉ từ được giao (của bài), không lặp', () => {
    const v = new VanCauChu(BAI.slice(0, 12), BAI, rng());
    expect(v.tong).toBe(12);
    expect(new Set(v.luot.map((l) => l.tu.id)).size).toBe(12);
    for (const l of v.luot) expect(BAI).toContain(l.tu);
  });
  test('câu đúng thứ tự → chữ vào ô lần lượt, đủ chữ → sang lượt sau', () => {
    const v = new VanCauChu(BAI.slice(0, 12), BAI, rng());
    const l = v.hienTai!;
    const id = (chu: string) => l.ca.find((c) => c.chu === chu)!.id;
    expect(v.cau(id('奖'))).toMatchObject({ kq: 'dung', o: 0, xongTu: false });
    expect(v.daGhep).toBe(1);
    expect(v.cau(id('奖'))).toEqual({ kq: 'bo-qua' }); // cá đã câu lên
    expect(v.cau(id('学'))).toMatchObject({ kq: 'dung', o: 1 });
    expect(v.cau(id('金'))).toMatchObject({ kq: 'dung', o: 2, xongTu: true });
    expect(v.daXong).toBe(1);
    expect(v.hienTai?.tu.han).toBe('将来');
  });
  test('sai thứ tự / chữ nhiễu → lượt mất đúng lần đầu, cá vẫn ở hồ, lượt vẫn tiếp', () => {
    const v = new VanCauChu(BAI.slice(0, 12), BAI, rng());
    const l = v.hienTai!;
    const hoc = l.ca.find((c) => c.chu === '学')!;
    expect(v.cau(hoc.id)).toEqual({ kq: 'sai', chu: '学', can: '奖' });
    expect(v.daSaiLuot).toBe(true);
    expect(v.daGhep).toBe(0);
    const nhieu = l.ca.find((c) => !l.chu.includes(c.chu))!;
    expect(v.cau(nhieu.id).kq).toBe('sai');
    cauDungHet(v);
    expect(v.daXong).toBe(1);
    expect(v.daSaiLuot).toBe(false);
  });
  test('từ 1 chữ: câu 1 cá là xong', () => {
    const v = new VanCauChu([mk('当')], BAI, rng());
    expect(v.cau(v.caDung()!.id)).toMatchObject({ kq: 'dung', xongTu: true });
    expect(v.ketThuc).toBe(true);
  });
  test('sao theo % lượt đúng lần đầu; sai nhiều vẫn chạy hết 12 lượt (không thua), không ôn lại từ', () => {
    const v = new VanCauChu(BAI.slice(0, 12), BAI, rng(4));
    for (let i = 0; i < 12; i++) {
      if (i < 3) {
        const l = v.hienTai!;
        const sai = l.ca.find((c) => !l.chu.includes(c.chu))!;
        v.cau(sai.id);
        v.cau(sai.id);
      }
      cauDungHet(v);
    }
    expect(v.ketThuc).toBe(true);
    const kq = v.ketQua();
    expect(kq).toMatchObject({ dungLanDau: 9, tong: 12, xong: 12, sao: 2 });
    expect(kq.sai).toHaveLength(3);
    // từ sai không quay lại: 12 lượt đúng 12 từ khác nhau
    expect(v.luot.map((l) => l.tu.id)).toEqual(BAI.slice(0, 12).map((t) => t.id));
    const tot = new VanCauChu(BAI.slice(0, 12), BAI, rng(6));
    while (!tot.ketThuc) cauDungHet(tot);
    expect(tot.ketQua().sao).toBe(3);
  });
});
