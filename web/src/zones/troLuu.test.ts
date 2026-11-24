import { describe, expect, test } from 'vitest';
import { ketThucVan, manDaMo, parseTroActReply, parseTroLuu, troCap, troRewardLabel, type TroLuu } from './troLuu';
import { GAME_DAILY_CAP, newTrial, parseTrial, troTrialAct } from './walletRules';

const xong = (man: number, sao: number, sai: string[] = []) => ({ game: 'cau-ca' as const, cap: 4, man, sao, sai });

describe('R-TRO-7: thưởng +1 mỗi sao mới, trong trần 60', () => {
  test('lần đầu ★★ → +2; chơi lại ★★★ → +1; chơi lại ★ → 0, giữ 3', () => {
    let luu: TroLuu = {};
    const a = ketThucVan(luu, xong(1, 2), 0, GAME_DAILY_CAP);
    expect(a).toMatchObject({ ok: true, amount: 2 });
    luu = a.ok ? a.luu : luu;
    const b = ketThucVan(luu, xong(1, 3), 2, GAME_DAILY_CAP);
    expect(b).toMatchObject({ ok: true, amount: 1 });
    luu = b.ok ? b.luu : luu;
    const c = ketThucVan(luu, xong(1, 1), 3, GAME_DAILY_CAP);
    expect(c).toMatchObject({ ok: true, amount: 0 });
    expect(c.ok && troCap(c.luu, 'cau-ca', 4).sao).toEqual([3]);
  });
  test('hôm nay đã 59 → ★★★ màn mới +1, đủ trần, sao vẫn ghi 3', () => {
    const r = ketThucVan({}, xong(1, 3), 59, GAME_DAILY_CAP);
    expect(r).toMatchObject({ ok: true, amount: 1, capped: true, saoMoi: 3 });
    expect(r.ok && troCap(r.luu, 'cau-ca', 4).sao).toEqual([3]);
    const d = ketThucVan({}, xong(1, 2), 60, GAME_DAILY_CAP);
    expect(d).toMatchObject({ ok: true, amount: 0, capped: true });
  });
  test('nhãn lý do', () => {
    expect(troRewardLabel('cau-ca', 12, 2)).toBe('Câu cá · Màn 12');
    expect(troRewardLabel('cau-ca', 12, 0)).toBe('Hôm nay trò chơi đã đủ thưởng');
  });
});

describe('R-TRO-8: lưu tiến độ, từ chối màn chưa mở', () => {
  test('màn chưa mở → khoa; sai dạng → bad', () => {
    expect(ketThucVan({}, xong(2, 3), 0, 60)).toEqual({ ok: false, reason: 'khoa' });
    expect(ketThucVan({}, xong(1, 4), 0, 60)).toEqual({ ok: false, reason: 'bad' });
    for (const game of ['dua-ca', 'xau-chuoi', 'mo-ngoc'] as const) expect(ketThucVan({}, { ...xong(1, 2), game }, 0, 60)).toMatchObject({ ok: true, amount: 2 });
    expect(ketThucVan({}, { ...xong(1, 1), game: 'lạ' as 'cau-ca' }, 0, 60)).toEqual({ ok: false, reason: 'bad' });
  });
  test('thua (0 sao) không mở màn sau, ghi từ sai; thắng sạch xoá từ sai của màn', () => {
    const a = ketThucVan({}, xong(1, 0, ['阿姨', '阿姨', '爱好']), 0, 60);
    expect(a.ok && troCap(a.luu, 'cau-ca', 4)).toEqual({ sao: [], sai: { '1': ['阿姨', '爱好'] } });
    expect(a.ok && manDaMo(troCap(a.luu, 'cau-ca', 4).sao, 2)).toBe(false);
    const b = a.ok ? ketThucVan(a.luu, xong(1, 3), 0, 60) : a;
    expect(b.ok && troCap(b.luu, 'cau-ca', 4)).toEqual({ sao: [3], sai: {} });
  });
  test('đọc bản lưu: hỏng / mã lạ bỏ', () => {
    expect(parseTroLuu(null)).toEqual({});
    expect(parseTroLuu({ 'cau-ca': { '4': { sao: [3, 9, 'x', 2, 0], sai: { '1': ['阿姨', 3], x: ['a'] } } }, la: {} })).toEqual({
      'cau-ca': { '4': { sao: [3, 0, 0, 2], sai: { '1': ['阿姨'] } } },
    });
  });
  test('ví thử: qua màn 1 → lưu trong ví, đọc lại vẫn còn; cộng tiền vào ví', () => {
    const w0 = newTrial();
    const r = troTrialAct(w0, xong(1, 2), new Date(2026, 10, 24, 10));
    expect(r.reply).toMatchObject({ ok: true, amount: 2, balance: w0.coins + 2 });
    const w1 = parseTrial(JSON.parse(JSON.stringify(r.wallet)));
    expect(troCap(w1.tro, 'cau-ca', 4).sao).toEqual([2]);
    expect(w1.coins).toBe(w0.coins + 2);
    expect(troTrialAct(w1, xong(3, 1), new Date()).reply).toMatchObject({ ok: false, reason: 'khoa' });
  });
  test('đọc câu trả lời troAct', () => {
    expect(parseTroActReply({ ok: true, tro: {}, amount: 1, balance: 5, gameToday: 1, capped: false })).toMatchObject({ ok: true, amount: 1, balance: 5 });
    expect(parseTroActReply({ ok: false, reason: 'khoa', balance: 5 })).toEqual({ ok: false, reason: 'khoa', balance: 5 });
    expect(parseTroActReply(null)).toBeNull();
  });
});
