import { describe, expect, it } from 'vitest';
import { freshTuVat, nhatNhieu, nhatTu, NHAT_THUONG, tuVatAct } from './tuVat';
import { BAI_HOC } from './tuVung/bai';
import { learnOnce, newTrial, parseTrial, LEARN_COINS } from './walletRules';

describe('R-VAT-8: nhặt từ bằng nhiều đường', () => {
  it('luật nhặt chung: idempotent, giữ nguồn đầu tiên, từ lạ bỏ', () => {
    const a = nhatTu(freshTuVat(), '你', 'bai');
    expect(a).toEqual({ moi: true, tuVat: { ...freshTuVat(), nhat: ['你'], nguon: { 你: 'bai' } } });
    const b = nhatTu(a.tuVat, '你', 'sach');
    expect(b.moi).toBe(false);
    expect(b.tuVat).toBe(a.tuVat);
    expect(nhatTu(a.tuVat, '树', 'on')).toEqual({ moi: false, tuVat: a.tuVat });
    expect(nhatNhieu(freshTuVat(), ['我', '好', '我'], 'on')).toMatchObject({ nhat: ['我', '好'], nguon: { 我: 'on', 好: 'on' } });
  });

  it('+2 chỉ khi nhặt lần đầu bằng chạm vật; đã nhặt bằng đường khác rồi chạm vật → 0', () => {
    expect(tuVatAct(freshTuVat(), { act: 'nhat', id: '茶' }, 1)).toMatchObject({ ok: true, amount: NHAT_THUONG });
    const hoc = nhatNhieu(freshTuVat(), BAI_HOC.find((b) => b.ten === 'Ăn uống')!.tu, 'bai');
    const r = tuVatAct(hoc, { act: 'nhat', id: '茶' }, 1);
    expect(r).toMatchObject({ ok: true, amount: 0 });
    if (r.ok) expect(r.tuVat.nguon['茶']).toBe('bai');
  });

  it('ví thử: học xong bài (bảng HTML) → từ của bài vào Sổ từ, chỉ +10 học bài; bản cũ đã học → gộp lúc đọc, không thưởng', () => {
    const w = newTrial();
    const r = learnOnce(w, 'bai-01');
    expect(r.amount).toBe(LEARN_COINS);
    expect(r.wallet.coins).toBe(w.coins + LEARN_COINS);
    expect(r.wallet.tuVat.nhat).toEqual([...BAI_HOC[0].tu]);
    expect(r.wallet.tuVat.nguon['你']).toBe('bai');
    // bản lưu cũ: đã học bài 1, Sổ từ chỉ có 水 (từ vật) → đọc lại: đủ cả, 水 giữ nguồn vật, ví không đổi
    const cu = parseTrial({ coins: 30, lessons: ['bai-01'], tuVat: { nhat: ['水'], noi: [], tim: null } });
    expect(cu.coins).toBe(30);
    expect(cu.tuVat.nhat).toEqual(['水', ...BAI_HOC[0].tu]);
    expect(cu.tuVat.nguon).toMatchObject({ 水: 'vat', 你: 'cu' });
  });
});
