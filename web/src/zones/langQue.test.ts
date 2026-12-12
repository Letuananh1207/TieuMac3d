import { describe, expect, it } from 'vitest';
import { choOText, daBanText, GIA_THU_MUA, HANG_CON_GIONG, HANG_HAT, laSapCho, SAP_CHO, sapCuaNpc, TAI_CHO, theThuMua } from './choQue';
import { LANG_DIALOGS, LANG_VIEC_PHU, LOI_ME, LOI_MO_DAU, VAT_LANG } from './langThoai';
import { canhLucVao, choTruongLang, ketThucMoDau, moDauCho, nutTrang, parseIntro, parseIntroReply, pickIntro, sauTiep, trangMoDau, TU_MO_M } from './moDau';
import { FARM_GOODS, freshNong, NONG_PRICES, type NongState } from './nong';
import { BUOC_TUAN_1, CHUONG, LANG_QUE_CO_CANH } from './nhiemVu/chuong';
import { nvMoi, type NhiemVuLuu } from './nhiemVu/luu';
import { tienDoTrong, trangThaiBuoc } from './nhiemVu/trangThai';
import { isRuong, ruongId, RUONG_NUMS } from './ruong';
import { confirmView, SEED_ITEMS } from './shopView';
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
    // V-363: chuyện con trâu, Trưởng làng gọi "cháu"; lời Mẹ một trang trước "Ra sân thôi"
    expect(LOI_MO_DAU.join(' ')).toContain('cháu');
    expect(LOI_MO_DAU.join(' ')).toContain('trâu');
    expect(LOI_MO_DAU.join(' ')).toContain('chợ');
    expect(LOI_ME).toHaveLength(1);
    for (const t of LOI_ME) expect(HAN.test(t)).toBe(false);
  });

  it('R-TRUYEN-1 (L-?1): lời Trưởng làng khớp bước "Chạm con trâu" (không "dắt trâu về"); thẻ 牛 nghĩa "trâu, bò"', () => {
    const loi = LOI_MO_DAU.join(' ');
    expect(loi).not.toContain('dắt trâu');
    expect(loi).toMatch(/vỗ[^.]*con trâu/u);
    expect(tuTheoMa('牛')?.meaning).toBe('trâu, bò');
  });

  it('R-LANG-3: chưa mở đầu (hoặc ?mo-dau) → đang mở đầu; đã mở đầu → không', () => {
    expect(moDauCho(false, '')).toBe(true);
    expect(moDauCho(true, '')).toBe(false);
    expect(moDauCho(true, '?mo-dau')).toBe(true);
  });

  it('R-LANG-3 / R-NPC-11: lời Trưởng làng (V-363: gọi "cháu" — chuyện con trâu), không còn chỗ xưng hô trống', () => {
    expect(trangMoDau('nu')[0].startsWith('Cháu đấy à?')).toBe(true);
    expect(trangMoDau('nam')).toEqual(trangMoDau('nu'));
    for (const t of trangMoDau('nu')) expect(t).not.toMatch(/\{goi\}|\{Goi\}|công tử/);
  });

  it('R-NPC-2 (ngoại lệ mở đầu): khung dạng trang — Tiếp + Bỏ qua; trang cuối chỉ "Lên đường"', () => {
    expect(nutTrang(0, 3)).toEqual(['tiep', 'bo-qua']);
    expect(nutTrang(1, 3)).toEqual(['tiep', 'bo-qua']);
    expect(nutTrang(2, 3)).toEqual(['len-duong']);
    expect(sauTiep(0, 3)).toBe(1);
    expect(sauTiep(2, 3)).toBeNull();
  });

  it('R-LANG-3: đọc hết hay "Bỏ qua" đều ghi đã mở đầu + thẻ "Việc đầu tiên" + chỉ cổng làng', () => {
    for (const c of ['het', 'bo-qua'] as const) expect(ketThucMoDau(c)).toEqual({ ghiDaMoDau: true, theViecDau: true, chiCongLang: true });
  });

  it('R-LANG-3: Trưởng làng chờ ngay ngoài cổng ngõ (trước chỗ bước ra), nhìn về cổng; người cũ → chỗ thường', () => {
    const portals = [{ scene: 'nha-ta', arrive: { at: [0, 31.8] as [number, number], rotY: 180 } }];
    const npcs = [{ id: 'truong-lang', x: 2.9, z: -3.4, rotY: 20 }, { id: 'muc-dong', x: -24.4, z: 2.2, rotY: 100 }];
    const out = choTruongLang(npcs, portals);
    const t = out.find((n) => n.id === 'truong-lang')!;
    expect(Math.hypot(t.x - 0, t.z - 31.8)).toBeGreaterThan(TU_MO_M); // bước ra chưa tự mở ngay
    expect(Math.hypot(t.x - 0, t.z - 31.8)).toBeLessThan(5);
    expect(t.z).toBeLessThan(31.8); // phía làng (bắc), không đứng trong cổng
    expect(t.rotY).toBe(0); // nhìn về cổng ngõ
    expect(out.find((n) => n.id === 'muc-dong')).toEqual(npcs[1]);
    expect(npcs[0].x).toBe(2.9); // không sửa đặc tả gốc
    expect(choTruongLang(npcs, [])).toEqual(npcs); // cảnh không có cổng ngõ → như cũ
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

  it('R-LANG-5: mỗi sạp một NPC = một tab của bảng Chợ quê (2026-12-12.6); tên tiếng Việt', () => {
    expect(new Set(SAP_CHO.map((s) => s.npc)).size).toBe(SAP_CHO.length);
    expect(SAP_CHO.map((s) => s.ten)).toEqual(['Sạp hạt giống', 'Sạp con giống', 'Quầy thu mua']);
    expect(SAP_CHO.map((s) => `${s.nguoi} · ${s.ban}`)).toEqual(['Bà bán hàng · hạt giống + phân bón', 'Bác nông dân · vật nuôi · cá giống · thức ăn cá', 'Người thu mua · mua lại nông sản']);
    for (const s of SAP_CHO) {
      expect(LANG_DIALOGS.find((d) => d.npc === s.npc)?.name).toBe(s.nguoi);
      expect(HAN.test(s.ten + s.nut + s.nguoi + s.ban + TAI_CHO[s.id].map((t) => t.label).join(''))).toBe(false);
    }
    expect(TAI_CHO['sap-hat'].map((t) => t.label)).toEqual(['Mau lớn', 'Thường', 'Lâu lớn', 'Phân bón']);
    expect(TAI_CHO['quay-thu-mua'].map((t) => t.label)).toEqual(['Tất cả', 'Vườn ruộng', 'Nông trại']);
    expect(laSapCho('quay-thu-mua')).toBe(true);
    expect(laSapCho('gia-vien')).toBe(false);
    expect(sapCuaNpc('nguoi-thu-mua')?.id).toBe('quay-thu-mua');
    expect(sapCuaNpc('truong-lang')).toBeUndefined();
  });
});

describe('Bảng Chợ quê gộp (R-LANG-5, thiết kế 2026-12-12.6)', () => {
  it('R-LANG-5: Quầy thu mua lọc theo tai, dải đã bán ghi "vườn ruộng"; giá thẻ vẫn là giá cũ', () => {
    const cards = [
      { id: 'lua' as const, farm: false, name: 'Lúa', count: 14, price: 6, canSell: true },
      { id: 'trung' as const, farm: true, name: 'Trứng gà', count: 5, price: NONG_PRICES.trung, canSell: true },
    ];
    expect(theThuMua(cards, 'tat-ca').map((c) => c.id)).toEqual(['lua', 'trung']);
    expect(theThuMua(cards, 'vuon-ruong').map((c) => c.id)).toEqual(['lua']);
    expect(theThuMua(cards, 'nong-trai').map((c) => c.id)).toEqual(['trung']);
    expect(daBanText('Hôm nay đã bán 24 / 60 Văn tiền')).toBe('Hôm nay đã bán 24 / 60 Văn tiền · vườn ruộng');
  });

  it('R-LANG-5: thẻ vật nuôi ghi chỗ ở (sân gà n / 8, chuồng bò n / 2, trong kho n), đầy → "Sân gà đầy"', () => {
    const s = { ...freshNong(), ga: ['trang', 'nau'] as NongState['ga'], bo: 2, nuoi: { vit: 1 } };
    expect(choOText(s, 'ga-trang')).toEqual({ text: 'Sân gà 2 / 8', day: false });
    expect(choOText(s, 'bo-con')).toEqual({ text: 'Chuồng bò đầy', day: true });
    expect(choOText(s, 'vit')).toEqual({ text: 'Trong kho 1', day: false });
    expect(choOText({ ...s, ga: Array(8).fill('trang') as NongState['ga'] }, 'ga-nau')).toEqual({ text: 'Sân gà đầy', day: true });
    expect(choOText(s, 'ca-chep-giong')).toBeNull();
    expect(choOText(s, 'thuc-an-ca')).toBeNull();
  });

  it('R-LANG-7: câu phụ hạt Lúa "gieo ở Vườn rau hoặc ruộng", hạt khác chỉ Vườn rau', () => {
    const lua = SEED_ITEMS.find((i) => i.id === 'hat-lua')!;
    const cai = SEED_ITEMS.find((i) => i.id === 'hat-cai')!;
    expect(confirmView(lua, 50, { count: 1, inBag: 0 }).sub).toBe('Hạt vào túi hạt · gieo ở Vườn rau hoặc ruộng. Trong túi: 0.');
    expect(confirmView(cai, 50, { count: 1, inBag: 0 }).sub).toBe('Hạt vào túi hạt · gieo ở Vườn rau. Trong túi: 0.');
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

describe('Tuần 1 bắt đầu ở làng (R-LANG-10, V-363)', () => {
  const luu = (p: Partial<NhiemVuLuu> = {}): NhiemVuLuu => ({ ...nvMoi(), ...p });
  const tt = (l: NhiemVuLuu) => BUOC_TUAN_1.map((b, i) => trangThaiBuoc(b, 'tuan-1', i, l, tienDoTrong()));

  it('R-LANG-10: làng có cảnh → Tuần 1 (thay Chương 0) mở bằng các bước làng', () => {
    expect(LANG_QUE_CO_CANH).toBe(true);
    expect(CHUONG[0].id).toBe('tuan-1');
    expect(CHUONG[0].buoc).toEqual(BUOC_TUAN_1);
    expect(BUOC_TUAN_1.slice(0, 4)).toMatchObject([
      { loai: 'gap', npc: 'truong-lang', canh: 'lang-que' },
      { loai: 'nhat', tu: ['牛'] },
      { loai: 'su', su: 'truyen:nguoi-buon', npc: 'nguoi-buon', canh: 'lang-que' },
      { loai: 'su', su: 'truyen:ca-chep', npc: 'truong-lang', canh: 'lang-que' },
    ]);
  });

  it('R-LANG-10: máy mới bắt đầu từ "Nghe Trưởng làng"; gặp Trưởng làng → bước 1 xong', () => {
    expect(tt(luu()).slice(0, 3)).toEqual(['chua', 'chua', 'chua']);
    expect(tt(luu({ gap: ['truong-lang@lang-que'] }))[0]).toBe('xong');
  });

  it('R-LANG-10: người cũ đã gặp Mặc Ông / đã chọn mục tiêu / đã trả Chương 0 cũ → bước làng, đò, cổng tự xong; Mặc Ông bốn thanh vẫn làm', () => {
    for (const l of [luu({ gap: ['su-phu@tong-mon'] }), luu({ mt: 2 }), luu({ chuong: { 'nhap-mon': 5 } })]) {
      expect(tt(l).slice(0, 6)).toEqual(['xong', 'xong', 'xong', 'xong', 'xong', 'xong']);
      expect(tt(l)[6]).toBe('chua');
    }
  });
});
