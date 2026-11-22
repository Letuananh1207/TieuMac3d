import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HSK1 } from './sach/hsk1';
import { HSK2 } from './sach/hsk2';
import { freshTuVat, NHAT_THUONG, parseTuVat, parseTuVatReply, TIM_THUONG, tuCuaVat, tuVatAct, tuVatOn, VAT_TU, VAT_WORDS } from './tuVat';
import { newTrial, parseTrial, tuVatTrialAct } from './walletRules';
import { checkDialog, DIALOGS } from './dialogs';
import { BAI_HOC } from './tuVung/bai';
import { TU_SO, tuTheoMa } from './tuVung/tu';
import { QUANH_TA } from './tuVung/tuNgoai';
import { chonTuTim, doiMat, goiYTu, MAC_ONG, SO_TU_O, SO_TU_O_DOC, macOngCoTim, loiMacOng, loiTim, noiTheoCach, soTu, tuCoVat, vatQuanh, vatTaiDiem, dauXa, DAU_XA_PX, type VatSpot } from './tuVatView';

const RANGE = { near: 3, far: 12, bubbles: 3, dots: 4 };
const sp = (kind: string, x: number, z: number, r = 0.5): VatSpot => ({ kind, x, z, y: 1, r });

describe('học từ vật', () => {
  it('R-VAT-1: mỗi loại vật gắn đúng một từ của sổ HSK 1–2 hoặc sổ "Quanh ta" (ngoài HSK: gà, cây, hoa, núi, đèn…)', () => {
    const hsk = new Set([...HSK1, ...HSK2].map((r) => r[0]));
    const quanh = new Set(QUANH_TA.map((r) => r[0]));
    for (const [kind, id] of Object.entries(VAT_TU)) {
      expect(hsk.has(id) || quanh.has(id), `${kind} → ${id}`).toBe(true);
      expect(tuCuaVat(kind)?.id).toBe(id);
    }
    for (const id of quanh) expect(hsk.has(id), `${id} có trong HSK — không để ở sổ Quanh ta`).toBe(false);
    for (const w of ['树', '花', '鸡', '牛', '山', '灯', '南瓜', '桥']) expect(VAT_WORDS).toContain(w);
    expect(VAT_WORDS.filter((w) => quanh.has(w))).toEqual(QUANH_TA.map((r) => r[0])); // gắn hết sổ Quanh ta
    expect(VAT_WORDS.length).toBe(27 + 27);
    expect(tuCuaVat('khong-co')).toBeUndefined();
    expect(tuCuaVat('ga')).toMatchObject({ id: '鸡', cap: 0, bai: '' });
  });

  it('R-VAT-1 (V-202): bảng từ TS trùng `tuVatWords` của Dart (một nguồn luật)', () => {
    const dart = readFileSync(new URL('../../../app/lib/journey/tu_vat.dart', import.meta.url), 'utf8');
    const m = /const List<String> tuVatWords = \[([\s\S]*?)\];/.exec(dart);
    expect(m).not.toBeNull();
    expect([...(m?.[1] ?? '').matchAll(/'([^']+)'/g)].map((x) => x[1])).toEqual([...VAT_WORDS]);
  });

  it('R-VAT-2: ≤ 3 m → bong bóng (gần nhất, tối đa 3, trùng từ một); xa ≤ 12 m → dấu xa tối đa 4', () => {
    const spots = [sp('nuoc', 2, 0), sp('nuoc', 2.5, 0), sp('sach', -3, 0), sp('cua', 0, 3), sp('tra', 0, -3.4), sp('nha', 8, 0), sp('meo', 30, 0), sp('khong-co', 1, 0)];
    const { bubbles, dots } = vatQuanh(spots, 0, 0, RANGE);
    expect(bubbles.map((b) => b.word)).toEqual(['水', '书', '门']);
    expect(dots.map((d) => d.word)).toEqual(['茶', '家']);
    // ao trấn: tâm cách 7 m, bán kính 5 → mép 2 m → bong bóng
    expect(vatQuanh([sp('nuoc', 7, 0, 5)], 0, 0, RANGE).bubbles[0].word).toBe('水');
    expect(vatQuanh([sp('nuoc', 11, 0, 5)], 0, 0, RANGE)).toMatchObject({ bubbles: [], dots: [{ word: '水' }] });
  });

  it('R-VAT-2: vật xa có dấu tròn sách mở — từ chưa nhặt dấu rõ 36 px, đã nhặt dấu nhỏ 26 px mờ (thiết kế 2026-11-21.38)', () => {
    const { dots } = vatQuanh([sp('tra', 0, -5), sp('nuoc', 7, 0)], 0, 0, RANGE);
    expect(dauXa(dots, new Set(['水']))).toEqual([
      { pick: dots[0], da: false },
      { pick: dots[1], da: true },
    ]);
    expect(dots.map((d) => d.word)).toEqual(['茶', '水']);
    expect(DAU_XA_PX.da).toBeLessThan(DAU_XA_PX.moi);
    expect(DAU_XA_PX).toEqual({ moi: 36, da: 26 });
  });

  it('R-VAT-3: chạm vật đang có bong bóng = chạm bong bóng', () => {
    const { bubbles } = vatQuanh([sp('ca', 4, 0, 3)], 0, 0, RANGE);
    expect(vatTaiDiem(bubbles, 5, 1)?.word).toBe('鱼');
    expect(vatTaiDiem(bubbles, 12, 0)).toBeNull();
  });

  it('R-VAT-3: nhặt lần đầu +2, lần sau 0', () => {
    const a = tuVatAct(freshTuVat(), { act: 'nhat', id: '鱼' }, 100);
    expect(a).toEqual({ ok: true, tuVat: { nhat: ['鱼'], nguon: { 鱼: 'vat' }, noi: [], tim: null }, amount: NHAT_THUONG });
    if (!a.ok) throw new Error();
    expect(tuVatAct(a.tuVat, { act: 'nhat', id: '鱼' }, 100)).toMatchObject({ ok: true, amount: 0 });
    expect(tuVatAct(a.tuVat, { act: 'nhat', id: '龙' }, 100)).toEqual({ ok: false, reason: 'bad' });
    // chạm vật chỉ với từ gắn vật (R-VAT-8)
    expect(tuVatAct(a.tuVat, { act: 'nhat', id: '你' }, 100)).toEqual({ ok: false, reason: 'bad' });
  });

  it('R-VAT-4: "Giống rồi" → sao (chưa nhặt thì nhặt luôn), không thưởng; cách Nói theo theo micro / âm', () => {
    const r = tuVatAct(freshTuVat(), { act: 'noi', id: '水' }, 1);
    expect(r).toEqual({ ok: true, tuVat: { nhat: ['水'], nguon: { 水: 'noi' }, noi: ['水'], tim: null }, amount: 0 });
    // thẻ mở từ Sổ từ: từ không gắn vật cũng có sao
    expect(tuVatAct(freshTuVat(), { act: 'noi', id: '你' }, 1)).toMatchObject({ ok: true, tuVat: { nhat: ['你'], noi: ['你'] } });
    expect(noiTheoCach(true, false)).toBe('thu');
    expect(noiTheoCach(false, true)).toBe('cu');
    expect(noiTheoCach(false, false)).toBe('tat');
  });

  it('R-VAT-5: nhận lượt 3 từ có vật ở cảnh, tìm đủ +10 một lần; ngày khác lượt bỏ', () => {
    const pool = tuCoVat([sp('nuoc', 0, 0), sp('sach', 1, 1), sp('cua', 2, 2), sp('tra', 3, 3), sp('khong-co', 4, 4)]);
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

  it('R-VAT-6: Sổ từ — đủ 304 từ, tab theo cấp HSK, dải n/N của cấp (N = mọi từ cấp đó), mở mặc định cấp thấp nhất còn từ chưa nhặt', () => {
    const places = [
      { name: 'Khởi Nguyên Trấn', words: ['水', '茶', '书', '商店', '门'] },
      { name: 'Nhà của ta', words: ['家', '门'] },
      { name: 'Nhà của ta', words: ['鱼', '鸡蛋', '牛奶'] },
    ];
    const cap = (w: string) => tuTheoMa(w)!.cap;
    const s = { nhat: ['水', '鱼'], nguon: {}, noi: ['鱼'], tim: null };
    const v = soTu(s, places, 'Nhà của ta', null);
    const hsk = TU_SO.filter((t) => t.cap > 0);
    expect(v.ribbon).toBe(`2/${hsk.length}`); // dải mọi cấp chỉ tính HSK, không tính sổ Quanh ta
    expect(hsk.length).toBe(304);
    expect(v.caps).toEqual([1, 2, 0]);
    expect(v.tabs).toEqual(['HSK 1', 'HSK 2', 'Quanh ta']); // tab Quanh ta cuối
    const q = soTu({ nhat: ['鸡', '水'], nguon: {}, noi: [], tim: null }, places, '', 2);
    expect(q.progress).toBe(`1/${TU_SO.filter((t) => t.cap === 0).length}`);
    expect(q.cells[0]).toMatchObject({ word: '鸡', got: true });
    expect(q.cells.find((c) => c.word === '鹅')?.goi).toBe('Tìm vật này quanh các vùng');
    expect(soTu({ nhat: ['鸡'], nguon: {}, noi: [], tim: null }, places, '', null).ribbon).toBe(`0/${hsk.length}`);
    expect(v.tab).toBe(0);
    const c1 = TU_SO.filter((t) => t.cap === 1);
    expect(v.progress).toBe(`${['水', '鱼'].filter((w) => cap(w) === 1).length}/${c1.length}`);
    expect(v.cells.length).toBe(SO_TU_O);
    // mọi ô của mọi tab, mọi mặt = đủ sổ, không trùng
    const all = v.caps.flatMap((_, t) => {
      const n = soTu(s, places, '', t).pages;
      return Array.from({ length: n }, (_, p) => soTu(s, places, 'Nhà của ta', t, p).cells).flat();
    });
    expect(all.map((c) => c.word).sort()).toEqual(TU_SO.map((t) => t.id).sort());
    expect(all.find((c) => c.word === '鱼')).toMatchObject({ got: true, star: true, place: 'Nhà của ta' });
    expect(all.find((c) => c.word === '门')).toMatchObject({ got: false, star: false, place: 'Nhà của ta', goi: 'Tìm vật này ở Nhà của ta' });
    // nhặt hết cấp thấp nhất → mở cấp kế; chỉ số tab tự chọn được
    const heCap1 = { nhat: c1.map((t) => t.id), nguon: {}, noi: [], tim: null };
    expect(soTu(heCap1, places, '', null).tab).toBe(1);
    expect(soTu(s, places, '', 1).tab).toBe(1);
    expect(soTu({ nhat: TU_SO.map((t) => t.id), nguon: {}, noi: [], tim: null }, places, '', null).tab).toBe(0);
    // nhặt hết HSK → mở tab Quanh ta
    expect(soTu({ nhat: hsk.map((t) => t.id), nguon: {}, noi: [], tim: null }, places, '', null).tab).toBe(2);
  });

  it('R-VAT-6: lật trang ‹ n/m › — 18 ô / mặt (ngang, hai trang 3 × 3), kẹp trang, mặc định mặt có ô chưa nhặt đầu tiên; thứ tự giáo trình', () => {
    const s = freshTuVat();
    const v = soTu(s, [], '', 0, 0);
    const n1 = TU_SO.filter((t) => t.cap === 1).length;
    expect(v.pages).toBe(Math.ceil(n1 / SO_TU_O));
    expect(v.pageLabel).toBe(`1/${v.pages}`);
    // giáo trình: bài 1 "Chào hỏi" đầu tiên
    expect(v.cells.slice(0, 6).map((c) => c.word)).toEqual([...BAI_HOC[0].tu]);
    expect(soTu(s, [], '', 0, 99).page).toBe(v.pages - 1);
    expect(soTu(s, [], '', 0, -3).page).toBe(0);
    const cuoi = soTu(s, [], '', 0, v.pages - 1);
    expect(cuoi.cells.length).toBe(n1 - SO_TU_O * (v.pages - 1));
    // đã nhặt 18 từ đầu → mở thẳng mặt 2
    expect(SO_TU_O).toBe(18);
    const da = soTu({ ...s, nhat: v.cells.map((c) => c.word) }, [], '', 0, null);
    expect(da.page).toBe(1);
  });

  it('R-VAT-6: màn dọc — 12 ô / mặt (một trang 3 × 4); xoay màn giữ ô đầu của mặt cũ trên mặt mới', () => {
    const s = freshTuVat();
    const n1 = TU_SO.filter((t) => t.cap === 1).length;
    const d = soTu(s, [], '', 0, 0, SO_TU_O_DOC);
    expect(SO_TU_O_DOC).toBe(12);
    expect(d.cells).toHaveLength(12);
    expect(d.pages).toBe(Math.ceil(n1 / 12));
    // ngang mặt 4 (ô 72…89) → dọc mặt 6 (ô 72…83)
    const ngang = soTu(s, [], '', 0, 4);
    const p = doiMat(4, SO_TU_O, SO_TU_O_DOC);
    expect(p).toBe(6);
    expect(soTu(s, [], '', 0, p, SO_TU_O_DOC).cells[0].word).toBe(ngang.cells[0].word);
    // dọc mặt 6 (ô 72…) → ngang mặt 4 (ô 72…) chứa ô đó
    const back = soTu(s, [], '', 0, doiMat(6, SO_TU_O_DOC, SO_TU_O)).cells.map((c) => c.word);
    expect(back).toContain(soTu(s, [], '', 0, 6, SO_TU_O_DOC).cells[0].word);
  });

  it('R-VAT-6: gợi ý ô chưa nhặt — từ gắn vật "Tìm vật này ở <nơi>", không thì "Học ở bài <tên bài>"; không chữ Hán', () => {
    expect(goiYTu('鸡蛋', 'Nhà của ta')).toBe('Tìm vật này ở Nhà của ta');
    expect(goiYTu('鸡蛋', '')).toBe('Tìm vật này quanh các vùng');
    expect(goiYTu('你', '')).toBe('Học ở bài Chào hỏi');
    for (const t of TU_SO) expect(goiYTu(t.id, ''), t.id).not.toMatch(/\p{Script=Han}/u);
  });

  it('R-VAT-3/6: nhãn "HSK n" của thẻ từ / ô Sổ từ lấy cấp từ nguồn sổ HSK — mọi từ gắn vật có cấp 1–2, khớp hsk1 / hsk2', () => {
    const nguon = new Map<string, number>([...HSK1.map((r) => [r[0], 1] as const), ...HSK2.map((r) => [r[0], 2] as const)]);
    for (const [han, cap] of nguon) expect(tuTheoMa(han)?.cap).toBe(cap);
    expect(tuTheoMa('鱼')?.cap).toBe(nguon.get('鱼'));
  });

  it('R-VAT-7: đọc bản lưu / câu trả lời Flutter — mã lạ bỏ, sai dạng → trống / null', () => {
    expect(parseTuVat({ nhat: ['水', '龙', '水'], noi: 3, tim: { day: 9, words: ['门', '鱼'], found: ['鱼', '水'], paid: false } })).toEqual({
      nhat: ['水'],
      nguon: { 水: 'vat' },
      noi: [],
      tim: { day: 9, words: ['门', '鱼'], found: ['鱼'], paid: false },
    });
    expect(parseTuVat(null)).toEqual(freshTuVat());
    expect(parseTuVatReply({ ok: true, tuVat: { nhat: ['水'] }, balance: 12, amount: 2 })).toEqual({ ok: true, tuVat: { nhat: ['水'], nguon: { 水: 'vat' }, noi: [], tim: null }, amount: 2, balance: 12 });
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
