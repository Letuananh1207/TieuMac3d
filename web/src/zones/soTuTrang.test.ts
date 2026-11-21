import { describe, expect, it } from 'vitest';
import { chamO, quayLai, trangTu, tuKe, type SoTuNav } from './soTuTrang';
import { soTu } from './tuVatView';
import { tuTheoMa } from './tuVung/tu';
import type { TuVatState } from './tuVat';

const HAN = /\p{Script=Han}/u;

describe('Sổ từ — trang từ (R-VAT-6, V-168)', () => {
  const places = [{ name: 'Nhà của ta', words: ['鱼', '门'] }];
  const s: TuVatState = { nhat: ['你', '好', '鱼'], nguon: { 你: 'bai', 好: 'bai', 鱼: 'vat' }, noi: ['好'], tim: null };

  it('R-VAT-6: chạm ô đã nhặt → trang từ đúng từ (không đổi tab / mặt); quay lại → về đúng mặt lưới trước', () => {
    const v = soTu(s, places, 'Nhà của ta', 0, 0);
    const o = v.cells.find((c) => c.word === '好')!;
    expect(o.got).toBe(true);
    const nav0: SoTuNav = { tab: v.tab, page: v.page, tu: null, chon: null };
    const nav1 = chamO(nav0, o);
    expect(nav1).toEqual({ tab: 0, page: 0, tu: '好', chon: null });
    const lai = quayLai(nav1);
    expect(lai).toEqual({ ...nav0, tu: null });
    // mặt lưới sau khi quay lại = đúng mặt trước
    expect(soTu(s, places, 'Nhà của ta', lai.tab, lai.page).cells).toEqual(v.cells);

    // mặt khác (trang 3 của HSK 1) → chạm → quay lại vẫn trang 3
    const v3 = soTu({ ...s, nhat: [...s.nhat, ...soTu(s, [], '', 0, 2).cells.map((c) => c.word)] }, places, '', 0, 2);
    const o3 = v3.cells[0];
    const n3 = chamO({ tab: 0, page: 2, tu: null, chon: null }, o3);
    expect(n3.tu).toBe(o3.word);
    expect(quayLai(n3)).toMatchObject({ tab: 0, page: 2, tu: null });
  });

  it('R-VAT-6: chạm ô chưa nhặt → không mở trang từ, chỉ chọn ô (dòng gợi ý)', () => {
    const v = soTu(s, places, 'Nhà của ta', 0, 0);
    const chua = v.cells.find((c) => !c.got)!;
    expect(chamO({ tab: 0, page: 0, tu: '你', chon: null }, chua)).toEqual({ tab: 0, page: 0, tu: null, chon: chua.word });
  });

  it('R-VAT-6: trang từ 你 / 好 — chữ, pinyin, nghĩa, câu ví dụ từ sổ HSK, sao, bài học, nguồn nhặt; nhãn tiếng Việt không chữ Hán', () => {
    const ni = trangTu(s, '你', places, '')!;
    const t = tuTheoMa('你')!;
    expect(ni).toMatchObject({ word: '你', han: '你', pinyin: t.pinyin, meaning: t.meaning, cap: 1, example: t.example, star: false, noi: '' });
    expect(ni.example.han).toMatch(HAN);
    expect(ni.bai).toBe('Bài Chào hỏi');
    expect(ni.nhat).toBe('Nhặt khi học bài');
    expect(trangTu(s, '好', places, '')!.star).toBe(true);
    const yu = trangTu(s, '鱼', places, 'Nhà của ta')!;
    expect(yu.noi).toBe('Vật ở Nhà của ta');
    expect(yu.nhat).toBe('Nhặt khi chạm vật trong cảnh');
    for (const d of [ni, yu]) for (const line of [d.noi, d.bai, d.nhat]) expect(line).not.toMatch(HAN);
    expect(trangTu(s, 'khong-co', places, '')).toBeNull();
  });
});

describe('Sổ từ — ← / → trên trang từ (R-DIEU-9, R-VAT-6)', () => {
  const tab0 = soTu({ nhat: [], nguon: {}, noi: [], tim: null }, [], '', 0, 0, 1000).cells.map((c) => c.word);

  it('sang từ đã nhặt kế trong cùng tab, bỏ qua ô chưa nhặt, kèm mặt lưới chứa nó', () => {
    const nhat = [tab0[0], tab0[2], tab0[20]];
    expect(tuKe(nhat, 0, tab0[0], 1, 18)).toEqual({ word: tab0[2], page: 0 });
    expect(tuKe(nhat, 0, tab0[2], 1, 18)).toEqual({ word: tab0[20], page: 1 });
    expect(tuKe(nhat, 0, tab0[20], -1, 18)).toEqual({ word: tab0[2], page: 0 });
    expect(tuKe(nhat, 0, tab0[2], -1, 12)).toEqual({ word: tab0[0], page: 0 });
  });

  it('đầu / cuối: đứng yên (không vòng lại)', () => {
    const nhat = [tab0[3], tab0[5]];
    expect(tuKe(nhat, 0, tab0[3], -1, 18)).toBeNull();
    expect(tuKe(nhat, 0, tab0[5], 1, 18)).toBeNull();
  });
});
