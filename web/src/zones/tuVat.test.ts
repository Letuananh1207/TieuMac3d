import { describe, expect, it } from 'vitest';
import { HSK1 } from './sach/hsk1';
import { HSK2 } from './sach/hsk2';
import { freshTuVat, NHAT_THUONG, parseTuVat, parseTuVatReply, TIM_THUONG, tuCuaVat, tuVatAct, tuVatOn, VAT_TU, VAT_WORDS } from './tuVat';
import { newTrial, parseTrial, tuVatTrialAct } from './walletRules';
import { checkDialog, DIALOGS } from './dialogs';
import { tuTheoMa } from './tuVung/tu';
import { chonTuTim, MAC_ONG, macOngCoTim, loiMacOng, loiTim, noiTheoCach, soTu, tuCoVat, vatQuanh, vatTaiDiem, type VatSpot } from './tuVatView';

const RANGE = { near: 3, far: 12, bubbles: 3, dots: 4 };
const sp = (kind: string, x: number, z: number, r = 0.5): VatSpot => ({ kind, x, z, y: 1, r });

describe('học từ vật', () => {
  it('R-VAT-1: mỗi loại vật gắn đúng một từ có trong sổ HSK 1–2; không có cây / hoa / gà / bò / núi / đèn', () => {
    const hsk = new Set([...HSK1, ...HSK2].map((r) => r[0]));
    for (const [kind, id] of Object.entries(VAT_TU)) {
      expect(hsk.has(id), `${kind} → ${id}`).toBe(true);
      expect(tuCuaVat(kind)?.id).toBe(id);
    }
    for (const no of ['树', '花', '鸡', '牛', '山', '灯']) expect(VAT_WORDS).not.toContain(no);
    expect(VAT_WORDS.length).toBe(15);
    expect(tuCuaVat('cay')).toBeUndefined();
  });

  it('R-VAT-2: ≤ 3 m → bong bóng (gần nhất, tối đa 3, trùng từ một); xa ≤ 12 m → chấm tối đa 4', () => {
    const spots = [sp('nuoc', 2, 0), sp('nuoc', 2.5, 0), sp('sach', -3, 0), sp('cua', 0, 3), sp('tra', 0, -3.4), sp('nha', 8, 0), sp('meo', 30, 0), sp('cay', 1, 0)];
    const { bubbles, dots } = vatQuanh(spots, 0, 0, RANGE);
    expect(bubbles.map((b) => b.word)).toEqual(['水', '书', '门']);
    expect(dots.map((d) => d.word)).toEqual(['茶', '家']);
    // ao trấn: tâm cách 7 m, bán kính 5 → mép 2 m → bong bóng
    expect(vatQuanh([sp('nuoc', 7, 0, 5)], 0, 0, RANGE).bubbles[0].word).toBe('水');
    expect(vatQuanh([sp('nuoc', 11, 0, 5)], 0, 0, RANGE)).toMatchObject({ bubbles: [], dots: [{ word: '水' }] });
  });

  it('R-VAT-3: chạm vật đang có bong bóng = chạm bong bóng', () => {
    const { bubbles } = vatQuanh([sp('ca', 4, 0, 3)], 0, 0, RANGE);
    expect(vatTaiDiem(bubbles, 5, 1)?.word).toBe('鱼');
    expect(vatTaiDiem(bubbles, 12, 0)).toBeNull();
  });

  it('R-VAT-3: nhặt lần đầu +2, lần sau 0', () => {
    const a = tuVatAct(freshTuVat(), { act: 'nhat', id: '鱼' }, 100);
    expect(a).toEqual({ ok: true, tuVat: { nhat: ['鱼'], noi: [], tim: null }, amount: NHAT_THUONG });
    if (!a.ok) throw new Error();
    expect(tuVatAct(a.tuVat, { act: 'nhat', id: '鱼' }, 100)).toMatchObject({ ok: true, amount: 0 });
    expect(tuVatAct(a.tuVat, { act: 'nhat', id: '树' }, 100)).toEqual({ ok: false, reason: 'bad' });
  });

  it('R-VAT-4: "Giống rồi" → sao (chưa nhặt thì nhặt luôn), không thưởng; cách Nói theo theo micro / âm', () => {
    const r = tuVatAct(freshTuVat(), { act: 'noi', id: '水' }, 1);
    expect(r).toEqual({ ok: true, tuVat: { nhat: ['水'], noi: ['水'], tim: null }, amount: 0 });
    expect(noiTheoCach(true, false)).toBe('thu');
    expect(noiTheoCach(false, true)).toBe('cu');
    expect(noiTheoCach(false, false)).toBe('tat');
  });

  it('R-VAT-5: nhận lượt 3 từ có vật ở cảnh, tìm đủ +10 một lần; ngày khác lượt bỏ', () => {
    const pool = tuCoVat([sp('nuoc', 0, 0), sp('sach', 1, 1), sp('cua', 2, 2), sp('tra', 3, 3), sp('cay', 4, 4)]);
    expect(pool).toEqual(['水', '门', '茶', '书']);
    const words = chonTuTim(pool, () => 0);
    expect(words).toEqual(['水', '门', '茶']);
    expect(chonTuTim(['水'], () => 0.9)).toEqual(['水']);
    let s = freshTuVat();
    const l = loiTim(s, pool, () => 0);
    expect(l).toEqual({ kind: 'giao', words });
    const n = tuVatAct(s, { act: 'nhan', words }, 50);
    if (!n.ok) throw new Error();
    s = n.tuVat;
    expect(tuVatAct(s, { act: 'nhan', words }, 50)).toEqual({ ok: false, reason: 'da-nhan' });
    expect(loiMacOng(loiTim(s, pool))).toContain('còn 3 vật');
    expect(tuVatAct(s, { act: 'tim', id: '书' }, 50)).toEqual({ ok: false, reason: 'khong-co' });
    let paid = 0;
    for (const w of words) {
      const r = tuVatAct(s, { act: 'tim', id: w }, 50);
      if (!r.ok) throw new Error();
      s = r.tuVat;
      paid += r.amount;
    }
    expect(paid).toBe(TIM_THUONG);
    expect(tuVatAct(s, { act: 'tim', id: '水' }, 50)).toMatchObject({ ok: true, amount: 0 });
    expect(loiTim(s, pool).kind).toBe('xong');
    expect(loiMacOng({ kind: 'xong' })).toContain('Mai lại chơi');
    expect(tuVatOn(s, 51).tim).toBeNull();
    expect(loiTim(s, [])).toEqual({ kind: 'xong' });
    expect(loiTim(freshTuVat(), [])).toEqual({ kind: 'khong-vat' });
  });

  it('R-VAT-6: Sổ từ — tab theo cấp HSK (từ Tu.cap), dải n/N của cấp, mở mặc định cấp thấp nhất còn từ chưa nhặt, ô có / chưa / sao', () => {
    const places = [
      { name: 'Khởi Nguyên Trấn', words: ['水', '茶', '书', '商店', '门'] },
      { name: 'Nhà của ta', words: ['家', '门'] },
      { name: 'Nhà của ta', words: ['鱼', '鸡蛋', '牛奶'] },
    ];
    const cap = (w: string) => tuTheoMa(w)!.cap;
    const s = { nhat: ['水', '鱼'], noi: ['鱼'], tim: null };
    const v = soTu(s, places, 'Nhà của ta', null);
    expect(v.ribbon).toBe('2/15');
    expect(v.caps).toEqual([...new Set(VAT_WORDS.map(cap))].sort());
    expect(v.tabs).toEqual(v.caps.map((c) => `HSK ${c}`));
    expect(v.tab).toBe(0);
    const c1 = VAT_WORDS.filter((w) => cap(w) === v.caps[0]);
    expect(v.cells.map((c) => c.word)).toEqual(c1);
    expect(v.progress).toBe(`${c1.filter((w) => s.nhat.includes(w)).length}/${c1.length}`);
    const moi = v.caps.flatMap((_, t) => soTu(s, places, 'Nhà của ta', t).cells);
    expect(moi.find((c) => c.word === '鱼')).toMatchObject({ got: true, star: true, place: 'Nhà của ta' });
    expect(moi.find((c) => c.word === '门')).toMatchObject({ got: false, star: false, place: 'Nhà của ta' });
    expect(moi.map((c) => c.word).sort()).toEqual([...VAT_WORDS].sort());
    // nhặt hết cấp thấp nhất → mở cấp kế; chỉ số tab tự chọn được
    const heCap1 = { nhat: c1, noi: [], tim: null };
    if (v.caps.length > 1) expect(soTu(heCap1, places, '', null).tab).toBe(1);
    expect(soTu(s, places, '', v.caps.length - 1).tab).toBe(v.caps.length - 1);
    expect(soTu({ nhat: [...VAT_WORDS], noi: [], tim: null }, places, '', null).tab).toBe(0);
  });

  it('R-VAT-3/6: nhãn "HSK n" của thẻ từ / ô Sổ từ lấy cấp từ nguồn sổ HSK — mọi từ gắn vật có cấp 1–2, khớp hsk1 / hsk2', () => {
    const nguon = new Map<string, number>([...HSK1.map((r) => [r[0], 1] as const), ...HSK2.map((r) => [r[0], 2] as const)]);
    for (const [han, cap] of nguon) expect(tuTheoMa(han)?.cap).toBe(cap);
    expect(tuTheoMa('鱼')?.cap).toBe(nguon.get('鱼'));
  });

  it('R-VAT-7: đọc bản lưu / câu trả lời Flutter — mã lạ bỏ, sai dạng → trống / null', () => {
    expect(parseTuVat({ nhat: ['水', '树', '水'], noi: 3, tim: { day: 9, words: ['门', '鱼'], found: ['鱼', '水'], paid: false } })).toEqual({
      nhat: ['水'],
      noi: [],
      tim: { day: 9, words: ['门', '鱼'], found: ['鱼'], paid: false },
    });
    expect(parseTuVat(null)).toEqual(freshTuVat());
    expect(parseTuVatReply({ ok: true, tuVat: { nhat: ['水'] }, balance: 12, amount: 2 })).toEqual({ ok: true, tuVat: { nhat: ['水'], noi: [], tim: null }, amount: 2, balance: 12 });
    expect(parseTuVatReply({ ok: false, reason: 'da-nhan', balance: 3 })).toEqual({ ok: false, reason: 'da-nhan', balance: 3 });
    expect(parseTuVatReply({ ok: true })).toBeNull();
  });

  it('R-VAT-7: ví thử — nhặt +2 vào ví, lưu trong ví thử, đọc lại còn', () => {
    const w = newTrial();
    const r = tuVatTrialAct(w, { act: 'nhat', id: '水' }, Date.UTC(2026, 10, 21, 3));
    expect(r.wallet.coins).toBe(w.coins + 2);
    expect(parseTrial(JSON.parse(JSON.stringify(r.wallet))).tuVat.nhat).toEqual(['水']);
    expect(parseTrial({ coins: 5 }).tuVat).toEqual(freshTuVat());
  });

  it('R-VAT-5: Mặc Ông có "Chơi nghe rồi tìm" ở câu chào, thoại vẫn hợp lệ, câu học vẫn tới được', () => {
    const base = DIALOGS.find((d) => d.npc === MAC_ONG)!;
    const d = macOngCoTim(base);
    const chao = d.lines.find((l) => l.id === d.start)!;
    expect(chao.choices.map((c) => c.text)).toContain('Chơi nghe rồi tìm');
    expect(chao.choices.find((c) => c.action === 'vat')).toBeTruthy();
    expect(checkDialog(d)).toEqual([]);
    expect(d.lines.find((l) => l.id === 'vung')!.choices.some((c) => c.next === 'hoc')).toBe(true);
  });
});
