import { describe, expect, test } from 'vitest';
import { CAP_GIAO_TRINH, capLuuTro, ketThucVan, parseTroActReply, parseTroLuu, troCap, type TroLuu } from './troLuu';
import { newTrial, parseTrial, troTrialAct } from './walletRules';
import { maNgayVN } from './gioVN';

const xong = (man: number, sao: number, sai: string[] = []) => ({ game: 'cau-ca' as const, cap: 4, man, sao, sai });
const NOW = Date.UTC(2026, 10, 24, 3); // 10:00 giờ VN

describe('R-TRO-7: điểm của trò = sao đạt + sao mới, trần 30 / ngày', () => {
  test('lần đầu ★★ → +4 Vảy cá; chơi lại ★★★ → +4; chơi lại ★ → +1, giữ 3; thua 0; không Văn tiền', () => {
    let w = newTrial();
    const diem: number[] = [];
    for (const sao of [2, 3, 1, 0]) {
      const r = troTrialAct(w, xong(1, sao), NOW);
      w = r.wallet;
      diem.push(r.reply.ok ? (r.reply.diem?.diem ?? -1) : -1);
    }
    expect(diem).toEqual([4, 4, 1, 0]);
    expect(troCap(w.tro, 'cau-ca', 4).sao).toEqual([3]);
    expect(w.coins).toBe(newTrial().coins);
    expect(w.diem.quy['cau-ca']?.tong).toBe(9);
  });
  test('hôm nay đã 28 → ★★★ màn mới +2 (28 → 30), đủ trần, sao vẫn ghi 3', () => {
    const w = { ...newTrial(), diem: { quy: { 'cau-ca': { tong: 28, ngay: maNgayVN(NOW), homNay: 28 } }, doi: {} } };
    const r = troTrialAct(w, xong(1, 3), NOW);
    expect(r.reply).toMatchObject({ ok: true, saoMoi: 3, diem: { diem: 2, homNay: 30, du: true, don: 'Vảy cá' } });
    expect(troCap(r.wallet.tro, 'cau-ca', 4).sao).toEqual([3]);
  });
  test('ketThucVan đếm sao mới', () => {
    let luu: TroLuu = {};
    const a = ketThucVan(luu, xong(1, 2));
    expect(a).toMatchObject({ ok: true, saoMoi: 2 });
    luu = a.ok ? a.luu : luu;
    expect(ketThucVan(luu, xong(1, 3))).toMatchObject({ ok: true, saoMoi: 1 });
    expect(ketThucVan(luu, xong(1, 1))).toMatchObject({ ok: true, saoMoi: 0 });
  });
});

describe('R-TRO-8: lưu sao theo bài, không khoá', () => {
  test('bài nào cũng ghi được (không khoá); sai dạng → bad', () => {
    expect(ketThucVan({}, xong(15, 1))).toMatchObject({ ok: true, saoMoi: 1 });
    expect(ketThucVan({}, xong(1, 4))).toEqual({ ok: false, reason: 'bad' });
    for (const game of ['dua-ca', 'xau-chuoi', 'mo-ngoc'] as const) expect(ketThucVan({}, { ...xong(1, 2), game })).toMatchObject({ ok: true, saoMoi: 2 });
    expect(ketThucVan({}, { ...xong(1, 1), game: 'lạ' as 'cau-ca' })).toEqual({ ok: false, reason: 'bad' });
  });
  test('Long Cung (HSK 4) lưu ở cấp giáo trình (0), tách dữ liệu cũ theo màn ở cấp 4', () => {
    expect(capLuuTro(4)).toBe(CAP_GIAO_TRINH);
    expect(capLuuTro(3)).toBe(3);
    const cu: TroLuu = parseTroLuu({ 'cau-ca': { '4': { sao: [3, 3, 2], sai: {} } } });
    const r = ketThucVan(cu, { ...xong(7, 2), cap: CAP_GIAO_TRINH });
    expect(r.ok && troCap(r.luu, 'cau-ca', CAP_GIAO_TRINH).sao).toEqual([0, 0, 0, 0, 0, 0, 2]);
    expect(r.ok && troCap(r.luu, 'cau-ca', 4).sao).toEqual([3, 3, 2]);
  });
  test('ghi từ sai cũ vẫn đọc được (tương thích); thắng sạch xoá từ sai của màn', () => {
    const a = ketThucVan({}, xong(1, 0, ['阿姨', '阿姨', '爱好']));
    expect(a.ok && troCap(a.luu, 'cau-ca', 4)).toEqual({ sao: [], sai: { '1': ['阿姨', '爱好'] } });
    const b = a.ok ? ketThucVan(a.luu, xong(1, 3)) : a;
    expect(b.ok && troCap(b.luu, 'cau-ca', 4)).toEqual({ sao: [3], sai: {} });
  });
  test('đọc bản lưu: hỏng / mã lạ bỏ', () => {
    expect(parseTroLuu(null)).toEqual({});
    expect(parseTroLuu({ 'cau-ca': { '4': { sao: [3, 9, 'x', 2, 0], sai: { '1': ['阿姨', 3], x: ['a'] } } }, la: {} })).toEqual({
      'cau-ca': { '4': { sao: [3, 0, 0, 2], sai: { '1': ['阿姨'] } } },
    });
  });
  test('ví thử: qua màn 1 → lưu trong ví, đọc lại vẫn còn (cả điểm)', () => {
    const r = troTrialAct(newTrial(), xong(1, 2), NOW);
    const w1 = parseTrial(JSON.parse(JSON.stringify(r.wallet)));
    expect(troCap(w1.tro, 'cau-ca', 4).sao).toEqual([2]);
    expect(w1.diem.quy['cau-ca']?.tong).toBe(4);
    expect(troTrialAct(w1, xong(3, 1), NOW).reply).toMatchObject({ ok: true, saoMoi: 1 });
  });
  test('đọc câu trả lời troAct', () => {
    expect(parseTroActReply({ ok: true, tro: {}, saoMoi: 1, game: 'cau-ca', diem: 4, tong: 133, homNay: 12, du: false })).toMatchObject({
      ok: true,
      saoMoi: 1,
      diem: { game: 'cau-ca', don: 'Vảy cá', diem: 4, tong: 133 },
    });
    expect(parseTroActReply({ ok: true, tro: {} })).toMatchObject({ ok: true, diem: null });
    expect(parseTroActReply({ ok: false, reason: 'khoa' })).toEqual({ ok: false, reason: 'khoa' });
    expect(parseTroActReply(null)).toBeNull();
  });
});
