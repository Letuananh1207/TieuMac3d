import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { freshTuVat, NHAT_THUONG, parseTuVat, parseTuVatReply, tuCuaVat, tuVatAct, VAT_TU, VAT_WORDS } from './tuVat';
import { newTrial, parseTrial, tuVatTrialAct } from './walletRules';
import { HSK30_1 } from './sach/hsk30-1';
import { HSK30_2 } from './sach/hsk30-2';
import { NAP_SAN } from './sach/napSan';
import { BAI_HOC } from './tuVung/bai';
import { TU_SO, tuTheoMa } from './tuVung/tu';
import { QUANH_TA, TU_CU_GIAO_TRINH } from './tuVung/tuNgoai';
import { doiMat, goiYTu, SO_TU_O, SO_TU_O_DOC, noiTheoCach, soTu, tuCoVat, vatQuanh, vatTaiDiem, dauXa, DAU_XA_PX, type VatSpot } from './tuVatView';

const RANGE = { near: 3, far: 12, bubbles: 3, dots: 4 };
const sp = (kind: string, x: number, z: number, r = 0.5): VatSpot => ({ kind, x, z, y: 1, r });

describe('học từ vật', () => {
  it('R-VAT-1: mỗi loại vật gắn đúng một từ của sổ HSK hoặc sổ "Quanh ta" (ngoài HSK 3.0 cấp đã soạn: vịt, bí đỏ, trúc…)', () => {
    const hsk = new Set(TU_SO.filter((t) => t.cap > 0).map((t) => t.id));
    const quanh = new Set(QUANH_TA.map((r) => r[0]));
    for (const [kind, id] of Object.entries(VAT_TU)) {
      expect(hsk.has(id) || quanh.has(id), `${kind} → ${id}`).toBe(true);
      expect(tuCuaVat(kind)?.id).toBe(id);
    }
    for (const id of quanh) expect(hsk.has(id), `${id} có trong HSK — không để ở sổ Quanh ta`).toBe(false);
    for (const w of ['树', '花', '鸡', '牛', '山', '灯', '南瓜', '桥']) expect(VAT_WORDS).toContain(w);
    for (const w of QUANH_TA.map((r) => r[0]).filter((x) => !TU_CU_GIAO_TRINH.includes(x))) expect(VAT_WORDS, w).toContain(w); // gắn hết sổ Quanh ta (từ giáo trình cũ chuyển sang thì không bắt buộc)
    expect(VAT_WORDS.length).toBe(30 + 27); // V-317: 写 坐 笔
    expect(tuCuaVat('khong-co')).toBeUndefined();
    expect(tuCuaVat('ga')).toMatchObject({ id: '鸡', cap: 2, bai: '' }); // V-261: 鸡 thuộc HSK 3.0 cấp 2 → rời sổ Quanh ta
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
    const a = tuVatAct(freshTuVat(), { act: 'nhat', id: '鱼' });
    expect(a).toEqual({ ok: true, tuVat: { nhat: ['鱼'], nguon: { 鱼: 'vat' }, noi: [] }, amount: NHAT_THUONG });
    if (!a.ok) throw new Error();
    expect(tuVatAct(a.tuVat, { act: 'nhat', id: '鱼' })).toMatchObject({ ok: true, amount: 0 });
    expect(tuVatAct(a.tuVat, { act: 'nhat', id: '龙' })).toEqual({ ok: false, reason: 'bad' });
    // chạm vật chỉ với từ gắn vật (R-VAT-8)
    expect(tuVatAct(a.tuVat, { act: 'nhat', id: '你' })).toEqual({ ok: false, reason: 'bad' });
  });

  it('R-VAT-4: "Giống rồi" → sao (chưa nhặt thì nhặt luôn), không thưởng; cách Nói theo theo micro / âm', () => {
    const r = tuVatAct(freshTuVat(), { act: 'noi', id: '水' });
    expect(r).toEqual({ ok: true, tuVat: { nhat: ['水'], nguon: { 水: 'noi' }, noi: ['水'] }, amount: 0 });
    // thẻ mở từ Sổ từ: từ không gắn vật cũng có sao
    expect(tuVatAct(freshTuVat(), { act: 'noi', id: '你' })).toMatchObject({ ok: true, tuVat: { nhat: ['你'], noi: ['你'] } });
    expect(noiTheoCach(true, false)).toBe('thu');
    expect(noiTheoCach(false, true)).toBe('cu');
    expect(noiTheoCach(false, false)).toBe('tat');
  });

  it('R-VAT-7: nghe rồi tìm đã bỏ (V-250) — thao tác nhan / tim cũ bị từ chối; từ có vật ở cảnh vẫn tính cho Sổ từ', () => {
    expect(tuCoVat([sp('nuoc', 0, 0), sp('sach', 1, 1), sp('cua', 2, 2), sp('tra', 3, 3), sp('khong-co', 4, 4)])).toEqual(['水', '门', '茶', '书']);
    expect(tuVatAct(freshTuVat(), { act: 'nhan', words: ['水'] } as never)).toEqual({ ok: false, reason: 'bad' });
    expect(tuVatAct(freshTuVat(), { act: 'tim', id: '水' } as never)).toEqual({ ok: false, reason: 'bad' });
    expect(freshTuVat()).not.toHaveProperty('tim');
  });

  it('R-VAT-6: Sổ từ — đủ 304 từ, tab theo cấp HSK, dải n/N của cấp (N = mọi từ cấp đó), mở mặc định cấp thấp nhất còn từ chưa nhặt', () => {
    const places = [
      { name: 'Khởi Nguyên Trấn', words: ['水', '茶', '书', '商店', '门'] },
      { name: 'Nhà của ta', words: ['家', '门'] },
      { name: 'Nhà của ta', words: ['鱼', '鸡蛋', '牛奶'] },
    ];
    const cap = (w: string) => tuTheoMa(w)!.cap;
    const s = { nhat: ['水', '鱼'], nguon: {}, noi: ['鱼'] };
    const v = soTu(s, places, 'Nhà của ta', null);
    const hsk = TU_SO.filter((t) => t.cap > 0);
    expect(v.ribbon).toBe(`2/${hsk.length}`); // dải mọi cấp chỉ tính HSK, không tính sổ Quanh ta
    expect(hsk.length).toBe(new Set(hsk.map((t) => t.id)).size);
    expect(v.caps).toEqual([1, 2, 3, 4, 0]); // cấp 3–4: chưa `napCap` thì chỉ có từ nạp sẵn
    expect(v.tabs).toEqual(['HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'Quanh ta']); // tab Quanh ta cuối
    const iq = v.caps.indexOf(0);
    const q = soTu({ nhat: ['鸭子', '水'], nguon: {}, noi: [] }, places, '', iq);
    expect(q.progress).toBe(`1/${TU_SO.filter((t) => t.cap === 0).length}`);
    expect(q.cells.find((c) => c.word === '鸭子')).toMatchObject({ got: true });
    expect(q.cells.find((c) => c.word === '鹅')?.goi).toBe('Tìm vật này quanh các vùng');
    expect(soTu({ nhat: ['鸭子'], nguon: {}, noi: [] }, places, '', null).ribbon).toBe(`0/${hsk.length}`);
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
    const heCap1 = { nhat: c1.map((t) => t.id), nguon: {}, noi: [] };
    expect(soTu(heCap1, places, '', null).tab).toBe(1);
    expect(soTu(s, places, '', 1).tab).toBe(1);
    expect(soTu({ nhat: TU_SO.map((t) => t.id), nguon: {}, noi: [] }, places, '', null).tab).toBe(0);
    // nhặt hết HSK → mở tab Quanh ta
    expect(soTu({ nhat: hsk.map((t) => t.id), nguon: {}, noi: [] }, places, '', null).tab).toBe(iq);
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

  it('R-VAT-3/6: nhãn "HSK n" của thẻ từ / ô Sổ từ lấy cấp từ nguồn sổ HSK 3.0 — khớp hsk30-1 / hsk30-2 / napSan', () => {
    const nguon = new Map<string, number>([...HSK30_1.map((r) => [r[0], 1] as const), ...HSK30_2.map((r) => [r[0], 2] as const), ...NAP_SAN.map(([c, ma]) => [ma, c] as const)]);
    for (const [ma, cap] of nguon) expect(tuTheoMa(ma)?.cap).toBe(cap);
    expect(tuTheoMa('鱼')?.cap).toBe(nguon.get('鱼'));
    expect(tuTheoMa('牛')?.cap).toBe(3); // Quanh ta cũ → HSK 3.0 cấp 3, nạp sẵn (vật gắn từ)
  });

  it('R-VAT-7: đọc bản lưu / câu trả lời Flutter — mã lạ bỏ, sai dạng → trống / null', () => {
    expect(parseTuVat({ nhat: ['水', '龙', '水'], noi: 3, tim: { day: 9, words: ['门', '鱼'], found: ['鱼', '水'], paid: false } })).toEqual({
      nhat: ['水'],
      nguon: { 水: 'vat' },
      noi: [],
    });
    expect(parseTuVat(null)).toEqual(freshTuVat());
    expect(parseTuVatReply({ ok: true, tuVat: { nhat: ['水'] }, balance: 12, amount: 2 })).toEqual({ ok: true, tuVat: { nhat: ['水'], nguon: { 水: 'vat' }, noi: [] }, amount: 2, balance: 12 });
    expect(parseTuVatReply({ ok: false, reason: 'bad', balance: 3 })).toEqual({ ok: false, reason: 'bad', balance: 3 });
    expect(parseTuVatReply({ ok: false, reason: 'da-nhan', balance: 3 })).toBeNull(); // lý do của nghe rồi tìm cũ (V-250)
    expect(parseTuVatReply({ ok: true })).toBeNull();
  });

  it('R-VAT-7: ví thử — nhặt +2 vào ví, lưu trong ví thử, đọc lại còn', () => {
    const w = newTrial();
    const r = tuVatTrialAct(w, { act: 'nhat', id: '水' });
    expect(r.wallet.coins).toBe(w.coins + 2);
    expect(parseTrial(JSON.parse(JSON.stringify(r.wallet))).tuVat.nhat).toEqual(['水']);
    expect(parseTrial({ coins: 5 }).tuVat).toEqual(freshTuVat());
  });
});
