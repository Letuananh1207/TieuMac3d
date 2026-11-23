import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { HSK30_1 } from '../sach/hsk30-1';
import { HSK30_2 } from '../sach/hsk30-2';
import { HSK30_3 } from '../sach/hsk30-3';
import { HSK30_4 } from '../sach/hsk30-4';
import { NAP_SAN } from '../sach/napSan';
import { hanCuaMa } from '../sach/word';
import { BO_THU, boTheoMa, dangTrongChu, laBo, tenHanViet, TU_BO, tuCuaBo, VUNG_TO } from './boThu';
import { BUOI_BO_THU, KHOA_BO_THU, laBuoiBo, tuCuaBuoi } from './buoi';

/** Mã 50 bộ bản cũ (`9c115faa^:web/src/zones/radicals.ts`) — tiến độ `hanh-trinh.bo-thu` đọc lại (R-LOP-6). */
const MA_CU = 'truc moc thuy son thach nhat nguyet vu nhan khau muc tam thu hoa tho dien thao dieu ngu mon nu tu dai tieu ngon mich kim suoc dao mien boi tuc tau xa ma y thi thuc luc huu nghiem xich phu ngoc khuyen nach hoa-lua me hiet bach'.split(' ');
/** Dạng cũ của 50 bộ (bản cũ hiện dạng phồn thể / biến thể) — mã cũ phải chỉ đúng bộ đó. */
const DANG_CU: Record<string, string> = { thuy: '水', hoa: '火', 'hoa-lua': '禾', tam: '心', thu: '手', nhan: '人', dao: '刀', suoc: '辵', y: '衣', thi: '示', phu: '阜', ngoc: '玉', khuyen: '犬', thao: '艸', mon: '门', boi: '贝', xa: '车', ma: '马', dieu: '鸟', ngu: '鱼', hiet: '页', nghiem: '广' };
/** Dạng hiện giản thể ↔ bộ Khang Hi phồn thể (R-TU-1 — chữ giản thể). */
const GIAN: Record<string, string> = { 戶: '户', 見: '见', 貝: '贝', 車: '车', 長: '长', 門: '门', 靑: '青', 韋: '韦', 頁: '页', 風: '风', 飛: '飞', 馬: '马', 魚: '鱼', 鳥: '鸟', 鹵: '卤', 麥: '麦', 黃: '黄', '\u9efd': '黾', 齊: '齐', 齒: '齿', 龍: '龙', 龜: '龟' }; // 9EFD viết mã — font chữ Hán không có (subset-han quét cả test)

const tu = (rows: readonly (readonly string[])[]) => rows.map((r) => [hanCuaMa(r[0]), r[1]] as const);
const HSK12 = [...tu(HSK30_1), ...tu(HSK30_2)];
const HSK14 = [...HSK12, ...tu(HSK30_3), ...tu(HSK30_4), ...NAP_SAN.map((r) => [hanCuaMa(r[1]), r[2]] as const)];

describe('V-261 B1: 214 bộ Khang Hi (R-TU-1, R-LOP-3)', () => {
  test('đủ 214 bộ theo số Khang Hi, khớp khối Unicode Kangxi Radicals (NFKC; dạng hiện giản thể khi có)', () => {
    expect(BO_THU).toHaveLength(214);
    BO_THU.forEach((b, i) => {
      expect(b.so).toBe(i + 1);
      const kx = String.fromCodePoint(0x2f00 + i).normalize('NFKC');
      expect(b.goc === kx || GIAN[kx] === b.goc, `${b.so} ${kx} ≠ ${b.goc}`).toBe(true);
    });
  });

  test('mã ASCII không trùng; trùng mã 50 bộ bản cũ, đúng bộ', () => {
    expect(new Set(BO_THU.map((b) => b.id)).size).toBe(214);
    expect(BO_THU.every((b) => /^[a-z]+(-[a-z]+)?$/.test(b.id))).toBe(true);
    for (const id of MA_CU) expect(boTheoMa(id), id).toBeDefined();
    for (const [id, c] of Object.entries(DANG_CU)) expect(boTheoMa(id)?.goc).toBe(c);
    expect(boTheoMa('truc')?.goc).toBe('竹');
  });

  test('đủ trường: Hán Việt, nghĩa, pinyin, số nét, tên gọi; biến thể quen (氵 扌 亻 忄 讠 钅 饣 纟 艹 辶 刂 阝)', () => {
    for (const b of BO_THU) {
      expect(b.hv && b.nghia && b.pinyin && b.ten.han && b.ten.pinyin, b.id).toBeTruthy();
      expect(b.net).toBeGreaterThan(0);
      expect(/\p{Script=Han}/u.test(b.hv + b.nghia), b.id).toBe(false); // chữ Việt
    }
    const bien = BO_THU.flatMap((b) => b.bien);
    for (const c of '氵扌亻忄讠钅饣纟艹辶刂阝') expect(bien).toContain(c);
    expect(boTheoMa('thuy')).toMatchObject({ goc: '水', bien: ['氵'], net: 4, hv: 'thuỷ', nghia: 'nước', ten: { han: '三点水', pinyin: 'sān diǎn shuǐ' } });
    expect(tenHanViet(boTheoMa('nhan-di')!)).toBe('Nhân đi');
    expect(dangTrongChu(boTheoMa('ngon')!)).toBe('讠');
    expect(dangTrongChu(boTheoMa('khau')!)).toBe('口');
  });

  test('chữ ví dụ: tối đa 3, đều trong từ HSK 3.0 cấp 1–4, ưu tiên cấp 1–2 (≥ 150 bộ có chữ ví dụ cấp 1–2); pinyin khớp từ một chữ', () => {
    const co = (c: string, ds: readonly (readonly [string, string])[]) => ds.some(([w]) => w.includes(c));
    let co12 = 0;
    for (const b of BO_THU) {
      expect(b.viDu.length).toBeLessThanOrEqual(3);
      for (const v of b.viDu) {
        expect(co(v.han, HSK14), `${b.id} ${v.han}`).toBe(true);
        const mot = HSK14.filter(([w]) => w === v.han).map(([, p]) => p);
        if (mot.length) expect(mot, `${b.id} ${v.han}`).toContain(v.pinyin);
        expect(VUNG_TO[v.vi]).toBeDefined();
      }
      if (b.viDu.some((v) => co(v.han, HSK12))) co12++;
    }
    expect(co12).toBeGreaterThanOrEqual(150);
    expect(BO_THU.filter((b) => b.viDu.length >= 2).length).toBeGreaterThanOrEqual(120);
    expect(boTheoMa('thuy')!.viDu.map((v) => v.han)).toEqual(['河', '海', '洗']);
  });

  test('dạng "từ" của bộ: mã = mã bộ, chữ = dạng hiện, nghĩa, không âm (chưa tạo)', () => {
    const t = tuCuaBo(boTheoMa('thuy')!, 'bo-02');
    expect(t).toMatchObject({ id: 'thuy', han: '水', meaning: 'nước', bai: 'bo-02', am: false, amCau: false });
    expect(laBo(t)).toBe(true);
    expect(TU_BO).toHaveLength(214);
  });
});

describe('V-261 B2: giáo trình 36 buổi theo độ thường gặp (R-LOP-3)', () => {
  test('36 buổi `bo-01`…`bo-36`, 5–6 bộ / buổi, mỗi bộ đúng một buổi', () => {
    expect(BUOI_BO_THU).toHaveLength(36);
    expect(BUOI_BO_THU.map((b) => b.id)).toEqual(Array.from({ length: 36 }, (_, i) => `bo-${String(i + 1).padStart(2, '0')}`));
    expect(BUOI_BO_THU.every((b) => b.cap === KHOA_BO_THU && b.tu.length >= 5 && b.tu.length <= 6 && laBuoiBo(b.id))).toBe(true);
    const all = BUOI_BO_THU.flatMap((b) => b.tu);
    expect(all).toHaveLength(214);
    expect(new Set(all)).toEqual(new Set(BO_THU.map((b) => b.id)));
    expect(BUOI_BO_THU.filter((b) => b.tu.length === 6)).toHaveLength(34);
    expect(laBuoiBo('bai-01')).toBe(false);
  });

  test('buổi 1 "Người và thân thể" 人 口 手 足 目 心; tên buổi chỉ tiếng Việt (R-HUD-4)', () => {
    expect(BUOI_BO_THU[0].ten).toBe('Người và thân thể');
    expect(tuCuaBuoi(BUOI_BO_THU[0]).map((t) => t.han)).toEqual(['人', '口', '手', '足', '目', '心']);
    expect(BUOI_BO_THU.every((b) => !/\p{Script=Han}/u.test(b.ten))).toBe(true);
  });

  test('bộ hay gặp trước: 20 buổi đầu có đủ bộ của 50 bộ bản cũ trừ ít bộ', () => {
    const dau = new Set(BUOI_BO_THU.slice(0, 20).flatMap((b) => b.tu));
    expect(MA_CU.filter((id) => !dau.has(id))).toEqual([]);
  });

  test('chép cùng thứ tự ở Dart `app/lib/journey/bo_thu.dart` (tiến độ cũ R-LOP-6)', () => {
    const dart = readFileSync(new URL('../../../../app/lib/journey/bo_thu.dart', import.meta.url), 'utf8');
    const rows = [...dart.matchAll(/^ {2}'(bo-\d\d)': \[([^\]]*)\],\r?$/gm)].map((m) => [m[1], m[2].replace(/'/g, '').split(', ')]);
    expect(rows).toEqual(BUOI_BO_THU.map((b) => [b.id, [...b.tu]]));
  });
});
