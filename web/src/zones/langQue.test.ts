import { describe, expect, it } from 'vitest';
import { GIA_THU_MUA, HANG_CON_GIONG, HANG_HAT, SAP_CHO, sapCuaNpc } from './choQue';
import { LANG_DIALOGS, LANG_VIEC_PHU, LOI_MO_DAU, VAT_LANG } from './langThoai';
import { canhLucVao, parseIntro, parseIntroReply, pickIntro } from './moDau';
import { FARM_GOODS, NONG_PRICES } from './nong';
import { buocNhapMon, CHUONG, LANG_QUE_CO_CANH } from './nhiemVu/chuong';
import { nvMoi, type NhiemVuLuu } from './nhiemVu/luu';
import { tienDoTrong, trangThaiBuoc } from './nhiemVu/trangThai';
import { isRuong, ruongId, RUONG_NUMS } from './ruong';
import { SEED_ITEMS } from './shopView';
import { VAT_TU } from './tuVat';
import { tuTheoMa } from './tuVung/tu';
import { CROPS, cropOf, freshGarden, harvest, parseGarden, plotState, sow, water, applyAct, catchBug, pullWeed, ripeCount, type Garden } from './vuon';
import { newTrial, parseTrial } from './walletRules';

/** Cùng ví dụ sổ `docs/testing/quy_tac/LANG.md` như `app/test/rules/lang_test.dart`. */
const HAN = /\p{Script=Han}/u;
const MIN = 60_000;

describe('mở đầu (R-LANG-3/4)', () => {
  it('R-LANG-4: đã lưu → giữ; chưa có + có dữ liệu → đã mở đầu; máy mới → chưa', () => {
    expect(pickIntro(true, false)).toBe(true);
    expect(pickIntro(false, true)).toBe(false);
    expect(pickIntro(undefined, true)).toBe(true);
    expect(pickIntro('la', true)).toBe(true);
    expect(pickIntro(undefined, false)).toBe(false);
  });

  it('R-LANG-4: getProgress — có intro thì đọc; Flutter bản cũ không gửi → đã mở đầu', () => {
    expect(parseIntro({ intro: false })).toBe(false);
    expect(parseIntro({})).toBe(true);
    expect(parseIntro({ intro: 'x' })).toBe(true);
    expect(parseIntroReply({ ok: true, intro: true })).toBe(true);
    expect(parseIntroReply(null)).toBeNull();
    expect(parseIntroReply({ ok: false })).toBeNull();
  });

  it('R-LANG-4: ví thử — ví mới chưa mở đầu; ví cũ thiếu trường → đã mở đầu', () => {
    expect(newTrial().moDau).toBe(false);
    expect(parseTrial({ coins: 120 }).moDau).toBe(true);
    expect(parseTrial({ ...newTrial() }).moDau).toBe(false);
  });

  it('R-LANG-3: cảnh lúc vào — người mới (làng có cảnh) → gian trong nhà mình; người cũ / ?vung= / làng chưa có → như cũ', () => {
    expect(canhLucVao('', false, true)).toBe('nha-ta-trong');
    expect(canhLucVao('', true, true)).toBeNull();
    expect(canhLucVao('?mo-dau', true, true)).toBe('nha-ta-trong');
    expect(canhLucVao('?vung=bong-lai', false, true)).toBeNull();
    expect(canhLucVao('', false, false)).toBeNull();
  });

  it('R-LANG-3: lời mở đầu ≤ 3 trang, tiếng Việt, gọi theo giới', () => {
    expect(LOI_MO_DAU.length).toBeGreaterThan(0);
    expect(LOI_MO_DAU.length).toBeLessThanOrEqual(3);
    for (const t of LOI_MO_DAU) expect(HAN.test(t)).toBe(false);
    expect(LOI_MO_DAU.join(' ')).toContain('{goi}');
    expect(LOI_MO_DAU.join(' ')).toContain('Khởi Nguyên Trấn');
  });
});

describe('thửa ruộng (R-LANG-7)', () => {
  const T0 = 1_763_190_000_000;
  const lua = cropOf('lua')!;
  const coHat = (n: number): Garden => ({ ...freshGarden(), seeds: { lua: n, cai: 3 } });

  it('R-LANG-7: 6 thửa r-1 … r-6 trống trong vườn mới; bản lưu cũ thiếu thửa → thêm thửa trống', () => {
    expect(RUONG_NUMS.map(ruongId)).toEqual(['r-1', 'r-2', 'r-3', 'r-4', 'r-5', 'r-6']);
    for (const n of RUONG_NUMS) expect(freshGarden().plots[ruongId(n)]?.crop).toBeNull();
    const cu = parseGarden({ plots: { 'o-1': { crop: 'cai', plantedAt: T0, watered: 1 } }, seeds: {}, barn: {} });
    expect(cu.plots['o-1'].crop).toBe('cai');
    expect(cu.plots['r-6']).toEqual({ crop: null, plantedAt: 0, watered: 0, boost: 0, bug: 0, weed: 0 });
    expect(isRuong('r-7')).toBe(false);
    expect(isRuong('o-1')).toBe(false);
  });

  it('R-LANG-7: chỉ cấy Lúa — 1 hạt / thửa; cây khác → bad', () => {
    const r = sow(coHat(2), 'r-1', 'lua', T0);
    expect(r.ok && r.garden.seeds.lua).toBe(1);
    expect(sow(coHat(2), 'r-2', 'cai', T0)).toEqual({ ok: false, reason: 'bad', short: 0 });
    expect(sow(coHat(2), 'r-9', 'lua', T0)).toMatchObject({ ok: false, reason: 'bad' });
  });

  it('R-LANG-7: giữ nước 2 lượt → gặt +6 Lúa; không giữ nước → +4; Lúa vào cùng kho vườn', () => {
    let g = coHat(2);
    const s = sow(g, 'r-1', 'lua', T0);
    if (!s.ok) throw new Error();
    g = s.garden;
    const w1 = water(g, 'r-1', T0);
    if (!w1.ok) throw new Error();
    const w2 = water(w1.garden, 'r-1', T0 + 90 * MIN);
    if (!w2.ok) throw new Error();
    expect(plotState(w2.garden, 'r-1', T0 + 179 * MIN)).toBe('lon');
    const h = harvest(w2.garden, 'r-1', T0 + lua.minutes * MIN);
    expect(h).toMatchObject({ ok: true, got: 6 });
    expect(h.ok && h.garden.barn.lua).toBe(6);
    expect(h.ok && h.garden.plots['r-1'].crop).toBeNull();

    const k = sow(coHat(1), 'r-2', 'lua', T0);
    if (!k.ok) throw new Error();
    expect(harvest(k.garden, 'r-2', T0 + lua.minutes * MIN)).toMatchObject({ ok: true, got: 4 });
  });

  it('R-LANG-7: không sâu, không cỏ; tấm báo chín chỉ đếm luống vườn; bán ở cùng tab (6 Văn / Lúa)', () => {
    const s = sow(coHat(1), 'r-3', 'lua', T0);
    if (!s.ok) throw new Error();
    const late = T0 + lua.minutes * MIN;
    expect(catchBug(s.garden, 'r-3', late)).toMatchObject({ ok: false, reason: 'no-bug' });
    expect(pullWeed(s.garden, 'r-3', late)).toMatchObject({ ok: false, reason: 'no-weed' });
    expect(ripeCount(s.garden, late)).toBe(0);
    const h = harvest(s.garden, 'r-3', late);
    if (!h.ok) throw new Error();
    expect(applyAct(h.garden, { act: 'sell', crop: 'lua', count: 1 }, 0, late)).toMatchObject({ ok: true, amount: lua.sell, got: 1 });
  });
});

describe('chợ quê (R-LANG-5)', () => {
  it('R-LANG-5: hàng + giá lấy đúng bảng cũ (một nguồn giá)', () => {
    expect(HANG_HAT.map((h) => [h.id, h.gia])).toEqual(SEED_ITEMS.map((i) => [i.id, i.price]));
    expect(HANG_CON_GIONG.map((h) => [h.id, h.gia])).toEqual(FARM_GOODS.map((g) => [g.item, g.price]));
    expect(GIA_THU_MUA.find((h) => h.id === 'lua')?.gia).toBe(6);
    expect(GIA_THU_MUA.find((h) => h.id === 'trung')?.gia).toBe(NONG_PRICES.trung);
    expect(GIA_THU_MUA.length).toBe(CROPS.length + Object.keys(NONG_PRICES).length);
  });

  it('R-LANG-5: mỗi sạp một NPC, mở bảng đã thiết kế; tên tiếng Việt', () => {
    expect(new Set(SAP_CHO.map((s) => s.npc)).size).toBe(SAP_CHO.length);
    expect(SAP_CHO.map((s) => s.bang)).toEqual(['gia-vien', 'nong', 'gia-vien']);
    for (const s of SAP_CHO) expect(HAN.test(s.ten + s.nut)).toBe(false);
    expect(sapCuaNpc('nguoi-thu-mua')?.id).toBe('quay-thu-mua');
    expect(sapCuaNpc('truong-lang')).toBeUndefined();
  });
});

describe('NPC làng (R-LANG-9)', () => {
  it('R-LANG-9: 5 NPC, lời tiếng Việt, không dạy học; NPC sạp có lựa chọn mở chợ', () => {
    expect(LANG_DIALOGS.map((d) => d.npc)).toEqual(['truong-lang', 'ba-ban-hang', 'bac-nong-dan', 'nguoi-thu-mua', 'muc-dong']);
    for (const d of LANG_DIALOGS)
      for (const l of d.lines) {
        expect(HAN.test(d.name + l.text + l.choices.map((c) => c.text).join(''))).toBe(false);
        expect(l.choices.some((c) => c.action === 'lop')).toBe(false);
      }
    for (const s of SAP_CHO) {
      const d = LANG_DIALOGS.find((x) => x.npc === s.npc)!;
      expect(d.lines[0].choices).toContainEqual(expect.objectContaining({ action: 'cho-que', sap: s.id }));
    }
  });

  it('R-LANG-9: việc phụ làng HSK 1 — từ cần nhặt có trong sổ và có vật làng mang từ đó', () => {
    const tuLang = new Set<string>(Object.values(VAT_LANG).map((k) => VAT_TU[k]));
    for (const v of LANG_VIEC_PHU) {
      expect(v.cap).toBe(1);
      for (const b of v.buoc)
        if (b.loai === 'nhat')
          for (const w of b.tu) {
            expect(tuTheoMa(w)).toBeDefined();
            expect(tuLang.has(w)).toBe(true);
          }
    }
  });
});

describe('Chương 0 ở làng (R-LANG-10)', () => {
  const luu = (p: Partial<NhiemVuLuu> = {}): NhiemVuLuu => ({ ...nvMoi(), ...p });
  const tt = (l: NhiemVuLuu) => buocNhapMon(true).map((b, i) => trangThaiBuoc(b, 'nhap-mon', i, l, tienDoTrong()));

  it('R-LANG-10: làng chưa có cảnh → Chương 0 như cũ', () => {
    expect(LANG_QUE_CO_CANH).toBe(false);
    expect(buocNhapMon(false).map((b) => b.loai)).toEqual(['gap', 'muc-tieu', 'bao']);
    expect(CHUONG[0].buoc).toEqual(buocNhapMon(LANG_QUE_CO_CANH));
  });

  it('R-LANG-10: làng có cảnh → hai bước làng đầu; máy mới bắt đầu từ "Chào Trưởng làng"', () => {
    const ds = buocNhapMon(true);
    expect(ds.slice(0, 2)).toMatchObject([
      { loai: 'gap', npc: 'truong-lang', canh: 'lang-que' },
      { loai: 'den', canh: 'tong-mon' },
    ]);
    expect(tt(luu())).toEqual(['chua', 'chua', 'chua', 'chua', 'chua']);
    expect(tt(luu({ gap: ['truong-lang@lang-que'], den: ['tong-mon'] })).slice(0, 2)).toEqual(['xong', 'xong']);
  });

  it('R-LANG-10: người cũ đã gặp Mặc Ông / đã chọn mục tiêu → hai bước làng tự xong', () => {
    expect(tt(luu({ gap: ['su-phu@tong-mon'] })).slice(0, 4)).toEqual(['xong', 'xong', 'xong', 'chua']);
    expect(tt(luu({ mt: 2 })).slice(0, 2)).toEqual(['xong', 'xong']);
  });
});
